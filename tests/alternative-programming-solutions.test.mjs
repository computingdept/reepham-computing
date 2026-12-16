import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {parseBank} from "../assets/rhs-youdo/student-answer-pilot.mjs";
import {alternativeMarkup} from "../assets/rhs-youdo/alternative-programming-preview.mjs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const bank=new Map([...parseBank(read("data/exam-questions/j277-rhs-practice-drafts.csv")),...parseBank(read("data/exam-questions/h446-rhs-practice-drafts.csv"))]);
const solutions=JSON.parse(read("data/exam-questions/alternative-programming-solutions.json"));
function runSubset(code,scenario){
 const spec=Array.isArray(scenario)?{inputs:scenario}:scenario;
 const inputs=spec.inputs||[],randoms=spec.random||[],bindings=spec.bindings||{},args=spec.args||[];
 const vars=new Set(Object.keys(bindings)),params=new Set();let fn=null;
 const lines=code.split("\n").map(x=>x.trim()).filter(Boolean);
 const js=lines.map(line=>{
  let m;
  if((m=line.match(/^function (\w+)\(([^)]*)\)$/))){fn=m[1];for(const name of m[2].split(",").map(x=>x.trim()).filter(Boolean))params.add(name);return "function "+fn+"("+m[2]+"){"}
  if(line==="endfunction")return "}";
  if(/^return .+$/.test(line))return line+";";
  if(/^if .* then$/.test(line))return "if ("+line.slice(3,-5)+") {";
  if(/^while /.test(line))return "while ("+line.slice(6)+") { if(++steps>1000)throw Error('loop limit');";
  if(line==="do")return "do {if(++steps>1000)throw Error('loop limit');";
  if(/^until /.test(line))return "} while (!("+line.slice(6)+"));";
  if(line==="else")return "} else {";
  if(line==="endif"||line==="endwhile")return "}";
  if(/^print\(.+\)$/.test(line)||line==="SoundAlarm()")return line+";";
  m=line.match(/^([A-Za-z_]\w*) = (.+)$/);if(!m)throw Error("unsupported ERL line: "+line);vars.add(m[1]);return line+";";
 }).join("\n").replace(/\bAND\b/g,"&&").replace(/\bOR\b/g,"||").replace(/(?<![!=<>])==(?!=)/g,"===").replace(/!=(?!=)/g,"!==");
 for(const name of params)vars.delete(name);
 const out=[];let pos=0,rpos=0;
 const input=()=>{if(pos>=inputs.length)throw Error("extra input");return String(inputs[pos++])};
 const random=(lo,hi)=>{if(rpos>=randoms.length)throw Error("extra random call");const v=randoms[rpos++];if(!Number.isInteger(v)||v<lo||v>hi)throw Error("random fixture out of range");return v;};
 const decl=[...vars].map(name=>name+(Object.hasOwn(bindings,name)?" = bindings["+JSON.stringify(name)+"]":"")).join(",");
 new Function("input","print","int","float","str","random","SoundAlarm","bindings","args","let steps=0;"+(decl?"let "+decl+";\n":"")+js+(fn?"\nprint("+fn+"(...args));":""))(input,x=>out.push(x),x=>Number.parseInt(x,10),Number,String,random,()=>out.push("ALARM"),bindings,args);
 if(pos!==inputs.length||rpos!==randoms.length)throw Error("unused input/random fixture");return out;
}
function runCSharpSubset(code,scenario){
 const state=JSON.parse(JSON.stringify(scenario.state||{})),args=scenario.args||[],inputs=scenario.inputs||[],out=[];let pos=0,method=null;
 let js=code.replace(/^public (?:void|bool) (\w+)\(([^)]*)\)/m,(_,name,parameters)=>{method=name;return "function "+name+"("+parameters.split(",").map(x=>x.trim().split(/\s+/).pop()).join(",")+")";})
 .replace(/\bint\.Parse\(Console\.ReadLine\(\)\)/g,"readInt()")
 .replace(/\bConsole\.WriteLine\(/g,"print(")
 .replace(/\b(\w+)\.ToString\(\)/g,"String($1)")
 .replace(/\bnumber\s*\/=\s*8;/g,"number = Math.trunc(number / 8);")
 .replace(/\b(?:int|string|bool)\s+(\w+)\s*=/g,"let $1 =")
 .replace(/\bdo\s*\{/g,"do { if(++steps>1000)throw Error('loop limit');");
 const keys=Object.keys(state),declarations=keys.map(k=>"let "+k+"=state["+JSON.stringify(k)+"];").join("\n");
 const end=method?"\nconst result="+method+"(...args);\nreturn [result ?? null,{"+keys.join(",")+"}];":"\nreturn out;";
 const result=new Function("state","args","out","readInt","print","let steps=0;\n"+declarations+"\n"+js+end)(state,args,out,()=>{if(pos>=inputs.length)throw Error("extra input");return Number.parseInt(inputs[pos++],10);},v=>out.push(v));
 if(pos!==inputs.length)throw Error("unused input");return result;
}
test("alternative solutions preserve marks, reject stale primary and execute authored ERL subset",()=>{for(const [id,options] of Object.entries(solutions)){const r=bank.get(id);for(const s of options){const html=alternativeMarkup(r,s);assert.equal((html.match(/class="rhs-award-tick"/g)||[]).length,Number(r.marks),id);assert.doesNotMatch(html,/rhs-feedback-notes/);assert.throws(()=>alternativeMarkup({...r,model_student_answer:r.model_student_answer+" changed"},s));for(const [input,expected] of s.validation.cases)assert.deepEqual(s.language==="C#"?runCSharpSubset(s.code,input):runSubset(s.code,input),expected,id);}}});

import {loadAnswerSolutions,answerChoices} from "../data/exam-questions/answer-solutions-loader.mjs";
import {fingerprint} from "../assets/rhs-youdo/exam-feedback-preview.mjs";
test("linked solutions retain primary and support one to five choices",()=>{const index=loadAnswerSolutions(bank,solutions);assert.equal(index.rejected.length,0);for(const r of bank.values()){const choices=answerChoices(r,index);assert.equal(choices[0].solution,null);assert.equal(choices[0].number,1);assert.equal(choices.length,1+(solutions[r.rhs_question_id]||[]).length);assert.ok(choices.length<=5);}const id="RHS-J277-046",r=bank.get(id),s=solutions[id][0];const rows=Array.from({length:4},(_,i)=>{const code=s.code+"\n// synthetic capacity test "+(i+1);return {...s,solution_id:id+"-ALT"+(i+1),code,annotation:{...s.annotation,fingerprint:fingerprint({...r,model_student_answer:code})}}});assert.deepEqual(answerChoices(r,loadAnswerSolutions(bank,{[id]:rows})).map(x=>x.number),[1,2,3,4,5]);assert.equal(answerChoices(r,loadAnswerSolutions(bank,{[id]:[]})).length,1);});
test("invalid linked alternatives retain the primary answer",()=>{const id="RHS-J277-046",r=bank.get(id),s=solutions[id][0];for(const raw of [{"nonexistent":[s]},{[id]:[{...s,primary_fingerprint:"stale"}]},{[id]:[s,{...s,solution_id:id+"-ALT2"}]},{[id]:[s,s,s,s,s]},{[id]:[{...s,code:r.model_student_answer}]},{[id]:[{...s,annotation:{...s.annotation,groups:[]}}]},{[id]:[{...s,solution_id:"wrong"}]},{[id]:[{...s,answer:"conflicting text"}]}]){const ix=loadAnswerSolutions(bank,raw);assert.equal(ix.rejected.length,1);assert.equal(answerChoices(r,ix).length,1);}});
