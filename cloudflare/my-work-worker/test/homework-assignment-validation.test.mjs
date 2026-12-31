import test from 'node:test';
import assert from 'node:assert/strict';
import {validateHomeworkAssignment} from '../src/homework-assignment-validation.mjs';
import {revisionProgressCatalogue as catalogue} from '../src/revision-progress-catalogue.mjs';
const a={code:'P-AAAAAAAAAA',cohort:'Y11',username:'Pilot student 1'},b={code:'P-BBBBBBBBBB',cohort:'Y11',username:'Pilot student 2'},outsider={code:'P-CCCCCCCCCC',cohort:'Y11',username:'Outsider'};
const env={roster:[a,b,outsider],pilotSecret:a.code+','+b.code,today:'2026-12-31'};
const topics=['1.1.2','1.1.3'];
const ids=(course,kind,topic)=>Object.keys(catalogue).filter(id=>{const [c,k,m,refs]=catalogue[id];return c===course&&k===kind&&refs.length===1&&refs[0]===topic});
const [coreAuto,coreAuto2]=ids('J277','auto',topics[0]),coreExam=ids('J277','self_marks',topics[0]).find(id=>catalogue[id][2]<=8);
const [responsive1,responsive2]=ids('J277','auto',topics[1]);
const good={cohort:'Y11',title:'January homework',dueDate:'2027-01-08',coreTopic:topics[0],taughtTopics:[topics[1]],coreMinutes:25,responsiveMinutes:15,coreQuestionIds:[coreAuto,coreExam],students:[{username:a.username,responsiveQuestionIds:[responsive1]},{username:b.username,responsiveQuestionIds:[responsive2]}]};
const check=(body=good,context=env)=>validateHomeworkAssignment(body,context);
test('preserves existing question IDs and shared Core with individual Responsive work',()=>{
 const r=check();assert.ok(r.ok,r.error);
 assert.deepEqual(r.assignment.core.items.map(x=>x.questionId),good.coreQuestionIds);
 assert.deepEqual(r.assignment.core.items.map(x=>x.kind),['auto','teacher_marked']);
 assert.equal(r.assignment.core.items[1].maxMark,catalogue[coreExam][2]);
 assert.deepEqual(r.assignment.recipients.map(x=>x.code),[a.code,b.code]);
 assert.deepEqual(r.assignment.recipients.map(x=>x.responsive.items[0].questionId),[responsive1,responsive2]);
 assert.ok(r.assignment.core.shortfall>0);
});
test('rejects nonpilot, cross-cohort, duplicate and forged recipients',()=>{
 for(const students of [[{username:outsider.username,responsiveQuestionIds:[responsive1]}],[good.students[0],good.students[0]],[{...good.students[0],code:a.code}],[]])assert.equal(check({...good,students}).ok,false);
 assert.equal(check(good,{...env,pilotSecret:a.code}).ok,false);
 assert.equal(check(good,{...env,roster:[{...a,cohort:'Y10'},b]}).ok,false);
 assert.equal(check(good,{...env,roster:[a,{...b,username:a.username}]}).ok,false);
});
test('rejects unknown, duplicate, cross-course, untaught and overlapping question IDs',()=>{
 for(const coreQuestionIds of [['unknown'],[coreAuto,coreAuto],[responsive1],[ids('H446','auto',topics[0])[0]],[]])assert.equal(check({...good,coreQuestionIds}).ok,false);
 for(const responsiveQuestionIds of [[coreAuto],[responsive1,responsive1],['unknown'],[]])assert.equal(check({...good,students:[{username:a.username,responsiveQuestionIds}]}).ok,false);
 assert.equal(check({...good,taughtTopics:[]}).ok,false);
});
test('enforces deadline, exact payload and approved time allocations',()=>{
 for(const patch of [{dueDate:'2026-12-30'},{dueDate:'2027-02-30'},{coreMinutes:24},{responsiveMinutes:16},{title:' '},{answers:[]},{coreQuestionIds:Array(26).fill(coreAuto2)}])assert.equal(check({...good,...patch}).ok,false);
});
test('H446 uses teacher-defined allocation within 300 minutes and correct course IDs',()=>{
 const hs=Object.entries(catalogue).filter(([,v])=>v[0]==='H446'&&v[1]==='auto'&&v[3].length===1);
 const [q1,meta]=hs[0],q2=hs.find(([id,v])=>id!==q1&&v[3][0]===meta[3][0])?.[0];
 assert.ok(q2);
 const body={...good,cohort:'Y12',coreTopic:meta[3][0],taughtTopics:[],coreMinutes:60,responsiveMinutes:30,coreQuestionIds:[q1],students:[{username:a.username,responsiveQuestionIds:[q2]}]};
 const context={...env,roster:[{...a,cohort:'Y12'},b]};
 assert.ok(check(body,context).ok);
 assert.equal(check({...body,coreMinutes:280,responsiveMinutes:30},context).ok,false);
});
