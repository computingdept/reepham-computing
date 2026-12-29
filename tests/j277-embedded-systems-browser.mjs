import assert from "node:assert/strict";
import {readFileSync,mkdirSync,writeFileSync} from "node:fs";
import {chromium} from "playwright";
import {parseCurriculumCsv} from "../data/database/curriculum-csv.mjs";
import {typedRecallRule} from "../tools/revision/typed-recall-marking.mjs";
import {matchRecallRule} from "../tools/revision/match-recall-marking.mjs";
import {validateRevisionAttempt} from "../cloudflare/my-work-worker/src/revision-progress.mjs";
const read=p=>readFileSync(p,"utf8");
const auto=parseCurriculumCsv(read("data/database/revision_retrieval.csv"),["question_id"]).filter(r=>r.question_id.startsWith("J277-R-1.1.3-"));
const held=new Set(JSON.parse(read("tools/revision/j277-exam-selection.json")).holds.flatMap(h=>h.ids));
const exams=parseCurriculumCsv(read("data/exam-questions/j277-rhs-practice-drafts.csv"),["rhs_question_id"]).filter(r=>r.rhs_question_id.startsWith("J277-R-1.1.3-")&&!held.has(r.rhs_question_id));
assert.equal(auto.length,10);assert.equal(exams.length,4);
const records=new Map([...auto.map(r=>[r.question_id,r]),...exams.map(r=>[r.rhs_question_id,r])]);
const browser=await chromium.launch({headless:true});
const page=await browser.newPage({viewport:{width:1600,height:900}});
const results=[],posts=[],errors=[];
const url="http://127.0.0.1:8765/tools/revision/j277-practice-preview.html?unit=1.1.3&coverage=1&progressPilot=1";
const out="qa-output/j277-embedded-systems";
await page.addInitScript(()=>{if(window===window.top)sessionStorage.setItem("rhs-my-work-learner-session-v1","Q".repeat(43));});
page.on("pageerror",e=>errors.push(e.message));
await page.route("https://rhsccs-my-work-api.jeromedthompson.workers.dev/v1/learner/revision-progress",async route=>{
 const req=route.request(),headers={"access-control-allow-origin":"*","access-control-allow-methods":"GET,POST,OPTIONS","access-control-allow-headers":"authorization,content-type"};
 if(req.method()==="OPTIONS")return route.fulfill({status:204,headers});
 if(req.method()==="GET")return route.fulfill({json:{course:"J277",progress:[]},headers});
 const body=req.postDataJSON();const valid=validateRevisionAttempt({cohort:"Y11"},body);
 posts.push({body,valid:!!valid});
 return route.fulfill({status:valid?200:400,json:{saved:!!valid},headers});
});
const waitPost=async(id,status,mark)=>{
 await expectPoll(()=>posts.some(p=>p.valid&&p.body.questionId===id&&p.body.status===status&&p.body.mark===mark));
};
async function expectPoll(fn){for(let i=0;i<100;i++){if(fn())return;await new Promise(r=>setTimeout(r,100));}throw Error("Expected progress payload not received");}
const id=async()=> (await page.locator("#source").textContent()).split(" · ")[0];
const visible=async selector=>page.locator(selector).waitFor({state:"visible"});
try{
 await page.goto(url,{waitUntil:"domcontentloaded"});await visible("#app");await visible("#studentProgressFilter");
 assert.equal(await page.locator("#unit option").count(),26);
 const coverage=page.locator("#questionCoverageRows tr").filter({hasText:"1.1.3"});
 assert.deepEqual(await coverage.locator("td").allTextContents(),["12","6"]);
 await page.frameLocator("#guide").locator("#spec-1\\.1\\.3").waitFor({state:"visible"});
 assert.equal(await page.frameLocator("#guide").locator("#spec-1\\.1\\.2").isVisible(),false);
 await page.locator("#questionCoverage summary").click();
 for(const [mode,count] of [["recall",12],["exam",6]]){
  await page.locator("#"+mode).click();
  for(let i=0;i<count;i++){
   const qid=await id(),r=records.get(qid);
   if(r){
    if(mode==="recall"){
     if(r.format==="mcq"||r.format==="true_false"){
      const opts=r.format==="mcq"?JSON.parse(r.options_json):["True","False"];
      const correct=opts.findIndex(v=>v.toLowerCase()===r.answer.toLowerCase());assert.ok(correct>=0);
      await page.locator('#options input[value="'+correct+'"]').check();
     }else if(typedRecallRule(r)){
      await page.locator("#typedResponse").fill(r.answer);await page.locator("#reveal").click();
     }else{
      const rule=matchRecallRule(r);assert.ok(rule,qid);
      for(const [j,pair] of rule.pairs.entries()){
       await page.locator(".recall-match-token").filter({hasText:pair.value}).first().click();
       await page.locator('[data-slot-index="'+j+'"]').click();
      }
      await page.locator("#reveal").click();
     }
     await visible("#answer");assert.equal(await page.locator("#answer").getAttribute("data-result"),"correct",qid);
     await waitPost(qid,"marked",1);
    }else{
     await page.locator("#response").fill(r.model_student_answer);await page.locator("#reveal").click();
     await visible("#answer");assert.equal(await page.locator("#answer .rhs-award-tick").count(),Number(r.marks),qid);
     assert.equal(await page.locator("#answer .revision-mark-scheme").isVisible(),false);
     const rendered=(await page.locator("#answer .rhs-feedback-answer").textContent()).replaceAll("✓","");assert.equal(rendered,r.model_student_answer,qid);
     await page.locator("#reveal").click();await visible("#answer .revision-mark-scheme");
     await page.getByLabel("Marks awarded").selectOption(r.marks);
     await page.getByRole("button",{name:"Record my marks",exact:true}).click();
     await waitPost(qid,"attempted",null);await waitPost(qid,"marked",Number(r.marks));
     if(results.filter(x=>x.mode==="exam").length===0){mkdirSync(out,{recursive:true});await page.screenshot({path:out+"/model-answer.png"});}
    }
    results.push({id:qid,mode,passed:true});
   }
   if(i<count-1)await page.locator("#next").click();
  }
 }
 assert.equal(results.length,14);assert.equal(new Set(results.map(r=>r.id)).size,14);
 assert.equal(posts.filter(p=>!p.valid).length,0);assert.deepEqual(errors,[]);
 console.log("EMBEDDED_SYSTEMS_BROWSER_PASS",JSON.stringify({auto:10,exam:4,posts:posts.length,liveDataWritten:false}));
}finally{
 mkdirSync(out,{recursive:true});writeFileSync(out+"/report.json",JSON.stringify({results,posts,errors},null,2));await browser.close();
}
