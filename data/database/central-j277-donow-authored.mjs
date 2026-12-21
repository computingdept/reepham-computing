/* Preserve original Q3/Q4 authored presentation. The existing captured
 legacy_record_json is the immutable original-placement guard. The central
 question and answer fields own these simple constructed-response slots;
 explanation must agree with answer, not become a second answer source. */
import {parseCurriculumCsv} from "./curriculum-csv.mjs";
import {eligibleJ277DoNow} from "./central-j277-donow-connection.mjs";
import {replaceText} from "./central-j277-early-core.mjs";
const norm=s=>String(s??"").replace(/\s+/g," ").trim();
export function authoredRows(csv,id){
 if(!eligibleJ277DoNow(id))return [];
 return parseCurriculumCsv(csv,["course","lesson_id","question_id","question_number","format","source_status","source_path","question","answer","explanation","legacy_record_json","source_record_json"]).filter(r=>r.course==="J277"&&r.lesson_id===id&&r.format==="authored_fallback");
}
function original(row,id){
 const n=Number(row.question_number),qid="J277-L"+id+"-Q"+n;
 if(row.question_id!==qid||!row.legacy_record_json)return null;
 if(n===3){
  if(row.source_status!=="authored_snapshot_conditional"||row.source_path!=="data/do-now/j277-q34-sources.json"||!row.source_record_json||JSON.parse(row.source_record_json).replacement)return null;
 }else if(n===4){
  if(row.source_status!=="protected_legacy_snapshot"||row.source_path!=="lessons/j277/donow-bank-20261020.json"||row.source_record_json)return null;
 }else return null;
 const x=JSON.parse(row.legacy_record_json);
 if(x.question_id!==qid||x.question_number!==n||x.lesson!==Number(id)||x.format!=="Constructed response"||!Array.isArray(x.options)||x.options.length||!x.question?.trim()||!x.answer?.trim()||norm(x.answer)!==norm(x.explanation))return null;
 return x;
}
function slot(doc,n){
 const section=doc.querySelector("#do-now");
 const cards=[...section?.querySelectorAll(".donow-questions .donow-question")||[]],reviews=[...section?.querySelectorAll(".donow-review-question")||[]],answers=[...section?.querySelectorAll(".donow-review-answer")||[]];
 if(cards.length!==4||reviews.length!==4||answers.length!==4)return null;
 const c=cards[n-1],r=reviews[n-1],a=answers[n-1];
 const direct=(el,selector)=>[...el.querySelectorAll(selector)];
 const q=direct(c,":scope > p"),review=direct(r,":scope > p,:scope > .review-question > p"),answer=direct(a,":scope > .review-answer");
 if(q.length!==1||review.length!==1||answer.length!==1||c.querySelector("ol,ul,svg,pre,img,table,canvas")||r.querySelector("ol,ul,svg,pre,img,table,canvas")||a.querySelector("svg,pre,img,table,canvas")||a.querySelectorAll(":scope > p").length!==1)return null;
 return [q[0],review[0],answer[0]];
}
function plan(node,next){
 const clone=node.cloneNode(true);
 if(!replaceText(clone,next))return null;
 const leaves=x=>{const w=x.ownerDocument.createTreeWalker(x,4),a=[];for(let t=w.nextNode();t;t=w.nextNode())a.push(t);return a;};
 const before=leaves(node),after=leaves(clone);
 if(before.length!==after.length)return null;
 return ()=>before.forEach((x,i)=>{if(x.data!==after[i].data)x.data=after[i].data;});
}
export function authoredSnapshot(doc){
 return [3,4].map(n=>slot(doc,n)?.map(x=>norm(x.textContent))??null);
}
export function applyAuthoredDoNow(doc,id,csv){
 const report={connected:[],held:[]};
 const rows=authoredRows(csv,id);
 for(const r of rows){
  const n=Number(r.question_number),x=original(r,id),nodes=slot(doc,n);
  if(rows.filter(a=>a.question_number===r.question_number).length!==1||!x||!nodes||!r.question.trim()||!r.answer.trim()||r.answer!==r.explanation){report.held.push([r.question_id,"source or simple placement invalid"]);continue;}
  const expect=[x.question,x.question,x.answer].map(norm);
  if(nodes.some((node,i)=>norm(node.textContent)!==expect[i])){report.held.push([r.question_id,"original text mismatch"]);continue;}
  const next=[r.question,r.question,r.answer],ops=nodes.map((node,i)=>plan(node,next[i]));
  if(ops.some(x=>!x)){report.held.push([r.question_id,"edit crosses existing markup"]);continue;}
  ops.forEach(f=>f());report.connected.push(r.question_id);
 }
 return report;
}
export async function connectAuthoredDoNow(doc,id,fetchSource=fetch){
 if(!eligibleJ277DoNow(id))return {connected:[],held:[]};
 const r=await fetchSource("/data/database/do_now.csv",{cache:"no-store"});
 if(!r.ok)throw Error("Do Now database unavailable");
 return applyAuthoredDoNow(doc,id,await r.text());
}
