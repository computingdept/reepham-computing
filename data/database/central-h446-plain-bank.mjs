import {parseCurriculumCsv} from "./curriculum-csv.mjs";
const norm=s=>String(s??"").replace(/\s+/g," ").trim();
const need=(ok,message)=>{if(!ok)throw Error(message);};
const plain=n=>n&&n.children.length===0&&n.childNodes.length===1&&n.firstChild.nodeType===3;
function taskPlan(node,oldText,nextText){
 need(node&&node.textContent===oldText,"Task source changed");
 if(oldText===nextText)return null;
 need([...node.querySelectorAll("*")].every(n=>n.matches("mark.h446-youdo-command")&&!n.children.length),"Unexpected inline task markup");
 let a=0,b=0;
 while(a<oldText.length&&a<nextText.length&&oldText[a]===nextText[a])a++;
 while(b<oldText.length-a&&b<nextText.length-a&&oldText[oldText.length-1-b]===nextText[nextText.length-1-b])b++;
 const end=oldText.length-b,insert=nextText.slice(a,nextText.length-b);
 const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT),matches=[];let leaf,offset=0;
 while((leaf=walker.nextNode())){const start=offset;offset+=leaf.nodeValue.length;
 if(leaf.parentElement===node&&leaf.nodeValue&&a>=start&&end<=offset)matches.push({leaf,value:leaf.nodeValue.slice(0,a-start)+insert+leaf.nodeValue.slice(end-start)});
 }
 need(matches.length===1,"Changed prompt crosses command markup");
 return matches[0];
}
export async function connectPlainBank(root,lesson){
 const report={lesson,connected:[],held:[]};
 const get=async path=>{const r=await fetch(path,{cache:"no-store"});need(r.ok,"Source unavailable: "+path);return r.text();};
 const register=JSON.parse(await get("/data/database/h446-plain-bank-register.json"));
 const items=register.placements.filter(x=>x.lesson===lesson);
 if(!items.length)return report;
 const rows=parseCurriculumCsv(await get("/data/exam-questions/h446-rhs-practice-drafts.csv"),["rhs_question_id","rhs_question_text","rhs_verified_answer_points","rhs_verified_marking_rule"]);
 for(const p of items)try{
 const cards=[...root.querySelectorAll(".youdo-question[data-rhs-bank-id]")].filter(c=>c.dataset.rhsBankId===p.bankId),matches=rows.filter(r=>r.rhs_question_id===p.bankId);
 need(cards.length===1&&matches.length===1,"Card or bank identity changed");
 const card=cards[0],r=matches[0],prompt=card.querySelector(".youdo-question-prompt"),solution=card.querySelector(".youdo-solution"),task=prompt?.querySelector(".rhs-y13-task"),ctx=prompt?.querySelector(".rhs-y13-context"),a=solution?.querySelector(":scope > p.rhs-y13-answer"),m=solution?.querySelector(":scope > p.rhs-y13-marking");
 need(!card.querySelector("pre,table,svg,img,figure,canvas,iframe,input,button,details")&&plain(a)&&m?.children.length===1&&m.firstElementChild.tagName==="STRONG"&&m.childNodes.length===2&&m.lastChild.nodeType===3,"Card layout changed");
 need(task?.textContent===p.task&&(ctx?.textContent||"")===p.context&&a.textContent===p.answer&&m.textContent===p.marking&&prompt.querySelector(".rhs-y13-source")?.textContent===p.reference&&solution.querySelector(":scope > strong")?.textContent===p.heading,"Authored card identity changed");
 need(r.marks===p.marks&&r.ocr_reference===p.ocr_reference&&r.visual_status==="not_required"&&r.rhs_answer_verification_status===p.verification&&r.draft_status===p.draft&&r.mark_scheme_review_status===p.review,"Bank ownership or verification changed");
 need(norm(r.rhs_question_text)&&norm(r.rhs_verified_answer_points)&&norm(r.rhs_verified_marking_rule),"Blank bank field");
 // Existing context/task boundary remains authoritative; preserve the authored
 // whitespace on the unchanged context. Refuse ambiguous boundary edits.
 let nextTask=norm(r.rhs_question_text);
 if(p.context){const prefix=norm(p.context)+" ";need(nextTask.startsWith(prefix),"Context boundary changed");nextTask=nextTask.slice(prefix.length);}
 need(nextTask.endsWith("["+p.marks+"]"),"Question tariff changed");
 const plan=taskPlan(task,p.task,nextTask===norm(p.task)?p.task:nextTask);
 const nextAnswer=norm(r.rhs_verified_answer_points)===norm(p.answer)?p.answer:r.rhs_verified_answer_points;
 const prefix=m.firstElementChild.textContent,oldRule=p.marking.slice(prefix.length),rule=norm(r.rhs_verified_marking_rule)===norm(oldRule)?oldRule:" "+r.rhs_verified_marking_rule;
 // All checks precede mutation; no baseline writes, no HTML replacement.
 if(plan)plan.leaf.nodeValue=plan.value;
 if(a.textContent!==nextAnswer)a.firstChild.nodeValue=nextAnswer;
 if(m.lastChild.nodeValue!==rule)m.lastChild.nodeValue=rule;
 report.connected.push({id:p.bankId,changed:!!plan||nextAnswer!==p.answer||rule!==oldRule});
 }catch(e){report.held.push({id:p.bankId,reason:String(e.message)});}
 return report;
}
