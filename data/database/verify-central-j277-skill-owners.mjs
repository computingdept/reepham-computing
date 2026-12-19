/* Audit actual skill configuration ownership; never change a skill demo. */
import assert from "node:assert/strict";
import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {parseCurriculumCsv} from "./curriculum-csv.mjs";
const read=p=>readFileSync(new URL("../../"+p,import.meta.url),"utf8");
const loader="lessons/j277/autumn2-rebuilt.js";
const line=read(loader).split("\n").find(l=>l.includes("const weDoSkillPilots="));
assert.ok(line);
const config=JSON.parse(line.slice(line.indexOf("=")+1,line.lastIndexOf(";")));
const rows=parseCurriculumCsv(read("data/database/we_do.csv"),["course","lesson_id","example_kind","example_order","stage_order","stage_text"]).filter(r=>r.course==="J277"&&r.example_kind==="skills_builder");
const lessons=[...new Set(rows.map(r=>r.lesson_id))].sort(),records=[];
for(const id of lessons){
 const stages=rows.filter(r=>r.lesson_id===id);
 let owner=config[id]?loader:null,entry=config[id];
 if(!owner&&["001","002"].includes(id)){
  owner="lessons/j277/lesson-"+id+"/index.html";
  const match=read(owner).match(/J277WeDoSkills\.install\((\{[^\n]*\})\);/);
  assert.ok(match,id+" inline skill configuration missing");
  entry=JSON.parse(match[1]);
 }
 const mode=!entry?"earlier_owner_review":entry.preserve?"append_practice":"replace_guided_deck";
 // Appended check answers have an explicit owner and a one-stage captured
 // placement. Keep task wording, link and independent practice unchanged.
 const appendExact=mode==="append_practice"&&stages.length===1&&stages[0].stage_text===entry.answer;
 records.push({lesson_id:id,stages:stages.map(r=>({example_order:r.example_order,stage_order:r.stage_order})),owner,skill:entry?.id??null,variant:entry?.variant??null,mode,appendAnswerExact:appendExact});
}
const counts={};for(const r of records){counts[r.mode]=(counts[r.mode]||0)+1;}
assert.equal(rows.length,309);assert.equal(records.length,134);
assert.deepEqual(counts,{append_practice:88,earlier_owner_review:14,replace_guided_deck:32});
mkdirSync("qa-output/central-native",{recursive:true});
const report={scope:"skill_owner_audit_only",lessons:records.length,stages:rows.length,counts,exactAppendedAnswers:records.filter(r=>r.appendAnswerExact).length,records,activation:false};
writeFileSync("qa-output/central-native/j277-skill-owner-report.json",JSON.stringify(report,null,2)+"\n");
console.log("J277_SKILL_OWNER_SUMMARY "+JSON.stringify({lessons:report.lessons,stages:report.stages,counts,exactAppendedAnswers:report.exactAppendedAnswers}));
