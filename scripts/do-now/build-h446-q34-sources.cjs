#!/usr/bin/env node
'use strict';
/* Historical command retained for CI compatibility. The live reviewed bank is
   the authoring source; this command validates only and never rewrites it. */
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'../..');
(async()=>{
  const bank=JSON.parse(fs.readFileSync(path.join(root,'data/do-now/h446-q34-sources.json'),'utf8'));
  const snapshot=JSON.parse(fs.readFileSync(path.join(root,'data/do-now/migration/h446-source.json'),'utf8'));
  const renderer=fs.readFileSync(path.join(root,'assets/h446-lesson/h446-do-now-q34.js'),'utf8');
  const {validReplacement}=await import('data:text/javascript;base64,'+Buffer.from(renderer).toString('base64'));
  const fail=message=>{throw Error(message)};
  if(bank.course!=='h446'||bank.status!=='reviewed'||bank.schemaVersion!==1)fail('Invalid H446 bank header');
  const ids=Object.keys(bank.lessons).sort();
  if(JSON.stringify(ids)!==JSON.stringify(Object.keys(snapshot.lessons).sort()))fail('Unexpected H446 lesson coverage');
  let structured=0;
  for(const id of ids)for(const slot of ['q3','q4']){
    const entry=bank.lessons[id][slot];
    if(!entry)fail(id+' '+slot+' missing');
    if(entry.priorStage!=='GCSE'&&(!Array.isArray(entry.sourceRefs)||!entry.sourceRefs.length||
      new Set(entry.sourceRefs).size!==entry.sourceRefs.length||entry.sourceRefs.some(ref=>!/^L\d{3}$/.test(ref)||Number(ref.slice(1))>=Number(id)||!bank.lessons[ref.slice(1)])))fail(id+' '+slot+' invalid source');
    if(entry.replacement&&!validReplacement(entry))fail(id+' '+slot+' invalid replacement');
    if(entry.replacement?.worked)structured++;
  }
  console.log('H446_Q34_SOURCE_OK '+JSON.stringify({lessons:ids.length,sources:ids.length*2,structured,mode:'validate-only'}));
})().catch(error=>{console.error(error);process.exitCode=1;});
