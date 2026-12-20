export {loadPilotAssessment,projectAssessment} from "./central-assessment-delivery.mjs";
import {parseCurriculumCsv} from "./curriculum-csv.mjs";
export {parseCurriculumCsv};
import {exampleFields,resolvePilotExamples,applyPilotExamples} from "./central-example-read-model.mjs";
export {applyPilotExamples};
/* Read-only, shared curriculum selection contract for Learn and future Print.
 * Existing curriculum tables and catchup.csv remain the only data owners.
 * No generated question, automatic scoring, DOM or publication behavior.
 */
const clean=s=>String(s==null?'':s).replace(/\s+/g,' ').trim();
const unique=xs=>[...new Set(xs.map(clean).filter(Boolean))];
export const curriculumFields={
      catchup:['course','lesson_id','stage_order','stage','protected','preview_question_refs','preview_objective_orders','preview_knowledge_orders','preview_vocabulary_pool_orders','preview_worked_example_legacy_ref','authored_exact_knowledge_map','authored_exact_vocabulary_map'],
      lessons:['course','lesson_id','hub_title','year_group','route_status'],
      objectives:['course','lesson_id','objective_order','objective_text'],
      vocabulary:['course','lesson_id','term_order','term','definition'],
      new_learning:['course','lesson_id','stage_order','stage_title','teaching_text'],
      do_now:['course','lesson_id','question_id','question_number','format','question','answer','options_json','correct_option','source_status','question_resources_json','question_code','worked_answer_json','explanation','correction']
    };
