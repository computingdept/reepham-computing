import {test} from 'node:test';
import assert from 'node:assert/strict';
import {teacherSignIn,teacherSession,teacherSignOut,isTeacherToken} from '../src/teacher-auth.mjs';
import worker from '../src/index.mjs';
const password='Fixture!123'; // synthetic 11-character password
const salt=new Uint8Array(16).fill(42);
const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);
const derived=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt,iterations:100000},key,256);
const hash=['pbkdf2-sha256','100000','2a'.repeat(16),Array.from(new Uint8Array(derived),x=>x.toString(16).padStart(2,'0')).join('')].join('$');
function fixture(){
 const rows=new Map();
 const DB={prepare(sql){const statement=(args)=>({async first(){

 if(sql.startsWith("INSERT INTO teacher_auth")){const prior=rows.get('login'),[until,now]=args;const row=prior&&prior.expires_at>now?{...prior,attempts:Math.min(prior.attempts+1,6)}:{expires_at:until,attempts:1};rows.set('login',row);return row}
 if(sql.startsWith('SELECT expires_at')){const row=rows.get(args[0]);return row&&row.expires_at>args[1]?row:null}
 throw Error('Unexpected query');
 },async run(){
 if(sql.includes("LIKE 'session:%'")){for(const k of rows.keys())if(k==='login'||k.startsWith('session:'))rows.delete(k)}
 else if(sql.startsWith('DELETE'))rows.delete(args[0]);
 else if(sql.startsWith('INSERT'))rows.set(args[0],{expires_at:args[1],attempts:0});
 else throw Error('Unexpected write');
 return {meta:{changes:1}}
 }});return {...statement([]),bind:(...args)=>statement(args)}},async batch(stmts){for(const s of stmts)await s.run()}};
 return {DB,TEACHER_PASSWORD_HASH:hash,TEACHER_TOKEN:'fixture-admin-secret',ALLOWED_ORIGINS:'https://rhsccs.org'};
}
test('disabled by default; wrong password and student PIN rejected',async()=>{const env=fixture();assert.equal((await teacherSignIn({...env,TEACHER_PASSWORD_HASH:undefined},password)).status,503);assert.equal((await teacherSignIn(env,'1234')).status,401);assert.equal((await teacherSignIn(env,'incorrect long fixture password')).status,401)});
test('staff session is separate, expires, revokes and rotates',async()=>{const env=fixture();const a=await teacherSignIn(env,password,1000);assert.equal(a.status,200);assert.equal(a.body.role,'teacher');assert.ok(isTeacherToken(a.body.session));assert.equal(await teacherSession(env,a.body.session,1001),true);assert.equal(await teacherSession(env,a.body.session,a.body.expiresAt),false);assert.equal(await teacherSession({...env,TEACHER_PASSWORD_HASH:'a'.repeat(64)},a.body.session,1001),false);const b=await teacherSignIn(env,password,1030);assert.equal(await teacherSession(env,a.body.session,1031),false);await teacherSignOut(env,b.body.session);assert.equal(await teacherSession(env,b.body.session,1031),false)});
test('five attempts then rate limit, reset after window',async()=>{const env=fixture();for(let i=0;i<5;i++)assert.equal((await teacherSignIn(env,'wrong fixture password long enough',1000)).status,401);assert.equal((await teacherSignIn(env,password,1001)).status,429);assert.equal((await teacherSignIn(env,password,1901)).status,200)});
test('worker verifies role, denies raw token and learner access, revokes on logout',async()=>{const env=fixture();const call=(path,body={},session='')=>worker.fetch(new Request('https://example.test'+path,{method:'POST',headers:{'content-type':'application/json',...(session?{authorization:'Bearer '+session}:{})},body:JSON.stringify(body)}),env);const login=await call('/v1/login',{username:'teacher',password});assert.equal(login.status,200);const {session}=await login.json();assert.equal((await call('/v1/teacher/session',{},session)).status,200);assert.equal((await call('/v1/teacher/assignments',{},'fixture-admin-secret')).status,401);assert.equal((await call('/v1/teacher/assignments',{},session)).status,400);assert.equal((await call('/v1/learner/overview',{},session)).status,403);assert.equal((await call('/v1/attempts',{},session)).status,403);assert.equal((await call('/v1/teacher/session',{},'Q'.repeat(43))).status,401);assert.equal((await call('/v1/logout',{},session)).status,200);assert.equal((await call('/v1/teacher/session',{},session)).status,401)});

