/* node data/database/verify-central-alternative-preview.mjs */
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {parseBank} from "../../assets/rhs-youdo/student-answer-pilot.mjs";
import {loadAnswerSolutions,answerChoices} from "../exam-questions/answer-solutions-loader.mjs";
import {alternativeMarkup} from "../../assets/rhs-youdo/alternative-programming-preview.mjs";
import {createQuestionReadModel} from "./central-question-read-model.mjs";
import {listAnswerChoices,renderDetached} from "./central-question-renderers.mjs";
import {prepareAlternativePreview,renderAlternativePreview} from "./central-alternative-preview.mjs";
export function validateAlternatives(j,h,source){
 const raw=JSON.parse(source.text),bank=new Map([...parseBank(j.text),...parseBank(h.text)]),index=loadAnswerSolutions(bank,raw);
 assert.equal(index.rejected.length,0);
 const empty={...source,records:{}},model=createQuestionReadModel({banks:[{...j,course_id:"J277"},{...h,course_id:"H446"}],points:empty,bands:empty,alternatives:{...source,records:raw}});
 let alternatives=0,questions=0;
 for(const [id,rows] of index.byQuestion){
  const r=bank.get(id),legacy=answerChoices(r,index),choices=listAnswerChoices(model,id);
  assert.equal(choices.length,legacy.length);
  for(let i=0;i<choices.length;i++){
   assert.equal(choices[i].number,legacy[i].number);assert.equal(choices[i].label,legacy[i].label);
   if(i){assert.equal(choices[i].answer_id,rows[i-1].solution_id);const html=renderDetached(model,id,{mode:"alternative",answer_id:choices[i].answer_id});assert.equal(html,alternativeMarkup(r,rows[i-1]));assert.equal((html.match(/class="rhs-award-tick"/g)||[]).length,Number(r.marks));alternatives++;}
   else assert.equal(choices[i].answer_id,id+"-PRIMARY");
  }
  questions++;
 }
 const id="RHS-J277-214",candidate=prepareAlternativePreview(j,source),legacy=answerChoices(bank.get(id),index);
 assert.deepEqual(candidate.record,bank.get(id));assert.equal(candidate.choices.length,legacy.length);assert.equal(candidate.choices[0].markup,null);
 for(let i=1;i<legacy.length;i++)assert.equal(candidate.choices[i].markup,alternativeMarkup(bank.get(id),legacy[i].solution));
 assert.throws(()=>prepareAlternativePreview(h,source),/source/);
 assert.throws(()=>prepareAlternativePreview(j,{...source,text:JSON.stringify({...raw,[id]:[]})}),/review/);
 assert.throws(()=>prepareAlternativePreview(j,{...source,text:JSON.stringify({...raw,[id]:raw[id].map((s,i)=>i===0?{...s,primary_fingerprint:"stale"}:s)})}),/Rejected alternatives/);
 assert.throws(()=>prepareAlternativePreview(j,{...source,text:JSON.stringify({...raw,[id]:Array(5).fill(raw[id][0])})}),/Rejected alternatives/);
 return {questions,alternatives,pilotChoices:candidate.choices.length,negativeChecks:4};
}
function read(path){const b=readFileSync(new URL("../../"+path,import.meta.url));return {path,sha:createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex"),text:b.toString("utf8")};}
const j=read("data/exam-questions/j277-rhs-practice-drafts.csv"),h=read("data/exam-questions/h446-rhs-practice-drafts.csv"),source=read("data/exam-questions/alternative-programming-solutions.json");
console.log(JSON.stringify(validateAlternatives(j,h,source),null,2));
assert.deepEqual(await renderAlternativePreview(j.text,source.text),prepareAlternativePreview(j,source));
