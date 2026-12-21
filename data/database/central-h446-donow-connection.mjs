/* Structured question payloads from the central CSV, not a new renderer.
   source_record_json is the complete existing delivery contract; the flat
   summary fields are projections, not independent editable answer sources. */
import {parseCurriculumCsv} from "./curriculum-csv.mjs";
const need=(ok,msg)=>{if(!ok)throw Error(msg);};
// These are projections of one canonical structured record, never separately
// authored answers. The legacy snapshot owns the protected authored fallback.
const projectionFields=["question","answer","explanation","correction","correct_option","options_json","question_code","question_resources_json","worked_answer_json","source_refs_json"];
const json=v=>v==null?"":JSON.stringify(v);
export function projectH446DoNowRecord(row,record){
 need(row.course==="H446","H446 projection only");
 const n=Number(row.question_number),p=record.replacement;
 const out=Object.fromEntries(projectionFields.map(k=>[k,""]));
 if(n===1){
  Object.assign(out,{question:"True or false? "+record.statement,answer:record.correct?"True":"False",explanation:record.explanation,correction:record.correction??"",source_refs_json:json(record.sourceRefs)});
 }else if(n===2){
  Object.assign(out,{question:record.question,answer:record.options[record.correctIndex],explanation:record.explanation,correct_option:"ABCD"[record.correctIndex],options_json:json(record.options),source_refs_json:json([record.taughtIn])});
 }else if(n===3||n===4){
  out.source_refs_json=json(record.sourceRefs??[record.priorStage]);
  if(row.format==="authored_fallback"){
   need(!p,"Authored fallback cannot be replaced by a projection edit");
   const original=JSON.parse(row.legacy_record_json);
   Object.assign(out,{question:original.originalQuestion,answer:original.originalAnswer,explanation:original.originalExplanation??""});
  }else{
   need(p&&typeof p.question==="string","Missing reviewed replacement");
   Object.assign(out,{question:p.question,answer:p.worked?.final?.value??p.answer??"",explanation:p.worked?.final?.note??p.explanation??"",question_code:p.questionCode??"",question_resources_json:json(p.questionResources),worked_answer_json:json(p.worked)});
  }
 }else throw Error("Invalid question number");
 need(Object.values(out).every(v=>typeof v==="string"),"Invalid question projection");
 return out;
}
// The authoring operation returns ONE complete row. Preserve the owner and
// capture metadata, then serialize the CSV atomically in the calling editor.
export function synchronizeH446DoNowRecord(row,record){
 return {...row,...projectH446DoNowRecord(row,record),source_record_json:JSON.stringify(record)};
}
export function h446DoNowBanks(csv,id){
 need(/^\d{3}$/.test(id)&&!(Number(id)>=161&&Number(id)<=180)&&!["036","037"].includes(id),"Protected or invalid route");
 const rows=parseCurriculumCsv(csv,["course","lesson_id","question_id","question_number","source_status","format","source_record_json","source_path","legacy_record_json",...projectionFields]).filter(r=>r.course==="H446"&&r.lesson_id===id);
 need(rows.length===4,"Expected exactly four records");
 const records=[],connected=[],authored=[];
 for(let n=1;n<=4;n++){
  const r=rows.find(r=>r.question_number===String(n));
  const path=n===1?"data/do-now/q1-published/h446.json":n===2?"data/do-now/q2-published/h446.json":"data/do-now/h446-q34-sources.json";
  need(r&&r.question_id==="H446-L"+id+"-Q"+n&&r.source_path===path&&r.source_record_json,"Question identity changed Q"+n);
  const x=JSON.parse(r.source_record_json);
  need(x&&typeof x==="object"&&!Array.isArray(x),"Invalid question source Q"+n);
  if(n===1)need(r.source_status==="published_bank"&&r.format==="true_false"&&x.id===r.question_id&&typeof x.statement==="string"&&typeof x.correct==="boolean"&&x.explanation&&(!x.correct?x.correction:true),"Invalid Q1");
  if(n===2)need(r.source_status==="published_bank"&&r.format==="mcq"&&typeof x.question==="string"&&Array.isArray(x.options)&&x.options.length===4&&new Set(x.options).size===4&&Number.isInteger(x.correctIndex)&&x.correctIndex>=0&&x.correctIndex<4&&x.explanation,"Invalid Q2");
  if(n>=3){
   need(x.priorStage==="GCSE"||Array.isArray(x.sourceRefs)&&x.sourceRefs.length,"Missing retrieval provenance");
   if(r.format==="authored_fallback"){
    need(!x.replacement&&r.source_status==="authored_snapshot_conditional","Authored fallback changed");authored.push(r.question_id);
   }else{
    need(r.source_status==="reviewed_replacement_conditional"&&x.replacement&&typeof x.replacement.question==="string","Invalid reviewed replacement");
   }
  }
  const projected=projectH446DoNowRecord(r,x);
  for(const field of projectionFields)need(r[field]===projected[field],"Stale Do Now projection "+r.question_id+" "+field);
  records.push(x);connected.push(r.question_id);
 }
 return {connected,authored,banks:{q1:{course:"h446",status:"published",lessons:{[id]:records[0]}},q2:{course:"h446",status:"published",lessons:{[id]:records[1]}},q34:{course:"h446",status:"reviewed",lessons:{[id]:{q3:records[2],q4:records[3]}}}}};
}
