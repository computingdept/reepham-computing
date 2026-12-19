/* L032 exact preflight. Existing owner relationships, not release approval. */
import {parseCurriculumCsv} from "./curriculum-csv.mjs";
import {sharedCurriculumReferences} from "./shared-curriculum-read-model.mjs";
const require=(ok,msg)=>{if(!ok)throw Error(msg);};
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function reconcileL032({sources,owner,q34,assessment,codeMaster,skillsSource,lessonLoader,visualInventory,youDoInventory}){
 const id="032",course="J277",data=owner[id],shared=sharedCurriculumReferences(sources,id,course),selected=shared.selected;
 require(data&&eq(selected.objectives,data.o)&&eq(selected.concepts,data.c)&&eq(selected.vocab,data.v),"Core content differs from authored source");
 const rows=parseCurriculumCsv(sources.i_do,["course","lesson_id","example_order","stage_order","prompt","stage_text","reference_code","stage_code","example_kind","authoring_source_paths"]).filter(r=>r.course===course&&r.lesson_id===id).sort((a,b)=>Number(a.stage_order)-Number(b.stage_order));
 require(rows.length===4&&rows.every((r,i)=>r.example_order==="1"&&r.stage_order===String(i+1)&&r.example_kind==="model"&&r.prompt===data.m.title+data.m.q&&r.stage_text===data.m.headings[i]+data.m.st[i]&&eq(JSON.parse(r.authoring_source_paths),["lessons/j277/autumn2-032.json"])&&!JSON.parse(r.reference_code).length&&!JSON.parse(r.stage_code).length),"I Do capture/owner mismatch");
 const retrieval=selected.retrieval.slice(2).map((r,i)=>{
  const source=q34.lessons[id]["q"+(i+3)],worked=JSON.parse(r.worked_answer_json);
  require(r.question_id==="J277-L032-Q"+(i+3)&&r.format==="worked_answer"&&r.source_status==="reviewed_replacement_conditional"&&r.question===source.replacement.question&&eq(worked,source.replacement.worked)&&eq(JSON.parse(r.source_refs_json),source.sourceRefs),"Reviewed Q3/Q4 owner differs");
  return {id:r.question_id,question:r.question,answer:r.answer,worked,sourceRefs:source.sourceRefs,renderer:"assets/h446-lesson/h446-do-now-q34.js"};
 });
 require(eq(retrieval.map(r=>r.worked.steps.map(s=>s.blocks.map(b=>b.type))),[[["simple-diagram"],["simple-diagram"]],[["comparison-table","text"],["network-process","comparison-table"]]]),"Unreviewed worked format");
 const w=parseCurriculumCsv(sources.we_do,["course","lesson_id","example_kind","example_order","stage_order"]).filter(r=>r.course===course&&r.lesson_id===id);
 require(w.length===4&&w.every(r=>r.example_kind==="skills_builder")&&skillsSource.includes('"p1:security:firewalls"')&&lessonLoader.includes('"032":{"id":"p1:security","title":"Cybersecurity Investigator","url":"/exercise/paper1/?skill=security","variant":"firewalls"}')&&data.w.length===3,"Distinct We Do owner requires review");
 const a=assessment.lessons.filter(r=>r.lesson_id===id);
 require(a.length===1&&a[0].mapping_status==="unmapped"&&!a[0].teacher_approved&&!a[0].published_bank_override_enabled&&a[0].exam_questions.length===0,"Assessment placement changed");
 const code=codeMaster.lessons[id];
 require(code?.lesson===id&&code.language==="OCR ERL"&&code.task&&code.starter&&code.model&&code.expected,"Code First owner missing");
 const yd=parseCurriculumCsv(youDoInventory,["course","lesson_id","record_id","record_type","question_text","marks_label"]).filter(r=>r.course===course&&r.lesson_id===id);
 require(yd.length===5&&yd[0].record_type==="code_first_stage"&&eq(yd.slice(1).map(r=>r.marks_label),["3 MARKS","2 MARKS","4 MARKS","6 MARKS"]),"You Do capture changed");
 const vis=parseCurriculumCsv(visualInventory,["course","lesson_id","asset_id","asset_type","phase","label"]).filter(r=>r.course===course&&r.lesson_id===id);
 require(vis.length===10&&vis.filter(r=>r.asset_type==="interactive_stepper").length===2&&data.visuals.length===4&&data.idoVisual.layout&&data.examVisuals.filter(Boolean).length===2,"Visual inventory changed");
 return {course,lesson_id:id,status:"preflight_only",core:shared.references,iDo:{owner:"lessons/j277/autumn2-032.json",pointer:["032","m"],stages:rows.length},retrieval,weDo:{classroom:{path:"assets/j277/we-do-skills.js",key:"p1:security:firewalls"},learn:{path:"lessons/j277/autumn2-032.json",pointer:["032","w",0]}},assessment:{codeOwner:"lessons/j277/code-first-master-20261021.json#032",authoredCaptureIds:yd.slice(1).map(r=>r.record_id),bankPlacement:"unmapped"},visuals:{occurrences:vis.length,ownerKind:"generated_diagram_specs_and_runtime",status:"requires_explicit_placement_links"},activation:false};
}
