/* Exact 44 lesson identities from CI run 50491083860, artifact 17311251682.
 * This register contains only placement metadata. All teaching text stays in we_do.csv.
 * The existing installer continues to own the actual task, code, traces and controls. */
import {parseCurriculumCsv} from "./curriculum-csv.mjs";
import {describeSkill,projectSkill} from "./central-j277-skill-projection.mjs";
export const skillRuntimeRegister=Object.freeze({
  "001": {
    "count": 1,
    "answer_order": "6"
  },
  "002": {
    "count": 1,
    "answer_order": "5"
  },
  "004": {
    "count": 5,
    "answer_order": "2"
  },
  "005": {
    "count": 5,
    "answer_order": "2"
  },
  "006": {
    "count": 5,
    "answer_order": "2"
  },
  "007": {
    "count": 3,
    "answer_order": "2"
  },
  "008": {
    "count": 4,
    "answer_order": "2"
  },
  "009": {
    "count": 6,
    "answer_order": "2"
  },
  "010": {
    "count": 1,
    "answer_order": "4"
  },
  "011": {
    "count": 5,
    "answer_order": "2"
  },
  "012": {
    "count": 6,
    "answer_order": "2"
  },
  "013": {
    "count": 1,
    "answer_order": "4"
  },
  "014": {
    "count": 1,
    "answer_order": "4"
  },
  "015": {
    "count": 1,
    "answer_order": "4"
  },
  "016": {
    "count": 4,
    "answer_order": "2"
  },
  "021": {
    "count": 3,
    "answer_order": "2"
  },
  "022": {
    "count": 4,
    "answer_order": "2"
  },
  "023": {
    "count": 5,
    "answer_order": "2"
  },
  "024": {
    "count": 6,
    "answer_order": "2"
  },
  "025": {
    "count": 4,
    "answer_order": "2"
  },
  "026": {
    "count": 4,
    "answer_order": "2"
  },
  "027": {
    "count": 5,
    "answer_order": "2"
  },
  "028": {
    "count": 5,
    "answer_order": "2"
  },
  "029": {
    "count": 4,
    "answer_order": "2"
  },
  "030": {
    "count": 5,
    "answer_order": "2"
  },
  "031": {
    "count": 5,
    "answer_order": "2"
  },
  "032": {
    "count": 4,
    "answer_order": "2"
  },
  "033": {
    "count": 5,
    "answer_order": "2"
  },
  "034": {
    "count": 6,
    "answer_order": "2"
  },
  "037": {
    "count": 4,
    "answer_order": "2"
  },
  "038": {
    "count": 4,
    "answer_order": "2"
  },
  "039": {
    "count": 6,
    "answer_order": "2"
  },
  "040": {
    "count": 5,
    "answer_order": "2"
  },
  "041": {
    "count": 5,
    "answer_order": "2"
  },
  "042": {
    "count": 5,
    "answer_order": "2"
  },
  "043": {
    "count": 5,
    "answer_order": "2"
  },
  "044": {
    "count": 5,
    "answer_order": "2"
  },
  "045": {
    "count": 6,
    "answer_order": "2"
  },
  "046": {
    "count": 5,
    "answer_order": "2"
  },
  "047": {
    "count": 4,
    "answer_order": "2"
  },
  "073": {
    "count": 4,
    "answer_order": "2"
  },
  "091": {
    "count": 5,
    "answer_order": "2"
  },
  "092": {
    "count": 5,
    "answer_order": "2"
  },
  "093": {
    "count": 6,
    "answer_order": "2"
  },
  "017":{"count":7,"answer_order":"2","collapseIndentation":true},
  "061":{"count":14,"answer_order":"2","collapseIndentation":true},
  "076":{"count":7,"answer_order":"2","collapseIndentation":true},
  "077":{"count":7,"answer_order":"2","collapseIndentation":true}
});
const fields=["course","lesson_id","example_kind","example_order","stage_order","prompt","stage_text","status","reference_code","stage_code","reference_visuals","stage_visuals"];
const require=(ok,msg)=>{if(!ok)throw Error(msg);};
export function projectRegisteredSkill(id,config,model,rows){
 const entry=skillRuntimeRegister[id];
 if(!entry)return null;
 require(rows.length===entry.count&&rows.every(r=>r.course==="J277"&&r.lesson_id===id&&r.example_kind==="skills_builder"),"Registered skill placement changed "+id);
 const options={collapseIndentation:entry.collapseIndentation===true};
 const placement=describeSkill(config,model,rows,options);
 require(placement.answer.example_order===entry.answer_order&&placement.answer.stage_order==="1"&&placement.steps.length===entry.count-1,"Registered skill stage identity changed "+id);
 if(config.preserve){
  const expected=config.title+(config.practiceNote||"Open the Skill on your device. Choose the level your teacher sets, and practise the method independently.")+"Practise "+config.title+" →";
  require(placement.answer.prompt===expected,"Appended skill prompt changed "+id);
 }
 return projectSkill(config,model,rows,placement,options);
}
export async function loadRegisteredSkill(id,config,model,fetchSource){
 if(!Object.hasOwn(skillRuntimeRegister,id))return null;
 const response=await fetchSource("/data/database/we_do.csv",{cache:"no-store"});
 require(response.ok,"Skill source unavailable");
 const rows=parseCurriculumCsv(await response.text(),fields).filter(r=>r.course==="J277"&&r.lesson_id===id&&r.example_kind==="skills_builder");
 return projectRegisteredSkill(id,config,model,rows);
}
