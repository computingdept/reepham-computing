/* Static binary lessons 001/002: exact stage identity and explicit prose slot.
 * The captured row concatenates prose, code and calculations. Project just one
 * existing plain-text heading or paragraph per stage; refuse changes to other
 * segments. No rewriting of the original HTML, arithmetic, SVG or controls. */
import {indexExampleTables} from "./central-j277-bulk-examples.mjs";
const require=(ok,msg)=>{if(!ok)throw Error(msg);};
const normalize=s=>s.replace(/\s+/g," ").trim();
const parts=(node,selector)=>Array.from(node.children).filter(n=>n.matches(selector));
const joined=nodes=>nodes.map(n=>normalize(n.textContent)).join("");
const layout={"001":{i_do:[4],we_do:[3,2,2,2,3]},"002":{i_do:[3],we_do:[2,2,2,2]}};
export function describeStaticStages(doc,id,index,authored=doc){
 require(Object.hasOwn(layout,id),"Unknown static lesson");
 const plan=[];
 for(const table of ["i_do","we_do"]){
  const model=table==="i_do",phase=model?"i-do":"we-do",prefix=model?"ido":"wedo";
  const rows=(index[table].get(id)||[]).filter(r=>r.example_kind!=="skills_builder");
  const selector="#"+phase+" ."+prefix+"-example:not(.skill-wedo-example)";
  const examples=Array.from(authored.querySelectorAll(selector)),liveExamples=Array.from(doc.querySelectorAll(selector));
  require(examples.length===layout[id][table].length&&liveExamples.length===examples.length&&rows.length===layout[id][table].reduce((a,b)=>a+b,0),"Static example count changed "+id+" "+table);
  examples.forEach((example,i)=>{
   const reference=example.querySelector("."+prefix+"-reference");
   const prompt=joined(parts(reference,"h2,p,.focus-code"));
   const stages=Array.from(example.querySelectorAll("."+prefix+"-step")),liveStages=Array.from(liveExamples[i].querySelectorAll("."+prefix+"-step"));
   require(stages.length===layout[id][table][i]&&liveStages.length===stages.length,"Static stage count changed");
   stages.forEach((stage,j)=>{
    const matches=rows.filter(r=>r.example_order===String(i+1)&&r.stage_order===String(j+1));
    require(matches.length===1,"Static stage identity changed");
    const row=matches[0];
    const key=table+":"+row.example_order+":"+row.stage_order;
    require(row.status==="rendered_review_pending"&&row.example_kind===(model?"model":"guided")&&row.prompt===prompt&&JSON.stringify(JSON.parse(row.authoring_source_paths))===JSON.stringify(["lessons/j277/lesson-"+id+"/index.html"]),"Static source or prompt changed "+id+" "+key+" "+JSON.stringify({captured:row.prompt,rendered:prompt,kind:row.example_kind,status:row.status,source:row.authoring_source_paths}));
    const nodes=parts(stage,"h2,p,pre,.key-result");
    const code=nodes.filter(n=>n.matches("pre")).map(n=>n.textContent.trim());
    require(JSON.stringify(JSON.parse(row.stage_code))===JSON.stringify(code)&&row.reference_code==="[]","Static calculation changed "+key);
    // Prefer a plain paragraph when possible; preserve marked-up paragraphs
    // and headings, and all mathematical/ERL content in the existing renderer.
    const target=nodes.filter(n=>n.matches("p")&&n.childElementCount===0).at(-1)||nodes.find(n=>n.matches("h2")&&n.childElementCount===0);
    require(target&&normalize(target.textContent)===target.textContent,"No exact plain prose slot "+key);
    const at=nodes.indexOf(target),before=joined(nodes.slice(0,at)),after=joined(nodes.slice(at+1));
    require(row.stage_text.startsWith(before)&&row.stage_text.endsWith(after)&&row.stage_text.length>before.length+after.length,"Static prose boundary changed "+key);
    const next=row.stage_text.slice(before.length,after.length?-after.length:undefined);
    require(next.trim()&&normalize(next)===next,"Invalid static prose "+key);
    // The classroom renderer may wrap or retag the authored heading. Resolve
    // its exact live prose leaf inside the same stage, without touching markup
    // or choosing another matching stage. Keep source verification independent.
    const live=liveStages[j],candidates=Array.from(live.querySelectorAll("h2,h3,h4,p,div,span")).filter(n=>n.childElementCount===0&&!n.closest("svg,pre,code,.key-result,.ido-step-label,.wedo-step-label")&&(n.textContent===target.textContent||n.textContent===next));
    require(candidates.length===1,"Static live prose identity "+id+" "+key+" "+JSON.stringify({authored:target.textContent,live:live.innerHTML.slice(0,1500),matches:candidates.length}));
    plan.push({key,table,row,target:candidates[0],before,after,original:target.textContent,next});
   });
  });
 }
 return plan;
}
export async function readStaticOwner(doc,id,fetchSource){
 const response=await fetchSource("/lessons/j277/lesson-"+id+"/index.html",{cache:"no-store"});require(response.ok,"Static authored source unavailable");
 return new doc.defaultView.DOMParser().parseFromString(await response.text(),"text/html");
}
export async function loadStaticExamples(doc,id,fetchSource){
 const sources=Object.fromEntries(await Promise.all(["i_do","we_do"].map(async name=>{
  const response=await fetchSource("/data/database/"+name+".csv",{cache:"no-store"});require(response.ok,"Static source unavailable "+name);
  return [name,await response.text()];
 })));
 const authored=await readStaticOwner(doc,id,fetchSource);
 const plan=describeStaticStages(doc,id,indexExampleTables(sources),authored);
 // Validate both phases before mutating a single node.
 require(plan.every(p=>p.target.isConnected),"Static teaching node replaced");
 for(const p of plan)p.target.textContent=p.next;
 doc.documentElement.dataset.centralStaticExamples="true";
 return plan.length;
}
