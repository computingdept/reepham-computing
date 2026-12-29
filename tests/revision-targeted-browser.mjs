import assert from "node:assert/strict";
import {readFileSync,mkdirSync,writeFileSync} from "node:fs";
import {chromium} from "playwright";
import {parseCurriculumCsv} from "../data/database/curriculum-csv.mjs";
import {validateRevisionAttempt} from "../cloudflare/my-work-worker/src/revision-progress.mjs";
const read=p=>readFileSync(p,"utf8");
const targets={J277:{"1.1.2":[6,7],"1.2.5":[7,9],"1.5.2":[8,7],"2.5.2":[11,4]},H446:{"1.5.2":[6,4],"2.1.2":[7,7],"2.1.3":[6,6],"2.1.4":[6,2],"2.1.5":[7,7]}};
const auto=parseCurriculumCsv(read("data/database/revision_retrieval.csv"),["question_id"]).filter(r=>targets[r.course]?.[JSON.parse(r.spec_points_json)[0]]);
const exams=Object.keys(targets).flatMap(c=>parseCurriculumCsv(read("data/exam-questions/"+c.toLowerCase()+"-rhs-practice-drafts.csv"),["rhs_question_id"]).filter(r=>r.rhs_question_id.startsWith(c+"-R-")&&targets[c][r.spec_point]));
assert.equal(auto.length,25);assert.equal(exams.length,3);
const records=new Map([...auto.map(r=>[r.question_id,r]),...exams.map(r=>[r.rhs_question_id,r])]);
const browser=await chromium.launch({headless:true});
const results=[],posts=[],errors=[],out="qa-output/revision-targeted";
try{
 for(const [course,sections] of Object.entries(targets)){
 const page=await browser.newPage({viewport:{width:1600,height:900}});
 await page.addInitScript(()=>{if(window===window.top)sessionStorage.setItem("rhs-my-work-learner-session-v1","Q".repeat(43));});
 page.on("pageerror",e=>errors.push({course,message:e.message}));
 await page.route("https://rhsccs-my-work-api.jeromedthompson.workers.dev/v1/learner/revision-progress",async route=>{
 const req=route.request(),headers={"access-control-allow-origin":"*","access-control-allow-methods":"GET,POST,OPTIONS","access-control-allow-headers":"authorization,content-type"};
 if(req.method()==="OPTIONS")return route.fulfill({status:204,headers});
 if(req.method()==="GET")return route.fulfill({json:{course,progress:[]},headers});
 const body=req.postDataJSON(),valid=!!validateRevisionAttempt({cohort:course==="J277"?"Y11":"Y13"},body);posts.push({course,body,valid});
 return route.fulfill({status:valid?200:400,json:{saved:valid},headers});
 });
 const waitPost=async(id,status,mark)=>{for(let i=0;i<100;i++){if(posts.some(p=>p.valid&&p.body.questionId===id&&p.body.status===status&&p.body.mark===mark))return;await new Promise(r=>setTimeout(r,100));}throw Error("Expected progress "+id+" "+status);};
 const visible=s=>page.locator(s).waitFor({state:"visible"});
 const first=Object.keys(sections)[0];
 await page.goto("http://127.0.0.1:8765/tools/revision/"+course.toLowerCase()+"-practice-preview.html?unit="+first+"&coverage=1&progressPilot=1",{waitUntil:"domcontentloaded"});
 await visible("#app");
 if(course==="J277")await visible("#studentProgressFilter");
 assert.equal(await page.locator("#unit option").count(),course==="J277"?26:24);
 for(const [spec,counts] of Object.entries(sections)){
 const row=page.locator("#questionCoverageRows tr").filter({hasText:spec});
 assert.deepEqual(await row.locator("td").allTextContents(),counts.map(String),course+" "+spec);
 }
 await page.locator("#questionCoverage summary").click();
 for(const [spec,counts] of Object.entries(sections)){
 await page.locator("#unit").selectOption(spec);
 for(const [mode,count] of [["recall",counts[0]],["exam",counts[1]]]){
 await page.locator("#"+mode).click();
 for(let i=0;i<count;i++){
 const id=(await page.locator("#source").textContent()).split(" · ")[0],r=records.get(id);
 if(r){
 if(mode==="recall"){
 const opts=JSON.parse(r.options_json),correct=opts.indexOf(r.answer);assert.ok(correct>=0,id);
 await page.locator('#options input[value="'+correct+'"]').check();await visible("#answer");
 assert.equal(await page.locator("#answer").getAttribute("data-result"),"correct",id);await waitPost(id,"marked",1);
 }else{
 await page.locator("#response").fill(r.model_student_answer);await page.locator("#reveal").click();await visible("#answer");
 assert.equal(await page.locator("#answer .rhs-award-tick").count(),Number(r.marks),id);
 assert.equal(await page.locator("#answer .revision-mark-scheme").isVisible(),false,id);
 assert.equal((await page.locator("#answer .rhs-feedback-answer").textContent()).replaceAll("✓",""),r.model_student_answer,id);
 await page.locator("#reveal").click();await visible("#answer .revision-mark-scheme");
 await page.getByLabel("Marks awarded").selectOption(r.marks);await page.getByRole("button",{name:"Record my marks",exact:true}).click();
 await waitPost(id,"attempted",null);await waitPost(id,"marked",Number(r.marks));
 mkdirSync(out,{recursive:true});await page.screenshot({path:out+"/"+id+".png"});
 }
 results.push({id,course,mode,passed:true});
 }
 if(i<count-1)await page.locator("#next").click();
 }
 }
 }
 await page.close();
 }
 assert.equal(results.length,28);assert.equal(new Set(results.map(r=>r.id)).size,28);
 assert.equal(posts.filter(p=>!p.valid).length,0);assert.deepEqual(errors,[]);
 console.log("TARGETED_REVISION_BROWSER_PASS",JSON.stringify({questions:results.length,posts:posts.length,liveDataWritten:false}));
}finally{mkdirSync(out,{recursive:true});writeFileSync(out+"/report.json",JSON.stringify({results,posts,errors},null,2));await browser.close();}
