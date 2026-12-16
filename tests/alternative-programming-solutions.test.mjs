import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {parseBank} from "../assets/rhs-youdo/student-answer-pilot.mjs";
import {alternativeMarkup} from "../assets/rhs-youdo/alternative-programming-preview.mjs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const bank=parseBank(read("data/exam-questions/j277-rhs-practice-drafts.csv"));
const solutions=JSON.parse(read("data/exam-questions/alternative-programming-solutions.json"));
function runSubset(code,inputs){
 const vars=new Set();const lines=code.split("\n").map(x=>x.trim()).filter(Boolean);const js=lines.map(line=>{
  if(/^if .* then$/.test(line))return "if ("+line.slice(3,-5)+") {";
  if(/^while /.test(line))return "while ("+line.slice(6)+") { if(++steps>1000)throw Error('loop limit');";
  if(line==="else")return "} else {";
  if(line==="endif"||line==="endwhile")return "}";
  if(/^print\(.+\)$/.test(line))return line+";";
  const m=line.match(/^([A-Za-z_]\w*) = (.+)$/);if(!m)throw Error("unsupported ERL line: "+line);vars.add(m[1]);return line+";";
 }).join("\n").replace(/\bAND\b/g,"&&").replace(/\bOR\b/g,"||").replace(/(?<![!=<>])==(?!=)/g,"===").replace(/!=(?!=)/g,"!==");
 const out=[];let pos=0;
 const input=()=>{if(pos>=inputs.length)throw Error("extra input");return String(inputs[pos++])};
 new Function("input","print","int","float","let steps=0;let "+[...vars].join(",")+";\n"+js)(input,x=>out.push(x),x=>Number.parseInt(x,10),Number);
 if(pos!==inputs.length)throw Error("unused input");return out;
}
test("alternative solutions preserve marks, reject stale primary and execute authored ERL subset",()=>{for(const [id,options] of Object.entries(solutions)){const r=bank.get(id);for(const s of options){const html=alternativeMarkup(r,s);assert.equal((html.match(/class="rhs-award-tick"/g)||[]).length,Number(r.marks),id);assert.doesNotMatch(html,/rhs-feedback-notes/);assert.throws(()=>alternativeMarkup({...r,model_student_answer:r.model_student_answer+" changed"},s));for(const [input,expected] of s.validation.cases)assert.deepEqual(runSubset(s.code,input),expected,id);}}});

import {loadAnswerSolutions,answerChoices} from "../data/exam-questions/answer-solutions-loader.mjs";
import {fingerprint} from "../assets/rhs-youdo/exam-feedback-preview.mjs";
test("linked solutions retain primary and support one to five choices",()=>{const index=loadAnswerSolutions(bank,solutions);assert.equal(index.rejected.length,0);for(const r of bank.values()){const choices=answerChoices(r,index);assert.equal(choices[0].solution,null);assert.equal(choices[0].number,1);assert.equal(choices.length,1+(solutions[r.rhs_question_id]||[]).length);assert.ok(choices.length<=5);}const id="RHS-J277-046",r=bank.get(id),s=solutions[id][0];const rows=Array.from({length:4},(_,i)=>{const code=s.code+"\n// synthetic capacity test "+(i+1);return {...s,solution_id:id+"-ALT"+(i+1),code,annotation:{...s.annotation,fingerprint:fingerprint({...r,model_student_answer:code})}}});assert.deepEqual(answerChoices(r,loadAnswerSolutions(bank,{[id]:rows})).map(x=>x.number),[1,2,3,4,5]);assert.equal(answerChoices(r,loadAnswerSolutions(bank,{[id]:[]})).length,1);});
test("invalid linked alternatives retain the primary answer",()=>{const id="RHS-J277-046",r=bank.get(id),s=solutions[id][0];for(const raw of [{"nonexistent":[s]},{[id]:[{...s,primary_fingerprint:"stale"}]},{[id]:[s,{...s,solution_id:id+"-ALT2"}]},{[id]:[s,s,s,s,s]},{[id]:[{...s,code:r.model_student_answer}]},{[id]:[{...s,annotation:{...s.annotation,groups:[]}}]},{[id]:[{...s,solution_id:"wrong"}]},{[id]:[{...s,answer:"conflicting text"}]}]){const ix=loadAnswerSolutions(bank,raw);assert.equal(ix.rejected.length,1);assert.equal(answerChoices(r,ix).length,1);}});