export function resolveCurriculumSources(sources,id,course){
  if(!["J277","H446"].includes(course)||!/^\d{3}$/.test(id))throw Error("Invalid curriculum lesson");
  const data=Object.fromEntries(Object.entries(curriculumFields).map(([name,required])=>{
    if(typeof sources[name]!=="string")throw Error("Missing curriculum source "+name);
    return [name,parseCurriculumCsv(sources[name],required).filter(r=>r.course===course&&r.lesson_id===id)];
  }));
    if(data.lessons.length!==1||data.lessons[0].route_status!=='mapped')throw Error('No standard curriculum lesson '+id);
    const ordered=(rows,key,required)=>{
      if(rows.some(r=>!Number.isInteger(Number(r[key]))||Number(r[key])<1||required.some(k=>!r[k]?.trim()))||new Set(rows.map(r=>Number(r[key]))).size!==rows.length)throw Error('Incomplete curriculum records '+id);
      return rows.slice().sort((a,b)=>Number(a[key])-Number(b[key]));
    };
    const register=ordered(data.catchup,'stage_order',['stage','protected']);
    if(register.length!==5||register.some((r,i)=>Number(r.stage_order)!==i+1||r.stage!==['do_now','i_do','we_do','you_do','review'][i]||r.protected!=='no'))throw Error('Invalid Catch Up register '+id);
    const [retrievalRow,learningRow]=register,generated=course==='J277'&&Number(id)>=31;
    const splitRefs=value=>value?value.split(';'):[];
    const select=(rows,key,refs)=>{
      const keys=splitRefs(refs);
      if(!keys.length||new Set(keys).size!==keys.length)throw Error('Missing or duplicate Catch Up selections '+id+' '+key);
      return keys.map(k=>{
        const row=rows.find(r=>r[key]===k);
        if(!row)throw Error('Unknown Catch Up reference '+id+' '+key+' '+k);
        return row;
      });
    };
    const objectiveRows=ordered(data.objectives,'objective_order',['objective_text']);
    const conceptRows=ordered(data.new_learning,'stage_order',course==='J277'?['stage_title','teaching_text']:[]);
    const vocabularyRows=ordered(data.vocabulary,'term_order',['term','definition']);
    const meta=data.lessons[0],objectives=select(objectiveRows,'objective_order',learningRow.preview_objective_orders).map(r=>r.objective_text);
    const concepts=(generated?select(conceptRows,'stage_order',learningRow.preview_knowledge_orders):conceptRows).map(r=>[r.stage_title,r.teaching_text]);
    const vocab=(generated?select(vocabularyRows,'term_order',learningRow.preview_vocabulary_pool_orders):vocabularyRows).map(r=>[r.term,r.definition]);
    if(generated&&learningRow.preview_worked_example_legacy_ref!=='lessons/j277/autumn2-'+id+'.json#'+id+'.m')throw Error('Unverified worked example source '+id);
    if(!objectives.length||(course==='J277'&&(unique(concepts.map(r=>r[1])).length<3||unique(vocab.map(r=>r[1])).length<3))||!meta.hub_title.trim()||!(course==='J277'?['10','11']:['12','13']).includes(meta.year_group))throw Error('Insufficient shared curriculum material '+id);
    const retrieval=ordered(data.do_now,'question_number',['question_id','question','format']);
    if(retrieval.length!==4||retrieval.some((q,i)=>Number(q.question_number)!==i+1||q.question_id!==course+'-L'+id+'-Q'+(i+1)))throw Error('Incomplete retrieval records '+id);
    const questionRefs=splitRefs(retrievalRow.preview_question_refs);
    if(questionRefs.length<2||questionRefs.length>3||questionRefs.some((ref,i)=>ref!==retrieval[i].question_id))throw Error('Invalid registered retrieval selection '+id);
    const authoredMap=(value,pattern,rows,key)=>{
      const result=new Map();
      for(const ref of splitRefs(value)){
        const m=pattern.exec(ref);
        if(!m||result.has(m[1]))throw Error('Invalid authored Catch Up mapping '+id);
        const target=rows.find(r=>r[key]===m[2]);
        if(!target||(key==='stage_order'&&(!target.stage_title.trim()||!target.teaching_text.trim())))throw Error('Unknown or incomplete authored Catch Up reference '+id);
        result.set(m[1],target);
      }
      return result;
    };
    const authoredKnowledge=authoredMap(learningRow.authored_exact_knowledge_map,/^(1\.\d+)=(\d+)$/,conceptRows,'stage_order');
    const authoredVocabulary=authoredMap(learningRow.authored_exact_vocabulary_map,/^(1\.\d+\.\d+)=(\d+)$/,vocabularyRows,'term_order');
    return {meta,objectives,concepts,vocab,retrieval,questionRefs,authoredKnowledge,authoredVocabulary};
}
export function curriculumProjection(value){
  return {...value,authoredKnowledge:[...value.authoredKnowledge],authoredVocabulary:[...value.authoredVocabulary]};
}
export function sharedCurriculumReferences(sources,id,course){
  // Expose exact source paths and selected keys for consumers; never write a second bank.
  const selected=resolveCurriculumSources(sources,id,course);
  const rows=parseCurriculumCsv(sources.catchup,curriculumFields.catchup).filter(r=>r.course===course&&r.lesson_id===id);
  const learning=rows.find(r=>r.stage_order==="2");
  return {course,id,selected:curriculumProjection(selected),references:{
    register:"data/database/catchup.csv",
    lesson:{path:"data/database/lessons.csv",course,lesson_id:id},
    retrieval:{path:"data/database/do_now.csv",question_ids:selected.questionRefs},
    objectives:{path:"data/database/objectives.csv",orders:learning.preview_objective_orders.split(";")},
    knowledge:{path:"data/database/new_learning.csv",orders:learning.preview_knowledge_orders?learning.preview_knowledge_orders.split(";"):[],authored:[...selected.authoredKnowledge].map(([slot,r])=>[slot,r.stage_order])},
    vocabulary:{path:"data/database/vocabulary.csv",orders:learning.preview_vocabulary_pool_orders?learning.preview_vocabulary_pool_orders.split(";"):[],authored:[...selected.authoredVocabulary].map(([slot,r])=>[slot,r.term_order])},
    legacy_worked_example:learning.preview_worked_example_legacy_ref||null
  }};
}

