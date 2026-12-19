/* Explicit visual occurrence -> existing authoring owner. No copied SVG bank.
 * L155 only. Registry labels/DOM hashes are capture evidence, not source bytes.
 */
import {parseCurriculumCsv} from "./curriculum-csv.mjs";
const require=(ok,msg)=>{if(!ok)throw Error(msg);};
const fields=["asset_id","course","lesson_id","phase","example_order","stage_order","asset_type","label","source_path","fingerprint","fingerprint_type"];
const expectedPointer=(phase,i)=>phase==="new-learning"?["155","visuals",i,"approvedFlowchartSvg"]:phase==="i-do"?["155","idoVisual","artworkStages",i]:["155","wVisuals",0,"artworkStages",i];
export function resolvePilotVisuals({inventory,placements,owner,retrieval},course="J277",id="155"){
 require(course==="J277"&&id==="155"&&placements.course===course&&placements.lesson_id===id&&placements.status==="review_only"&&placements.source_path==="lessons/j277/autumn2-155.json","Visual pilot not approved");
 const rows=parseCurriculumCsv(inventory,fields).filter(r=>r.course===course&&r.lesson_id===id);
 require(new Set(rows.map(r=>r.asset_id)).size===rows.length&&rows.length===13,"Visual inventory changed; review required");
 const byId=new Map(rows.map(r=>[r.asset_id,r])),used=new Set(),slots=new Set();
 require(placements.placements.length===12&&placements.runtime?.length===1&&placements.unresolved.length===0,"Incomplete visual placement register");
 const records=placements.placements.map(p=>{
  const r=byId.get(p.asset_id),i=p.stage_order-1,key=[course,id,p.phase,p.example_order??0,p.stage_order].join(":");
  require(r&&!used.has(p.asset_id)&&!slots.has(key)&&["new-learning","i-do","we-do"].includes(p.phase)&&Number.isInteger(i)&&i>=0&&i<4,"Invalid or duplicate visual placement");
  require(r.phase===p.phase&&r.source_path==="lessons/j277/lesson-155/index.html"&&r.fingerprint_type==="rendered_markup"&&/^[0-9a-f]{64}$/.test(r.fingerprint),"Visual occurrence evidence changed");
  require(p.phase==="new-learning"?p.example_order===null&&r.asset_type==="static_svg":p.example_order===1&&r.example_order==="1"&&r.stage_order===String(p.stage_order)&&r.asset_type==="staged_svg","Incorrect visual stage");
  require(JSON.stringify(p.owner_pointer)===JSON.stringify(expectedPointer(p.phase,i))&&JSON.stringify(p.consumers)===JSON.stringify(["lesson"]),"Unreviewed visual owner or consumer");
  const svg=p.owner_pointer.reduce((v,k)=>v?.[k],owner);
  require(typeof svg==="string"&&svg.startsWith("<svg ")&&svg.endsWith("</svg>")&&svg.includes('aria-label="'+r.label+'"'),"Visual markup or label mismatch "+p.asset_id);
  if(p.phase==="new-learning")require(owner[id].visuals[i].focus===i&&owner[id].visuals[i].phase===p.phase,"New Learning slot changed");
  used.add(p.asset_id);slots.add(key);
  return {asset_id:p.asset_id,stage_key:key,phase:p.phase,stage_order:p.stage_order,owner_ref:{path:placements.source_path,pointer:p.owner_pointer},capture:{source_path:r.source_path,rendered_fingerprint:r.fingerprint,label:r.label},consumers:p.consumers,svg};
 });
 const runtime=placements.runtime.map(p=>{
  const r=byId.get(p.asset_id);
  require(r&&!used.has(p.asset_id)&&r.asset_type==="interactive_stepper"&&r.phase==="do-now"&&p.phase===r.phase&&p.question_id==="J277-L155-Q4"&&p.owner_ref?.path==="data/database/do_now.csv"&&p.owner_ref.record_id===p.question_id&&JSON.stringify(p.owner_ref.fields)===JSON.stringify(["question","worked_answer_json","source_refs_json"])&&p.renderer_ref?.path==="assets/h446-lesson/h446-do-now-q34.js"&&p.renderer_ref.export==="replaceWorkedDoNow"&&p.renderer_ref.controller==="assets/h446-lesson/do-now.js"&&JSON.stringify(p.consumers)===JSON.stringify(["lesson"])&&p.status==="review_only","Runtime visual relationship changed");
  require(retrieval?.question_id===p.question_id&&retrieval.course===course&&retrieval.lesson_id===id&&retrieval.format==="worked_answer"&&retrieval.source_status==="reviewed_replacement_conditional"&&retrieval.question.trim(),"Unmatched runtime question record");
  const worked=JSON.parse(retrieval.worked_answer_json),refs=JSON.parse(retrieval.source_refs_json);
  require(worked.presentation==="stepper"&&worked.steps?.length===2&&Array.isArray(refs)&&refs.length>0,"Runtime worked answer shape changed");
  used.add(p.asset_id);
  return {...p,question:retrieval.question,worked,sourceRefs:refs,capture:{source_path:r.source_path,rendered_fingerprint:r.fingerprint}};
 });
 require(used.size===rows.length&&slots.size===12,"Unaccounted visual occurrence");
 return {course,lesson_id:id,status:"review_only",records,runtime,unresolved:[]};
}
export function applyPilotVisuals(data,model){
 const select=phase=>model.records.filter(r=>r.phase===phase).sort((a,b)=>a.stage_order-b.stage_order).map(r=>r.svg);
 const nl=select("new-learning"),i=select("i-do"),w=select("we-do");
 require(nl.length===4&&i.length===4&&w.length===4&&data.visuals?.length===4&&data.idoVisual?.artworkStages?.length===4&&data.wVisuals?.length===1&&data.wVisuals[0].artworkStages?.length===4,"Visual renderer shape changed");
 return {...data,visuals:data.visuals.map((v,j)=>({...v,approvedFlowchartSvg:nl[j]})),idoVisual:{...data.idoVisual,artworkStages:i},wVisuals:[{...data.wVisuals[0],artworkStages:w}]};
}
