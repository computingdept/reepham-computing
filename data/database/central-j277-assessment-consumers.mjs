/* Existing independent assessment ownership, not a bank replacement.
 * Classroom and Print already share the Code First master. Learn retains its
 * authored independent task. The existing original exam pair is shared by
 * Learn and Print, independently of unapproved bank candidates. */
const require=(ok,msg)=>{if(!ok)throw Error(msg);};
export function projectExistingAssessment(id,lesson,master=null){
 require(/^\d{3}$/.test(id)&&lesson&&!lesson.isAssessment&&lesson.k&&Array.isArray(lesson.e)&&lesson.e.length,"Unsupported independent assessment "+id);
 const owner="lessons/j277/autumn2-"+id+".json";
 const k=lesson.k;
 require([k.q,k.code,k.a].every(v=>typeof v==="string"&&v.trim()),"Incomplete original coding task "+id);
 const exam=lesson.e.map((pair,i)=>{
  require(Array.isArray(pair)&&pair.length>=2&&pair.slice(0,2).every(v=>typeof v==="string"&&v.trim()),"Incomplete original exam pair "+id);
  return {reference:{path:owner,pointer:[id,"e",i]},pair:pair.slice()};
 });
 if(master)require(master.lesson===id&&(master.language==="OCR ERL"||master.language==="SQL"&&["073","118","130"].includes(id))&&["task","starter","model","expected"].every(k=>typeof master[k]==="string"&&master[k].trim()),"Invalid Code First master "+id);
 return {
  lesson_id:id,status:"existing_sources_only",
  learn:{code:{reference:{path:owner,pointer:[id,"k"]},task:k.q,starter:k.code,steps:(k.p||[]).slice(),answer:k.a},
         written:exam[0]},
  print:{code:{reference:master?{path:"lessons/j277/code-first-master-20261021.json",pointer:["lessons",id]}:{path:owner,pointer:[id,"k"]},
         q:master?.task??k.q,code:master?.starter??k.code,model:master?.model??k.a,expected:master?.expected??""},
         written:exam.slice(0,3)},
  sameCodingTask:!!master&&k.q===master.task&&k.code===master.starter,
  bankOverride:false
 };
}