/* Pilot: existing composite keys are frozen identities for these relationships.
 * Do not renumber a referenced row. No editable copy of content is created.
 * Coverage is selected retrieval, objectives, knowledge and vocabulary only.
 */
export const pilotCurriculumFields={...curriculumFields,i_do:exampleFields,we_do:exampleFields};
export function resolvePilotDelivery(sources,id="155",course="J277"){
  if(course!=="J277"||id!=="155")throw Error("Delivery pilot not approved for this lesson");
  const shared=sharedCurriculumReferences(sources,id,course);
  const {selected,references}=shared;
  const examples=resolvePilotExamples(sources,id,course);
  // Pilot-only Q3 relationship: exact authored fallback match, with the
  // existing Learn choice interaction retained. Not a global register expansion.
  const q3=selected.retrieval[2];
  if(q3.question_id!=="J277-L155-Q3"||q3.format!=="authored_fallback"||q3.source_status!=="authored_snapshot_conditional"||q3.question_code||q3.question_resources_json||q3.worked_answer_json||!q3.answer.trim())throw Error("Unapproved pilot Q3 relationship");
  const q4=selected.retrieval[3];
  if(q4.question_id!=="J277-L155-Q4"||q4.format!=="worked_answer"||q4.source_status!=="reviewed_replacement_conditional"||q4.question_code||q4.question_resources_json)throw Error("Unapproved pilot Q4 relationship");
  const worked=JSON.parse(q4.worked_answer_json);
  if(worked.presentation!=="stepper"||worked.steps.length!==2||worked.steps[0].blocks.length!==1||worked.steps[0].blocks[0].type!=="text"||worked.steps[1].blocks.length!==1||worked.steps[1].blocks[0].type!=="code"||!worked.final?.note||worked.final.value!==q4.answer)throw Error("Unreconciled pilot Q4 worked structure");
  const q4Model={steps:worked.steps,code:worked.steps[1].blocks[0].text,note:worked.final.note,final:worked.final.value,finalLabel:worked.final.label};
  if(!q4Model.code.trim()||q4Model.code.split("\n").length!==2||q4Model.note!==q4.explanation)throw Error("Invalid Q4 model");
  selected.questionRefs=[...selected.questionRefs,q3.question_id,q4.question_id];
  references.retrieval.question_ids=selected.questionRefs;
  const routes={
    lesson:"lessons/j277/lesson-155/index.html?central-delivery=1",
    learn:"lessons/j277/lesson-155/learn.html?curriculum=1&central-question=1&central-delivery=1",
    print:"build/central-print-pilot/J277_Lesson_155_central_REVIEW.pdf"
  };
  const records=[];
  function add(table,key,value,targets=Object.keys(routes)){
    if(records.some(r=>r.table===table&&r.key===key))throw Error("Duplicate curriculum dependency "+key);
    records.push({table,key,value,consumers:targets.map(route=>({route,path:routes[route],action:route==="print"?"regenerate_review":"render"}))});
  }
  for(const q of selected.retrieval.filter(q=>selected.questionRefs.includes(q.question_id))){
    add("do_now.csv",q.question_id,{question:q.question,answer:q.answer,options_json:q.options_json,correct_option:q.correct_option,explanation:q.explanation,correction:q.correction,format:q.format,source_status:q.source_status,worked_answer_json:q.worked_answer_json,source_refs_json:q.source_refs_json});
  }
  for(const [category,table,values] of [["objectives","objectives.csv",selected.objectives],["knowledge","new_learning.csv",selected.concepts],["vocabulary","vocabulary.csv",selected.vocab]]){
    const orders=references[category].orders;
    if(orders.length!==values.length||new Set(orders).size!==orders.length)throw Error("Invalid selected identity "+category);
    orders.forEach((order,i)=>add(table,course+":"+id+":"+order,values[i]));
  }
  for(const [name,model] of Object.entries(examples)){
    const key=ref=>[ref.course,ref.lesson_id,ref.example_order,ref.stage_order,ref.field].join(":");
    add(model.promptReference.table,key(model.promptReference),model.prompt,model.promptConsumers);
    for(const step of model.steps)add(step.reference.table,key(step.reference),step.text,step.consumers);
    references[name]={prompt:model.promptReference,stages:model.steps.map(s=>s.reference),visuals:model.visuals};
  }
  return {...shared,examples,q4Model,records,routes,coverage:"retrieval_knowledge_vocabulary_modelled_guided_text",unconnected:["independent assessment","marking guidance","visual asset ownership"]};
}
export function auditPilotDeliveryChange(before,after){
  const a=resolvePilotDelivery(before),b=resolvePilotDelivery(after);
  const old=new Map(a.records.map(r=>[r.table+"#"+r.key,r])),next=new Map(b.records.map(r=>[r.table+"#"+r.key,r]));
  const changed=[];
  for(const id of new Set([...old.keys(),...next.keys()])){
    const prev=old.get(id),curr=next.get(id);
    if(JSON.stringify(prev?.value)===JSON.stringify(curr?.value))continue;
    changed.push({record:id,previous:prev?.value??null,current:curr?.value??null,consumers:(curr||prev).consumers,kind:!prev?"added":!curr?"removed":"changed"});
  }
  return {course:"J277",lesson_id:"155",changed,affected:[...new Set(changed.flatMap(r=>r.consumers.map(c=>c.route)))],scope:a.coverage,unconnected:a.unconnected};
}
export function applyPilotClassroom(data,pilot){
  const {selected}=pilot;
  if(!Array.isArray(data.c)||data.c.length!==selected.concepts.length||!Array.isArray(data.doNowItems)||data.doNowItems.length!==4)throw Error("Classroom layout/visual relationship requires review");
  // Preserve visual associations by stage slot, including title-keyed assets.
  const previous=data.c,visuals={...(data.teachingVisuals||{})};
  for(let i=0;i<previous.length;i++){
    const old=previous[i][0],next=selected.concepts[i][0];
    if(old!==next&&Object.hasOwn(visuals,old)){
      if(Object.hasOwn(visuals,next))throw Error("Ambiguous visual relationship");
      visuals[next]=visuals[old];delete visuals[old];
    }
  }
  const items=data.doNowItems.slice(),r=data.r.slice();
  for(const row of selected.retrieval.filter(q=>selected.questionRefs.includes(q.question_id))){
    const i=Number(row.question_number)-1;
    if(i===3){const model=pilot.q4Model;items[i]={...items[i],question:row.question,answer:model.code+"\n"+model.note,explanation:model.note,options:[],correct_option:"",question_id:row.question_id,centralWorked:model};r[i]=[row.question,items[i].answer];continue;}
    if(i===2&&row.format==="authored_fallback"&&row.source_status==="authored_snapshot_conditional"){items[i]={...items[i],question:row.question,answer:row.answer,explanation:row.explanation,question_id:row.question_id};r[i]=[row.question,row.explanation||row.answer];continue;}
    if(i<0||i>1||row.source_status!=="published_bank"||row.question_code||row.question_resources_json||row.worked_answer_json)throw Error("Unapproved classroom retrieval "+row.question_id);
    const options=i===1?JSON.parse(row.options_json):[];
    if(i===0&&(row.format!=="true_false"||!/^(true|false)$/i.test(row.answer))||i===1&&(row.format!=="mcq"||options.length!==4||options["ABCD".indexOf(row.correct_option)]!==row.answer))throw Error("Invalid shared retrieval "+row.question_id);
    items[i]={...items[i],question:row.question,answer:row.answer,explanation:row.explanation,options,correct_option:row.correct_option,question_id:row.question_id};
    r[i]=[row.question+(options.length?"\n"+options.map((o,j)=>"ABCD"[j]+") "+o).join("\n"):""),row.explanation||row.answer];
  }
  const refs=data.refs?.slice();if(refs)refs[3]=JSON.parse(selected.retrieval[3].source_refs_json).join(', ');
  return {...applyPilotExamples(data,pilot.examples),...(refs?{refs}:{}),o:selected.objectives,c:selected.concepts,v:selected.vocab,teachingVisuals:visuals,doNowItems:items,r};
}


