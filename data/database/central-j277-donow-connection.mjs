/* J277 database source adapter. The structured source record owns the
 existing published/ reviewed renderer payload; flat fields remain summaries.
 Authored fallback slots continue to use their original presentation. */
import {parseCurriculumCsv} from "./curriculum-csv.mjs";
const excluded=new Set(["018","035","050","094","113","120","143","156","157"]);
const need=(ok,msg)=>{if(!ok)throw Error(msg);};
export const eligibleJ277DoNow=id=>/^\d{3}$/.test(id)&&Number(id)>=1&&Number(id)<=164&&!excluded.has(id);
const projectionFields=["question","answer","explanation","correction","correct_option","options_json","question_code","question_resources_json","worked_answer_json","source_refs_json"];
const json=v=>v==null?"":JSON.stringify(v);
export function projectJ277DoNowRecord(row,record){
 need(row.course==="J277","J277 only");
 const n=Number(row.question_number),p=record.replacement;
 const out=Object.fromEntries(projectionFields.map(k=>[k,""]));
 if(n===1)Object.assign(out,{question:"True or false? "+record.statement,answer:record.correct?"True":"False",explanation:record.explanation,correction:record.correction??"",source_refs_json:json(record.sourceRefs)});
 else if(n===2)Object.assign(out,{question:record.question,answer:record.options[record.correctIndex],explanation:record.explanation,correct_option:"ABCD"[record.correctIndex],options_json:json(record.options),source_refs_json:json([record.taughtIn])});
 else if(row.format==="authored_fallback"){
  need(!p,"Authored fallback cannot be edited through this adapter");
  return null;
 }else{
  need(p&&typeof p.question==="string","Missing replacement");
  Object.assign(out,{question:p.question,answer:p.answer??p.worked?.final?.value??"",explanation:p.worked?.final?.note??p.explanation??"",question_code:p.questionCode??"",question_resources_json:json(p.questionResources),worked_answer_json:json(p.worked),source_refs_json:json(record.sourceRefs??[record.priorStage])});
 }
 need(Object.values(out).every(v=>typeof v==="string"),"Incomplete projection");
 return out;
}
export function synchronizeJ277DoNowRecord(row,record){
 const p=projectJ277DoNowRecord(row,record);need(p,"Protected authored fallback");
 return {...row,...p,source_record_json:JSON.stringify(record)};
}
export function j277DoNowBanks(csv,id){
 need(eligibleJ277DoNow(id),"Protected or invalid J277 lesson");
 const rows=parseCurriculumCsv(csv,["course","lesson_id","question_id","question_number","source_status","format","source_record_json","source_path","legacy_record_json",...projectionFields]).filter(r=>r.course==="J277"&&r.lesson_id===id);
 need(rows.length===4,"Expected four records");
 const records=[],connected=[],authored=[];
 for(let n=1;n<=4;n++){
  const r=rows.find(r=>r.question_number===String(n)),qid="J277-L"+id+"-Q"+n;
  need(r&&r.question_id===qid,"Question identity changed "+qid);
  if(n===4&&r.source_status==="protected_legacy_snapshot"){
   need(r.format==="authored_fallback"&&r.source_path==="lessons/j277/donow-bank-20261020.json"&&!r.source_record_json&&r.legacy_record_json,"Invalid protected Q4");
   records.push(undefined);authored.push(qid);continue;
  }
  const path=n===1?"data/do-now/q1-published/j277.json":n===2?"data/do-now/q2-published/j277.json":"data/do-now/j277-q34-sources.json";
  need(r.source_path===path&&r.source_record_json,"Source identity changed "+qid);
  const x=JSON.parse(r.source_record_json);
  if(n===1)need(r.source_status==="published_bank"&&r.format==="true_false"&&x.id===qid&&typeof x.statement==="string"&&typeof x.correct==="boolean"&&x.explanation&&(x.correct||x.correction),"Invalid Q1 "+qid);
  if(n===2)need(r.source_status==="published_bank"&&r.format==="mcq"&&typeof x.question==="string"&&Array.isArray(x.options)&&x.options.length===4&&new Set(x.options).size===4&&Number.isInteger(x.correctIndex)&&x.correctIndex>=0&&x.correctIndex<4&&x.explanation,"Invalid Q2 "+qid);
  if(n>=3){
   need(Array.isArray(x.sourceRefs)&&x.sourceRefs.length,"Missing source references "+qid);
   if(r.format==="authored_fallback"){
    need(n===3&&r.source_status==="authored_snapshot_conditional"&&!x.replacement&&r.legacy_record_json,"Invalid authored fallback "+qid);
    records.push(x);authored.push(qid);continue;
   }
   need(r.source_status==="reviewed_replacement_conditional"&&x.replacement&&typeof x.replacement.question==="string","Invalid reviewed replacement "+qid);
  }
  const p=projectJ277DoNowRecord(r,x);
  for(const k of projectionFields)need(r[k]===p[k],"Stale projection "+qid+" "+k);
  records.push(x);connected.push(qid);
 }
 return {connected,authored,banks:{q1:{course:"j277",status:"published",lessons:{[id]:records[0]}},q2:{course:"j277",status:"published",lessons:{[id]:records[1]}},q34:{course:"j277",status:"reviewed",lessons:{[id]:{q3:records[2],q4:records[3]}}}}};
}
