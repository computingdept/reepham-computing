import {createEvidenceRecord} from "./evidence.mjs";

// Resolve references from the already-loaded database, never from an embedded
// legacy bank, a model answer, or a guessed implementation identifier.
export function createJ277EvidenceReferences(database){
  const refs=new Map(),python=database.manifest.optional_implementations?.python?.by_challenge||{};
  for(const v of database.tables.implementations){
    if(v.language_id!=="ocr-erl"||!v.curriculum_ids.includes("j277"))continue;
    const variants=[{implementation_id:v.id,language_ids:["ocr-erl"]}];
    if(Object.hasOwn(python,v.challenge_id))variants.push({language_ids:["python"]});
    refs.set(v.legacy_id,{challenge_id:v.challenge_id,bank_id:"j277-programming",curriculum_id:"j277",variants});
  }
  return refs;
}
export function createJ277ProgrammingEvidence(c,row,state,score,{captured=false}={}){
  const fail=m=>{throw Error("GCSE evidence: "+m);};
  if(!row||row.challenge_id!=="j277-"+c.id||!state||!Array.isArray(state.tests)||state.tests.length!==c.tests.length||!Array.isArray(state.trace))fail("invalid challenge or attempt");
  const language_id=c.language_id==="python"?"python":"ocr-erl";
  const variant=row.variants.find(v=>v.language_ids.includes(language_id));
  if(!variant)fail("unregistered language");
  const reference={bank_id:row.bank_id,curriculum_id:row.curriculum_id,challenge_id:row.challenge_id,language_id,...(variant.implementation_id?{implementation_id:variant.implementation_id}:{})};
  const catalogue={byChallenge:new Map([[row.challenge_id,row]])};
  const validTest=t=>t&&typeof t.actual==="string"&&typeof t.result==="string"&&["","Pass","Fail","Review"].includes(t.result);
  if(!state.tests.every(validTest)||!validTest(state.own)||typeof state.own.data!=="string"||typeof state.own.expected!=="string"||state.trace.some(r=>!Array.isArray(r)||r.some(v=>typeof v!=="string")))fail("invalid evidence fields");
  const artifacts=[],assessments=[];
  const entered=state.tests.some(t=>t.actual.trim())||!!state.own.actual.trim();
  const results={tests:state.tests.map(t=>({actual:t.actual,result:t.result})),own:{data:state.own.data,expected:state.own.expected,actual:state.own.actual,result:state.own.result}};
  if(entered||state.own.data||state.own.expected)artifacts.push({kind:"test-results",source:"student-entered",text:JSON.stringify(results),label:"Student-entered output and native comparison"});
  const total=state.trace.reduce((n,r)=>n+r.length,0);
  if(score&&(!state.journey?.checked||!Number.isInteger(score.correct)||score.correct<0||score.correct>total||score.maximum!==total||!total))fail("invalid native trace score");
  if(state.trace.some(r=>r.some(v=>v.trim()))||score)artifacts.push({kind:"trace",source:"student-entered",text:JSON.stringify(state.trace)});
  assessments.push({scope:"test-results",method:"student-reported",status:entered?"recorded":"not-checked",label:"Reported tests, not program execution marks"});
  if(total)assessments.push({scope:"trace",method:"automatic-trace",status:score?(score.correct===total?"passed":"failed"):"not-checked",...(score?{earned:score.correct,maximum:total}:{}),label:"Checked trace cells only"});
  if(captured)artifacts.push({kind:"editor-capture",source:"student-captured",label:"Visible student editor and output"});
  assessments.push({scope:"program",method:"student-reported",status:captured?"recorded":"not-checked",label:"External editor execution not automatically marked"});
  const record=createEvidenceRecord(catalogue,reference,{artifacts,assessments});
  const verified={...state,...(record.artifacts.some(a=>a.kind==="test-results")?JSON.parse(record.artifacts.find(a=>a.kind==="test-results").text):results),trace:record.artifacts.some(a=>a.kind==="trace")?JSON.parse(record.artifacts.find(a=>a.kind==="trace").text):state.trace.map(r=>r.slice())};
  return {record,verified};
}
