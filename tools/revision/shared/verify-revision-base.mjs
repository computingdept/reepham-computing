import assert from "node:assert/strict";
import {buildRevisionBase} from "./revision-base.mjs";
import {j277RevisionConfig} from "../j277-revision-config.mjs";
const sha="a".repeat(40);
const config={...j277RevisionConfig,course:"H446",sections:[{id:"1.1",title:"Synthetic topic"}],coverageTable:"fixture_coverage",coveragePattern:/^1\.1\.1$/,protectedControlPath:"fixture-controls.json",commandStatuses:["verified_usage"],bankPath:"fixture-bank.csv",qualificationTitle:"A Level Computer Science",previewTitle:"H446 synthetic review",reviewNotice:"Synthetic fixture, not teaching material"};
const r=(lesson_id,fields)=>({course:"H446",lesson_id,...fields});
const mixed=(row)=>[row,{...row,course:"J277",definition:"WRONG COURSE",teaching_text:"WRONG COURSE",stage_text:"WRONG COURSE",objective_text:"WRONG COURSE"}];
const files={
 "fixture-controls.json":JSON.stringify({records:[]}),
 "data/database/lessons.csv":mixed(r("001",{hub_title:"Fixture",hub_spec_ref:"1.1.1",source_path:"lessons/h446/lesson-001/index.html"})),
 "data/database/fixture_coverage.csv":[{course:"H446",specification_ref:"1.1.1",requirement_group:"Synthetic requirement",planned_teaching_lesson_ids:"001",planned_retrieval_lesson_ids:"",status:"fixture"}],
 "data/database/objectives.csv":mixed(r("001",{objective_order:"1",objective_text:"Fixture objective"})),
 "data/database/new_learning.csv":mixed(r("001",{stage_order:"1",stage_title:"Fixture knowledge",teaching_text:"Synthetic explanation",worked_text_example:""})),
 "data/database/vocabulary.csv":mixed(r("001",{term_order:"1",term:"Fixture term",definition:"Synthetic definition"})),
 "data/database/i_do.csv":mixed(r("001",{example_order:"1",stage_order:"1",prompt:"Fixture example",stage_text:"Synthetic C# step",stage_code:JSON.stringify(["Console.WriteLine(1);"]),reference_code:"[]"})),
 "data/database/we_do.csv":[],
 "data/database/visual_assets.csv":[],
 "data/database/command_words.csv":[{course:"H446",command_id:"H446-FIXTURE",command_word:"Explain",definition:"Fixture command",status:"verified_usage",eligible_for_blue_brush:"true"}],
 "fixture-bank.csv":[]
};
const read=p=>{assert.ok(Object.hasOwn(files,p),"Unexpected read "+p);return files[p];};
const parse=value=>value;
const selection={source_commit:sha,status:"teacher_review_only",records:[{requirement:"Synthetic requirement",model:"i_do:001:1"}]};
const result=buildRevisionBase(read,parse,sha,selection,config);
for(const value of ["H446 compact","H446 synthetic review","A Level Computer Science","vocabulary#H446:001:1","new_learning#H446:001:1","i_do#H446:001:1:1","Synthetic definition","Synthetic explanation","Console.WriteLine(1);","Fixture command"])if(value==="H446 compact")assert.ok(result.meta.scope.includes("Compact H446"));else assert.ok(result.html.includes(value),value);
assert.ok(!result.html.includes("WRONG COURSE")&&!result.html.includes("#J277:"));
assert.deepEqual(result.meta.sections.map(s=>s.section),["1.1"]);
assert.throws(()=>buildRevisionBase(read,parse,sha,selection,{...config,sections:[]}),/Invalid revision course configuration/);
assert.throws(()=>buildRevisionBase(read,parse,sha,{...selection,source_commit:"b".repeat(40)},config),/Selection requires review/);
console.log("PASS shared base synthetic H446 fixture and course isolation");
