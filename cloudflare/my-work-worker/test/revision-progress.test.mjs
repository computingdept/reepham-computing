import test from 'node:test';
import assert from 'node:assert/strict';
import {pilotAllowed,pilotEntries,validateRevisionAttempt} from '../src/revision-progress.mjs';
import {revisionProgressCatalogue} from '../src/revision-progress-catalogue.mjs';
const j={code:'P-AAAAAAAAAA',cohort:'Y11'},h={code:'P-BBBBBBBBBB',cohort:'Y12'};
const secret=j.code+','+h.code;
const attemptId='12345678-abcd-4abc-8abc-123456789abc';
const id=(course,kind)=>Object.keys(revisionProgressCatalogue).find(k=>revisionProgressCatalogue[k][0]===course&&revisionProgressCatalogue[k][1]===kind);
test('pilot fails closed except exactly two authorised codes',()=>{
 assert.equal(pilotAllowed(j,secret),true); assert.equal(pilotAllowed(h,secret),true);
 for(const s of [undefined,'',j.code,j.code+','+j.code,secret+',P-CCCCCCCCCC'])assert.equal(pilotAllowed(j,s),false);
 assert.equal(pilotAllowed({code:'P-CCCCCCCCCC',cohort:'Y11'},secret),false);
});
test('validates catalogue identity, course, result and mark tariff',()=>{
 const questionId=id('J277','auto');const b={questionId,attemptId,status:'marked',mark:1};
 assert.ok(validateRevisionAttempt(j,b));assert.equal(validateRevisionAttempt(h,b),null);
 for(const bad of [{mark:2},{mark:null},{status:'self_checked'},{questionId:'unknown'},{attemptId:'bad'},{answer:'text'}])assert.equal(validateRevisionAttempt(j,{...b,...bad}),null);
 const q=id('H446','self_marks'),max=revisionProgressCatalogue[q][2];
 assert.ok(validateRevisionAttempt(h,{questionId:q,attemptId,status:'marked',mark:max}));
 assert.equal(validateRevisionAttempt(h,{questionId:q,attemptId,status:'marked',mark:max+1}),null);
 const c=id('J277','self_check');assert.ok(validateRevisionAttempt(j,{questionId:c,attemptId,status:'self_checked',mark:null}));
 assert.equal(validateRevisionAttempt(j,{questionId:c,attemptId,status:'marked',mark:1}),null);
});
test('catalogue preserves baseline, embedded systems and targeted coverage activities',()=>{assert.equal(Object.keys(revisionProgressCatalogue).length,2505);const entries=Object.entries(revisionProgressCatalogue).filter(([id])=>id.startsWith('J277-R-1.1.3-'));assert.equal(entries.filter(([,r])=>r[1]==='auto').length,18);assert.equal(entries.filter(([,r])=>r[1]==='self_marks').length,8);for(const [id,[course,kind,max,refs]] of entries){assert.equal(course,'J277');assert.deepEqual(refs,['1.1.3']);const body={questionId:id,attemptId,status:'marked',mark:max};assert.ok(validateRevisionAttempt(j,body));assert.equal(validateRevisionAttempt(h,body),null);assert.equal(validateRevisionAttempt(j,{...body,mark:max+1}),null);}});

test('review and independent attempt have no marks; zero is a valid self-mark',()=>{
 const questionId=id('H446','self_marks');
 for(const status of ['attempted','reviewed']){assert.ok(validateRevisionAttempt(h,{questionId,attemptId,status,mark:null}));assert.equal(validateRevisionAttempt(h,{questionId,attemptId,status,mark:0}),null);}
 assert.ok(validateRevisionAttempt(h,{questionId,attemptId,status:'marked',mark:0}));
 assert.equal(validateRevisionAttempt(j,{questionId:id('J277','auto'),attemptId,status:'reviewed',mark:null}),null);
});

