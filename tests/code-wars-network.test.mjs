// Run with Node 22: node --test tests/code-wars-network.test.mjs
// Optional real-browser check: install playwright + chromium and set CW_BROWSER=1.
// The server is a child process bound exclusively to loopback.
import {spawn} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {createServer} from 'node:net';
import {once} from 'node:events';
import {setTimeout as delay} from 'node:timers/promises';
import assert from 'node:assert/strict';
import {test} from 'node:test';
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
const base='../data/database/coding_lab/';
const versions=['001-018','019-038','039-076'].flatMap(part=>JSON.parse(read(base+'implementations/'+part+'.json')));
const solution=id=>versions.find(v=>v.challenge_id===id&&v.language_id==='ocr-erl').source_fields.code;
async function startServer(){
 const reservation=createServer();reservation.listen(0,'127.0.0.1');await once(reservation,'listening');
 const port=reservation.address().port;await new Promise(r=>reservation.close(r));
 const child=spawn(process.execPath,['demos/code-wars/local-server.mjs'],{env:{...process.env,CODE_WARS_PORT:String(port)},stdio:['ignore','pipe','pipe']});
 let logs='',key;child.stdout.on('data',b=>{logs+=b.toString();key=logs.match(/Teacher preview key: ([a-f0-9]{48})/)?.[1]});child.stderr.on('data',b=>{logs+=b.toString()});
 const stop=async()=>{if(child.exitCode===null&&child.signalCode===null){child.kill();await once(child,'exit')}};
 try{for(let n=0;n<150&&!key;n++){if(child.exitCode!==null)throw Error('Local server exited');await delay(100)}assert.ok(key,'Server readiness timeout');return {base:'http://127.0.0.1:'+port,key,stop}}
 catch(e){await stop();throw e}
}
async function api(server,path,body={},token='',status=200,extra={}){
 const r=await fetch(server.base+'/api/'+path,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token,...extra},body:JSON.stringify(body),signal:AbortSignal.timeout(20000)});
 assert.equal(r.status,status,path);return r.json();
}
test('real loopback HTTP: 32 concurrent clients, 160 stages, authorisation and deletion',{timeout:90000},async()=>{
 const s=await startServer();try{
 const home=await fetch(s.base);assert.equal(home.status,200);assert.match(await home.text(),/Local multiplayer preview/);assert.equal(home.headers.get('cache-control'),'no-store');assert.match(home.headers.get('content-security-policy'),/connect-src 'self'/);
 await api(s,'create',{},'incorrect',400);await api(s,'create',{},s.key,403,{Origin:'https://example.invalid'});
 const host=await api(s,'create',{},s.key),body={roomCode:host.code},token=host.hostToken;
 const players=await Promise.all(Array.from({length:32},()=>api(s,'join',body)));
 assert.equal(new Set(players.map(p=>p.playerToken)).size,32);assert.equal(new Set(players.map(p=>p.state.you.alias)).size,32);
 await api(s,'join',body,'',400);await api(s,'start',body,players[0].playerToken,400);
 await api(s,'start',body,token);await api(s,'join',body,'',400);
 const ids=host.state.challenges.map(c=>c.id);
 for(let i=0;i<5;i++){
  const states=await Promise.all(players.map(p=>api(s,'player-view',body,p.playerToken)));
  assert.ok(states.every(x=>x.state.challenge.id===ids[i]));
  const results=await Promise.all(players.map(p=>api(s,'submit',{...body,challengeId:ids[i],program:solution(ids[i]),points:9999},p.playerToken)));
  assert.ok(results.every(x=>x.passed&&x.state.you.cleared===i+1&&!('additional' in x)));
  assert.ok(results.every(x=>x.state.you.points===host.state.challenges.slice(0,i+1).reduce((sum,c)=>sum+c.points,0)));
  await delay(275);
 }
 const final=await api(s,'host-view',body,token);assert.equal(final.state.standings.length,32);assert.ok(final.state.standings.every(p=>p.points===750&&p.rank===1));
 await api(s,'end',body,players[0].playerToken,400);assert.equal((await api(s,'end',body,token)).state.state,'ended');await api(s,'close',body,token);await api(s,'player-view',body,players[0].playerToken,400);
 console.log('32 concurrent HTTP participants; 160 correctly marked stages; deletion verified');
 }finally{await s.stop()}
});
test('independent Chromium teacher and student sessions',{skip:process.env.CW_BROWSER!=='1',timeout:90000},async()=>{
 const {chromium}=await import('playwright'),s=await startServer();let browser;
 try{
 browser=await chromium.launch({headless:true});const errors=[];
 const contexts=await Promise.all([browser.newContext({viewport:{width:1440,height:900}}),browser.newContext({viewport:{width:390,height:844}}),browser.newContext({viewport:{width:1200,height:800}})]);
 const [teacher,a,b]=await Promise.all(contexts.map(c=>c.newPage()));
 for(const p of [teacher,a,b]){p.on('pageerror',e=>errors.push(e.message));await p.goto(s.base)}
 await teacher.locator('#key').fill(s.key);await teacher.locator('#create').click();await teacher.locator('#arena').waitFor();
 const code=(await teacher.locator('#code-display').textContent()).trim();assert.match(code,/^\d{6}$/);
 await Promise.all([a,b].map(async p=>{await p.locator('#join-code').fill(code);await p.locator('#join').click();await p.locator('#arena').waitFor()}));
 await teacher.waitForFunction(()=>document.querySelector('#count').textContent==='2');
 await teacher.locator('#start').click();await Promise.all([a,b].map(p=>p.locator('#coding').waitFor()));
 const title=await a.locator('#task-title').textContent();assert.equal(await b.locator('#task-title').textContent(),title);
 assert.ok(await a.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 const ids=(await teacher.locator('#requirements li').allTextContents()).map(t=>t.replace(/ · \d+ points$/,''));
 const canonical=JSON.parse(read(base+'challenges.json'));
 const first=canonical.find(c=>c.title===ids[0]);assert.ok(first);
 await a.locator('#program').fill('print("incorrect")');await a.locator('#run').click();await a.waitForFunction(()=>document.querySelector('#feedback').textContent.includes('Try again'));assert.equal(await a.locator('#score').textContent(),'0');
 await delay(275);
 for(let i=0;i<5;i++){const c=canonical.find(c=>c.title===ids[i]);assert.ok(c);await a.locator('#program').fill(solution(c.id));await a.locator('#run').click();const expected=[50,125,250,450,750][i];await a.waitForFunction(n=>document.querySelector('#score').textContent===String(n),expected);if(i<4){await a.waitForFunction(n=>document.querySelector('#task-title').textContent.startsWith('Stage '+n+' / 5'),i+2);await delay(275)}}
 assert.equal(await b.locator('#score').textContent(),'0');await teacher.waitForFunction(()=>document.querySelector('#board').textContent.includes('750 pts'));
 await teacher.locator('#end').click();await b.waitForFunction(()=>document.querySelector('#status').textContent==='Battle complete');
 await teacher.locator('#close').click();await teacher.locator('#entry').waitFor();await b.waitForFunction(()=>document.querySelector('#error').textContent.includes('Battle unavailable'));
 assert.deepEqual(errors,[]);console.log('Three independent Chromium contexts, mobile viewport, wrong answer, full battle, live standings and closure passed');
 }finally{await browser?.close();await s.stop()}
});
