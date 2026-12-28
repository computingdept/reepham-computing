// Read-only bulk preflight. Eligibility is not approval: physical PDFs still need validation.
import {readFile} from "node:fs/promises";
import {loadCodingLab} from "../../data/database/coding_lab/loader.mjs";
import {paperExpansionChallengeNumbers,paperExpansionCandidateGroups} from "./renderer.mjs";
const read=async path=>JSON.parse(await readFile(new URL("../../data/database/coding_lab/"+path,import.meta.url),"utf8"));
const [db,mapped,policy]=await Promise.all([loadCodingLab(read),read("homework/assignments.json"),read("homework/print_code_policy.json")]);
const enabled=new Set([...mapped.map(a=>a.challenge_id),...paperExpansionChallengeNumbers.map(n=>"j277-"+n)]);
const staged=new Set(paperExpansionCandidateGroups.flat().map(n=>"j277-"+n));
const pythonPaths=db.manifest.optional_implementations?.python?.by_challenge??{};
const python=new Map();
for(const path of new Set(Object.values(pythonPaths))){
  for(const model of await read(path))python.set(model.challenge_id,model);
}
const lines=code=>typeof code==="string"?code.split("\n").filter(l=>l.trim()).length:null;
const records=[];
for(const [id,c] of db.challenges){
  const m=db.implementations.get(id+"-ocr-erl")?.source_fields;
  const py=python.get(id);
  const reasons=[];
  if(!m)reasons.push("missing-erl");
  if(!py)reasons.push("missing-python");
  if(m&&(!m.code||m.code.split("\n").length>policy.maximum_handwritten_lines))reasons.push("erl-scaffold");
  if(py&&(!py.code||lines(py.code)>policy.maximum_handwritten_lines))reasons.push("python-scaffold");
  if(m&&(!Array.isArray(m.req)||m.req.length>5||String(c.story??"").length>300))reasons.push("design-space-review");
  if(m&&(!Array.isArray(m.tests)||m.tests.length<2||m.tests.slice(0,3).some(t=>String(t[0]).length>65||String(t[0]).includes("\n"))))reasons.push("test-table-review");
  records.push({id,title:c.title,level:m?.level??null,topics:m?.topics??[],erlLines:lines(m?.code),pythonLines:lines(py?.code),status:enabled.has(id)?"enabled":staged.has(id)?"staged":reasons.length?"adaptation-needed":"short-format-candidate",reasons});
}
const counts=Object.fromEntries(["enabled","staged","short-format-candidate","adaptation-needed"].map(k=>[k,records.filter(r=>r.status===k).length]));
const adaptations=Object.fromEntries([...new Set(records.filter(r=>r.status==="adaptation-needed").flatMap(r=>r.reasons))].map(k=>[k,records.filter(r=>r.status==="adaptation-needed"&&r.reasons.includes(k)).length]));
console.log(JSON.stringify({total:records.length,counts,adaptations,records},null,2));
