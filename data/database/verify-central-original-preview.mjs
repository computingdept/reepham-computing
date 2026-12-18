/* node data/database/verify-central-original-preview.mjs
 * Source-parity and controller test doubles. Not a browser/projection test.
 */
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {selectLessonProse,previewLessonProse} from "../../assets/rhs-youdo/h446-lesson-prose-preview.mjs";
import {inventorySource,prepareOriginalPreview} from "./central-original-preview.mjs";
export function validateOriginal(source){
 const legacy=selectLessonProse(source.text),candidate=prepareOriginalPreview(source);
 assert.deepEqual(candidate.record,legacy.record);
 assert.equal(candidate.markup,legacy.markup);
 assert.equal((candidate.markup.match(/class="rhs-award-tick"/g)||[]).length,3);
 assert.equal(candidate.source_sha,source.sha);
 assert.throws(()=>prepareOriginalPreview({...source,path:"wrong.csv"}),/source/);
 assert.throws(()=>prepareOriginalPreview({...source,sha:"invalid"}),/snapshot/);
 const changed=source.text.replace(legacy.parts[0],legacy.parts[0]+" altered");
 assert.notEqual(changed,source.text);
 assert.throws(()=>prepareOriginalPreview({...source,text:changed}),/changed/);
 return {identicalMarkup:true,ticks:3,negativeChecks:3};
}
export async function validateController(source){
 const legacy=selectLessonProse(source.text),saved={document:globalThis.document,fetch:globalThis.fetch,location:globalThis.location};
 async function run(search,{badPrompt=false,badStyle=false,badSource=false}={}){
  let mounted="",replaced=0,details=0,removed=0,loaded=0;
  const heading={textContent:"WORKED ANSWER · 3 MARKS"};
  const li=legacy.parts.map(part=>({querySelector:s=>({textContent:s.includes("text")?part:"[1]"})}));
  const list={querySelectorAll:()=>li,cloneNode:()=>({}),replaceWith:()=>{replaced++;}};
  const prompt={textContent:badPrompt?"wrong question":legacy.record.rhs_question_text,children:[]};
  const sol={children:[heading,list],querySelector:s=>s.includes("strong")?heading:list};
  const card={querySelector:s=>s===".youdo-question-prompt"?prompt:s===".youdo-solution"?sol:null};
  const untouched={querySelector:()=>{throw Error("Other lesson card touched");}};
  const root={dataset:{h446Y12Shared:"true"},querySelectorAll:()=>[card,untouched,untouched]};
  const answer={matches:s=>s===".rhs-feedback-model",querySelectorAll:s=>s===".rhs-award-tick"?Array(3).fill({}):[],after:()=>{details++;}};
  globalThis.location={search};
  globalThis.fetch=async()=>({ok:!badSource,text:async()=>source.text});
  globalThis.document={head:{append:s=>{loaded++;if(badStyle)s.onerror();else s.onload();}},createElement:tag=>{
   if(tag==="template")return {set innerHTML(v){mounted=v;},content:{querySelector:()=>({remove(){}}),firstElementChild:answer}};
   if(tag==="link")return {remove:()=>{removed++;}};
   return {append(){}};
  }};
  let failure=null;
  try{await previewLessonProse(root);}catch(e){failure=e;}
  return {mounted,replaced,details,removed,loaded,heading:heading.textContent,failure};
 }
 try{
  const a=await run("?exam-feedback=1"),b=await run("?exam-feedback=1&central-question=1");
  assert.equal(a.failure,null);assert.equal(b.failure,null);assert.equal(a.mounted,b.mounted);assert.equal(b.replaced,1);assert.equal(b.details,1);assert.equal(b.loaded,2);assert.equal(b.heading,"STUDENT MODEL ANSWER · PREVIEW · 3 MARKS");
  for(const scenario of [{badPrompt:true},{badStyle:true},{badSource:true}]){
   const result=await run("?exam-feedback=1&central-question=1",scenario);
   assert.ok(result.failure);assert.equal(result.replaced,0);assert.equal(result.details,0);assert.equal(result.heading,"WORKED ANSWER · 3 MARKS");
   if(scenario.badStyle)assert.equal(result.removed,2);
  }
  return {legacyAndCentralParity:true,unchangedOtherCards:true,fallbackChecks:3};
 }finally{Object.assign(globalThis,saved);}
}
const path="data/database/you_do.csv",bytes=readFileSync(new URL("../../"+path,import.meta.url));
const source={path,sha:createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex"),text:bytes.toString("utf8")};
assert.equal((await inventorySource(source.text)).sha,source.sha);
console.log(JSON.stringify({source:validateOriginal(source),controller:await validateController(source)},null,2));
