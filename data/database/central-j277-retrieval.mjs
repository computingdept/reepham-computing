/* Opt-in J277 retrieval source adapter. Preserve the existing published
 * bank contracts and renderer guards; central rows own editable content.
 * Snapshot metadata preserves diagnostic/sequence exceptions and shape.
 * Authored fallback questions and protected Q4 slots are NOT replaced. */
import {parseCurriculumCsv} from "./curriculum-csv.mjs";
const require=(ok,msg)=>{if(!ok)throw Error(msg);};
const parse=(s,fallback=null)=>s?JSON.parse(s):fallback;
const fields=["course","lesson_id","question_id","question_number","format","question","answer","explanation","correction","correct_option","options_json","source_refs_json","source_status","source_record_json","question_code","question_resources_json","worked_answer_json"];
export function projectJ277Retrieval(source){
 const rows=parseCurriculumCsv(source,fields).filter(r=>r.course==="J277");
 require(rows.length===656&&new Set(rows.map(r=>r.question_id)).size===656,"Incomplete J277 retrieval inventory");
 const banks={q1:{course:"j277",status:"published",lessons:{}},q2:{course:"j277",status:"published",lessons:{}},q34:{course:"j277",status:"reviewed",lessons:{}}};
 const records=[];
 for(const r of rows){
  const id=r.lesson_id,n=Number(r.question_number),identity="J277-L"+id+"-Q"+n,meta=parse(r.source_record_json),refs=parse(r.source_refs_json,[]);
  require(/^\d{3}$/.test(id)&&Number(id)>=1&&Number(id)<=164&&n>=1&&n<=4&&r.question_id===identity&&r.question.trim()&&Array.isArray(refs)&&refs.length>0,"Invalid retrieval identity "+identity);
  let projected=null,status;
  if(n===1){
   require(r.format==="true_false"&&r.source_status==="published_bank"&&meta?.id===identity&&r.question.startsWith("True or false? ")&&/^(True|False)$/.test(r.answer)&&r.explanation&&(r.answer==="True"||r.correction),"Invalid Q1 "+identity);
   projected={...meta,statement:r.question.slice(15),correct:r.answer==="True",explanation:r.explanation,sourceRefs:refs};
   if(r.correction||Object.hasOwn(meta,"correction"))projected.correction=r.correction;
   banks.q1.lessons[id]=projected;status="central_projected";
  }else if(n===2){
   const options=parse(r.options_json,[]),correctIndex="ABCD".indexOf(r.correct_option);
   require(r.format==="mcq"&&r.source_status==="published_bank"&&meta&&options.length===4&&new Set(options).size===4&&r.correct_option.length===1&&correctIndex>=0&&options[correctIndex]===r.answer&&r.explanation&&refs.length===1,"Invalid Q2 "+identity);
   projected={...meta,question:r.question,options,correctIndex,explanation:r.explanation,taughtIn:refs[0]};
   banks.q2.lessons[id]=projected;status="central_projected";
  }else{
   const key="q"+n;
   banks.q34.lessons[id]??={};
   if(r.source_status==="reviewed_replacement_conditional"){
    require(meta?.replacement&&["worked_answer","constructed_response"].includes(r.format),"Unknown reviewed replacement "+identity);
    const replacement={...meta.replacement,question:r.question};
    if(Object.hasOwn(replacement,"answer"))replacement.answer=r.answer;
    if(Object.hasOwn(replacement,"explanation"))replacement.explanation=r.explanation;
    if(r.question_code)replacement.questionCode=r.question_code;
    else delete replacement.questionCode;
    if(r.question_resources_json)replacement.questionResources=parse(r.question_resources_json);
    else delete replacement.questionResources;
    if(r.format==="worked_answer"){
     const worked=parse(r.worked_answer_json);
     require(worked?.steps?.length&&worked.final,"Missing worked answer "+identity);
     // Structured final results (including tests, code and execution frames)
     // remain intact. The scalar answer/summary is not a substitute for them.
     replacement.worked=worked;
    }else require(r.answer.trim()&&!r.worked_answer_json,"Invalid text replacement "+identity);
    projected={...meta,sourceRefs:refs,replacement};
    banks.q34.lessons[id][key]=projected;status="central_projected";
   }else{
    require(r.format==="authored_fallback"&&["authored_snapshot_conditional","protected_legacy_snapshot"].includes(r.source_status)&&!meta?.replacement,"Unreviewed fallback "+identity);
    if(meta){projected={...meta,sourceRefs:refs};banks.q34.lessons[id][key]=projected;}
    status=r.source_status==="protected_legacy_snapshot"?"protected_legacy":"authored_fallback";
   }
  }
  records.push({id:identity,lesson_id:id,slot:n,format:r.format,status,projected});
 }
 for(let n=1;n<=164;n++){
  const id=String(n).padStart(3,"0");
  require(records.filter(r=>r.lesson_id===id).length===4&&banks.q1.lessons[id]&&banks.q2.lessons[id]&&banks.q34.lessons[id],"Missing retrieval slots "+id);
 }
 return {banks,records};
}
let pending;
export async function centralJ277BankResponse(kind,fetchSource=fetch){
 require(["q1","q2","q34"].includes(kind),"Unknown retrieval bank");
 if(!pending)pending=(async()=>{
  const response=await fetchSource("/data/database/do_now.csv",{cache:"no-store"});
  require(response.ok,"Central retrieval source unavailable");
  return projectJ277Retrieval(await response.text()).banks;
 })();
 const banks=await pending;
 return {ok:true,json:async()=>banks[kind]};
}
