/* J277 draft Catch Up generator for lessons 031–164.
   Source = the matching classroom lesson's actual JSON and audited Do Now bank.
   Central enhancement, not a rewrite of a teacher-led lesson.
   Automatically generated MCQ distractors require teacher review before approval. */
(function(){
  'use strict';
  const pad=n=>String(n).padStart(3,'0');
  const clean=s=>String(s==null?'':s).replace(/\s+/g,' ').trim();
  const unique=xs=>[...new Set(xs.map(clean).filter(Boolean))];
  function rotate(xs,n){return xs.slice(n%xs.length).concat(xs.slice(0,n%xs.length));}
  function makeChoice(id,prompt,correct,distractors,seed,feedback){
    const options=unique([clean(correct),...distractors.filter(s=>clean(s)!==clean(correct))]);
    if(options.length<4)throw Error('Not enough unique choices for '+id);
    const chosen=options.slice(0,4);
    return {id,kind:'choice',prompt,answer:clean(correct),options:rotate(chosen,seed%4),feedback:clean(feedback||correct)};
  }
  function questionFromBank(q,i,qs,lesson){
    if(q.format==='MCQ'&&Array.isArray(q.options)&&q.options.length===4){
      const answer=q.options['ABCD'.indexOf(q.correct_option)];
      if(!answer)throw Error('Missing source MCQ answer: '+q.question_id);
      return {id:'dn'+(i+1),kind:'choice',prompt:q.question,options:q.options,answer,
        feedback:q.explanation||q.answer,source_question_id:q.question_id};
    }
    // Source answers remain untouched; alternatives are conservative draft
    // misconceptions / other learning statements and will be audited later.
    const alternatives=[
      ...qs.filter(other=>other!==q).map(other=>other.answer),
      ...(lesson.c||[]).map(pair=>pair[1]),
      ...(lesson.v||[]).map(pair=>pair[1]),
      'This statement is always true for any input, regardless of the conditions.',
      'The two concepts have exactly the same purpose and can always be exchanged.'
    ];
    return {...makeChoice('dn'+(i+1),q.question,q.answer,alternatives,i*2+Number(q.lesson||0),q.explanation),
      source_question_id:q.question_id,draft_options:true};
  }
  function makeConcept(id,pair,concepts,seed){
    const term=clean(pair[0]), definition=clean(pair[1]);
    const others=concepts.filter(x=>clean(x[0])!==term).map(x=>x[1]);
    return makeChoice(id,'Which description best matches '+term+'?',definition,
      [...rotate(others,seed%Math.max(1,others.length)),'It has no purpose in a computer system.'],
      seed,definition);
  }
  // Opt-in preview only: do not switch published Learn routes until source
  // parity and independent-learning checks are complete.
  const protectedPreview=new Set(['018','035','050','094','113','120','143','156','157']);
  function parseCurriculumCsv(source,required){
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
  async function readCurriculum(id,course='J277'){
    const fields={
      catchup:['course','lesson_id','stage_order','stage','protected','preview_question_refs','preview_objective_orders','preview_knowledge_orders','preview_vocabulary_pool_orders','preview_worked_example_legacy_ref','authored_exact_knowledge_map','authored_exact_vocabulary_map'],
      lessons:['course','lesson_id','hub_title','year_group','route_status'],
      objectives:['course','lesson_id','objective_order','objective_text'],
      vocabulary:['course','lesson_id','term_order','term','definition'],
      new_learning:['course','lesson_id','stage_order','stage_title','teaching_text'],
      do_now:['course','lesson_id','question_id','question_number','format','question','answer','options_json','correct_option','source_status','question_resources_json','question_code','worked_answer_json','explanation','correction']
    };
    const entries=await Promise.all(Object.entries(fields).map(async ([name,required])=>{
      const response=await fetch('../../../data/database/'+name+'.csv',{cache:'no-store'});
      if(!response.ok)throw Error('Shared curriculum source unavailable: '+name);
      return [name,await response.text()];
    }));
    const sourceTexts=Object.fromEntries(entries);
    const data=Object.fromEntries(Object.entries(fields).map(([name,required])=>[name,parseCurriculumCsv(sourceTexts[name],required).filter(r=>r.course===course&&r.lesson_id===id)]));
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
    const legacy={meta,objectives,concepts,vocab,retrieval,questionRefs,authoredKnowledge,authoredVocabulary};
    // Isolated parity gate. Use the very same fetched source bytes for both paths.
    // Existing protected routes and all ordinary Learn routes remain unchanged.
    const centralRequested=typeof location!=="undefined"&&new URLSearchParams(location.search).get("central-question")==="1";
    if(centralRequested){
      const central=await import("/data/database/shared-curriculum-read-model.mjs");
      const result=central.resolveCurriculumSources(sourceTexts,id,course);
      if(JSON.stringify(central.curriculumProjection(result))!==JSON.stringify(central.curriculumProjection(legacy)))
        throw Error("Shared curriculum selection differs from existing preview "+id);
      if(course==="J277"&&id==="032"&&new URLSearchParams(location.search).get("central-delivery")==="1"){
        const adapter=await import("/data/database/central-l032-core.mjs");
        const response=await fetch("/data/database/i_do.csv",{cache:"no-store"});
        if(!response.ok)throw Error("Missing pilot model source");
        sourceTexts.i_do=await response.text();
        return {...result,coreDelivery:true,applyPilotExamples:data=>adapter.applyL032Core(data,adapter.resolveL032Core(sourceTexts,data))};
      }
      if(course==="J277"&&id==="155"&&new URLSearchParams(location.search).get("central-delivery")==="1"){
        for(const name of ["i_do","we_do"]){
          const response=await fetch('../../../data/database/'+name+'.csv',{cache:'no-store'});
          if(!response.ok)throw Error("Missing pilot example source "+name);
          sourceTexts[name]=await response.text();
        }
        const pilot=central.resolvePilotDelivery(sourceTexts,id,course);
        const assessment=central.projectAssessment(await central.loadPilotAssessment(fetch));
        return {...result,pilotDelivery:pilot,assessment,applyPilotExamples:data=>central.applyPilotExamples(data,pilot.examples)};
      }
      if(course==="J277"&&Number(id)>=31&&new URLSearchParams(location.search).get("central-core")==="1"){
        const bulk=await import("/data/database/central-j277-bulk-core.mjs");
        const response=await fetch("/data/database/j277-core-preview-register.json",{cache:"no-store"});
        if(!response.ok)throw Error("Core placement register unavailable");
        const placement=bulk.registeredCorePlacement(await response.json(),id);
        if(placement){
          const index=bulk.indexCoreTables(sourceTexts);
          return {...result,coreDelivery:true,applyPilotExamples:data=>{
            const next=bulk.applyCorePlacement(index,data,placement);
            if(JSON.stringify([next.o,next.c,next.v])!==JSON.stringify([result.objectives,result.concepts,result.vocab]))throw Error("Learn and classroom core selections differ "+id);
            return next;
          }};
        }
      }
      return result;
    }
    return legacy;
  }
  // Published Q1/Q2 are native self-marking formats. Do not invent distractors,
  // flatten a worked challenge or silently drop visual dependencies.
  function mergeRetrieval(stage,curriculum){
    if(!stage||!Array.isArray(stage.questions)||stage.questions.length!==4)throw Error('Expected four Catch Up retrieval questions');
    const questions=stage.questions.map((old,i)=>{
      const row=curriculum.retrieval[i];
      if(i===3){
        const pilot=curriculum.pilotDelivery;
        if(!pilot)return old;
        const model=pilot.q4Model;
        return {id:old.id,kind:"selfcheck",prompt:row.question,answer:model.code+"\n"+model.note,feedback:"",source_question_id:row.question_id,centralWorked:model};
      }
      if(i===2&&curriculum.pilotDelivery?.selected.questionRefs.includes(row.question_id)){
        // Keep the existing choice interaction and distractors; only change the
        // central prompt, correct answer and feedback. Reject ambiguous choices.
        if(old.source_question_id!==row.question_id||old.kind!=="choice"||old.options.length!==4||old.options.filter(o=>o===old.answer).length!==1)throw Error("Unreconciled pilot Q3");
        const answer=clean(row.answer),options=old.options.map(o=>o===old.answer?answer:o);
        if(new Set(options).size!==4)throw Error("Ambiguous pilot Q3 choice");
        return {...old,prompt:row.question,answer,options,feedback:row.explanation||row.answer};
      }
      if(!curriculum.questionRefs.includes(row.question_id))return old;
      // Short, text-only Q3 can be recalled and self-checked without inventing
      // distractors. Keep media-dependent and authored fallback slots intact.
      if(i===2){
        if(row.format!=='constructed_response'||row.source_status!=='reviewed_replacement_conditional'||row.question_resources_json||row.question_code||row.worked_answer_json||!row.answer.trim())throw Error('Unsafe registered self-check '+row.question_id);
        return {id:old.id,kind:'selfcheck',prompt:row.question,answer:row.answer,
          feedback:[row.explanation,row.correction].filter(Boolean).join(' '),source_question_id:row.question_id};
      }
      if(row.source_status!=='published_bank'||row.question_resources_json||row.question_code||row.worked_answer_json)throw Error('Unsupported published retrieval '+row.question_id);
      const common={id:old.id,prompt:row.question,answer:row.answer,feedback:[row.explanation,row.correction].filter(Boolean).join(' ')||row.answer,source_question_id:row.question_id};
      if(i===0&&row.format==='true_false'&&/^(true|false)$/i.test(row.answer))
        return {...common,kind:'truefalse'};
      if(i===1&&row.format==='mcq'){
        const options=JSON.parse(row.options_json);
        if(Array.isArray(options)&&options.length===4&&options.every(x=>typeof x==='string'&&x.trim())&&new Set(options).size===4&&options['ABCD'.indexOf(row.correct_option)]===row.answer)
          return {...common,kind:'choice',options};
      }
      throw Error('Invalid published retrieval '+row.question_id);
    });
    return {...stage,lead:'Recall previous learning. Check each answer; written recall is self-assessed.',questions};

  }
  // Compact independent-learning presentation: retain all distinct scored
  // activities, code, diagrams, hints and marking guidance. Only identical
  // questions or blocks are removed; a phase must never become empty.
  function compactPreview(config){
    if(!config.curriculum_preview)return config;
    const seen=new Set(),minutes=[2,3,3,5,2];
    const questionKey=q=>JSON.stringify([q.kind,clean(q.prompt).toLowerCase(),q.answer,q.pairs||null,q.items||null,
      q.options?Array.from(q.options).sort():null,clean(q.feedback)]);
    const stages=config.stages.map((stage,i)=>{
      const questions=stage.questions.filter(q=>{
        const key=questionKey(q);
        // Retrieval is separately scored; never remove its four questions.
        if(i===0)return true;
        if(seen.has(key))return false;
        seen.add(key);return true;
      });
      const blocks=stage.blocks||[],blockKeys=new Set();
      const distinctBlocks=blocks.filter(b=>{
        const key=JSON.stringify(b);
        if(blockKeys.has(key))return false;
        blockKeys.add(key);return true;
      });
      return {...stage,minutes:minutes[i],blocks:distinctBlocks,questions:questions.length?questions:stage.questions};
    });
    return {...config,estimated_minutes:15,stages,curriculum_preview:{...config.curriculum_preview,
      delivery:'essential_learning',timing_status:'target_not_timed',reference_register:'data/database/catchup.csv',
      retrieval_selfcheck:stages[0].questions.filter(q=>q.kind==='selfcheck').map(q=>q.source_question_id),
      objective_question_count:stages.slice(1).reduce((n,stage)=>n+stage.questions.length,0)}};
  }
  async function build(id,options={}){
    const num=Number(id), n=pad(num);
    if(!Number.isInteger(num)||num<31||num>164)throw Error('Not a generated Catch Up lesson');
    const [lessonResult,bankResult]=await Promise.all([
      fetch('../autumn2-'+n+'.json',{cache:'no-store'}),
      fetch('../donow-bank-20261020.json',{cache:'no-store'})
    ]);
    if(!lessonResult.ok||!bankResult.ok)throw Error('Classroom material unavailable');
    let lesson=(await lessonResult.json())[n];
    const entry=(await bankResult.json()).lessons[n];
    if(!lesson||!entry||!Array.isArray(entry.questions)||entry.questions.length!==4)throw Error('Missing original lesson or Do Now');
    if(!Array.isArray(lesson.c)||lesson.c.length<3||!Array.isArray(lesson.v)||lesson.v.length<3||!lesson.m||!lesson.k||!lesson.e?.length)throw Error('Lesson does not meet the Catch Up source requirement');
    const previewRequested=options.curriculum===true||(options.curriculum!==false&&typeof location!=='undefined'&&new URLSearchParams(location.search).get('curriculum')==='1');
    const curriculum=previewRequested&&!protectedPreview.has(n)?await readCurriculum(n):null;
    if(curriculum?.applyPilotExamples)lesson=curriculum.applyPilotExamples(lesson);
    // Generated Learn retains its original model/hint placements and mastery.
    // Only registered text examples are shared; do not substitute specialist
    // coding or Skills Builder activities for the independent-learning tasks.
    if(curriculum&&!curriculum.pilotDelivery&&typeof location!=="undefined"&&new URLSearchParams(location.search).get("central-examples")==="1"&&!(n==="032"&&new URLSearchParams(location.search).get("central-delivery")==="1")){
      const examples=await import("/data/database/central-j277-bulk-examples.mjs");
      lesson=(await examples.loadRegisteredExamples(n,lesson,fetch)).data;
    }
    const concepts=curriculum?curriculum.concepts:lesson.c, vocab=curriculum?curriculum.vocab:lesson.v;
    const pool=unique([...concepts.map(a=>a[1]),...vocab.map(a=>a[1])]);
    const pair=(a,b)=>[clean(a),clean(b)];
    const stageDoNow={
      label:'Do Now',minutes:3,lead:'The four retrieval questions are the same as the classroom lesson. Choose an answer to each, then check all four.',
      sign:'DoNow_CodingIcon.png',blocks:[],
      questions:entry.questions.map((q,i)=>questionFromBank(q,i,entry.questions,lesson))
    };
    const worked=(lesson.m.st||[]).map((text,i)=>({
      type:'paragraph',title:clean(lesson.m.headings?.[i]||'Worked step '+(i+1)),text:clean(text)
    }));
    const idoQuestions=Array.from({length:3},(_,i)=>makeConcept('l'+(i+1),concepts[i%concepts.length],concepts,i+num));
    const stageI={
      label:'I Do',minutes:4,lead:curriculum?'Read the essential knowledge, then follow the worked example.':'Read the new knowledge and follow the same worked model as the classroom lesson.',
      sign:'IDo_CodingIcon.png',
      blocks:[
        ...((curriculum?.pilotDelivery||curriculum?.coreDelivery)?[{type:'facts',title:'Learning objectives',items:curriculum.objectives}]:[]),
        ...(curriculum?[{type:'facts',title:'Essential knowledge',items:concepts.map(([term,meaning])=>clean(term)+' — '+clean(meaning))}]
          :concepts.slice(0,4).map(([term,meaning])=>({type:'paragraph',title:clean(term),text:clean(meaning)}))),
        {type:'prompt',title:'I Do · '+clean(lesson.m.title||'Worked example'),text:clean(lesson.m.q)},
        ...worked
      ],
      questions:idoQuestions
    };
    const practice=Array.isArray(lesson.w)&&lesson.w.length?lesson.w[0]:null;
    const matchPairs=vocab.slice(0,Math.min(3,vocab.length)).map(([term,meaning])=>pair(term,meaning));
    const methods=unique(lesson.m.headings||[]);
    const questionPractice=[
      {id:'p1',kind:'match',prompt:'Match each technical term to its correct meaning.',pairs:matchPairs,feedback:'Check each matched definition against the new knowledge.'},
      makeConcept('p2',vocab[0],vocab,5+num),
      makeConcept('p3',vocab[1],vocab,6+num),
      makeConcept('p4',concepts[concepts.length-1],concepts,7+num)
    ];
    const stageWe={
      label:'We Do',minutes:4,lead:'Use the guided classroom example and check your understanding.',
      sign:'WeDo_CodingIcon.png',
      blocks:[
        {type:'prompt',title:'We Do · guided question',text:clean(practice?.[0]||lesson.m.q)},
        {type:'hint',title:'First step',text:clean(lesson.wSteps?.[0]?.[0]?.[1]||lesson.m.st?.[0]||'Identify the information provided in the question.')},
        ...(!curriculum&&methods.length>1?[{type:'facts',title:'Method to follow',items:methods}]:[])
      ],
      questions:questionPractice
    };
    const assessment=curriculum?.assessment;
    let independentAssessment=null;
    if(curriculum&&!assessment&&typeof location!=="undefined"&&new URLSearchParams(location.search).get("central-assessment")==="1"){
      const adapter=await import("/data/database/central-j277-assessment-consumers.mjs");
      independentAssessment=adapter.projectExistingAssessment(n,lesson);
    }
    const code=assessment?assessment.code.starter:independentAssessment?independentAssessment.learn.code.starter:lesson.k.code||'';
    const applyQuestions=[
      makeConcept('a1',vocab[2],vocab,8+num),
      makeConcept('a2',concepts[1],concepts,9+num),
      makeConcept('a3',vocab[vocab.length-1],vocab,10+num)
    ];
    const writingPair=independentAssessment?independentAssessment.learn.written.pair:lesson.e[0];
    const stageYou={
      label:'You Do',minutes:5,lead:'Code First: predict the output before checking. Then complete independent exam-style practice.',
      sign:'YouDo_CodingIcon.png',
      blocks:[
        {type:'prompt',title:'Code First · predict, write, test, improve',text:assessment?assessment.code.task:clean(independentAssessment?independentAssessment.learn.code.task:lesson.k.q)},
        {type:'code',title:'OCR exam reference language',lines:String(code).split('\n'),caption:'Predict what this code does before looking at the answer.'},
        ...(assessment?[{type:'model',title:'Code First · model answer',text:assessment.code.model+'\n\nExpected result: '+assessment.code.expected,codeModel:true}]:[{type:'facts',title:'Try these steps',items:(independentAssessment?independentAssessment.learn.code.steps:lesson.k.p||[]).map(clean)},{type:'model',title:'Code First · check your prediction',text:clean(independentAssessment?independentAssessment.learn.code.answer:lesson.k.a)}])
      ],
      questions:applyQuestions,
      writing:{prompt:assessment?assessment.questions[0].prompt:clean(writingPair[0]),model:assessment?assessment.questions[0].model:clean(writingPair[1]),...(assessment?{source_question_id:assessment.learnWrittenId,marks:assessment.questions[0].marks,marking:assessment.questions[0].rule,answerPoints:assessment.questions[0].points}:{}),checklist:['Answer every part of the question.','Use the correct Computing terminology.','Compare with the model, then improve your response.']}
    };
    const exit=lesson.x||['You can use technical vocabulary to explain the topic.',true];
    const checkQuestions=[
      {id:'c1',kind:'truefalse',prompt:clean(exit[0]),answer:String(Boolean(exit[1])),feedback:clean(exit[1]?'True. ':'False. ')+clean(lesson.memoryCue||vocab[0][1])},
      makeConcept('c2',vocab[1],vocab,11+num),
      makeConcept('c3',concepts[0],concepts,12+num)
    ];
    const config={
      schema_version:1,id:'j277-'+n,title:clean(curriculum?curriculum.meta.hub_title:lesson.t||entry.questions[0].lesson_title),
      year:curriculum?Number(curriculum.meta.year_group):lesson.year11?11:10,estimated_minutes:18,pass_percent:80,
      ...(curriculum?{curriculum_preview:{shared:['lessons','objectives','new_learning','vocabulary','do_now_q1_q2'],legacy:['do_now_q3_fallbacks','do_now_q4','i_do','we_do','you_do','review'],status:'teacher_review_pending',objectives:curriculum.objectives,...(assessment?{assessment}: independentAssessment?{assessment_sources:{code:independentAssessment.learn.code.reference,written:independentAssessment.learn.written.reference,bankOverride:false}}:{})}}:{}),
      intro:'Independent Catch Up based on the classroom lesson. Check your understanding and improve your answers.',
      draft:true,
      stages:[curriculum?mergeRetrieval(stageDoNow,curriculum):stageDoNow,stageI,stageWe,stageYou,{
        label:'Review & Improve',minutes:2,lead:'Review your answers, correct misconceptions and check the learning score.',
        sign:'Questionning_CodingIcon.png',blocks:[{
          type:'paragraph',title:'Remember',text:clean(lesson.memoryCue||vocab[0][1])
        }],questions:checkQuestions
      }]
    };
    return compactPreview(config);
  }
  // Authored independent-learning activities retain their own teaching and
  // questions. Reuse exact shared text matches rather than append a second
  // explanation or glossary. Non-identical wording is kept for reconciliation.
  async function previewAuthored(config){
    const match=/^(j277|h446)-(\d{3})$/.exec(config?.id||'');
    if(!match)throw Error('Not an authored Catch Up lesson');
    const course=match[1].toUpperCase(),id=match[2],n=Number(id),h446=course==='H446';
    if(n<1||(h446?(n>320||(n>=161&&n<=180)):n>30))throw Error('Not an eligible authored Catch Up lesson');
    if(h446?['036','037'].includes(id):protectedPreview.has(id))return config;
    if(!Array.isArray(config.stages)||config.stages.length!==5||!Array.isArray(config.stages[1].blocks))throw Error('Invalid authored Catch Up configuration');
    const curriculum=await readCurriculum(id,course);
    const stages=config.stages.slice(),learn=stages[1];
    stages[0]=mergeRetrieval(stages[0],curriculum);
    const vocab=new Map(curriculum.vocab.map(([term,definition])=>[clean(term).toLowerCase(),{term,definition}]));
    let exactVocabularyMatches=0,unreconciledVocabularyItems=0,exactKnowledgeMatches=0;
    stages[1]={...learn,blocks:learn.blocks.map((block,b)=>{
      const knowledge=curriculum.authoredKnowledge.get('1.'+b);
      if(knowledge){
        if(block.type!=='paragraph'||clean(block.title)!==clean(knowledge.stage_title)||clean(block.text)!==clean(knowledge.teaching_text))throw Error('Authored knowledge requires reconciliation '+config.id+' block '+b);
        exactKnowledgeMatches++;
        return {...block,title:knowledge.stage_title,text:knowledge.teaching_text};
      }
      if(block.type!=='facts'||!Array.isArray(block.items))return block;
      return {...block,items:block.items.map((item,j)=>{
        const mapped=curriculum.authoredVocabulary.get('1.'+b+'.'+j);
        const m=typeof item==='string'&&/^(.+?)\s+[—–]\s+(.+)$/.exec(item);
        if(mapped){
          if(!m||clean(m[1]).toLowerCase()!==clean(mapped.term).toLowerCase()||clean(m[2])!==clean(mapped.definition))throw Error('Authored vocabulary requires reconciliation '+config.id+' block '+b);
          exactVocabularyMatches++;
          return mapped.term+' — '+mapped.definition;
        }
        if(m){
          const current=vocab.get(clean(m[1]).toLowerCase());
          if(current&&clean(m[2])!==clean(current.definition))unreconciledVocabularyItems++;
        }
        return item;
      })};
    })};
    if(exactKnowledgeMatches!==curriculum.authoredKnowledge.size||exactVocabularyMatches!==curriculum.authoredVocabulary.size)throw Error('Unused authored Catch Up mapping '+config.id);
    const preview={...config,title:h446?config.title:curriculum.meta.hub_title,year:Number(curriculum.meta.year_group),stages,
      curriculum_preview:{shared:['lessons','objectives','do_now_q1_q2',...(exactVocabularyMatches?['vocabulary']:[]),...(exactKnowledgeMatches?['new_learning_partial']:[])],legacy:['do_now_q3_fallbacks','do_now_q4','new_learning','i_do','we_do','you_do','review'],
      objectives:curriculum.objectives,exactKnowledgeMatches,exactVocabularyMatches,unreconciledVocabularyItems,status:'teacher_review_pending',
      note:'Authored knowledge and practice retained without appending duplicate explanations. Unmatched glossary wording remains for reconciliation.'}};
    if(!h446)return compactPreview(preview);
    // H446 authored assessment counts and original blocks are intentionally retained.
    return {...preview,estimated_minutes:15,stages:stages.map((stage,i)=>({...stage,minutes:[2,3,3,5,2][i]})),curriculum_preview:{...preview.curriculum_preview,delivery:'essential_learning',timing_status:'target_not_timed',reference_register:'data/database/catchup.csv',retrieval_selfcheck:stages[0].questions.filter(q=>q.kind==='selfcheck').map(q=>q.source_question_id),objective_question_count:stages.slice(1).reduce((n,stage)=>n+stage.questions.length,0)}};
  }
  window.J277CatchupBuilder={build,buildCurriculumPreview:id=>build(id,{curriculum:true}),previewAuthored};
})();