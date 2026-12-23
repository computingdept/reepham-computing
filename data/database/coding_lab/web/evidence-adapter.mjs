import {createEvidenceRecord} from "../evidence.mjs";
import {getCodingLabReference,projectSpecialistChallenge} from "../catalogue.mjs";

// The caller supplies a task from the already validated native Web bank.
// Keep this bank-scoped: there is no reason to fetch all GCSE and A Level
// questions just to export one completed Web challenge.
export function createWebEvidenceExport(task,snapshots){
  const fail=message=>{throw Error("Web evidence: "+message);};
  if(!task?.parts?.length||!Array.isArray(snapshots)||snapshots.length!==task.parts.length)fail("incomplete challenge");
  const row=projectSpecialistChallenge("h446-web",{format:"web",curriculum_id:"h446",language_ids:["html","css","javascript"],runtime:"isolated-browser-and-worker"},task);
  const catalogue={byChallenge:new Map([[row.challenge_id,row]])};
  const records=task.parts.map((part,i)=>{
    const snapshot=snapshots[i];
    if(!snapshot||snapshot.part_id!==part.id||typeof snapshot.code!=="string"||snapshot.code!==snapshot.checked_code||!snapshot.completed||snapshot.error)fail("missing or stale checked answer "+part.id);
    if(!Array.isArray(snapshot.items)||snapshot.items.length!==part.checks.length||!snapshot.items.every((item,j)=>item.ok===true&&item.label===part.checks[j][0]))fail("incomplete practical checks "+part.id);
    const reference=getCodingLabReference(catalogue,task.id,part.language);
    return createEvidenceRecord(catalogue,reference,{
      artifacts:[
        {kind:"student-code",source:"student-entered",part_id:part.id,text:snapshot.code},
        {kind:"test-results",source:"runtime-observed",part_id:part.id,text:snapshot.items.map(item=>"PASS "+item.label).join("\n")}
      ],
      assessments:[{scope:"program",method:"automatic-execution",status:"passed",earned:snapshot.items.length,maximum:part.checks.length,part_id:part.id,label:"Practical checks (not exam marks)"}]
    });
  });
  // Preserve the existing OneNote text, including question order and wording.
  // Render from validated evidence, not the model answer or guided draft.
  const text=[`H446 Web Technologies · ${task.title}`,task.scenario,...records.flatMap((r,i)=>[task.parts[i].prompt,r.artifacts[0].text,r.artifacts[1].text])].join("\n\n");
  return {records,text};
}
