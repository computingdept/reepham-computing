import {test} from 'node:test';import assert from 'node:assert/strict';import {buildPool,planPreview} from '../assets/teacher-homework-preview-model.mjs';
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
 const recall={id:'a',kind:'recall',flags:[],record:{format:'mcq',question:'Original question?',question_resources_json:'[]'}};
 const exam={id:'b',kind:'exam',flags:[],record:{rhs_question_text:'Original exam',visual_status:'requires_source_figure_review',marks:'4'}};
 const held={...recall,id:'c',flags:['revision_hold']};
 const index={byUnit:{a:{recall:[recall,held,{...recall,id:'missing'}],exam:[exam]},b:{recall:[recall],exam:[]}}};
 const registry={a:['J277','auto',1,[topic]],b:['J277','self_marks',4,[topic]],c:['J277','auto',1,[topic]]};
 const result=buildPool(index,registry,'J277');assert.deepEqual(result.map(x=>x.id),['a']);assert.equal(result[0].text,'Original question?');
});
