import {approvedOriginalQuestions} from "../../assets/rhs-youdo/h446-lesson-prose-preview.mjs";
/* Read-only placement reconciliation; no delivery or ownership changes. */
const clone=v=>JSON.parse(JSON.stringify(v));
function freeze(v){if(v&&typeof v==="object"&&!Object.isFrozen(v)){Object.values(v).forEach(freeze);Object.freeze(v);}return v;}
function source(s){if(!s?.path||!/^[0-9a-f]{40}$/.test(s.sha||""))throw Error("Invalid source snapshot");return {path:s.path,sha:s.sha};}
function check(ok,msg){if(!ok)throw Error(msg);}
const key=(...v)=>JSON.stringify(v);
function literal(t,re){const m=t.match(re);check(m,"Controller contract changed");return JSON.parse(m[1]);}
export function parseInventory(text){
 const rows=[];let row=[],cell="",quoted=false;
 for(let i=0;i<text.length;i++){const c=text[i];if(c==='"'){if(quoted&&text[i+1]==='"'){cell+='"';i++;}else quoted=!quoted;}
 else if(!quoted&&c===','){row.push(cell);cell="";}
 else if(!quoted&&(c==='\n'||c==='\r')){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell);if(row.some(Boolean))rows.push(row);row=[];cell="";}else cell+=c;}
 check(!quoted,"Unclosed CSV quote");if(row.length||cell){row.push(cell);rows.push(row);}
 const h=rows.shift();check(h&&new Set(h).size===h.length,"Invalid CSV header");
 return rows.map(r=>{check(r.length===h.length,"Invalid CSV row");return Object.fromEntries(h.map((k,i)=>[k,r[i]]));});
}
export function extractExistingPlacements({j277Map,j277Controller,h446Controller,inventory}){
 const jm=source(j277Map),jc=source(j277Controller),hc=source(h446Controller),ic=source(inventory);
 const map=JSON.parse(j277Map.text),jt=j277Controller.text,ht=h446Controller.text;
 const allowed=literal(jt,/var allowlist=(\[[^\n]+\]);/), policy=map.year11_additional_practice_policy;
 const historical=policy.enabled_teacher_preview_lessons,protectedIds=policy.protected_lesson_ids;
 check(new Set(allowed).size===allowed.length&&!allowed.some(id=>protectedIds.includes(id))&&jt.includes('host.dataset.rhsYoudoTrial!=="true"')&&jt.includes('rolling.querySelectorAll(":scope > .rhs-y-stage").length!==7'),"J277 controller guard changed");
 const links=[],fallbacks=[],seen=new Set();
 for(const l of map.lessons){
  const id=l.lesson_id;check(!seen.has(id)&&l.teacher_approved===false&&l.published_bank_override_enabled===false,"J277 approval or identity changed");seen.add(id);
  const earlier=l.exam_questions,additional=l.additional_exam_practice??[],slots=l.presentation_slots??[];
  const candidates=slots.filter(s=>s.kind==="rhs_bank_candidate");
  check(candidates.length===earlier.length&&earlier.every(q=>candidates.some(s=>s.slot===q.slot&&s.rhs_question_id===q.rhs_question_id)),"Candidate slot mismatch");
  for(const s of slots){if(s.kind==="existing_lesson_fallback")fallbacks.push({course_id:"J277",lesson_id:id,source_record:clone(s),source:jm});else check(s.kind==="rhs_bank_candidate","Unknown slot");}
  check(allowed.includes(id)===Boolean(additional.length),"J277 map/controller mismatch");
  for(const [variant,rows] of [["earlier_candidate",earlier],["year11_additional",additional]])for(const [i,q] of rows.entries()){
   check(q.editorial_status==="candidate_pending_final_approval","Candidate status changed");
   const order=variant==="earlier_candidate"?q.slot:i+1;
   links.push({course_id:"J277",lesson_id:id,question_id:q.rhs_question_id,marks:q.marks,phase:"you_do",variant,selector:String(order),order,state:"candidate",source:jm,source_record:clone(q),teacher_approved:false,published_override_enabled:false,historical_preview_listed:variant==="year11_additional"&&historical.includes(id),controller_eligibility:variant==="year11_additional"?{source:jc,mode:"conditional_on_existing_host_and_seven_stages",query_flag_required:false}:null});
  }
 }
 check(allowed.every(id=>seen.has(id))&&historical.every(id=>allowed.includes(id)),"Unknown J277 preview lesson");
 const mappings=literal(ht,/const pointPreviewMappings=(\{[\s\S]*?\n  \});/);
 check(ht.includes('pointPreviewLesson==="181"&&new URLSearchParams(location.search).get("student-answer")==="1"')&&ht.includes('get("exam-feedback")==="1"')&&ht.includes('cards.length!==1||configs[id]?.format!=="prose"'),"H446 preview guard changed");
 function h(lesson_id,question_id,marks,variant,extra={}){links.push({course_id:"H446",lesson_id,question_id,marks,phase:"you_do",variant,selector:question_id,order:null,state:"existing_opt_in_preview",source:hc,...extra});}
 for(const [lesson,rows] of Object.entries(mappings))for(const [id,marks,legacyRule] of rows)h(lesson,id,marks,"point_preview",{source_record:legacyRule===undefined?[id,marks]:[id,marks,legacyRule],legacy_rule:legacyRule??null,controller_eligibility:{source:hc,query_flag:"exam-feedback=1",excludes_flag:lesson==="181"?"student-answer=1":null}});
 check(ht.includes('const id="RHS-H446-014",marks=9;')&&ht.includes('lesson-270\\/'),"Banded pilot changed");
 h("270","RHS-H446-014",9,"banded_preview",{controller_eligibility:{source:hc,query_flag:"exam-feedback=1"}});
 const pilots=ht.match(/const expected=new Map\(tracePilot\?(\[.*?\]):tablePilot\?(\[.*?\]):(\[.*?\])\);/);
 check(pilots&&ht.includes('get("student-answer")==="1"'),"Student pilot changed");
 for(const [lesson,rows,format] of [["182",JSON.parse(pilots[1]),"recursion-trace"],["185",JSON.parse(pilots[2]),"table"],["181",JSON.parse(pilots[3]),"prose"]])for(const [id,marks] of rows)h(lesson,id,marks,"student_answer_preview",{controller_eligibility:{source:hc,query_flag:"student-answer=1",format}});
 check(ht.includes('["053","070"].includes(pointPreviewLesson)')&&ht.includes('module.previewLessonProse(root,pointPreviewLesson)'),"Original pilot changed");
 for(const lesson of ["070","053"])for(const q of approvedOriginalQuestions(lesson)){
  h(lesson,q.id,q.marks,"original_lesson_preview",{order:Number(q.stage),original_record_id:q.id,capture_source:ic,controller_eligibility:{source:hc,query_flag:"exam-feedback=1",requires:"year12_shared"}});
 }
 return {links,fallbacks,allowed,historical,protectedIds};
}
export function createPlacementIndex({model,lessons,inventory,links,fallbacks=[]}){
 const ls=source(lessons),inv=source(inventory),lessonMap=new Map(),records=new Map(),placements=new Map(),linked=new Set();
 for(const r of parseInventory(lessons.text)){const k=key(r.course,r.lesson_id);check(r.course&&/^\d{3}$/.test(r.lesson_id)&&!lessonMap.has(k),"Invalid or duplicate lesson");lessonMap.set(k,r);}
 for(const r of parseInventory(inventory.text)){check(r.record_id&&!records.has(r.record_id)&&lessonMap.has(key(r.course,r.lesson_id)),"Invalid inventory identity or orphan lesson");records.set(r.record_id,r);}
 for(const l of links){
  source(l.source);const e=model.getQuestion(l.question_id);
  check(lessonMap.has(key(l.course_id,l.lesson_id))&&e&&e.question.course_id===l.course_id&&e.version.max_marks===l.marks,"Invalid placement reference or tariff: "+l.question_id);
  check(l.phase&&l.variant&&l.selector&&["candidate","existing_opt_in_preview"].includes(l.state),"Invalid placement state");
  check(l.state!=="candidate"||(l.teacher_approved===false&&l.published_override_enabled===false),"Candidate approval changed");
  if(l.source_record?.ocr_reference)check(l.source_record.ocr_reference===e.renderer_record.ocr_reference,"Candidate provenance mismatch");
  if(l.variant==="point_preview")check(e.marking_scheme.scheme_type==="point"&&e.answers[0].annotation.config.format==="prose","Point scheme mismatch");
  if(l.variant==="banded_preview")check(e.marking_scheme.scheme_type==="banded","Banded scheme mismatch");
  if(l.variant==="student_answer_preview"){const f=l.controller_eligibility.format;check(e.renderer_record.visual_status===(f==="recursion-trace"?"requires_original_recursion_trace_grid":f==="table"?"requires_original_table_layout_and_projector_review":"not_required"),"Student layout mismatch");}
  if(l.original_record_id){const r=records.get(l.original_record_id);check(r&&r.course===l.course_id&&r.lesson_id===l.lesson_id&&r.record_id===l.question_id&&r.record_type==="exam_question"&&r.question_text===e.version.prompt&&r.marks_label===l.marks+" MARKS"&&e.question.origin_kind==="original_teaching_question"&&e.original_lesson_id===l.lesson_id,"Original link mismatch");linked.add(r.record_id);}
  const id=key(l.course_id,l.lesson_id,l.phase,l.variant,l.selector);
  check(!placements.has(id),"Duplicate placement slot");
  placements.set(id,freeze(clone({...l,placement_id:id,version_id:e.version.version_id,question_fingerprint:e.version.fingerprint,lesson_source:ls,release_state:"not_assessed_by_adapter"})));
 }
 const fallbackList=fallbacks.map(f=>{source(f.source);check(lessonMap.has(key(f.course_id,f.lesson_id)),"Orphan fallback");return freeze(clone(f));});
 const statuses=[...records.values()].map(r=>freeze({record_id:r.record_id,course_id:r.course,lesson_id:r.lesson_id,record_type:r.record_type,status:linked.has(r.record_id)?"explicit_original_link":r.record_type==="exam_question"?"unresolved_inventory_occurrence":"outside_exam_question_scope",source:inv}));
 return Object.freeze({getPlacement:id=>placements.get(id)??null,listPlacements:(course,lesson)=>Object.freeze([...placements.values()].filter(l=>(course===undefined||l.course_id===course)&&(lesson===undefined||l.lesson_id===lesson))),listInventory:()=>Object.freeze(statuses.slice()),listFallbacks:()=>Object.freeze(fallbackList.slice()),lessonCount:lessonMap.size});
}
