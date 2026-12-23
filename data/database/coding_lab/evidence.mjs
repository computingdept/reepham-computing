// Shared, local-only evidence contract. No storage, clipboard, capture, or network
// side effects. Existing export adapters retain their native presentation and gates.
const policies=Object.freeze({
  "j277-programming":Object.freeze({program:"external",checks:["student-reported","automatic-trace"],artifacts:["student-code","editor-capture","test-results","trace","reflection"]}),
  "j277-sql":Object.freeze({program:"automatic",checks:["automatic-execution"],artifacts:["student-code","output","test-results","reflection"]}),
  "h446-csharp":Object.freeze({program:"external",checks:["automatic-trace","student-reported"],artifacts:["student-code","editor-capture","trace","test-results","reflection"]}),
  "h446-sql":Object.freeze({program:"automatic",checks:["automatic-execution"],artifacts:["student-code","output","test-results","reflection"]}),
  "h446-lmc":Object.freeze({program:"external",checks:["automatic-response","self-assessed","student-reported"],artifacts:["student-code","editor-capture","written-response","output","test-results","reflection"]}),
  "h446-web":Object.freeze({program:"automatic",checks:["automatic-execution"],artifacts:["student-code","output","test-results","reflection"]})
});
const fail=message=>{throw Error("CodeLab evidence: "+message);};
const need=(value,message)=>{if(!value)fail(message);};
const nonempty=v=>typeof v==="string"&&v.trim().length>0;
const exactKeys=(v,allowed)=>v&&typeof v==="object"&&!Array.isArray(v)&&Object.keys(v).every(k=>allowed.includes(k));
const clone=v=>JSON.parse(JSON.stringify(v));

export function getEvidencePolicy(bankId){
  need(Object.hasOwn(policies,bankId),"unknown bank "+bankId);
  return clone(policies[bankId]);
}

// No raw names, IDs of students, model answers, or arbitrary metadata accepted.
// Actual student work is supplied by the caller; this module cannot verify
// authorship, screenshot contents, or independent completion by itself.
export function createEvidenceRecord(catalogue,reference,{artifacts=[],assessments=[],mode="practice",capturedAt=new Date().toISOString()}={}){
  need(exactKeys(reference,["bank_id","curriculum_id","challenge_id","language_id","implementation_id"]),"invalid challenge reference");
  const challenge=catalogue?.byChallenge?.get(reference.challenge_id);
  need(challenge&&challenge.bank_id===reference.bank_id&&challenge.curriculum_id===reference.curriculum_id,"unknown or mismatched challenge");
  const matches=challenge.variants.filter(v=>v.language_ids.includes(reference.language_id));
  need(matches.length===1&&matches[0].implementation_id===reference.implementation_id,"invalid language or implementation reference");
  const policy=getEvidencePolicy(challenge.bank_id);
  need(["practice","homework","revision"].includes(mode),"invalid learning mode");
  need(nonempty(capturedAt)&&Number.isFinite(Date.parse(capturedAt)),"invalid evidence date");
  need(Array.isArray(artifacts)&&Array.isArray(assessments),"invalid evidence lists");
  const checkedArtifacts=artifacts.map(a=>{
    need(exactKeys(a,["kind","source","text","part_id","label"]),"invalid artifact fields");
    need(policy.artifacts.includes(a.kind),"unsupported artifact "+a.kind);
    need(["student-entered","student-captured","runtime-observed"].includes(a.source),"invalid artifact provenance");
    need(a.kind!=="editor-capture"||a.source==="student-captured","capture must be student-authorised");
    need(a.kind!=="student-code"||a.source==="student-entered","code must come from student input");
    need(a.kind!=="editor-capture"||a.text===undefined,"capture metadata must not contain image bytes");
    need(a.kind==="editor-capture"||nonempty(a.text),"missing artifact text");
    need(a.part_id===undefined||challenge.part_ids?.includes(a.part_id),"invalid part reference");
    need(a.label===undefined||nonempty(a.label),"invalid label");
    return clone(a);
  });
  const checkedAssessments=assessments.map(a=>{
    need(exactKeys(a,["scope","method","status","earned","maximum","part_id","label"]),"invalid assessment fields");
    const scopes={"automatic-execution":["program"],"automatic-trace":["trace"],"automatic-response":["written-response"],"self-assessed":["written-response"],"student-reported":["program","test-results"]};
    need(policy.checks.includes(a.method)&&scopes[a.method]?.includes(a.scope),"unsupported assessment method or scope");
    need(["passed","failed","recorded","not-checked"].includes(a.status),"invalid assessment status");
    const scored=a.earned!==undefined||a.maximum!==undefined;
    if(scored){
      need(a.status!=="not-checked"&&Number.isInteger(a.earned)&&Number.isInteger(a.maximum)&&a.maximum>0&&a.earned>=0&&a.earned<=a.maximum,"invalid assessment score");
    }
    if(a.method==="student-reported")need(!scored&&["recorded","not-checked"].includes(a.status),"student-reported tests are not automatic marks");
    if(a.method==="self-assessed")need(["recorded","not-checked"].includes(a.status),"self-assessment is not automatic pass/fail");
    if(a.method.startsWith("automatic-"))need(a.status!=="recorded","automatic assessment requires a check or not-checked state");
    need(a.part_id===undefined||challenge.part_ids?.includes(a.part_id),"invalid assessment part reference");
    need(a.label===undefined||nonempty(a.label),"invalid assessment label");
    return clone(a);
  });
  return {schema_version:1,reference:clone(reference),mode,captured_at:new Date(capturedAt).toISOString(),artifacts:checkedArtifacts,assessments:checkedAssessments};
}
