import {createEvidenceRecord} from "../evidence.mjs";
import {getCodingLabReference,projectSpecialistChallenge} from "../catalogue.mjs";

// Native LMC responseScore remains the sole marking implementation.
// Captures are produced by the existing permission-checked browser workflow.
// This adapter records provenance, not simulator execution or screenshot contents.
export function createLmcEvidence(task,state,score,{captured=false}={}){
  const fail=message=>{throw Error("LMC evidence: "+message);};
  if(!task?.id?.startsWith("h446-lmc-")||!Array.isArray(task.exam?.parts)||!task.exam.parts.length||typeof captured!=="boolean")fail("invalid task or capture state");
  if(!state||!Array.isArray(state.answers)||state.answers.length!==task.exam.parts.length||typeof state.checked!=="boolean")fail("invalid written attempt");
  if(state.checked&&!score)fail("missing native written score");
  const row=projectSpecialistChallenge("h446-lmc",{format:"lmc",curriculum_id:"h446",language_ids:["lmc"],runtime:"external-simulator"},task);
  const catalogue={byChallenge:new Map([[row.challenge_id,row]])};
  const reference=getCodingLabReference(catalogue,task.id,"lmc");
  const artifacts=[];
  const totals={objective:0,self:0};
  task.exam.parts.forEach((part,i)=>{
    const answers=state.answers[i];
    if(!Array.isArray(answers)||answers.length!==part.response.fields.length||answers.some(a=>typeof a!=="string"))fail("invalid response fields");
    if(part.response.type==="objective")totals.objective+=part.marks;else totals.self+=part.marks;
    answers.forEach((answer,j)=>{
      if(answer.trim())artifacts.push({kind:"written-response",source:"student-entered",label:"response-"+i+"-"+j,text:answer.trim()});
    });
  });
  if(totals.objective+totals.self!==task.exam.totalMarks)fail("invalid written total");
  if(state.checked&&(score.objectiveTotal!==totals.objective||score.selfTotal!==totals.self||!Number.isInteger(score.objective)||score.objective<0||score.objective>totals.objective||!Number.isInteger(score.self)||score.self<0||score.self>totals.self))fail("invalid native written score");
  const assessments=[];
  if(totals.objective)assessments.push({scope:"written-response",method:"automatic-response",status:state.checked?(score.objective===totals.objective?"passed":"failed"):"not-checked",...(state.checked?{earned:score.objective,maximum:totals.objective}:{}),label:"Objective written responses"});
  if(totals.self)assessments.push({scope:"written-response",method:"self-assessed",status:state.checked?"recorded":"not-checked",...(state.checked?{earned:score.self,maximum:totals.self}:{}),label:"Self-assessed written responses"});
  if(captured)artifacts.push({kind:"editor-capture",source:"student-captured",label:"Visible LMC program, input and output"});
  assessments.push({scope:"program",method:"student-reported",status:captured?"recorded":"not-checked",label:"Simulator execution not automatically marked"});
  const record=createEvidenceRecord(catalogue,reference,{artifacts,assessments});
  const written=new Map(record.artifacts.filter(a=>a.kind==="written-response").map(a=>[a.label,a.text]));
  const responses=task.exam.parts.map((part,i)=>part.response.fields.map((field,j)=>field.label+": "+(written.get("response-"+i+"-"+j)||"Not answered")).join("\n"));
  const objective=record.assessments.find(a=>a.method==="automatic-response")?.earned??0;
  const self=record.assessments.find(a=>a.method==="self-assessed")?.earned??0;
  const summary=state.checked?"Objective: "+objective+" / "+totals.objective+" · Self-assessed: "+self+" / "+totals.self+" · Total: "+(objective+self)+" / "+task.exam.totalMarks:"Not yet checked";
  return {record,responses,summary};
}
