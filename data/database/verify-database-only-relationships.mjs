/* Offline database relationship audit. No teaching content copies or rendering. */
import {readFileSync,mkdirSync,writeFileSync} from "node:fs";
import assert from "node:assert/strict";
import {parseCurriculumCsv} from "./curriculum-csv.mjs";
const keys={lessons:["course","lesson_id"],objectives:["course","lesson_id","objective_order"],vocabulary:["course","lesson_id","term_order"],new_learning:["course","lesson_id","stage_order"],do_now:["question_id"],i_do:["course","lesson_id","example_order","stage_order"],we_do:["course","lesson_id","example_order","stage_order"],you_do:["record_id"],exit_tickets:["course","lesson_id"],catchup:["course","lesson_id","stage_order"],visual_assets:["asset_id"],visual_assets_coverage:["course","lesson_id","phase"],specification_vocabulary:["vocabulary_id"]};
const read=p=>readFileSync(new URL("../../"+p,import.meta.url),"utf8");
const json=p=>JSON.parse(read(p));
const data=Object.fromEntries(Object.keys(keys).map(t=>[t,parseCurriculumCsv(read("data/database/"+t+".csv"),["course",...keys[t]])]));
const courses=["J277","H446"],key=(...v)=>JSON.stringify(v),norm=s=>String(s??"").normalize("NFKC").replace(/\s+/g," ").trim().toLowerCase(),split=s=>String(s??"").split(";").map(s=>s.trim()).filter(Boolean);
const ref=(t,r)=>({table:t,key:keys[t].map(k=>r[k])});
const defects=[],exceptions=[],indices={},groups={};
const issue=(table,record,reason)=>defects.push({table,record,reason});
for(const [t,cols] of Object.entries(keys)){
 indices[t]=new Map();groups[t]=new Map();
 for(const r of data[t]){
  const k=key(...cols.map(c=>r[c]));
  if(!courses.includes(r.course))issue(t,k,"Unknown course");
  if(cols.some(c=>!r[c])){
   if(["objectives","vocabulary"].includes(t)&&r.status==="protected_guided"&&r.course&&r.lesson_id)exceptions.push({type:"protected_guided_placeholder",record:ref(t,r)});
   else issue(t,k,"Empty key");
  }
  if(indices[t].has(k))issue(t,k,"Duplicate key");
  indices[t].set(k,r);
  if(r.lesson_id){const l=key(r.course,r.lesson_id);if(!groups[t].has(l))groups[t].set(l,[]);groups[t].get(l).push(r);}
 }
}
const lookup=(t,...v)=>indices[t].get(key(...v)),rows=(t,l)=>groups[t].get(key(l.course,l.lesson_id))||[];
let foreignKeys=0;
for(const [t,rs] of Object.entries(data))if(!["lessons","specification_vocabulary"].includes(t))for(const r of rs){foreignKeys++;if(!lookup("lessons",r.course,r.lesson_id))issue(t,ref(t,r).key,"Orphan lesson");}
const dict=new Map(),relationships=[],assessment=[];
for(const r of data.specification_vocabulary)for(const name of [r.term,...split(r.aliases)])if(norm(name)){
 const k=key(r.course,norm(name));if(!dict.has(k))dict.set(k,new Map());dict.get(k).set(r.vocabulary_id,r);
}
const counts={foreignKeys,retrievalEdges:0,catchupEdges:0,visualStageCandidates:0,visualPhaseOnly:0,objectiveTermCandidates:0,exactDictionaryCandidates:0,ambiguousDictionaryTerms:0,unmatchedDictionaryTerms:0};
const wordMatch=(v,t)=>!!norm(t)&&new RegExp("(^|[^\\p{L}\\p{N}_])"+norm(t).replace(/[.*+?^$\{\}()|[\]\\]/g,"\\$&")+"($|[^\\p{L}\\p{N}_])","u").test(norm(v));
for(const l of data.lessons){
 const c=l.course,id=l.lesson_id,record={lesson:ref("lessons",l),route_status:l.route_status,children:{},edges:[]};
 for(const t of Object.keys(keys).filter(t=>!["lessons","specification_vocabulary"].includes(t)))record.children[t]=rows(t,l).map(r=>ref(t,r).key);
 const edge=(s,r,t,target,evidence,status)=>record.edges.push({source:ref(s,r),target:ref(t,target),evidence,status});
 if(l.route_status!=="protected_nea"){
  for(const t of ["objectives","vocabulary","new_learning","do_now","i_do","we_do","you_do","exit_tickets","catchup"])if(!record.children[t].length)issue(t,[c,id],"Missing lesson group");
  for(const [t,col,n] of [["do_now","question_number",4],["catchup","stage_order",5]])if(rows(t,l).length!==n||Array.from({length:n},(_,i)=>String(i+1)).some(v=>!rows(t,l).some(r=>r[col]===v)))issue(t,[c,id],"Numbered stages missing");
  const e=rows("exit_tickets",l)[0];if(e&&e.next_lesson_id!==l.next_taught_lesson_id)exceptions.push({type:"exit_sequence_review",course:c,id});
 }
 for(const [field,other] of [["previous_taught_lesson_id","next_taught_lesson_id"],["next_taught_lesson_id","previous_taught_lesson_id"]])if(l[field]){
  const n=lookup("lessons",c,l[field]);if(!n||n[other]!==id||n.year_group!==l.year_group)issue("lessons",[c,id],"Invalid reciprocal sequence "+field);
 }
 for(const r of rows("vocabulary",l)){
  if(!r.term||!r.definition){exceptions.push({type:"protected_or_incomplete_vocabulary",record:ref("vocabulary",r)});continue;}
  const matches=[...(dict.get(key(c,norm(r.term)))?.values()||[])];
  if(matches.length===1){counts.exactDictionaryCandidates++;edge("vocabulary",r,"specification_vocabulary",matches[0],"unique_exact_term_or_alias","lexical_candidate_not_semantic_approval");}
  else{counts[matches.length?"ambiguousDictionaryTerms":"unmatchedDictionaryTerms"]++;exceptions.push({type:matches.length?"ambiguous_dictionary_term":"no_exact_dictionary_term",record:ref("vocabulary",r),candidates:matches.map(m=>m.vocabulary_id)});}
  if(!r.retrieval_prompt)exceptions.push({type:"no_stored_retrieval_prompt",record:ref("vocabulary",r)});
  for(const o of rows("objectives",l))if(wordMatch(o.objective_text,r.term)){counts.objectiveTermCandidates++;edge("objectives",o,"vocabulary",r,"literal_term_mention","candidate_not_approved_teaching_requirement");}
 }
 for(const q of rows("do_now",l)){
  if(q.question_id!==c+"-L"+id+"-Q"+q.question_number||q.year_group!==l.year_group)issue("do_now",q.question_id,"Invalid identity or year");
  let refs;try{refs=JSON.parse(q.source_refs_json||"[]");if(!Array.isArray(refs))throw Error();}catch{issue("do_now",q.question_id,"Invalid retrieval references");continue;}
  for(const token of refs){const m=String(token).match(/^L(\d{3})$/);if(m){const target=lookup("lessons",c,m[1]);if(!target)issue("do_now",q.question_id,"Unknown source lesson "+token);else{counts.retrievalEdges++;edge("do_now",q,"lessons",target,"stored_source_ref","explicit");}}else exceptions.push({type:"external_or_prior_learning_retrieval_ref",question:q.question_id,ref:token});}
 }
 for(const r of rows("catchup",l)){
  const link=(t,target,evidence)=>{if(!target)issue("catchup",[c,id,r.stage_order],"Unresolved "+evidence);else{counts.catchupEdges++;edge("catchup",r,t,target,evidence,"explicit");}};
  for(const t of split(r.candidate_source_tables))if(!Object.hasOwn(keys,t.replace(/\.csv$/,"")))issue("catchup",[c,id],"Unknown table "+t);
  for(const qid of split(r.preview_question_refs)){const q=lookup("do_now",qid);link("do_now",q?.course===c&&q.lesson_id===id?q:null,"stored_question_ref:"+qid);}
  for(const [field,t,col] of [["preview_objective_orders","objectives","objective_order"],["preview_knowledge_orders","new_learning","stage_order"],["preview_vocabulary_pool_orders","vocabulary","term_order"]])for(const v of split(r[field]))link(t,rows(t,l).find(x=>x[col]===v),"stored_order:"+field+":"+v);
  for(const [field,t,col,pattern] of [["authored_exact_knowledge_map","new_learning","stage_order",/^(1\.\d+)=(\d+)$/],["authored_exact_vocabulary_map","vocabulary","term_order",/^(1\.\d+\.\d+)=(\d+)$/]])for(const v of split(r[field])){const m=v.match(pattern);link(t,m&&rows(t,l).find(x=>x[col]===m[2]),"stored_authored_map:"+field+":"+v);}
 }
 for(const r of rows("visual_assets",l)){
  const phase=lookup("visual_assets_coverage",c,id,r.phase);if(!phase){issue("visual_assets",r.asset_id,"No phase coverage");continue;}
  let stage=null,t=null;
  if(["i-do","we-do"].includes(r.phase)&&Number(r.example_order)>0&&Number(r.stage_order)>0){t=r.phase.replace("-","_");stage=lookup(t,c,id,r.example_order,r.stage_order);}
  else if(r.phase==="new-learning"&&Number(r.stage_order)>0){t="new_learning";stage=lookup(t,c,id,r.stage_order);}
  if(stage){counts.visualStageCandidates++;edge("visual_assets",r,t,stage,"captured_stage_coordinate","candidate_owner_not_verified");}
  else{counts.visualPhaseOnly++;edge("visual_assets",r,"visual_assets_coverage",phase,"captured_phase_only","retain_existing_owner");}
 }
 relationships.push(record);
}
const points=json("data/exam-questions/exam-feedback-pilot.json"),bands=json("data/exam-questions/banded-response-preview.json"),alts=json("data/exam-questions/alternative-programming-solutions.json");
for(const c of courses){
 const path="data/exam-questions/"+c.toLowerCase()+"-rhs-practice-drafts.csv",bank=parseCurriculumCsv(read(path),["rhs_question_id","model_student_answer","marks"]),seen=new Set();
 for(const r of bank){
  const id=r.rhs_question_id;
  if(!id||seen.has(id)||!id.startsWith("RHS-"+c+"-"))issue("exam_bank",id,"Duplicate or invalid ID");seen.add(id);
  if(!r.model_student_answer?.trim())issue("exam_bank",id,"Missing model answer");
  if(!Number.isInteger(Number(r.marks))||Number(r.marks)<1)issue("exam_bank",id,"Invalid marks");
  if(points[id]&&bands[id])issue("exam_bank",id,"Conflicting point/band config");
  assessment.push({course:c,question_id:id,bank_path:path,marking:points[id]?"point":bands[id]?"banded":"unclassified",annotation_path:points[id]?"data/exam-questions/exam-feedback-pilot.json":bands[id]?"data/exam-questions/banded-response-preview.json":null,alternative_path:alts[id]?"data/exam-questions/alternative-programming-solutions.json":null,status:"stored_relationship_not_moderation"});
  if(!points[id]&&!bands[id])exceptions.push({type:"marking_annotation_review",question:id});
 }
}
const allQuestions=new Set(assessment.map(r=>r.question_id));
for(const [name,rs] of [["points",points],["bands",bands],["alternatives",alts]])for(const id of Object.keys(rs))if(/^RHS-(J277|H446)-/.test(id)&&!allQuestions.has(id))issue(name,id,"Orphan annotation");
const inventory=Object.fromEntries(Object.entries(data).map(([t,rs])=>[t,Object.fromEntries(courses.map(c=>[c,rs.filter(r=>r.course===c).length]))]));
const summary={inventory,...counts,assessment:Object.fromEntries(courses.map(c=>[c,assessment.filter(r=>r.course===c).reduce((a,r)=>(a[r.marking]=(a[r.marking]||0)+1,a),{})])),exceptions:exceptions.reduce((a,r)=>(a[r.type]=(a[r.type]||0)+1,a),{}),defects:defects.length};
mkdirSync("qa-output/central-database-only",{recursive:true});
writeFileSync("qa-output/central-database-only/relationship-report.json",JSON.stringify({summary,defects,exceptions,relationships,assessment},null,2)+"\n");
console.log("CENTRAL_DATABASE_RECONCILIATION "+JSON.stringify({summary,defects}));
assert.deepEqual(defects,[],"Structural defects require review; do not change presentation");
