/* Review-only source projection for the existing Gold Print renderer.
 * Same stable core register and selector as classroom delivery. */
import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {indexCoreTables,coreFields,registeredCorePlacement,applyCorePlacement} from "../../data/database/central-j277-bulk-core.mjs";
import {indexExampleTables,registeredExamples,applyExamplePlacements} from "../../data/database/central-j277-bulk-examples.mjs";
import {projectExistingAssessment} from "../../data/database/central-j277-assessment-consumers.mjs";
import {resolveCurriculumSources,curriculumFields} from "../../data/database/shared-curriculum-read-model.mjs";
const read=p=>readFileSync(new URL("../../"+p,import.meta.url),"utf8");
const json=p=>JSON.parse(read(p)),hash=s=>createHash("sha256").update(s).digest("hex");
const registerPath="data/database/j277-core-preview-register.json",registry=json(registerPath);
const sources=Object.fromEntries(Object.keys(curriculumFields).map(n=>[n,read("data/database/"+n+".csv")]));
const index=indexCoreTables(sources),records=[];
const printVocabRegisterPath="data/database/j277-print-vocabulary-register.json",printVocabRegister=json(printVocabRegisterPath);
assert.equal(printVocabRegister.course,"J277");assert.equal(printVocabRegister.scope,"existing_gold_print_vocabulary_slots");
assert.deepEqual(Object.keys(printVocabRegister.placements).sort(),Object.keys(registry.placements).filter(id=>Number(id)>=21).sort());
let printVocabSlots=0,printVocabSelections=0;
const exampleRegisterPath="data/database/j277-example-preview-register.json",exampleRegister=json(exampleRegisterPath);
const exampleSources=Object.fromEntries(["i_do","we_do"].map(n=>[n,read("data/database/"+n+".csv")]));
const exampleIndex=indexExampleTables(exampleSources);
const printWorkedRegisterPath="data/database/j277-print-worked-selection-register.json",printWorkedRegister=json(printWorkedRegisterPath);
assert.equal(printWorkedRegister.course,"J277");assert.equal(printWorkedRegister.scope,"existing_gold_print_worked_example_slots");
const masterPath="lessons/j277/code-first-master-20261021.json",master=json(masterPath).lessons;
let generatedLearn=0,printRetrieval=0,printExampleStages=0,learnExamplePlacements=0;
for(const id of Object.keys(registry.placements)){
 const placement=registeredCorePlacement(registry,id),ownerPath="lessons/j277/autumn2-"+id+".json",owner=json(ownerPath)[id];
 const selected=applyCorePlacement(index,owner,placement);
 assert.deepEqual(selected,owner);
 const core={objectives:selected.o,new_learning:selected.c,vocabulary:selected.v};
 const printVocabOrders=printVocabRegister.placements[id]||[];
 // Existing approved Gold template renders the first four term placements.
 // Record their identities independently of the full classroom vocabulary.
 const vocabRows=index.vocabulary.get(id)||[];
 const printVocabulary=printVocabOrders.map(order=>{
  const matches=vocabRows.filter(r=>r.term_order===order);
  assert.equal(matches.length,1,id+" unique Print vocabulary row");
  return [matches[0].term,matches[0].definition];
 });
 if(Number(id)>=21){
  assert.equal(new Set(printVocabOrders).size,printVocabOrders.length);
  assert.deepEqual(printVocabulary,owner.v.slice(0,4),id+" existing Print vocabulary selection");
  printVocabSlots+=printVocabulary.length;
  if(owner.v.length>4)printVocabSelections++;
 }
 const examplePlacement=registeredExamples(exampleRegister,id,selected);
 const examples=examplePlacement?applyExamplePlacements(exampleIndex,selected,examplePlacement):selected;
 assert.deepEqual(examples,selected,id+" existing example parity");
 const exampleFields={m:examples.m,w:examples.w,wSteps:examples.wSteps};
 const worked=printWorkedRegister.placements[id];
 let printWorked=null;
 if(worked){
  const orders=worked.model_orders;
  const registeredModel=examplePlacement?.placements.find(p=>p.table==="i_do"&&p.example_order==="1");
  assert.ok(registeredModel,id+" verified model source");
  assert.ok(owner.m.st.length>5);assert.deepEqual(orders,registeredModel.stage_orders.slice(0,5));
  const steps=orders.map(order=>examples.m.st[Number(order)-1]);
  assert.deepEqual(steps,owner.m.st.slice(0,5));
  const knowledge=worked.knowledge_orders?.map(order=>core.new_learning[Number(order)-1])||null;
  if(knowledge)assert.deepEqual(knowledge,owner.c.slice(0,5));
  printWorked={orders,steps,knowledgeOrders:worked.knowledge_orders||null,knowledge,review:worked.review};
 }
 const assessment=projectExistingAssessment(id,owner,master[id]);
 const placements=examplePlacement?.placements||[];
 // Print supports only the first five model steps and first three guided
 // questions/final answers. Learn uses model steps and first guided hint.
 if(Number(id)>=21)printExampleStages+=placements.reduce((sum,p)=>sum+(p.table==="i_do"?Math.min(p.stage_orders.length,5):Number(p.example_order)<=3?1:0),0);
 if(Number(id)>=31)learnExamplePlacements+=placements.reduce((sum,p)=>sum+(p.table==="i_do"?p.stage_orders.length:p.example_order==="1"?1:0),0);
 const learn=resolveCurriculumSources(sources,id,"J277");
 if(Number(id)>=31){
  assert.deepEqual([learn.objectives,learn.concepts,learn.vocab],[selected.o,selected.c,selected.v],id+" Learn selection differs");
  generatedLearn++;
 }
 const registered=learn.questionRefs,questions=[],answers=[];
 for(const [i,row] of learn.retrieval.entries()){
  const ref=registered.includes(row.question_id),kind=i===0?"truefalse":i===1?"choice":ref?"selfcheck":"choice";
  const question={id:"dn"+(i+1),kind,prompt:row.question};
  if(ref){
   assert.ok(i<=1||i===2&&row.format==="constructed_response"&&!row.question_code&&!row.question_resources_json&&!row.worked_answer_json,id+" unsafe Print retrieval");
   question.source_question_id=row.question_id;
   if(i===1)question.options=JSON.parse(row.options_json);
  }
  questions.push(question);answers.push({id:question.id,answer:row.answer});
 }
 const retrieval={id:"j277-"+id,provenance:{reference_register:"data/database/catchup.csv"},stages:[{questions,answers}]};
 if(Number(id)>=21)printRetrieval+=registered.length;
 records.push({id,core,placement,printVocabOrders,printVocabulary,printWorked,assessment:assessment.print,exampleFields,examplePlacements:placements,retrieval,retrievalRefs:registered,ownerPath,ownerHash:hash(read(ownerPath)),printStatus:Number(id)<21?"earlier_renderer_pending":"review_only"});
}
assert.equal(records.length,139);assert.equal(generatedLearn,126);
mkdirSync("build/j277-core-print-source",{recursive:true});
writeFileSync("build/j277-core-print-source/register.json",JSON.stringify({status:"review_only",sourceHashes:{[registerPath]:hash(read(registerPath)),[printVocabRegisterPath]:hash(read(printVocabRegisterPath)),[printWorkedRegisterPath]:hash(read(printWorkedRegisterPath)),[exampleRegisterPath]:hash(read(exampleRegisterPath)),[masterPath]:hash(read(masterPath)),...Object.fromEntries(Object.entries(exampleSources).map(([n,v])=>["data/database/"+n+".csv",hash(v)])),...Object.fromEntries([...Object.keys(coreFields),"do_now","catchup"].map(n=>["data/database/"+n+".csv",hash(sources[n])]))},records},null,2)+"\n");
assert.equal(printVocabSelections,23);
console.log("PRINT_VOCAB_SELECTION_SUMMARY "+JSON.stringify({lessons:Object.keys(printVocabRegister.placements).length,slots:printVocabSlots,capacitySelections:printVocabSelections}));
console.log("CORE_SOURCE_SUMMARY "+JSON.stringify({classroom:records.length,generatedLearn,printRetrieval,printExampleStages,learnExamplePlacements,printEligible:records.filter(r=>r.printStatus==="review_only").length}));
