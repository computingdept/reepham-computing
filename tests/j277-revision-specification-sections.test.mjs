import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {specificationSections,parentUnit,practiceForSpecification} from "../tools/revision/j277-specification-sections.mjs";
import {createRevisionPracticeIndex} from "../tools/revision/j277-practice-read-model.mjs";
const read=p=>readFile(new URL("../"+p,import.meta.url),"utf8");
test("all detailed selector choices correspond to original guide headings",async()=>{
 assert.equal(specificationSections.length,26);
 assert.equal(new Set(specificationSections.map(s=>s.id)).size,26);
 for(const s of specificationSections){
  const html=await read("docs/audits/j277-spec-led-"+parentUnit(s.id)+".html");
  assert.ok(html.includes('<section id="spec-'+s.id+'"><h2>'+s.id+' '+s.title+'</h2>'),s.id);
 }
});
test("detailed projections preserve question records, holds and all original broad-unit coverage",async()=>{
 const [retrievalCsv,examCsv,coverageCsv,selection]=await Promise.all([
  read("data/database/do_now.csv"),read("data/exam-questions/j277-rhs-practice-drafts.csv"),read("data/database/j277_specification_coverage.csv"),read("tools/revision/j277-exam-selection.json")]);
 const model=createRevisionPracticeIndex({retrievalCsv,examCsv,coverageCsv,examSelection:JSON.parse(selection)});
 for(const [parent,unit] of Object.entries(model.byUnit)){
  assert.equal(practiceForSpecification(model,parent),unit);
  for(const kind of ["recall","exam"]){
   const projected=specificationSections.filter(s=>parentUnit(s.id)===parent).flatMap(s=>practiceForSpecification(model,s.id)[kind]);
   assert.deepEqual([...new Set(projected.map(x=>x.id))].sort(),unit[kind].map(x=>x.id).sort(),parent+" "+kind);
   assert.ok(projected.every(x=>unit[kind].includes(x)));
  }
 }
});
test("multi-section mappings and legacy data storage subdivisions remain accessible",()=>{
 const item=(kind,id,refs)=>({kind,id,specificationRefs:refs,flags:[]});
 const shared=item("recall","shared",["1.2.4 Sound","1.2.5"]);
 const other=item("exam","other",["1.2.3"]);
 const model={byUnit:{"1.2":{recall:[shared],exam:[other]}}};
 assert.deepEqual(practiceForSpecification(model,"1.2.4"),{recall:[shared],exam:[]});
 assert.deepEqual(practiceForSpecification(model,"1.2.5"),{recall:[shared],exam:[]});
 assert.deepEqual(practiceForSpecification(model,"1.2.3"),{recall:[],exam:[other]});
});
