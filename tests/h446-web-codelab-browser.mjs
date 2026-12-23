import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {createWebEvidenceExport} from '../data/database/coding_lab/web/evidence-adapter.mjs';

const bank=JSON.parse(await readFile(new URL('../data/database/coding_lab/web/h446-web-pilot.json',import.meta.url),'utf8'));
const base=process.env.WEB_LAB_URL || 'http://127.0.0.1:8768/exercise/h446/coding-lab/web-pilot.html';
const browser=await chromium.launch();
let partCount=0,checkCount=0,clipboardCount=0,stageCount=0;
try {
 const context=await browser.newContext({viewport:{width:1440,height:900},permissions:['clipboard-read','clipboard-write']});
 const page=await context.newPage();
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 assert.equal(bank.tasks.length,16);
 // Exercise the adapter itself for every bank entry, including stale results.
 for(const t of bank.tasks){
  const snapshots=t.parts.map(q=>({part_id:q.id,code:q.model,checked_code:q.model,completed:true,items:q.checks.map(c=>({label:c[0],ok:true}))}));
  const x=createWebEvidenceExport(t,snapshots);
  assert.equal(x.records.length,t.parts.length);
  assert.equal(x.text,[`H446 Web Technologies · ${t.title}`,t.scenario,...t.parts.flatMap(q=>[q.prompt,q.model,q.checks.map(c=>'PASS '+c[0]).join('\n')])].join('\n\n'));
  for(const [i,record] of x.records.entries()){
   assert.equal(record.reference.language_id,t.parts[i].language);
   assert.equal(record.assessments[0].part_id,t.parts[i].id);
   assert.equal(record.assessments[0].earned,t.parts[i].checks.length);
  }
  assert.throws(()=>createWebEvidenceExport(t,[{...snapshots[0],checked_code:'stale'},...snapshots.slice(1)]),/stale checked answer/);
  assert.throws(()=>createWebEvidenceExport(t,[{...snapshots[0],items:[]},...snapshots.slice(1)]),/incomplete practical checks/);
 }
 for(const task of bank.tasks){
  await page.goto(base+'?id='+task.id);
  await page.waitForFunction(id=>document.querySelector('#title').textContent.startsWith(id+' –'),task.id);
  assert.equal(await page.locator('#challenge').inputValue(),task.id);
  assert.equal(await page.locator('#level').inputValue(),String(task.level));
  for(let i=0;i<task.parts.length;i++){
   const q=task.parts[i];
   const editor=page.locator('#editor'),support=page.locator('#support'),feedback=page.locator('#feedback');
   const questionText=await page.locator('#question').textContent();
   assert.ok(questionText.includes(q.prompt.replace(/\`/g,'')),q.id+' question');
   await page.locator('#phase0').click();
   assert.equal(await page.locator('#phase0').getAttribute('aria-expanded'),'true');
   assert.equal(await support.locator('ol li').count(),q.teaching.iDo.steps.length);
   assert.equal(await support.locator('pre').first().textContent(),q.teaching.iDo.example);
   assert.equal(await editor.inputValue(),q.starter);
   assert.ok(await page.locator('#run').isDisabled());
   assert.equal(await support.getByText('Model solution',{exact:true}).count(),0);
   stageCount++;
   await page.locator('#phase1').click();
   assert.equal(await page.locator('#phase1').getAttribute('aria-expanded'),'true');
   assert.equal(await support.locator('ol li').count(),q.teaching.weDo.prompts.length);
   assert.equal(await editor.inputValue(),q.starter);
   assert.equal(await support.getByText('Model solution',{exact:true}).count(),0);
   const guidedDraft=q.starter+'\n ';
   await editor.fill(guidedDraft);
   stageCount++;
   await page.locator('#phase2').click();
   assert.equal(await page.locator('#phase2').getAttribute('aria-expanded'),'true');
   assert.equal(await editor.inputValue(),q.starter);
   assert.equal(await support.getByText('Model solution',{exact:true}).count(),0);
   assert.ok(await page.locator('#copy').isDisabled());
   assert.ok(await page.locator('#markingSupport').isHidden());
   assert.equal(await page.locator('#question').textContent(),questionText);
   stageCount++;
   // A guided draft must not become the independent answer.
   const independentDraft=q.starter+'\n  ';
   await editor.fill(independentDraft);
   await page.locator('#phase1').click();
   assert.equal(await editor.inputValue(),guidedDraft);
   await page.locator('#phase2').click();
   assert.equal(await editor.inputValue(),independentDraft);
   // Submit a known incorrect program, then the canonical model.
   await editor.fill(q.language==='javascript'?'function broken( {':'');
   await page.locator('#run').click();
   await page.waitForFunction(()=>document.querySelector('#support').textContent.includes('Model solution'),null,{timeout:10000});
   assert.ok(await page.locator('#copy').isDisabled(),q.id+' incorrect answer');
   const studentCode=q.id==='WEB09-a'?q.model+'\n// My independent answer':q.model;
   await editor.fill(studentCode);
   await page.locator('#run').click();
   const expected=q.checks.length+'/'+q.checks.length+' tests passed';
   await page.waitForFunction(expected=>document.querySelector('#feedback').textContent.trim()===expected,expected,{timeout:12000});
   assert.equal(await page.locator('#testResults .ok').count(),q.checks.length);
   assert.equal(await page.locator('#testResults .bad').count(),0);
   assert.ok(await page.locator('#markingSupport').isVisible());
   // For JavaScript wait for the sample preview to finish.
   if(q.language==='javascript'){
    await page.waitForFunction(()=>!['Running…','Waiting for input…'].includes(document.querySelector('#formOutput').textContent),null,{timeout:10000});
   }
   partCount++;checkCount+=q.checks.length;
   console.log(q.id,expected);
   if(i+1<task.parts.length){
    assert.ok(await page.locator('#copy').isDisabled());
    await page.locator('#next').click();
   }
  }
  assert.ok(await page.locator('#copy').isEnabled(),task.id+' clipboard unlock');
  await page.locator('#copy').click();
  await page.waitForFunction(()=>document.querySelector('#counter').textContent.includes('Evidence copied'));
  const evidence=await page.evaluate(()=>navigator.clipboard.readText());
  const expectedText=[`H446 Web Technologies · ${task.title}`,task.scenario,...task.parts.flatMap(q=>[q.prompt,q.id==='WEB09-a'?q.model+'\n// My independent answer':q.model,q.checks.map(c=>'PASS '+c[0]).join('\n')])].join('\n\n');
  assert.equal(evidence,expectedText,task.id+' unchanged evidence format');
  for(const q of task.parts){
   assert.ok(evidence.includes(q.prompt),q.id+' clipboard question');
   assert.ok(evidence.includes(q.id==='WEB09-a'?q.model+'\n// My independent answer':q.model),q.id+' clipboard code');
   for(const c of q.checks)assert.ok(evidence.includes('PASS '+c[0]),q.id+' clipboard test');
  }
  clipboardCount++;
  assert.ok(await page.locator('#printPortfolio').isEnabled());
  await page.evaluate(()=>{window.print=()=>{};});
  await page.locator('#printPortfolio').click();
  const portfolio=page.locator('#portfolioPrint');
  assert.equal(await portfolio.locator('pre').count(),task.parts.length);
  for(const [i,q] of task.parts.entries()){
   assert.equal(await portfolio.locator('pre').nth(i).textContent(),q.id==='WEB09-a'?q.model+'\n// My independent answer':q.model);
   assert.ok((await portfolio.textContent()).includes(q.prompt));
   for(const c of q.checks)assert.ok((await portfolio.textContent()).includes('PASS '+c[0]));
  }
  assert.ok((await portfolio.textContent()).includes('not OCR examination marks'));
  assert.equal(await portfolio.locator('.portfolio-answer span').count(),3);
  if(['WEB01','WEB09','WEB13','WEB16'].includes(task.id)){
   const pdf=await page.pdf({format:'A4',preferCSSPageSize:true,displayHeaderFooter:false});
   assert.equal(pdf.subarray(0,5).toString(),'%PDF-');assert.ok(pdf.length>1000);
  }
  await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
  assert.equal(await portfolio.textContent(),'');
  // Changing a previously successful independent answer invalidates completion.
  await page.locator('#editor').fill('changed answer');
  assert.ok(await page.locator('#copy').isDisabled());
  assert.ok(await page.locator('#printPortfolio').isDisabled());
 }
 // The embedded tab must show the student-authored title, not the model or host page title.
 await page.goto(base+'?id=WEB01');
 await page.waitForFunction(()=>document.querySelector('#title').textContent.startsWith('WEB01 –'));
 assert.ok(await page.locator('#browserChrome').isVisible());
 assert.equal(await page.locator('#browserTitle').textContent(),'Untitled page');
 await page.locator('#phase2').click();
 await page.locator('#editor').fill('<html><head><title>Rail museum</title></head><body></body></html>');
 await page.locator('#run').click();
 await page.waitForFunction(()=>document.querySelector('#browserTitle').textContent==='Rail museum');
 assert.equal(await page.frameLocator('#preview').locator('body').textContent(),'');
 await page.locator('#editor').fill('<html><head><title>Another &amp; museum</title></head><body></body></html>');
 await page.locator('#run').click();
 await page.waitForFunction(()=>document.querySelector('#browserTitle').textContent==='Another & museum');
 await page.locator('#next').click();
 assert.equal(await page.locator('#browserTitle').textContent(),'Untitled page');
 await page.goto(base+'?id=WEB09');
 await page.waitForFunction(()=>document.querySelector('#title').textContent.startsWith('WEB09 –'));
 assert.ok(await page.locator('#browserChrome').isHidden());
 console.log('Browser title preview checks passed');
 assert.equal(partCount,28);assert.equal(checkCount,107);assert.equal(stageCount,84);assert.equal(clipboardCount,16);
 assert.deepEqual(errors,[]);
 console.log({partCount,checkCount,stageCount,clipboardCount});
}finally{await browser.close();}
