/* Review-only J277 lesson 155 print source adapter.
 * Do not replace live PDFs until source approval and rendered page checks pass.
 * No new data owners. Resolve static artwork and the runtime worked example
 * separately: the latter is owned by do_now.csv, not a static SVG inventory.
 */
import {parseCurriculumCsv} from "../../data/database/curriculum-csv.mjs";
import {pilotCurriculumFields,resolvePilotDelivery} from "../../data/database/shared-curriculum-read-model.mjs";
import {loadPilotAssessment,projectAssessment} from "../../data/database/central-assessment-delivery.mjs";
const require=(condition,message)=>{if(!condition)throw Error(message)};
export function resolvePrintVisuals(inventory,placements,owner,retrieval){
 const course="J277",id="155",path="lessons/j277/autumn2-155.json";
 require(placements.course===course&&placements.lesson_id===id&&placements.status==="review_only"&&placements.source_path===path,"Unreviewed visual register");
 const rows=parseCurriculumCsv(inventory,["asset_id","course","lesson_id","phase","stage_order","asset_type","label","source_path","fingerprint","fingerprint_type"]).filter(r=>r.course===course&&r.lesson_id===id);
 const byId=new Map(rows.map(r=>[r.asset_id,r]));
 require(byId.size===rows.length&&placements.placements.length===12&&placements.runtime.length===1&&placements.unresolved.length===0,"Visual inventory changed");
 const seen=new Set(),slots=new Set();
 const artwork=placements.placements.map(p=>{
  const i=p.stage_order-1,r=byId.get(p.asset_id),key=p.phase+":"+p.stage_order;
  const expected=p.phase==="new-learning"?[id,"visuals",i,"approvedFlowchartSvg"]:p.phase==="i-do"?[id,"idoVisual","artworkStages",i]:[id,"wVisuals",0,"artworkStages",i];
  require(r&&!seen.has(r.asset_id)&&!slots.has(key)&&["new-learning","i-do","we-do"].includes(p.phase)&&Number.isInteger(i)&&i>=0&&i<4,"Unmatched static artwork");
  require(JSON.stringify(p.owner_pointer)===JSON.stringify(expected)&&r.phase===p.phase&&r.source_path==="lessons/j277/lesson-155/index.html"&&r.fingerprint_type==="rendered_markup"&&/^[0-9a-f]{64}$/.test(r.fingerprint),"Artwork identity changed");
  require(p.phase==="new-learning"?p.example_order===null&&r.asset_type==="static_svg":p.example_order===1&&r.example_order==="1"&&r.stage_order===String(p.stage_order)&&r.asset_type==="staged_svg","Artwork stage changed");
  if(p.phase==="new-learning")require(owner[id].visuals[i].focus===i&&owner[id].visuals[i].phase===p.phase,"New Learning slot changed");
  const svg=p.owner_pointer.reduce((v,k)=>v?.[k],owner);
  require(typeof svg==="string"&&svg.startsWith("<svg ")&&svg.endsWith("</svg>")&&svg.includes('aria-label="'+r.label+'"'),"Artwork source mismatch");
  seen.add(r.asset_id);slots.add(key);
  return {id:r.asset_id,phase:p.phase,stage:p.stage_order,label:r.label,source:path,pointer:p.owner_pointer,svg};
 });
 const runtime=placements.runtime[0];
 require(runtime.phase==="do-now"&&runtime.status==="review_only"&&runtime.question_id==="J277-L155-Q4"&&runtime.owner_ref?.path==="data/database/do_now.csv"&&runtime.owner_ref.record_id===runtime.question_id&&JSON.stringify(runtime.owner_ref.fields)===JSON.stringify(["question","worked_answer_json","source_refs_json"]),"Runtime reference changed");
 require(runtime.renderer_ref?.path==="assets/h446-lesson/h446-do-now-q34.js"&&runtime.renderer_ref.export==="replaceWorkedDoNow","Runtime renderer changed");
 require(retrieval.question_id===runtime.question_id&&retrieval.course===course&&retrieval.lesson_id===id&&retrieval.format==="worked_answer"&&retrieval.source_status==="reviewed_replacement_conditional","Runtime question changed");
 const worked=JSON.parse(retrieval.worked_answer_json),refs=JSON.parse(retrieval.source_refs_json);
 require(worked.presentation==="stepper"&&worked.steps.length===2&&worked.steps[0].blocks[0].type==="text"&&worked.steps[1].blocks[0].type==="code"&&worked.final.value===retrieval.answer&&Array.isArray(refs)&&refs.length,"Runtime worked answer changed");
 // A runtime capture may be present in an older inventory or absent in the
 // current inventory. If present it must match; do not invent a capture row.
 const capture=byId.get(runtime.asset_id);
 if(capture){require(capture.phase==="do-now"&&capture.asset_type==="interactive_stepper"&&!seen.has(capture.asset_id),"Runtime capture changed");seen.add(capture.asset_id);}
 require(seen.size===rows.length,"Unaccounted visual asset");
 return {artwork,runtime:{question_id:retrieval.question_id,source:runtime.owner_ref.path,question:retrieval.question,worked,refs},runtimeCapturePresent:!!capture};
}
export function resolvePrintExit(csv,owner){
 const rows=parseCurriculumCsv(csv,["course","lesson_id","status","summary_1","summary_2","summary_3","source_path"]).filter(r=>r.course==="J277"&&r.lesson_id==="155");
 require(rows.length===1&&rows[0].source_path==="lessons/j277/autumn2-155.json","Exit source identity changed");
 const row=rows[0],x=owner["155"]?.x;
 require(Array.isArray(x)&&x.length===2&&typeof x[0]==="string"&&x[0].trim()&&typeof x[1]==="boolean","Original Exit Ticket unavailable");
 // Explicit review-only reference: central exit_tickets.csv stores summaries,
 // not question/answer fields. Never relabel those summaries as actual questions.
 return {summary:[row.summary_1,row.summary_2,row.summary_3],status:row.status,question:x[0],answer:x[1]?"True":"False",source:row.source_path,pointer:["155","x"],fullyCentral:false};
}
export async function loadJ277PrintPilot(fetchSource){
 const read=async path=>{const r=await fetchSource("/"+path,{cache:"no-store"});require(r.ok,"Missing print source "+path);return r.text();};
 const curriculum=Object.fromEntries(await Promise.all(Object.keys(pilotCurriculumFields).map(async key=>[key,await read("data/database/"+key+".csv")])));
 const [inventory,placements,owner,exit,assessment]=await Promise.all([read("data/database/visual_assets.csv"),read("data/database/visual-placement-pilot.json"),read("lessons/j277/autumn2-155.json"),read("data/database/exit_tickets.csv"),loadPilotAssessment(fetchSource)]);
 const shared=resolvePilotDelivery(curriculum,"155","J277"),original=JSON.parse(owner);
 const visual=resolvePrintVisuals(inventory,JSON.parse(placements),original,shared.selected.retrieval[3]);
 return {course:"J277",lesson:"155",title:shared.selected.meta.hub_title,spec:shared.selected.meta.hub_spec_ref,status:"review_only",canPublish:false,
  retrieval:shared.selected.retrieval,objectives:shared.selected.objectives,knowledge:shared.selected.concepts,vocabulary:shared.selected.vocab,
  examples:shared.examples,visual,assessment:projectAssessment(assessment),exit:resolvePrintExit(exit,original),
  blockers:["Exit Ticket question and answer are still source-linked, not centrally owned.","Assessment placement and print visual use remain review-only.","Actual PDF layout and page count require validation."]};
}
export function chooseBookletLayout(attempts){
 for(const pages of [4,8]){
  const candidate=attempts.find(a=>a.requestedPages===pages);
  if(candidate&&candidate.actualPages===pages&&candidate.complete===true&&candidate.legible===true&&candidate.writingSpace===true&&Array.isArray(candidate.issues)&&candidate.issues.length===0)return candidate;
 }
 throw Error("No complete, legible four- or eight-page booklet; teacher review required");
}