/* Complete lesson access over the same CSV owners, independent of delivery.
 * Existing Catch Up selections and presentation contracts are unchanged.
 * Keys identify captured records; they do not assert visual or assessment
 * equivalence, semantic approval, or permission to replace authored markup.
 */
export const lessonRecordKeys=Object.freeze(Object.fromEntries(Object.entries({
  lessons:[],objectives:["objective_order"],vocabulary:["term_order"],
  new_learning:["stage_order"],do_now:["question_id"],
  i_do:["example_order","stage_order"],we_do:["example_order","stage_order"],
  you_do:["record_id"],exit_tickets:[],visual_assets:["asset_id"],catchup:["stage_order"]
}).map(([table,keys])=>[table,Object.freeze(keys)])));
export function createLessonRecordIndex(sources,course){
  if(!/^[A-Z0-9]+$/.test(course||""))throw Error("Invalid curriculum course");
  const tables=new Map(),byLesson=new Map(),all=new Map();
  const identity=(table,id,keys)=>JSON.stringify([course,table,id,...keys]);
  for(const [table,keys] of Object.entries(lessonRecordKeys)){
    if(typeof sources[table]!=="string")throw Error("Missing curriculum source "+table);
    const records=parseCurriculumCsv(sources[table],["course","lesson_id",...keys]).filter(r=>r.course===course);
    const index=new Map();
    for(const r of records){
      if(!/^\d{3}$/.test(r.lesson_id))throw Error("Invalid lesson identity "+table);
      if(table==="lessons"){
        if(byLesson.has(r.lesson_id)||!r.route_status||!r.source_path)throw Error("Invalid lesson owner "+r.lesson_id);
        byLesson.set(r.lesson_id,new Map());
      }
      const lesson=byLesson.get(r.lesson_id);
      if(!lesson)throw Error("Orphan curriculum record "+table+" "+r.lesson_id);
      const parts=keys.map(k=>r[k]);
      if(parts.some(v=>!v)&&!(r.status==="protected_guided"&&["objectives","vocabulary"].includes(table)&&parts.every(v=>!v)))throw Error("Missing record identity "+table+" "+r.lesson_id);
      const key=identity(table,r.lesson_id,parts);
      if(all.has(key))throw Error("Duplicate curriculum record "+key);
      const entry=Object.freeze({key,table,source:"data/database/"+table+".csv",record:Object.freeze({...r})});
      all.set(key,entry);index.set(key,entry);
      if(!lesson.has(table))lesson.set(table,[]);
      lesson.get(table).push(entry);
    }
    tables.set(table,index);
  }
  const lessons=new Map();
  for(const [id,groups] of byLesson){
    const records=Object.freeze(Object.fromEntries(Object.keys(lessonRecordKeys).map(t=>[t,Object.freeze((groups.get(t)||[]).slice())])));
    const meta=records.lessons[0].record;
    lessons.set(id,Object.freeze({course,lesson_id:id,meta,records,
      delivery_state:meta.route_status==="mapped"?"existing_renderer_required":"protected_or_specialist_route"}));
  }
  const getRecord=(table,id,...keys)=>{
    if(!Object.hasOwn(lessonRecordKeys,table)||keys.length!==lessonRecordKeys[table].length)return null;
    return tables.get(table).get(identity(table,id,keys.map(String)))??null;
  };
  return Object.freeze({
    course,getLesson:id=>lessons.get(id)??null,
    listLessons:()=>Object.freeze([...lessons.values()]),
    getRecord,
    listRecords:table=>Object.freeze([...(tables.get(table)?.values()||[])]),
    // Only a read contract: no new content store or renderer is introduced.
    recordCount:all.size
  });
}
