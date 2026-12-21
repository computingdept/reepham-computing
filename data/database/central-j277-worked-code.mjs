import {parseCurriculumCsv} from "./curriculum-csv.mjs";
const sha=async s=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s)))].map(x=>x.toString(16).padStart(2,"0")).join("");
const trace=s=>/^\s*Line\s*\|/im.test(s);
const phases=["i_do","we_do"];
export async function projectWorkedCode(input,id,sources,proof){
 const lesson=structuredClone(input),report={connected:[],held:[]};
 const rows=Object.fromEntries(phases.map(p=>[p,parseCurriculumCsv(sources[p],["course","lesson_id","example_order","stage_order","source_path","authoring_source_paths","stage_code","status"])]));
 for(const p of proof){
  const hold=why=>report.held.push([p.key,why]),e=Number(p.example_order)-1,s=Number(p.stage_order)-1;
  const found=rows[p.phase]?.filter(r=>r.course==="J277"&&r.lesson_id===id&&r.example_order===p.example_order&&r.stage_order===p.stage_order)||[];
  const r=found[0],model=p.phase==="i_do"?(e===0?lesson.codeModelling?.ido:null):lesson.codeModelling?.wedo?.[e],step=model?.steps?.[s];
  const key=[p.phase,id,p.example_order,p.stage_order].join(":");
  if(p.key!==key||p.lesson!==id||found.length!==1||r.status!=="rendered_review_pending"||r.source_path!==p.source_path||!JSON.parse(r.authoring_source_paths).includes(p.path)||p.path!=="lessons/j277/autumn2-"+id+".json"||!step||model.steps.length!==p.count||typeof step.code!=="string"||await sha(step.code)!==p.sourceHash){hold("source or ordinal mismatch");continue;}
  if(Object.keys(model).some(k=>!["question","scaffold","steps"].includes(k))||Object.keys(step).some(k=>!["title","explanation","code"].includes(k))){hold("specialist model dependency");continue;}
  const values=JSON.parse(r.stage_code);
  if(!Array.isArray(values)||values.length!==1||typeof values[0]!=="string"||!values[0].trim()||trace(values[0])!==trace(step.code)){hold("invalid code or trace family changed");continue;}
  // A code edit is an authored stage value, not an invented execution trace.
  // Preserve trace-table column structure; changes to trace shape require a separately reviewed source change.
  if(trace(step.code)){const grid=s=>s.split("\n").filter(l=>l.includes("|")).map(l=>l.split("|").length);if(JSON.stringify(grid(values[0]))!==JSON.stringify(grid(step.code))){hold("trace structure changed");continue;}}
  step.code=values[0];report.connected.push(key);
 }
 return {lesson,report};
}
