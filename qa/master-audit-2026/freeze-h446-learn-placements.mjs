import assert from "node:assert/strict";
import {readFileSync,writeFileSync} from "node:fs";
import {curriculumFields,resolveCurriculumSources} from "../../data/database/shared-curriculum-read-model.mjs";
const read=p=>readFileSync(p,"utf8"),clean=s=>String(s??"").replace(/\s+/g," ").trim();
  const learnFingerprint=values=>{
    let h=14695981039346656037n;
    for(const ch of JSON.stringify(values)){h^=BigInt(ch.codePointAt(0));h=BigInt.asUintN(64,h*1099511628211n);}
    return h.toString(16).padStart(16,"0");
  };

const sources=Object.fromEntries(Object.keys(curriculumFields).map(n=>[n,read("data/database/"+n+".csv")]));
const lessons={};let knowledge=0,vocabulary=0;
for(let n=1;n<=320;n++){
 if([36,37].includes(n)||(n>=161&&n<=180))continue;
 const id=String(n).padStart(3,"0"),cfg=JSON.parse(read("data/catchup/h446-"+id+".json")),curr=resolveCurriculumSources(sources,id,"H446"),blocks=cfg.stages[1].blocks;
 const p={knowledge:{},vocabulary:{}};
 for(const [slot,r] of curr.authoredKnowledge){
  const b=blocks[Number(slot.split(".")[1])];
  assert.ok(b?.type==="paragraph"&&clean(b.title)===clean(r.stage_title)&&clean(b.text)===clean(r.teaching_text),id+":"+slot);
  p.knowledge[slot]={order:r.stage_order,source_path:r.source_path,fingerprint:learnFingerprint([clean(b.title),clean(b.text)])};knowledge++;
 }
 for(const [slot,r] of curr.authoredVocabulary){
  const [,bi,ji]=slot.split(".").map(Number),b=blocks[bi],m=b?.items?.[ji]?.match(/^(.+?)\s+[—–]\s+(.+)$/);
  assert.ok(b.type==="facts"&&m&&clean(m[1]).toLowerCase()===clean(r.term).toLowerCase()&&clean(m[2])===clean(r.definition),id+":"+slot);
  p.vocabulary[slot]={order:r.term_order,source_path:r.source_path,fingerprint:learnFingerprint([clean(m[1]).toLowerCase(),clean(m[2])])};vocabulary++;
 }
 lessons[id]=p;
}
assert.equal(Object.keys(lessons).length,298);
writeFileSync("data/database/h446-learn-placement-register.json",JSON.stringify({baseline:"c69649b396d7f6d94fec19b72fac8b5e1920c0cc",lessons},null,2)+"\n");
console.log("H446_LEARN_FROZEN_PROOF "+JSON.stringify({lessons:298,knowledge,vocabulary}));
