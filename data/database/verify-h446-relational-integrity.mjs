/* Relational integrity gate: no HTML rendering, no source rewrites. */
import assert from "node:assert/strict";
import {readFileSync,mkdirSync,writeFileSync} from "node:fs";
import {parseCurriculumCsv} from "./curriculum-csv.mjs";

const definitions={"lessons":[320,["lesson_id"]],"objectives":[903,["lesson_id","objective_order"]],"vocabulary":[1401,["lesson_id","term_order"]],"new_learning":[1378,["lesson_id","stage_order"]],"do_now":[1200,["question_id"]],"i_do":[1043,["lesson_id","example_order","stage_order"]],"we_do":[1066,["lesson_id","example_order","stage_order"]],"you_do":[1072,["record_id"]],"exit_tickets":[300,["lesson_id"]],"catchup":[1500,["lesson_id","stage_order"]],"visual_assets":[2368,["asset_id"]],"visual_assets_coverage":[2560,["lesson_id","phase"]]};
function audit(data,bank){
 const issues=[],note=(table,key,reason)=>issues.push({table,key,reason});
 const lessons=new Map(data.lessons.map(r=>[r.lesson_id,r])),keys={};
 const groups={};
 for(const [t,[expected,columns]] of Object.entries(definitions)){
  const rows=data[t],seen=new Set();keys[t]=seen;groups[t]=new Map();
  if(rows.length!==expected)note(t,"*","record count changed: "+rows.length+" / "+expected);
  for(const r of rows){
   const key=JSON.stringify(columns.map(k=>r[k]));
   if(seen.has(key))note(t,key,"duplicate primary key");seen.add(key);
   if(!lessons.has(r.lesson_id))note(t,key,"orphan lesson reference");
   if(!groups[t].has(r.lesson_id))groups[t].set(r.lesson_id,[]);
   groups[t].get(r.lesson_id).push(r);
  }
 }
 const taught=data.lessons.filter(r=>r.route_status!=="protected_nea"),mapped=taught.filter(r=>r.route_status==="mapped");
 const expectedRouteCounts={mapped:298,guided:2,protected_nea:20};
 for(const [status,count] of Object.entries(expectedRouteCounts))if(data.lessons.filter(r=>r.route_status===status).length!==count)note("lessons",status,"route status count changed");
 for(const r of data.lessons){
  for(const [field,reverse] of [["previous_taught_lesson_id","next_taught_lesson_id"],["next_taught_lesson_id","previous_taught_lesson_id"]]){
   if(!r[field])continue;
   const other=lessons.get(r[field]);
   if(!other||other[reverse]!==r.lesson_id||other.year_group!==r.year_group)note("lessons",r.lesson_id,"invalid reciprocal sequence "+field);
  }
 }
 const orders=(t,id,col)=>new Set((groups[t].get(id)||[]).map(r=>r[col]));
 const split=s=>String(s||"").split(";").map(x=>x.trim()).filter(Boolean);
 const refs=new Map(data.do_now.map(r=>[r.question_id,r]));
 for(const r of taught){
  const id=r.lesson_id;
  for(const t of ["objectives","vocabulary","new_learning","do_now","i_do","we_do","you_do","exit_tickets","catchup"])if(!(groups[t].get(id)||[]).length)note(t,id,"missing taught lesson group");
  for(const [t,col,want] of [["do_now","question_number",4],["catchup","stage_order",5]]){
   const o=orders(t,id,col);
   if(o.size!==want||Array.from({length:want},(_,i)=>String(i+1)).some(x=>!o.has(x)))note(t,id,"missing numbered stage");
  }
  if((groups.exit_tickets.get(id)||[])[0]?.next_lesson_id!==r.next_taught_lesson_id)note("exit_tickets",id,"next lesson mismatch");
 }
 let retrievalEdges=0,externalRetrievalRefs=0,selectedRefs=0,orderEdges=0;
 for(const q of data.do_now){
  if(q.question_id!=="H446-L"+q.lesson_id+"-Q"+q.question_number)note("do_now",q.question_id,"question ID mismatch");
  if(lessons.get(q.lesson_id)?.year_group!==q.year_group)note("do_now",q.question_id,"year group mismatch");
  let references;
  try{references=JSON.parse(q.source_refs_json||"[]");if(!Array.isArray(references))throw Error();}catch{note("do_now",q.question_id,"invalid retrieval reference array");continue;}
  for(const ref of references){const m=String(ref).match(/^L(\d{3})$/);if(m){retrievalEdges++;if(!lessons.has(m[1]))note("do_now",q.question_id,"unknown source lesson "+ref);}else externalRetrievalRefs++;}
 }
 for(const r of data.catchup){
  const id=r.lesson_id;
  for(const table of split(r.candidate_source_tables)){const name=table.replace(/\.csv$/,"");if(!Object.hasOwn(data,name))note("catchup",id,"unknown candidate table "+table);}
  for(const ref of split(r.preview_question_refs)){selectedRefs++;if(refs.get(ref)?.lesson_id!==id)note("catchup",id,"unknown/mismatched question ref "+ref);}
  for(const [field,t,col] of [["preview_objective_orders","objectives","objective_order"],["preview_knowledge_orders","new_learning","stage_order"],["preview_vocabulary_pool_orders","vocabulary","term_order"]]){
   const available=orders(t,id,col);
   for(const order of split(r[field])){orderEdges++;if(!available.has(order))note("catchup",id,"unknown "+field+" "+order);}
  }
  for(const [field,t,col,pattern] of [["authored_exact_knowledge_map","new_learning","stage_order",/^(1\.\d+)=(\d+)$/],["authored_exact_vocabulary_map","vocabulary","term_order",/^(1\.\d+\.\d+)=(\d+)$/]]){
   const available=orders(t,id,col);
   for(const link of split(r[field])){orderEdges++;const m=link.match(pattern);if(!m||!available.has(m[2]))note("catchup",id,"invalid authored link "+link);}
  }
 }
 const phaseCoverage=new Set(data.visual_assets_coverage.map(r=>r.lesson_id+":"+r.phase));
 for(const r of data.visual_assets)if(!phaseCoverage.has(r.lesson_id+":"+r.phase))note("visual_assets",r.asset_id,"orphan visual phase");
 const bankIds=new Set();
 for(const r of bank){
  if(!r.rhs_question_id||bankIds.has(r.rhs_question_id))note("exam_bank",r.rhs_question_id,"duplicate or missing ID");
  bankIds.add(r.rhs_question_id);
  if(!r.model_student_answer?.trim())note("exam_bank",r.rhs_question_id,"missing stored model answer");
  if(!Number.isInteger(Number(r.marks))||Number(r.marks)<1)note("exam_bank",r.rhs_question_id,"invalid marks");
 }
 if(bank.length!==410)note("exam_bank","*","bank count changed");
 const inventory=Object.fromEntries(Object.entries(data).map(([t,rows])=>[t,{records:rows.length,lessonGroups:groups[t].size}]));
 const review={vocabularyMissingRecall:data.vocabulary.filter(r=>r.term&&r.definition&&!r.retrieval_prompt).map(r=>({id:r.lesson_id,order:r.term_order})),assessmentPlacementStatus:data.you_do.reduce((a,r)=>(a[r.mapping_status]=(a[r.mapping_status]||0)+1,a),{}),doNowSpecMappingStatus:data.do_now.reduce((a,r)=>(a[r.specification_status]=(a[r.specification_status]||0)+1,a),{}),catchupReviewStatus:data.catchup.reduce((a,r)=>(a[r.review_status]=(a[r.review_status]||0)+1,a),{})};
 return {inventory,bankCount:bank.length,relationships:{lessonForeignKeys:Object.values(data).reduce((n,r)=>n+r.length,0)-data.lessons.length,retrievalLessonEdges:retrievalEdges,externalRetrievalRefs,catchupQuestionEdges:selectedRefs,catchupOrderEdges:orderEdges},issues,review};
}

const read=p=>readFileSync(new URL("../../"+p,import.meta.url),"utf8");
const data=Object.fromEntries(Object.entries(definitions).map(([t,[,columns]])=>[t,parseCurriculumCsv(read("data/database/"+t+".csv"),["course","lesson_id",...columns]).filter(r=>r.course==="H446")]));
const bank=parseCurriculumCsv(read("data/exam-questions/h446-rhs-practice-drafts.csv"),["rhs_question_id","model_student_answer","marks"]);
const report=audit(data,bank);
mkdirSync("qa-output/h446-database-integrity",{recursive:true});
writeFileSync("qa-output/h446-database-integrity/report.json",JSON.stringify(report,null,2)+"\n");
console.log("H446_DATABASE_INTEGRITY "+JSON.stringify({inventory:report.inventory,bankCount:report.bankCount,relationships:report.relationships,issues:report.issues,review:{...report.review,vocabularyMissingRecall:report.review.vocabularyMissingRecall.length}}));
assert.deepEqual(report.issues,[],"Resolve relational integrity defects without rewriting teaching content");
