// Run: node --test tests/code-wars-local-api.test.mjs
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {buildPilotPool} from '../demos/code-wars/bank.mjs';
import {prerequisiteLessons} from '../demos/code-wars/eligibility.mjs';
import {createArena} from '../demos/code-wars/arena.mjs';
import {createLocalApi} from '../demos/code-wars/local-api.mjs';
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
const base='../data/database/coding_lab/';
const versions=['001-018','019-038','039-076'].flatMap(part=>JSON.parse(read(base+'implementations/'+part+'.json')));
const pool=buildPilotPool(JSON.parse(read(base+'challenges.json')),versions);
const html=read('../demos/code-wars/index.html');
const markChallenge=new Function(html.slice(html.indexOf('function execute('),html.indexOf('const $=id'))+'\nreturn markChallenge;')();
test('32 participant local API lifecycle, all 160 marked stages, ties and deletion',()=>{
let time=1000,serial=0,code=100000;
const arena=createArena({pool,approvedIds:[...pool.keys()],markChallenge,makeToken:()=>('token-'+(++serial)).padEnd(40,'x'),makeJoinCode:()=>String(++code),now:()=>time,random:()=>.5});
const secret='preview-secret'.padEnd(48,'x'),call=createLocalApi({arena,hostSecret:secret,taughtLessonIds:[...new Set(Object.values(prerequisiteLessons).flat())]});
let assertions=0;function eq(a,b){assert.equal(a,b);assertions++}function ok(v){assert.ok(v);assertions++}function rejects(fn){assert.throws(fn);assertions++}
rejects(()=>call('/api/create','bad',{}));
const h=call('/api/create',secret,{approvedIds:[],taughtLessonIds:[]}),roomCode=h.code,body={roomCode},host=h.hostToken;
const players=Array.from({length:32},()=>call('/api/join','',body));
eq(new Set(players.map(p=>p.playerToken)).size,32);eq(new Set(players.map(p=>p.state.you.alias)).size,32);
rejects(()=>call('/api/join','',body));rejects(()=>call('/api/start',players[0].playerToken,body));
eq(call('/api/start',host,body).state.participantCount,32);
const challenges=h.state.challenges.map(c=>c.id);
for(let stage=0;stage<5;stage++){
 for(const p of players){
  const state=call('/api/player-view',p.playerToken,body).state;eq(state.challenge.id,challenges[stage]);
  const correct=versions.find(v=>v.challenge_id===state.challenge.id&&v.language_id==='ocr-erl').source_fields.code;
  const result=call('/api/submit',p.playerToken,{roomCode,challengeId:state.challenge.id,program:correct,points:99999});ok(result.passed);eq(result.state.you.cleared,stage+1);ok(!('additional' in result));rejects(()=>call('/api/submit',p.playerToken,{roomCode,challengeId:state.challenge.id,program:correct}));
 }
 time+=250;
}
const board=call('/api/host-view',host,body).state.standings;eq(board.length,32);ok(board.every(p=>p.points===750&&p.rank===1));
time+=600000;eq(call('/api/host-view',host,body).state.state,'ended');time+=120000;arena.sweep();rejects(()=>call('/api/player-view',players[0].playerToken,body));
const second=call('/api/create',secret,{});const p=call('/api/join','',{roomCode:second.code});rejects(()=>call('/api/close',p.playerToken,{roomCode:second.code}));ok(call('/api/close',second.hostToken,{roomCode:second.code}).closed);rejects(()=>call('/api/player-view',p.playerToken,{roomCode:second.code}));
return assertions;
});
