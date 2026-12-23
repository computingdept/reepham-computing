import {createEvidenceRecord} from "../evidence.mjs";
import {getCodingLabReference,projectSpecialistChallenge} from "../catalogue.mjs";

// A successful native worker result is the sole source of SQL evidence.
// No new marking algorithm and no model answers are used by this adapter.
export function createSqlEvidenceExport(bankId,task,snapshot,currentQuery){
  const fail=message=>{throw Error("SQL evidence: "+message);};
  if(!["j277-sql","h446-sql"].includes(bankId))fail("unknown SQL bank");
  const curriculum=bankId==="j277-sql"?"j277":"h446";
  if(!task?.id?.startsWith(bankId+"-")||snapshot?.challenge_id!==task.id||snapshot.query!==currentQuery||typeof currentQuery!=="string"||!currentQuery.trim())fail("missing or stale checked query");
  if(snapshot.error||snapshot.passed!==true||snapshot.visiblePass!==true||snapshot.hiddenPass!==true||(bankId==="h446-sql"&&snapshot.techniquePass!==true))fail("both datasets and required technique must pass");
  const actual=snapshot.actual;
  const validRows=(columns,values)=>Array.isArray(columns)&&columns.every(c=>typeof c==="string")&&Array.isArray(values)&&values.every(r=>Array.isArray(r)&&r.length===columns.length);
  if(actual?.tables!==undefined){
    if(bankId!=="h446-sql"||!Array.isArray(actual.tables)||!actual.tables.every(t=>typeof t.name==="string"&&validRows(t.columns,t.values))||!Array.isArray(actual.dropped)||!actual.dropped.every(n=>typeof n==="string"))fail("invalid database result");
  }else if(!validRows(actual?.columns,actual?.values))fail("invalid query result");
  const row=projectSpecialistChallenge(bankId,{format:"sql",curriculum_id:curriculum,language_ids:["sql"],runtime:"sqlite"},task);
  const catalogue={byChallenge:new Map([[row.challenge_id,row]])};
  const reference=getCodingLabReference(catalogue,task.id,"sql");
  const record=createEvidenceRecord(catalogue,reference,{
    artifacts:[
      {kind:"student-code",source:"student-entered",text:snapshot.query},
      {kind:"output",source:"runtime-observed",text:JSON.stringify(actual)},
      {kind:"test-results",source:"runtime-observed",text:bankId==="h446-sql"?"Both datasets and required SQL technique passed.":"Both datasets passed."}
    ],
    assessments:[{scope:"program",method:"automatic-execution",status:"passed",earned:1,maximum:1,label:"SQL practice mark (not an exam mark)"}]
  });
  const verified={...snapshot,query:record.artifacts[0].text,actual:JSON.parse(record.artifacts[1].text),passed:record.assessments[0].status==="passed"};
  return {record,verified};
}