test('legacy token cannot authenticate during password-only pilot',async()=>{const env=fixture();for(const path of ['/v1/teacher/session','/v1/teacher/assignments','/v1/teacher/revision-progress']){const result=await worker.fetch(new Request('https://example.test'+path,{method:'POST',headers:{authorization:'Bearer fixture-admin-secret','content-type':'application/json'},body:'{}'}),env);assert.equal(result.status,401)}});

test('old unsalted password hash and ten-character password are denied',async()=>{const env=fixture();assert.equal((await teacherSignIn({...env,TEACHER_PASSWORD_HASH:'a'.repeat(64)},password,1000)).status,503);assert.equal((await teacherSignIn(env,password.slice(0,10),1000)).status,401);assert.equal((await teacherSignIn(env,'WrongPass!!',1000)).status,401);assert.equal((await teacherSignIn(env,password,1000)).status,200)});

test('configuration diagnostic exposes no credential values to caller or logs',async()=>{const env=fixture();const original=console.warn;const logs=[];console.warn=(...args)=>logs.push(args);try{const bad={...env,TEACHER_PASSWORD_HASH:'invalid-fixture-secret'};const result=await teacherSignIn(bad,password,1000);assert.equal(result.status,503);assert.deepEqual(result.body,{error:'Teacher sign-in unavailable. Contact the administrator.'});assert.deepEqual(logs,[['Teacher authentication configuration invalid',{passwordFormatValid:false}]]);assert.ok(!JSON.stringify(logs).includes(bad.TEACHER_PASSWORD_HASH));}finally{console.warn=original}});

test('password-only login succeeds without any authenticator secret',async()=>{const env=fixture();assert.equal((await teacherSignIn(env,password,1000)).status,200)});

test('automatic cohort reports are restricted to the existing two approved accounts',async()=>{
 const env=fixture(),codes=['P-AAAAAAAAAA','P-BBBBBBBBBB'],extra='P-CCCCCCCCCC';
 env.REVISION_PROGRESS_PILOT_CODES=codes.join(',');
 const students=new Map([[codes[0],{code:codes[0],cohort:'Y11'}],[codes[1],{code:codes[1],cohort:'Y12'}],[extra,{code:extra,cohort:'Y11'}]]);
 const original=env.DB.prepare.bind(env.DB),lookups=[];
 env.DB.prepare=sql=>{
  if(sql.includes('FROM practice_codes p')&&sql.includes('EXISTS (SELECT 1 FROM login_profiles'))return {bind(code){lookups.push(code);return {first:async()=>students.get(code)||null}}};
  if(sql.includes('FROM revision_progress_attempts'))return {bind(){return {all:async()=>({results:[]})}}};
  return original(sql);
 };
 const login=await teacherSignIn(env,password),token=login.body.session;
 const call=(cohort,bearer=token)=>worker.fetch(new Request('https://example.test/v1/teacher/cohort-progress',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+bearer},body:JSON.stringify({cohort})}),env);
 assert.equal((await call('Y11','Q'.repeat(43))).status,401);assert.equal((await call('Y9')).status,400);
 let res=await call('Y11');assert.equal(res.status,200);let data=await res.json();assert.equal(data.reports.length,1);assert.equal(data.reports[0].username,'Pilot student 1');assert.equal(data.reports[0].course,'J277');assert.ok(!JSON.stringify(data).includes(codes[0]));assert.ok(!lookups.includes(extra));
 res=await call('Y12');data=await res.json();assert.equal(data.reports[0].username,'Pilot student 2');
 assert.deepEqual((await (await call('Y10')).json()).reports,[]);
 students.delete(codes[0]);assert.deepEqual((await (await call('Y11')).json()).reports,[]);
 env.REVISION_PROGRESS_PILOT_CODES=codes[0];assert.equal((await call('Y11')).status,403);
});
