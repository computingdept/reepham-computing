import {test} from 'node:test';import assert from 'node:assert/strict';import {buildPool,planPreview,replacementOptions,replacePlanQuestion,selectedQuestions,setQuestionIncluded} from '../assets/teacher-homework-preview-model.mjs';
const topic='1.1.1',prior='1.1.2',unseen='1.1.3';
const item=(id,ref=topic,course='J277',kind='auto')=>({id,course,kind,marks:kind==='auto'?1:4,refs:[ref],text:'Fixture prompt',minutes:kind==='auto'?1:6});
const pool=[...Array.from({length:35},(_,i)=>item('core-'+String(i).padStart(2,'0'))),...Array.from({length:15},(_,i)=>item('prior-'+i,prior)),item('core-exam',topic,'J277','self_marks'),item('untaught',unseen),item('other',topic,'H446'),{...item('mixed'),refs:[topic,unseen]}];
const marked=(id,mark,ref=prior)=>({questionId:id,kind:'auto',status:'marked',mark,maxMark:1,specificationRefs:[ref]});
const reports=[{username:'Pilot student 1',course:'J277',records:[marked('prior-0',0),marked('prior-0',0)]},{username:'Pilot student 2',course:'J277',records:[]}];
test('shared Core, individual responsive, no duplicate or untaught IDs, within budget',()=>{
 const result=planPreview({pool,course:'J277',coreTopic:topic,taughtTopics:[prior],coreMinutes:25,responsiveMinutes:15,reports});
 assert.equal(result.core.minutes,25);assert.equal(result.students.length,2);
 const core=new Set(result.core.items.map(x=>x.id));
 for(const student of result.students){assert.ok(student.responsive.minutes<=15);assert.ok(student.responsive.items.every(x=>!core.has(x.id)&&!['untaught','other','mixed'].includes(x.id)));assert.equal(new Set(student.responsive.items.map(x=>x.id)).size,student.responsive.items.length)}
 assert.equal(result.students[0].responsive.items[0].id,'prior-0');assert.notEqual(result.students[1].responsive.items[0].id,'prior-0');
});
test('shortfalls reported, no selection beyond confirmed topics',()=>{
 const r=planPreview({pool:[item('a'),item('b',prior)],course:'J277',coreTopic:topic,coreMinutes:25,responsiveMinutes:15,reports});assert.equal(r.core.shortfall,24);assert.equal(r.students[0].responsive.items.length,0);assert.equal(r.students[0].responsive.shortfall,15);
});
test('H446 teacher-controlled allocation within 300 minutes',()=>{
 assert.throws(()=>planPreview({pool,course:'H446',coreTopic:topic,coreMinutes:200,responsiveMinutes:101,reports:[]}));
 assert.equal(planPreview({pool,course:'H446',coreTopic:topic,coreMinutes:60,responsiveMinutes:30,reports:[]}).coreMinutes,60);
});
test('original source text only and registered IDs; reject holds and figures',()=>{
 const recall={id:'a',kind:'recall',flags:[],record:{format:'mcq',question:'Original question?',answer:'Correct',correct_option:'A',options_json:'["Correct","Wrong 1","Wrong 2","Wrong 3"]',question_resources_json:'[]'}};
 const exam={id:'b',kind:'exam',flags:[],record:{rhs_question_text:'Original exam',visual_status:'requires_source_figure_review',marks:'4'}};
 const held={...recall,id:'c',flags:['revision_hold']};
 const index={byUnit:{a:{recall:[recall,held,{...recall,id:'missing'}],exam:[exam]},b:{recall:[recall],exam:[]}}};
 const registry={a:['J277','auto',1,[topic]],b:['J277','self_marks',4,[topic]],c:['J277','auto',1,[topic]]};
 const result=buildPool(index,registry,'J277');assert.deepEqual(result.map(x=>x.id),['a']);assert.equal(result[0].text,'Original question?');
});

test('replacement remains taught, same type and duration, and never duplicates any recipient Core',()=>{
 const result=planPreview({pool,course:'J277',coreTopic:topic,taughtTopics:[prior],coreMinutes:25,responsiveMinutes:15,reports});
 const before=result.core.minutes;const options=replacementOptions(result,null,1);
 assert.ok(options.length>0);assert.ok(options.every(x=>x.kind===result.core.items[1].kind&&x.minutes===result.core.items[1].minutes&&x.refs.every(s=>s===topic||s===prior)&&!result.students.some(student=>student.responsive.items.some(q=>q.id===x.id))));
 assert.equal(replacePlanQuestion(result,null,1,'untaught'),false);
 assert.equal(replacePlanQuestion(result,null,1,options[0].id),true);
 assert.equal(result.core.minutes,before);
 assert.equal(result.core.items[1].id,options[0].id);
 const responsive=result.students[0].responsive;
 const available=replacementOptions(result,0,0);
 assert.ok(available.every(x=>!result.core.items.some(q=>q.id===x.id)&&!responsive.items.some(q=>q.id===x.id)));
 assert.equal(replacePlanQuestion(result,0,0,result.core.items[0].id),false);
 assert.equal(result.students[0].repeated,1);
});

test('teacher can exclude and restore Core and individual Responsive questions without replacing them',()=>{
 const result=planPreview({pool,course:'J277',coreTopic:topic,taughtTopics:[prior],coreMinutes:25,responsiveMinutes:15,reports});
 for(const index of [null,0]){
  const part=index===null?result.core:result.students[index].responsive;
  const old=part.items[0],minutes=part.minutes,length=part.items.length,shortfall=part.shortfall;
  assert.equal(setQuestionIncluded(result,index,0,false),true);
  assert.equal(selectedQuestions(part).length,length-1);
  assert.equal(part.items.length,length);
  assert.ok(!selectedQuestions(part).some(x=>x.id===old.id));
  assert.equal(part.minutes,minutes-old.minutes);
  assert.equal(part.shortfall,shortfall+old.minutes);
  assert.equal(replacementOptions(result,index,0).length,0);
  assert.equal(setQuestionIncluded(result,index,0,true),true);
  assert.equal(selectedQuestions(part)[0].id,old.id);
  assert.equal(part.minutes,minutes);
 }
 assert.equal(result.students[1].responsive.minutes,15);
});

test('Spring 1 retrieval ignores individual history, shares edits and retains original budget',()=>{
 const result=planPreview({pool,course:'J277',coreTopic:topic,taughtTopics:[prior],coreMinutes:25,responsiveMinutes:15,reports,sharedRetrieval:true});
 const [a,b]=result.students;assert.equal(a.responsive,b.responsive);assert.equal(a.responsive.minutes,15);assert.equal(result.core.minutes,25);
 assert.equal(a.repeated,0);assert.equal(b.repeated,0);
 assert.ok(a.responsive.items.every(q=>q.refs.includes(prior)));
 setQuestionIncluded(result,0,0,false);assert.equal(selectedQuestions(a.responsive).length,selectedQuestions(b.responsive).length);
 assert.equal(a.responsive.minutes,14);
});
