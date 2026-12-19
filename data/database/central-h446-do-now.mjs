/* H446 Do Now delivery from existing canonical rows.
 * Reuse the published renderers; preserve source metadata and structured
 * working, and leave conditional authored fallbacks untouched. */
import {parseCurriculumCsv} from "./curriculum-csv.mjs";
const need=(ok,msg)=>{if(!ok)throw Error(msg)};
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const fields=["course","lesson_id","question_number","question_id","format","question","answer","explanation","correction","correct_option","options_json","question_code","question_resources_json","worked_answer_json","source_refs_json","source_status","source_record_json"];
export function projectH446DoNow(csv){
 const banks={q1:{course:"h446",status:"published",lessons:{}},q2:{course:"h446",status:"published",lessons:{}},q34:{course:"h446",status:"reviewed",lessons:{}}};
 const rows=parseCurriculumCsv(csv,fields).filter(r=>r.course==="H446"),keys=new Set();
 for(const r of rows){
  const id=r.lesson_id,n=Number(r.question_number),key=r.question_id;
  need(/^\d{3}$/.test(id)&&n>=1&&n<=4&&key==="H446-L"+id+"-Q"+n&&!keys.has(key),"Invalid H446 retrieval identity "+key);keys.add(key);
  const source=JSON.parse(r.source_record_json);
  if(n===1){
   need(r.format==="true_false"&&r.source_status==="published_bank"&&source.id===key&&r.question.startsWith("True or false? ")&&/^(True|False)$/.test(r.answer)&&r.explanation,"Invalid Q1 "+key);
   banks.q1.lessons[id]={...source,statement:r.question.slice("True or false? ".length),correct:r.answer==="True",explanation:r.explanation,correction:r.correction||source.correction};
   if(!r.correction&&!Object.hasOwn(source,"correction"))delete banks.q1.lessons[id].correction;
  }else if(n===2){
   const options=JSON.parse(r.options_json),correctIndex="ABCD".indexOf(r.correct_option);
   need(r.format==="mcq"&&r.source_status==="published_bank"&&options.length===4&&new Set(options).size===4&&correctIndex>=0&&r.answer===options[correctIndex]&&r.explanation,"Invalid Q2 "+key);
   banks.q2.lessons[id]={...source,question:r.question,options,correctIndex,explanation:r.explanation};
  }else{
   banks.q34.lessons[id]??={};
   let projected=source;
   if(r.format==="authored_fallback"){
    need(r.source_status==="authored_snapshot_conditional"&&!source.replacement,"Invalid protected fallback "+key);
   }else{
    need(r.source_status==="reviewed_replacement_conditional"&&source.replacement,"Invalid reviewed record "+key);
    const replacement={...source.replacement,question:r.question};
    if(r.format==="worked_answer"){
     const worked=JSON.parse(r.worked_answer_json);
     // Both final-answer shapes are already authored: a scalar answer
     // or expected-results table. Optional note/value fields are absent
     // in JSON but represented by empty CSV fields.
     const final=worked.final;
     need(final&&typeof final.label==="string"&&
       (typeof final.value==="string"||Array.isArray(final.tests?.columns)&&Array.isArray(final.tests?.rows))&&
       (final.value??"")===r.answer&&(final.note??"")===r.explanation,"Worked final mismatch "+key);
     replacement.worked=worked;
    }else{
     need(r.format==="constructed_response","Unrecognized retrieval format "+key);
     replacement.answer=r.answer;
     if(replacement.trace)need(replacement.trace.result===r.answer,"Trace answer mismatch "+key);
    }
    // Code and question resources are represented in the same canonical row.
    // Keep exact structured source metadata; do not infer missing media.
    if(source.replacement.questionCode||r.question_code){
     need(r.question_code&&source.replacement.questionCode,"Missing code identity "+key);
     replacement.questionCode=r.question_code;
    }
    if(source.replacement.questionResources||r.question_resources_json){
     need(r.question_resources_json&&source.replacement.questionResources,"Missing resource identity "+key);
     replacement.questionResources=JSON.parse(r.question_resources_json);
    }
    projected={...source,replacement};
   }
   banks.q34.lessons[id]["q"+n]=projected;
  }
 }
 need(rows.length===1200&&keys.size===1200&&Object.values(banks).every(b=>Object.keys(b.lessons).length===300),"H446 retrieval inventory changed");
 return banks;
}
let cached;
export async function loadH446DoNowBank(kind,fetchSource=fetch){
 cached??=fetchSource("/data/database/do_now.csv",{cache:"no-store"}).then(async r=>{need(r.ok,"H446 database retrieval unavailable");return projectH446DoNow(await r.text());});
 const banks=await cached;need(Object.hasOwn(banks,kind),"Unknown H446 retrieval bank");return banks[kind];
}
