import {test} from 'node:test';
import assert from 'node:assert/strict';
import {teacherSignIn,teacherSession,teacherSignOut,isTeacherToken,totpAt} from '../src/teacher-auth.mjs';
import worker from '../src/index.mjs';
const password='Fixture!123'; // 11-character synthetic test only
const salt=new Uint8Array(16).fill(42);
const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);
const derived=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt,iterations:100000},key,256);
const hash='pbkdf2-sha256$100000
const secret='GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ'; // RFC test vector, never a live key
const codeAt=now=>totpAt(secret,Math.floor(now/30));
function fixture(){
 const rows=new Map();
 const DB={prepare(sql){const statement=(args)=>({async first(){
 if(sql.includes("WHERE teacher_auth.expires_at<excluded.expires_at")){const [id,step]=args,prior=rows.get(id);if(prior&&prior.expires_at>=step)return null;rows.set(id,{expires_at:step,attempts:0});return rows.get(id)}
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
 return {DB,TEACHER_PASSWORD_HASH:hash,TEACHER_TOTP_SECRET:secret,TEACHER_TOKEN:'fixture-admin-secret',ALLOWED_ORIGINS:'https://rhsccs.org'};
}
test('disabled by default; wrong password and student PIN rejected',async()=>{const env=fixture();assert.equal((await teacherSignIn({...env,TEACHER_PASSWORD_HASH:undefined},password)).status,401);assert.equal((await teacherSignIn(env,'1234')).status,401);assert.equal((await teacherSignIn(env,'incorrect long fixture password')).status,401)});
test('staff session is separate, expires, revokes and rotates',async()=>{const env=fixture();const a=await teacherSignIn(env,password,await codeAt(1000),1000);assert.equal(a.status,200);assert.equal(a.body.role,'teacher');assert.ok(isTeacherToken(a.body.session));assert.equal(await teacherSession(env,a.body.session,1001),true);assert.equal(await teacherSession(env,a.body.session,a.body.expiresAt),false);assert.equal(await teacherSession({...env,TEACHER_PASSWORD_HASH:'a'.repeat(64)},a.body.session,1001),false);const b=await teacherSignIn(env,password,await codeAt(1030),1030);assert.equal(await teacherSession(env,a.body.session,1031),false);await teacherSignOut(env,b.body.session);assert.equal(await teacherSession(env,b.body.session,1031),false)});
test('five attempts then rate limit, reset after window',async()=>{const env=fixture();for(let i=0;i<5;i++)assert.equal((await teacherSignIn(env,'wrong fixture password long enough','000000',1000)).status,401);assert.equal((await teacherSignIn(env,password,await codeAt(1001),1001)).status,429);assert.equal((await teacherSignIn(env,password,await codeAt(1901),1901)).status,200)});
test('worker verifies role, denies raw token and learner access, revokes on logout',async()=>{const env=fixture();const call=(path,body={},session='')=>worker.fetch(new Request('https://example.test'+path,{method:'POST',headers:{'content-type':'application/json',...(session?{authorization:'Bearer '+session}:{})},body:JSON.stringify(body)}),env);const login=await call('/v1/login',{username:'teacher',password,otp:await codeAt(Math.floor(Date.now()/1000))});assert.equal(login.status,200);const {session}=await login.json();assert.equal((await call('/v1/teacher/session',{},session)).status,200);assert.equal((await call('/v1/teacher/assignments',{},'fixture-admin-secret')).status,401);assert.equal((await call('/v1/teacher/assignments',{},session)).status,400);assert.equal((await call('/v1/learner/overview',{},session)).status,403);assert.equal((await call('/v1/attempts',{},session)).status,403);assert.equal((await call('/v1/teacher/session',{},'Q'.repeat(43))).status,401);assert.equal((await call('/v1/logout',{},session)).status,200);assert.equal((await call('/v1/teacher/session',{},session)).status,401)});

test('RFC TOTP vector, MFA required, replay denied and missing secret disables access',async()=>{assert.equal(await totpAt(secret,1),'287082');const env=fixture();assert.equal((await teacherSignIn({...env,TEACHER_TOTP_SECRET:undefined},password,await codeAt(1000),1000)).status,401);assert.equal((await teacherSignIn(env,password,undefined,1000)).status,401);assert.equal((await teacherSignIn(env,password,'abcdef',1000)).status,401);const otp=await codeAt(1000);assert.equal((await teacherSignIn(env,password,otp,1000)).status,200);assert.equal((await teacherSignIn(env,password,otp,1000)).status,401)});

test('legacy token cannot authenticate even without MFA configuration',async()=>{const env=fixture();delete env.TEACHER_TOTP_SECRET;for(const path of ['/v1/teacher/session','/v1/teacher/assignments','/v1/teacher/revision-progress']){const result=await worker.fetch(new Request('https://example.test'+path,{method:'POST',headers:{authorization:'Bearer fixture-admin-secret','content-type':'application/json'},body:'{}'}),env);assert.equal(result.status,401)}});
+'2a'.repeat(16)+'
const secret='GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ'; // RFC test vector, never a live key
const codeAt=now=>totpAt(secret,Math.floor(now/30));
function fixture(){
 const rows=new Map();
 const DB={prepare(sql){const statement=(args)=>({async first(){
 if(sql.includes("WHERE teacher_auth.expires_at<excluded.expires_at")){const [id,step]=args,prior=rows.get(id);if(prior&&prior.expires_at>=step)return null;rows.set(id,{expires_at:step,attempts:0});return rows.get(id)}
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
 return {DB,TEACHER_PASSWORD_HASH:hash,TEACHER_TOTP_SECRET:secret,TEACHER_TOKEN:'fixture-admin-secret',ALLOWED_ORIGINS:'https://rhsccs.org'};
}
test('disabled by default; wrong password and student PIN rejected',async()=>{const env=fixture();assert.equal((await teacherSignIn({...env,TEACHER_PASSWORD_HASH:undefined},password)).status,401);assert.equal((await teacherSignIn(env,'1234')).status,401);assert.equal((await teacherSignIn(env,'incorrect long fixture password')).status,401)});
test('staff session is separate, expires, revokes and rotates',async()=>{const env=fixture();const a=await teacherSignIn(env,password,await codeAt(1000),1000);assert.equal(a.status,200);assert.equal(a.body.role,'teacher');assert.ok(isTeacherToken(a.body.session));assert.equal(await teacherSession(env,a.body.session,1001),true);assert.equal(await teacherSession(env,a.body.session,a.body.expiresAt),false);assert.equal(await teacherSession({...env,TEACHER_PASSWORD_HASH:'a'.repeat(64)},a.body.session,1001),false);const b=await teacherSignIn(env,password,await codeAt(1030),1030);assert.equal(await teacherSession(env,a.body.session,1031),false);await teacherSignOut(env,b.body.session);assert.equal(await teacherSession(env,b.body.session,1031),false)});
test('five attempts then rate limit, reset after window',async()=>{const env=fixture();for(let i=0;i<5;i++)assert.equal((await teacherSignIn(env,'wrong fixture password long enough','000000',1000)).status,401);assert.equal((await teacherSignIn(env,password,await codeAt(1001),1001)).status,429);assert.equal((await teacherSignIn(env,password,await codeAt(1901),1901)).status,200)});
test('worker verifies role, denies raw token and learner access, revokes on logout',async()=>{const env=fixture();const call=(path,body={},session='')=>worker.fetch(new Request('https://example.test'+path,{method:'POST',headers:{'content-type':'application/json',...(session?{authorization:'Bearer '+session}:{})},body:JSON.stringify(body)}),env);const login=await call('/v1/login',{username:'teacher',password,otp:await codeAt(Math.floor(Date.now()/1000))});assert.equal(login.status,200);const {session}=await login.json();assert.equal((await call('/v1/teacher/session',{},session)).status,200);assert.equal((await call('/v1/teacher/assignments',{},'fixture-admin-secret')).status,401);assert.equal((await call('/v1/teacher/assignments',{},session)).status,400);assert.equal((await call('/v1/learner/overview',{},session)).status,403);assert.equal((await call('/v1/attempts',{},session)).status,403);assert.equal((await call('/v1/teacher/session',{},'Q'.repeat(43))).status,401);assert.equal((await call('/v1/logout',{},session)).status,200);assert.equal((await call('/v1/teacher/session',{},session)).status,401)});

test('RFC TOTP vector, MFA required, replay denied and missing secret disables access',async()=>{assert.equal(await totpAt(secret,1),'287082');const env=fixture();assert.equal((await teacherSignIn({...env,TEACHER_TOTP_SECRET:undefined},password,await codeAt(1000),1000)).status,401);assert.equal((await teacherSignIn(env,password,undefined,1000)).status,401);assert.equal((await teacherSignIn(env,password,'abcdef',1000)).status,401);const otp=await codeAt(1000);assert.equal((await teacherSignIn(env,password,otp,1000)).status,200);assert.equal((await teacherSignIn(env,password,otp,1000)).status,401)});

test('legacy token cannot authenticate even without MFA configuration',async()=>{const env=fixture();delete env.TEACHER_TOTP_SECRET;for(const path of ['/v1/teacher/session','/v1/teacher/assignments','/v1/teacher/revision-progress']){const result=await worker.fetch(new Request('https://example.test'+path,{method:'POST',headers:{authorization:'Bearer fixture-admin-secret','content-type':'application/json'},body:'{}'}),env);assert.equal(result.status,401)}});
+Array.from(new Uint8Array(derived),x=>x.toString(16).padStart(2,'0')).join('');
const secret='GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ'; // RFC test vector, never a live key
const codeAt=now=>totpAt(secret,Math.floor(now/30));
function fixture(){
 const rows=new Map();
 const DB={prepare(sql){const statement=(args)=>({async first(){
 if(sql.includes("WHERE teacher_auth.expires_at<excluded.expires_at")){const [id,step]=args,prior=rows.get(id);if(prior&&prior.expires_at>=step)return null;rows.set(id,{expires_at:step,attempts:0});return rows.get(id)}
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
 return {DB,TEACHER_PASSWORD_HASH:hash,TEACHER_TOTP_SECRET:secret,TEACHER_TOKEN:'fixture-admin-secret',ALLOWED_ORIGINS:'https://rhsccs.org'};
}
test('disabled by default; wrong password and student PIN rejected',async()=>{const env=fixture();assert.equal((await teacherSignIn({...env,TEACHER_PASSWORD_HASH:undefined},password)).status,401);assert.equal((await teacherSignIn(env,'1234')).status,401);assert.equal((await teacherSignIn(env,'incorrect long fixture password')).status,401)});
test('staff session is separate, expires, revokes and rotates',async()=>{const env=fixture();const a=await teacherSignIn(env,password,await codeAt(1000),1000);assert.equal(a.status,200);assert.equal(a.body.role,'teacher');assert.ok(isTeacherToken(a.body.session));assert.equal(await teacherSession(env,a.body.session,1001),true);assert.equal(await teacherSession(env,a.body.session,a.body.expiresAt),false);assert.equal(await teacherSession({...env,TEACHER_PASSWORD_HASH:'a'.repeat(64)},a.body.session,1001),false);const b=await teacherSignIn(env,password,await codeAt(1030),1030);assert.equal(await teacherSession(env,a.body.session,1031),false);await teacherSignOut(env,b.body.session);assert.equal(await teacherSession(env,b.body.session,1031),false)});
test('five attempts then rate limit, reset after window',async()=>{const env=fixture();for(let i=0;i<5;i++)assert.equal((await teacherSignIn(env,'wrong fixture password long enough','000000',1000)).status,401);assert.equal((await teacherSignIn(env,password,await codeAt(1001),1001)).status,429);assert.equal((await teacherSignIn(env,password,await codeAt(1901),1901)).status,200)});
test('worker verifies role, denies raw token and learner access, revokes on logout',async()=>{const env=fixture();const call=(path,body={},session='')=>worker.fetch(new Request('https://example.test'+path,{method:'POST',headers:{'content-type':'application/json',...(session?{authorization:'Bearer '+session}:{})},body:JSON.stringify(body)}),env);const login=await call('/v1/login',{username:'teacher',password,otp:await codeAt(Math.floor(Date.now()/1000))});assert.equal(login.status,200);const {session}=await login.json();assert.equal((await call('/v1/teacher/session',{},session)).status,200);assert.equal((await call('/v1/teacher/assignments',{},'fixture-admin-secret')).status,401);assert.equal((await call('/v1/teacher/assignments',{},session)).status,400);assert.equal((await call('/v1/learner/overview',{},session)).status,403);assert.equal((await call('/v1/attempts',{},session)).status,403);assert.equal((await call('/v1/teacher/session',{},'Q'.repeat(43))).status,401);assert.equal((await call('/v1/logout',{},session)).status,200);assert.equal((await call('/v1/teacher/session',{},session)).status,401)});

test('RFC TOTP vector, MFA required, replay denied and missing secret disables access',async()=>{assert.equal(await totpAt(secret,1),'287082');const env=fixture();assert.equal((await teacherSignIn({...env,TEACHER_TOTP_SECRET:undefined},password,await codeAt(1000),1000)).status,401);assert.equal((await teacherSignIn(env,password,undefined,1000)).status,401);assert.equal((await teacherSignIn(env,password,'abcdef',1000)).status,401);const otp=await codeAt(1000);assert.equal((await teacherSignIn(env,password,otp,1000)).status,200);assert.equal((await teacherSignIn(env,password,otp,1000)).status,401)});

test('legacy token cannot authenticate even without MFA configuration',async()=>{const env=fixture();delete env.TEACHER_TOTP_SECRET;for(const path of ['/v1/teacher/session','/v1/teacher/assignments','/v1/teacher/revision-progress']){const result=await worker.fetch(new Request('https://example.test'+path,{method:'POST',headers:{authorization:'Bearer fixture-admin-secret','content-type':'application/json'},body:'{}'}),env);assert.equal(result.status,401)}});

test('old unsalted password hash and ten-character password are denied',async()=>{const env=fixture();const otp=await codeAt(1000);assert.equal((await teacherSignIn({...env,TEACHER_PASSWORD_HASH:'a'.repeat(64)},password,otp,1000)).status,401);assert.equal((await teacherSignIn(env,password.slice(0,10),otp,1000)).status,401);assert.equal((await teacherSignIn(env,'WrongPass!!',otp,1000)).status,401);assert.equal((await teacherSignIn(env,password,otp,1000)).status,200)});
