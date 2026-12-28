// Shared lobby foundation for Code Wars and Cyber Heist. Not a deployed endpoint.
// All identities must be supplied by a trusted server-side authentication adapter,
// never by a browser-supplied account ID, role or enabled flag.
// No database writes, persistence, or change to either game's existing engine.
const GAMES=new Set(['code-wars','cyber-heist']);
const ALIASES=['Pixel','Cipher','Byte','Nova','Orbit','Echo','Glitch','Vector','Pulse','Delta','Nimbus','Quark','Vortex','Atlas','Photon','Comet','Sprite','Neon','Sonic','Cosmo','Astro','Spark','Quartz','Flux','Pico','Drift','Prism','Zenith','Rift','Halo','Apex','Ion'];
function check(ok,msg){if(!ok)throw Error(msg)}
const key=s=>s.trim().replace(/\s+/g,' ').toLowerCase();
export function eligibleVocabulary(rows,{course,taughtLessonIds}={}){
 check(['J277','H446'].includes(course)&&Array.isArray(taughtLessonIds)&&taughtLessonIds.every(id=>typeof id==='string'&&/^\d{3}$/.test(id)),'Explicit teaching context required');
 const taught=new Set(taughtLessonIds),terms=new Map(),definitions=new Map();
 for(const r of rows){
  if(r.course!==course||!taught.has(r.lesson_id)||r.status!=='applied_preview_pending'||!r.term?.trim()||!r.definition?.trim())continue;
  const t=key(r.term),d=key(r.definition);
  if(!terms.has(t))terms.set(t,new Map());if(!terms.get(t).has(d))terms.get(t).set(d,{term:r.term,definition:r.definition,lessonId:r.lesson_id,termOrder:r.term_order});
  if(!definitions.has(d))definitions.set(d,new Set());definitions.get(d).add(t);
 }
 // Exclude ambiguous terms or shared definitions instead of silently rewriting.
 return [...terms.values()].flatMap(m=>m.size===1&&definitions.get([...m.keys()][0]).size===1?[...m.values()]:[]);
}
function shuffle(values,random){const v=[...values];for(let i=v.length-1;i>0;i--){const x=random();check(Number.isFinite(x)&&x>=0&&x<1,'Invalid random source');const j=Math.floor(x*(i+1));[v[i],v[j]]=[v[j],v[i]]}return v}
export function createSharedLobby({game,course,taughtLessonIds,rows,teacher,makeCardId,pointsPerMatch,maxLobbyPoints,random=Math.random,now=Date.now}={}){
 check(GAMES.has(game)&&!(game==='code-wars'&&course!=='J277'),'Unsupported game/course');
 check(teacher?.role==='teacher'&&teacher.approved===true&&typeof teacher.key==='string'&&teacher.key.length>0,'Approved teacher required');
 check(typeof makeCardId==='function'&&Number.isInteger(pointsPerMatch)&&pointsPerMatch>0&&Number.isInteger(maxLobbyPoints)&&maxLobbyPoints>=pointsPerMatch,'Explicit lobby scoring policy required');
 const pool=eligibleVocabulary(rows,{course,taughtLessonIds}),players=new Map(),usedCards=new Set(),hostKey=teacher.key;
 const created=now();let state='waiting';
 function authorised(actor,role){check(actor?.approved===true&&actor.role===role&&typeof actor.key==='string'&&actor.key.length>0,'Approved account required')}
 function live(){if(state==='waiting'&&now()>=created+600000){state='closed';players.clear();usedCards.clear()}check(state==='waiting','Lobby is not waiting')}
 function host(actor){authorised(actor,'teacher');check(actor.key===hostKey,'Not lobby host')}
 function card(){for(let n=0;n<32;n++){const id=makeCardId();check(typeof id==='string'&&id.length>=16,'Invalid card ID source');if(!usedCards.has(id)){usedCards.add(id);return id}}throw Error('Card ID collision')}
 function round(p){
  // Remove prior round IDs, keeping the memory footprint bounded.
  for(const c of p.cards){usedCards.delete(c.termId);usedCards.delete(c.defId)}
  p.cards=shuffle(pool.filter(v=>!p.seen.has(key(v.term))),random).slice(0,4).map(v=>({...v,termId:card(),defId:card()}));
  p.termOrder=shuffle(p.cards.map(c=>c.termId),random);p.defOrder=shuffle(p.cards.map(c=>c.defId),random);
 }
 function summary(){return {game,course,state,participantCount:players.size,standings:[...players.values()].map(p=>({alias:p.alias,lobbyPoints:p.points,matches:p.matches})).sort((a,b)=>b.lobbyPoints-a.lobbyPoints||a.alias.localeCompare(b.alias))}}
 function view(p){const cards=p.cards;return {...summary(),you:{alias:p.alias,lobbyPoints:p.points,matches:p.matches},activity:{terms:p.termOrder.map(id=>({id,text:cards.find(c=>c.termId===id).term})),definitions:p.defOrder.map(id=>({id,text:cards.find(c=>c.defId===id).definition})),complete:p.points>=maxLobbyPoints||!cards.length}}}
 function join(actor){live();authorised(actor,'student');if(players.has(actor.key))return view(players.get(actor.key));check(players.size<32,'Lobby full');const p={alias:ALIASES[players.size],points:0,matches:0,seen:new Set(),cards:[],termOrder:[],defOrder:[]};round(p);players.set(actor.key,p);return view(p)}
 function player(actor){authorised(actor,'student');const p=players.get(actor.key);check(p,'Join lobby first');return p}
 function match(actor,{termId,definitionId}={}){
  live();const p=player(actor);check(p.points<maxLobbyPoints,'Lobby points limit reached');
  const t=p.cards.find(c=>c.termId===termId),d=p.cards.find(c=>c.defId===definitionId);check(t&&d&&!p.seen.has(key(t.term))&&!p.seen.has(key(d.term)),'Invalid or already matched card');
  if(t!==d)return {correct:false,state:view(p)};
  p.seen.add(key(t.term));p.matches++;p.points=Math.min(maxLobbyPoints,p.points+pointsPerMatch);
  // Keep the remaining digital-rain cards stable until the current round is cleared.
  p.cards=p.cards.filter(c=>c!==t);p.termOrder=p.termOrder.filter(id=>id!==termId);p.defOrder=p.defOrder.filter(id=>id!==definitionId);usedCards.delete(termId);usedCards.delete(definitionId);
  if(!p.cards.length&&p.points<maxLobbyPoints)round(p);
  return {correct:true,state:view(p)};
 }
 function start(actor){live();host(actor);check(players.size>0,'No participants');state='started';
  // Internal, server-only hand-off. Never serialise this roster to a browser.
  const roster=[...players].map(([accountKey,p])=>({accountKey,alias:p.alias,lobbyPoints:p.points}));
  players.clear();usedCards.clear();return {game,course,roster};
 }
 function close(actor){host(actor);state='closed';players.clear();usedCards.clear();return {closed:true}}
 return Object.freeze({join,match,start,close,hostView:actor=>{live();host(actor);return summary()},playerView:actor=>{live();return view(player(actor))}});
}