test('CodeLab uses registered challenge IDs, not implementation IDs or invented marks',()=>{
 const b={questionId:'j277-01',attemptId,status:'self_checked',mark:null};
 assert.equal(validateRevisionAttempt(j,b).kind,'codelab');assert.ok(validateRevisionAttempt(j,{...b,status:'trace_checked'}));
 for(const bad of [{questionId:'j277-01-ocr-erl'},{mark:1},{status:'verified'},{status:'attempted'}])assert.equal(validateRevisionAttempt(j,{...b,...bad}),null);
 assert.equal(validateRevisionAttempt(h,b),null);
});

test('duration accepts bounded whole seconds and is optional for older clients',()=>{
 const b={questionId:id('J277','auto'),attemptId,status:'marked',mark:1};
 for(const seconds of [0,12,28800,null])assert.equal(validateRevisionAttempt(j,{...b,attemptSeconds:seconds}).attemptSeconds,seconds);
 for(const seconds of [-1,1.5,28801,'10',true])assert.equal(validateRevisionAttempt(j,{...b,attemptSeconds:seconds}),null);
 assert.equal(validateRevisionAttempt(j,b).attemptSeconds,null);
});

import {specialistProgressPending} from '../src/specialist-progress-pending.mjs';
import {codeLabProgressCatalogue} from '../src/codelab-progress-catalogue.mjs';
import {sqlProgressCatalogue} from '../src/sql-progress-catalogue.mjs';
import {lmcProgressCatalogue} from '../src/lmc-progress-catalogue.mjs';
import {webProgressCatalogue} from '../src/web-progress-catalogue.mjs';
import {mazeProgressCatalogue} from '../src/maze-progress-catalogue.mjs';

test('all connected independent specialist IDs accept only their permitted status',()=>{
 assert.equal(Object.keys(specialistProgressPending).length,143);
 assert.equal(Object.keys(codeLabProgressCatalogue).length,635);
 let guided=0;
 for(const [questionId,row] of Object.entries(specialistProgressPending)){
  assert.equal(row.recording,'pending'); assert.ok(row.refs.length);
  assert.equal(Object.hasOwn(codeLabProgressCatalogue,questionId),false);
  assert.equal(Object.hasOwn(revisionProgressCatalogue,questionId),false);
  const student=row.course==='J277'?j:h;
  const sql=Object.hasOwn(sqlProgressCatalogue,questionId),lmc=Object.hasOwn(lmcProgressCatalogue,questionId),web=Object.hasOwn(webProgressCatalogue,questionId),maze=Object.hasOwn(mazeProgressCatalogue,questionId),connected=sql||lmc||web||maze;
  assert.equal(connected,row.independentCandidate);
  for(const status of ['self_checked','trace_checked','verified']){
   const result=validateRevisionAttempt(student,{questionId,attemptId,status,mark:null,attemptSeconds:120});
   assert.equal(Boolean(result),((sql||web||maze)&&status==='verified')||(lmc&&status==='self_checked'));
   assert.equal(validateRevisionAttempt(student===j?h:j,{questionId,attemptId,status,mark:null,attemptSeconds:120}),null);
  }
  if(connected)assert.equal(validateRevisionAttempt(student,{questionId,attemptId,status:'verified',mark:1,attemptSeconds:120}),null);
  if(!row.independentCandidate)guided++;
 }
 assert.equal(guided,4);
 assert.equal(Object.keys(sqlProgressCatalogue).length,66);
 assert.equal(Object.keys(lmcProgressCatalogue).length,40);
 assert.equal(Object.keys(webProgressCatalogue).length,16);
 assert.equal(Object.keys(mazeProgressCatalogue).length,17);
});

