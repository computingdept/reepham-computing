/* Review-only Print source export. Reuse the same resolver as Learn.
 * Do not publish PDFs, change live links, or invent missing answers here. */
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const crypto=require('node:crypto');
const ROOT=path.resolve(__dirname,'../..');
const read=p=>fs.readFileSync(path.join(ROOT,p),'utf8');
const json=p=>JSON.parse(read(p));
const pad=n=>String(n).padStart(3,'0');
const protectedIds={j277:new Set(['018','035','050','094','113','120','143','156','157']),h446:new Set(['036','037'])};
const scope={window:{}};
const sourceTexts=new Map();
const sourceHashes=new Map();
scope.fetch=async url=>{
  const resolved=new URL(url,'http://localhost/lessons/j277/lesson-031/learn.html');
  const p=decodeURIComponent(resolved.pathname).replace(/^\/+/,'');
  const filename=path.resolve(ROOT,p);
  if(!filename.startsWith(ROOT+path.sep))throw Error('Unsafe source path');
  const body=read(p);
  sourceTexts.set(p,body);
  sourceHashes.set(p,crypto.createHash('sha256').update(body).digest('hex'));
  return {ok:true,json:async()=>JSON.parse(body),text:async()=>body};
};
let builder;
const copy=x=>JSON.parse(JSON.stringify(x));
function assert(ok,message){if(!ok)throw Error(message);}
function sourceRecord(p){
  const body=read(p);
  sourceHashes.set(p,crypto.createHash('sha256').update(body).digest('hex'));
  return JSON.parse(body);
}
async function resolve(course,n){
  const id=pad(n);
  if(course==='j277'&&n>=31)return builder.buildCurriculumPreview(id);
  const config=sourceRecord('data/catchup/'+course+'-'+id+'.json');
  if(course==='j277')config.stages[0].questions=sourceRecord('data/catchup/j277-donow-mcq-20261030.json').lessons[id];
  return builder.previewAuthored(config);
}
function splitQuestion(q){
  assert(typeof q.id==='string'&&q.id&&typeof q.prompt==='string'&&q.prompt.trim(),'Missing question identity or prompt');
  const publicQuestion={id:q.id,kind:q.kind,prompt:q.prompt};
  if(q.source_question_id)publicQuestion.source_question_id=q.source_question_id;
  if(q.kind==='choice'){
    assert(Array.isArray(q.options)&&q.options.includes(q.answer),'Invalid choice');
    publicQuestion.options=copy(q.options);
  }else if(q.kind==='truefalse'){
    publicQuestion.options=['True','False'];
  }else if(q.kind==='match'){
    assert(Array.isArray(q.pairs)&&q.pairs.length,'Missing match pairs');
    publicQuestion.left=q.pairs.map(p=>p[0]);
    publicQuestion.right=q.pairs.map(p=>p[1]).sort((a,b)=>String(a).localeCompare(String(b),'en'));
  }else if(q.kind==='order'){
    assert(Array.isArray(q.items)&&Array.isArray(q.answer),'Invalid ordering');
    publicQuestion.items=copy(q.items);
  }else assert(['number','selfcheck'].includes(q.kind),'Unknown question kind '+q.kind);
  if(q.kind!=='match')assert(q.answer!==undefined&&q.answer!==null,'Missing model answer');
  // Carry all original grading metadata separately, never spread it into the pupil question.
  const answer={id:q.id,kind:q.kind};
  for(const key of Object.keys(q)){
    if(!['id','kind','prompt','options','items','source_question_id'].includes(key))answer[key]=copy(q[key]);
  }
  return [publicQuestion,answer];
}
async function main(){
  const args=process.argv.slice(2);
  const pilot=args.length===3&&args[2]==='--central-pilot';
  const h446Central=args.length===3&&args[2]==='--h446-central';
  assert((args.length===2||pilot||h446Central)&&args[0]==='--out','Usage: node tools/independent_booklets/export_catchup_source.cjs --out build/catchup-print-source [--central-pilot|--h446-central]');
  const builderPath='assets/j277-catchup-builder.js',modulePath='data/database/shared-curriculum-read-model.mjs';
  let builderText=read(builderPath),central=null,centralCalls=0;
  if(pilot||h446Central){
    central=await import('../../'+modulePath);
    scope.location={search:pilot?'?curriculum=1&central-question=1&central-delivery=1':'?curriculum=1'};
    scope.URLSearchParams=URLSearchParams;
    scope.centralModule=async()=>{centralCalls++;return central;};
    const expression='await import("/data/database/shared-curriculum-read-model.mjs")';
    assert(builderText.includes(expression),'Expected guarded central import');
    builderText=builderText.replace(expression,'await centralModule()');
    // Reuse the new H446 retrieval validation inside the existing isolated
    // source-export VM, without granting arbitrary dynamic imports.
    const donowExpression='await import("/data/database/central-h446-donow-connection.mjs")';
    if(builderText.includes(donowExpression)){
      const donowModule=await import('../../data/database/central-h446-donow-connection.mjs');
      scope.donowModule=async()=>donowModule;
      builderText=builderText.replace(donowExpression,'await donowModule()');
    }
  }
  vm.runInNewContext(builderText,scope,{filename:builderPath});
  builder=scope.window.J277CatchupBuilder;
  const out=path.resolve(ROOT,args[1]);
  assert(out.startsWith(path.join(ROOT,'build')+path.sep),'Review export must be under build/');
  fs.mkdirSync(out,{recursive:true});
  const ids=pilot?[['j277',155]]:[...(h446Central?[]:Array.from({length:164},(_,i)=>['j277',i+1])),...Array.from({length:160},(_,i)=>['h446',i+1]),...Array.from({length:140},(_,i)=>['h446',i+181])];
  const manifest={status:'review_only',reference_register:'data/database/catchup.csv',records:[],counts:{checked:0,exported:0,protected:0}};
  for(const [course,n] of ids){
    const id=pad(n),key=course+'-'+id;
    sourceHashes.clear();sourceTexts.clear();
    if(pilot||h446Central){for(const p of [builderPath,modulePath,'data/database/central-example-read-model.mjs','data/database/curriculum-csv.mjs','data/database/central-assessment-delivery.mjs','data/database/central-question-read-model.mjs','data/database/central-question-renderers.mjs'])sourceHashes.set(p,crypto.createHash('sha256').update(read(p)).digest('hex'));}
    if(h446Central)sourceHashes.set('data/database/central-h446-donow-connection.mjs',crypto.createHash('sha256').update(read('data/database/central-h446-donow-connection.mjs')).digest('hex'));
    const guarded=protectedIds[course].has(id);
    const beforeCalls=centralCalls;
    const cfg=await resolve(course,n);
    if(h446Central)assert(centralCalls===beforeCalls+(guarded?0:1),'H446 shared resolver eligibility '+key);
    assert(cfg.id===key&&cfg.stages.length===5&&cfg.stages[0].questions.length===4&&Number(cfg.pass_percent)===80,'Invalid Learn config '+key);
    assert(Boolean(cfg.curriculum_preview)===!guarded,'Incorrect protection '+key);
    manifest.counts.checked++;
    if(guarded){
      manifest.records.push({id:key,status:'protected_existing_print_unchanged'});
      manifest.counts.protected++;
      continue;
    }
    assert(cfg.curriculum_preview.reference_register===manifest.reference_register,'Missing shared provenance '+key);
    assert(Array.isArray(cfg.curriculum_preview.objectives)&&cfg.curriculum_preview.objectives.length,'Missing shared objectives '+key);
    const labels=['Do Now','I Do','We Do','You Do','Review & Improve'];
    const questionIds=new Set();
    const stages=cfg.stages.map((stage,i)=>{
      const questions=[],answers=[];
      for(const q of stage.questions){
        assert(!questionIds.has(q.id),'Duplicate question '+key+' '+q.id);
        questionIds.add(q.id);
        const [question,answer]=splitQuestion(q);
        questions.push(question);answers.push(answer);
      }
      // Original teaching blocks and writing activities are retained verbatim.
      // They require renderer-level placement checks before pupil publication.
      return {label:labels[i],lead:stage.lead||'',blocks:copy(stage.blocks||[]),questions,answers,...(stage.writing!==undefined?{writing:copy(stage.writing)}:{})};
    });
    const total=stages.slice(1).reduce((sum,s)=>sum+s.questions.length,0);
    const payload={id:key,course,lesson_id:id,title:cfg.title,year:cfg.year,status:'review_only',
      objectives:copy(cfg.curriculum_preview.objectives),estimated_minutes:cfg.estimated_minutes,
      mastery:{percent:80,total,required:Math.ceil(total*.8),retrieval_separate:true,all_questions_attempted_and_checked:true},
      provenance:copy(cfg.curriculum_preview),sources:Object.fromEntries(sourceHashes),stages};
    assert(total>0&&total===cfg.curriculum_preview.objective_question_count,'Mastery count mismatch '+key);
    if(pilot){
      assert(centralCalls===1,'Central selector not called exactly once');
      const sources=Object.fromEntries(Object.keys(central.pilotCurriculumFields).map(name=>[name,sourceTexts.get('data/database/'+name+'.csv')]));
      const shared=central.resolvePilotDelivery(sources,id,course.toUpperCase());
      const selected=shared.selected;
      assert(JSON.stringify(payload.objectives)===JSON.stringify(selected.objectives),'Shared objective parity');
      assert(JSON.stringify(payload.stages[0].questions.filter(q=>selected.questionRefs.includes(q.source_question_id)).map(q=>q.source_question_id))===JSON.stringify(selected.questionRefs),'Shared retrieval parity');
      payload.shared_selection={references:shared.references,objectives:selected.objectives,knowledge:selected.concepts,vocabulary:selected.vocab,examples:shared.examples,dependencies:shared.records.map(({table,key,consumers})=>({table,key,consumers})),unconnected:shared.unconnected};
      const assessment=cfg.curriculum_preview.assessment;
      assert(assessment?.questions.length===3&&payload.stages[3].writing.source_question_id===assessment.learnWrittenId,'Assessment identity parity');
      assert(payload.stages[3].writing.model===assessment.questions[0].model,'Assessment answer parity');
      payload.shared_selection.assessment=copy(assessment);
      assert(payload.stages[1].blocks.find(b=>b.type==='prompt').text===shared.examples.i_do.prompt,'I Do prompt parity');
      assert(payload.stages[2].blocks.find(b=>b.type==='prompt').text===shared.examples.we_do.prompt,'We Do prompt parity');
      assert(payload.stages[2].blocks.find(b=>b.type==='hint').text===shared.examples.we_do.steps[0].text,'We Do hint parity');
      assert(JSON.stringify(payload.stages[1].blocks.find(b=>b.title==='Essential knowledge').items)===JSON.stringify(selected.concepts.map(([t,v])=>String(t).replace(/\s+/g,' ').trim()+' — '+String(v).replace(/\s+/g,' ').trim())),'Shared knowledge parity');
    }
    const filename=key+'.json';
    fs.writeFileSync(path.join(out,filename),JSON.stringify(payload,null,2)+'\n');
    manifest.records.push({id:key,status:'exported_review_only',file:filename,questions:questionIds.size,mastery_questions:total});
    manifest.counts.exported++;
  }
  assert(pilot?manifest.counts.checked===1&&manifest.counts.exported===1&&manifest.counts.protected===0:h446Central?manifest.counts.checked===300&&manifest.counts.exported===298&&manifest.counts.protected===2:manifest.counts.checked===464&&manifest.counts.exported===453&&manifest.counts.protected===11,'Unexpected export coverage');
  if(h446Central)assert(centralCalls===298,'Expected shared resolver for all eligible H446 exports');
  fs.writeFileSync(path.join(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
  console.log('PRINT_SOURCE_SUMMARY '+JSON.stringify(manifest.counts));
}
main().catch(e=>{console.error(e);process.exitCode=1;});
