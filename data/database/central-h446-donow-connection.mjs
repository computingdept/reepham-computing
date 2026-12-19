/* Structured question payloads from the central CSV, not a new renderer.
   source_record_json is the complete existing delivery contract; the flat
   summary fields are projections, not independent editable answer sources. */
import {parseCurriculumCsv} from "./curriculum-csv.mjs";
const need=(ok,msg)=>{if(!ok)throw Error(msg);};
export function h446DoNowBanks(csv,id){
 need(/^\d{3}$/.test(id)&&!(Number(id)>=161&&Number(id)<=180)&&!["036","037"].includes(id),"Protected or invalid route");
 const rows=parseCurriculumCsv(csv,["course","lesson_id","question_id","question_number","source_status","format","source_record_json","source_path"]).filter(r=>r.course==="H446"&&r.lesson_id===id);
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
  records.push(x);connected.push(r.question_id);
 }
 return {connected,authored,banks:{q1:{course:"h446",status:"published",lessons:{[id]:records[0]}},q2:{course:"h446",status:"published",lessons:{[id]:records[1]}},q34:{course:"h446",status:"reviewed",lessons:{[id]:{q3:records[2],q4:records[3]}}}}};
}
