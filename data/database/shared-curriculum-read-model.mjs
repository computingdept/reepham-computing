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
export function parseCurriculumCsv(source,required){
    const text=source.replace(/^\uFEFF/,'');let rows=[],row=[],field='',quoted=false;
    for(let i=0;i<text.length;i++){
      const c=text[i];
      if(c==='"'){if(quoted&&text[i+1]==='"'){field+='"';i++;}else quoted=!quoted;}
      else if(!quoted&&(c===','||c==='\n')){row.push(field);field='';if(c==='\n'){rows.push(row);row=[];}}
      else if(c!=='\r'||quoted)field+=c;
    }
    if(quoted)throw Error('Unclosed curriculum CSV field');
    if(row.length||field)rows.push([...row,field]);
    const head=rows.shift();
    if(!head||new Set(head).size!==head.length||required.some(k=>!head.includes(k))||rows.some(r=>r.length!==head.length))throw Error('Invalid curriculum CSV');
    return rows.map(r=>Object.fromEntries(head.map((k,i)=>[k,r[i]])));
  }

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