test('targeted revision questions use original J277 specification and mark limits',()=>{const entries=Object.entries({"J277-R-1.1.2-001":["J277","auto",1,["1.1.2"]],"J277-R-1.1.2-002":["J277","auto",1,["1.1.2"]],"J277-R-1.1.2-003":["J277","auto",1,["1.1.2"]],"J277-R-1.2.5-001":["J277","auto",1,["1.2.5"]],"J277-R-1.2.5-002":["J277","auto",1,["1.2.5"]],"J277-R-1.2.5-003":["J277","auto",1,["1.2.5"]],"J277-R-1.5.2-001":["J277","auto",1,["1.5.2"]],"J277-R-1.5.2-002":["J277","auto",1,["1.5.2"]],"J277-R-1.5.2-003":["J277","auto",1,["1.5.2"]],"J277-R-2.5.2-001":["J277","auto",1,["2.5.2"]],"J277-R-2.5.2-002":["J277","auto",1,["2.5.2"]],"J277-R-2.5.2-003":["J277","auto",1,["2.5.2"]],"J277-R-2.5.2-004":["J277","self_marks",3,["2.5.2"]]});for(const [id,expected] of entries){assert.deepEqual(revisionProgressCatalogue[id],expected);const body={questionId:id,attemptId,status:'marked',mark:expected[2]};assert.ok(validateRevisionAttempt(j,body));assert.equal(validateRevisionAttempt(h,body),null);assert.equal(validateRevisionAttempt(j,{...body,mark:expected[2]+1}),null);}});

test('H446 targeted revision questions preserve course and mark limits',()=>{const entries=Object.entries({"H446-R-1.5.2-001":["H446","auto",1,["1.5.2"]],"H446-R-1.5.2-002":["H446","auto",1,["1.5.2"]],"H446-R-1.5.2-003":["H446","auto",1,["1.5.2"]],"H446-R-2.1.2-001":["H446","auto",1,["2.1.2"]],"H446-R-2.1.2-002":["H446","auto",1,["2.1.2"]],"H446-R-2.1.2-003":["H446","auto",1,["2.1.2"]],"H446-R-2.1.3-001":["H446","auto",1,["2.1.3"]],"H446-R-2.1.3-002":["H446","auto",1,["2.1.3"]],"H446-R-2.1.4-001":["H446","auto",1,["2.1.4"]],"H446-R-2.1.4-002":["H446","auto",1,["2.1.4"]],"H446-R-2.1.4-003":["H446","auto",1,["2.1.4"]],"H446-R-2.1.5-001":["H446","auto",1,["2.1.5"]],"H446-R-2.1.5-002":["H446","auto",1,["2.1.5"]],"H446-R-1.5.2-004":["H446","self_marks",3,["1.5.2"]],"H446-R-2.1.4-004":["H446","self_marks",3,["2.1.4"]]});for(const [id,expected] of entries){assert.deepEqual(revisionProgressCatalogue[id],expected);const body={questionId:id,attemptId,status:'marked',mark:expected[2]};assert.ok(validateRevisionAttempt(h,body));assert.equal(validateRevisionAttempt(j,body),null);assert.equal(validateRevisionAttempt(h,{...body,mark:expected[2]+1}),null);}});

test('expanded pilot is restricted to two explicitly assigned codes per year',()=>{
 const mapping={Y10:['P-AAAAAAAAAA','P-BBBBBBBBBB'],Y11:['P-CCCCCCCCCC','P-DDDDDDDDDD'],Y12:['P-EEEEEEEEEE','P-FFFFFFFFFF'],Y13:['P-GGGGGGGGGG','P-HHHHHHHHHH']};
 const configured=JSON.stringify(mapping);
 assert.equal(pilotEntries(configured).length,8);
 for(const [cohort,codes] of Object.entries(mapping))for(const code of codes){
  assert.ok(pilotAllowed({code,cohort},configured));
  for(const other of Object.keys(mapping).filter(y=>y!==cohort))assert.equal(pilotAllowed({code,cohort:other},configured),false);
 }
 assert.equal(pilotAllowed({code:'P-JJJJJJJJJJ',cohort:'Y10'},configured),false);
 for(const invalid of [JSON.stringify({...mapping,Y10:[mapping.Y10[0]]}),JSON.stringify({...mapping,Y10:[mapping.Y10[0],mapping.Y11[0]]}),JSON.stringify({...mapping,Y13:['bad','P-HHHHHHHHHH']}),Object.values(mapping).flat().join(','),'{bad'])assert.deepEqual(pilotEntries(invalid),[]);
});
