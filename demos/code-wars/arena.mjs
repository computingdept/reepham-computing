// Isolated Code Wars multiplayer domain core. NOT an HTTP service.
// Only a future authenticated server adapter may call createBattle with
// authoritative taught-lesson evidence. Never accept approval IDs from clients.
// All state is process-memory only; no names, database, storage or code history.
// Production must use cryptographic tokens/codes, rate limiting, worker-isolated
// marking, authenticated host creation, periodic sweep and a reviewed transport.
import {selectTaughtBattle} from './eligibility.mjs';
const DURATION=600000,LOBBY_TTL=600000,RESULT_TTL=120000,MAX_PLAYERS=32,MAX_ROOMS=10;
const aliases=['Pixel','Cipher','Byte','Nova','Orbit','Echo','Glitch','Vector','Pulse','Delta','Nimbus','Quark','Flux','Atlas','Photon','Comet','Sprite','Neon','Sonic','Cosmo','Astro','Spark','Quartz','Vortex','Pico','Drift','Prism','Zenith','Rift','Halo','Apex','Ion'];
function ensure(ok,message){if(!ok)throw Error(message)}
export function createArena({pool,approvedIds,markChallenge,makeToken,makeJoinCode,now=Date.now,random=Math.random}={}){
 ensure(pool instanceof Map&&Array.isArray(approvedIds)&&typeof markChallenge==='function'&&typeof makeToken==='function'&&typeof makeJoinCode==='function','Trusted arena configuration required');
 const approved=[...approvedIds],rooms=new Map();
 function tick(room,t){if(room.state==='running'&&t>=room.endsAt){room.state='ended';room.resultUntil=room.endsAt+RESULT_TTL}}
 function sweep(){const t=now();for(const [code,room] of rooms){tick(room,t);if((room.state==='lobby'&&t>=room.createdAt+LOBBY_TTL)||(room.state==='ended'&&t>=room.resultUntil))rooms.delete(code)}}
 function get(code){sweep();const room=rooms.get(code);ensure(room,'Battle unavailable');return room}
 function host(code,token){const room=get(code);ensure(typeof token==='string'&&token===room.hostToken,'Not authorised');return room}
 function player(code,token){const room=get(code),p=room.players.get(token);ensure(p,'Not authorised');return {room,p}}
 function tokenFor(room){for(let i=0;i<32;i++){const token=makeToken();ensure(typeof token==='string'&&token.length>=32,'Invalid token source');if(token!==room.hostToken&&!room.players.has(token))return token}throw Error('Token collision')}
 function standings(room){const entries=[...room.players.values()].map(p=>({alias:p.alias,cleared:p.stage,points:p.points})).sort((a,b)=>b.points-a.points||a.alias.localeCompare(b.alias));return entries.map(p=>({...p,rank:entries.findIndex(q=>q.points===p.points)+1}))}
 function view(room,p){const time=now(),current=p&&room.state==='running'?room.challenges[p.stage]:null;return {state:room.state,remainingMs:room.state==='lobby'?DURATION:room.state==='running'?Math.max(0,room.endsAt-time):0,participantCount:room.players.size,standings:standings(room),...(p?{you:{alias:p.alias,cleared:p.stage,points:p.points,attempts:p.attempts},challenge:current?{id:current.id,title:current.title,story:current.story,requirements:[...current.requirements],points:current.points,stage:p.stage+1}:null}:{challenges:room.challenges.map(c=>({id:c.id,title:c.title,points:c.points}))})}}
 function createBattle({course,taughtLessonIds}={}){
   sweep();ensure(rooms.size<MAX_ROOMS,'Arena capacity reached');
   const result=selectTaughtBattle(pool,{course,taughtLessonIds,approvedIds:approved,random});ensure(result.ok,result.reason);
   let code;for(let i=0;i<32;i++){const candidate=makeJoinCode();ensure(typeof candidate==='string'&&/^\d{6}$/.test(candidate),'Invalid join code source');if(!rooms.has(candidate)){code=candidate;break}}
   ensure(code,'Join code collision');
   const room={state:'lobby',createdAt:now(),endsAt:null,resultUntil:null,players:new Map(),hostToken:null,challenges:result.challenges.map(c=>({...c,requirements:[...c.requirements],tests:c.tests.map(([input,want])=>[input.slice(),want])}))};
   room.hostToken=tokenFor(room);rooms.set(code,room);return {code,hostToken:room.hostToken,state:view(room)};
 }
 function join(code){const room=get(code);ensure(room.state==='lobby','Joining is closed');ensure(room.players.size<MAX_PLAYERS,'Battle is full');const token=tokenFor(room),p={alias:aliases[room.players.size],stage:0,points:0,attempts:0,lastRun:-Infinity};room.players.set(token,p);return {playerToken:token,state:view(room,p)}}
 function start(code,token){const room=host(code,token);ensure(room.state==='lobby','Battle already started or ended');ensure(room.players.size>0,'No participants');room.state='running';room.endsAt=now()+DURATION;return view(room)}
 function submit(code,token,{challengeId,code:program}={}){
   const {room,p}=player(code,token);ensure(room.state==='running','Battle is not running');const c=room.challenges[p.stage];ensure(c&&challengeId===c.id,'Not the current challenge');
   ensure(typeof program==='string'&&program.length<=12000,'Invalid program');const time=now();ensure(time-p.lastRun>=250,'Please wait briefly before retesting');p.lastRun=time;p.attempts++;
   const result=markChallenge(program,[c.id,c.title,c.story,c.requirements,c.tests,c.points]);
   tick(room,now());if(room.state!=='running')return {passed:false,expired:true,state:view(room,p)};
   if(result.passed){p.points+=c.points;p.stage++}
   // Only public-test feedback and counts leave the marker; no private inputs.
   return {passed:!!result.passed,visible:result.visible.map(v=>({input:v.input.slice(),expected:v.expected,actual:v.actual,passed:v.passed})),additionalPassed:result.additional.filter(v=>v.passed).length,additionalTotal:result.additional.length,technique:result.technique,state:view(room,p)};
 }
 function end(code,token){const room=host(code,token);ensure(room.state==='running','Battle is not running');room.state='ended';room.resultUntil=now()+RESULT_TTL;return view(room)}
 function close(code,token){host(code,token);rooms.delete(code);return {closed:true}}
 return Object.freeze({createBattle,join,start,submit,end,close,hostView:(code,token)=>view(host(code,token)),playerView:(code,token)=>{const {room,p}=player(code,token);return view(room,p)},sweep});
}
