import {createEvidenceRecord} from "./evidence.mjs";

// The existing trace-only workspace supplies the checked trace and its native
// score. The external editor is not observable; no code or execution result
// is inferred or collected. No new storage or student identity is introduced.
export function createCsharpTraceEvidence(challenge,state,score){
  const fail=message=>{throw Error("C# evidence: "+message);};
  const trace=challenge?.source_fields?.trace;
  if(!challenge?.challenge_id?.startsWith("h446-pilot-")||challenge.id!==challenge.challenge_id+"-csharp"||challenge.language_id!=="csharp"||!["procedural","oop"].includes(challenge.paradigm)||!Array.isArray(trace?.rows))fail("invalid challenge");
  if(!state?.checked||!Array.isArray(state.trace)||state.trace.length!==trace.rows.length)fail("trace not checked");
  let total=0;
  for(const [i,row] of trace.rows.entries()){
    const values=state.trace[i];
    if(!Array.isArray(values)||values.length!==row.length-1||values.some(v=>typeof v!=="string"))fail("invalid student trace");
    total+=values.length;
  }
  if(!total||score?.total!==total||score.correct!==total)fail("trace must be fully correct before export");
  const row={challenge_id:challenge.challenge_id,bank_id:"h446-csharp",curriculum_id:"h446",variants:[{implementation_id:challenge.id,language_ids:["csharp"]}]};
  const catalogue={byChallenge:new Map([[row.challenge_id,row]])};
  const reference={bank_id:row.bank_id,curriculum_id:row.curriculum_id,challenge_id:row.challenge_id,language_id:"csharp",implementation_id:challenge.id};
  const record=createEvidenceRecord(catalogue,reference,{
    artifacts:[{kind:"trace",source:"student-entered",text:JSON.stringify(state.trace)}],
    assessments:[
      {scope:"trace",method:"automatic-trace",status:"passed",earned:score.correct,maximum:score.total,label:"Trace cells (not program execution)"},
      {scope:"program",method:"student-reported",status:"not-checked",label:"Student C# program to be pasted separately"}
    ]
  });
  return {record,trace:JSON.parse(record.artifacts[0].text),score:{correct:record.assessments[0].earned,total:record.assessments[0].maximum}};
}
