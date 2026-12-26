export function shuffle(items,rng=Math.random){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}

export function makeGame(pool,count=12,duration=300,rng=Math.random,now=0){
 if(!Number.isInteger(count)||count<1||count>100||!Number.isInteger(duration)||duration<1||duration>900||!pool.length||new Set(pool.map(q=>q.id)).size!==pool.length)throw Error("Invalid game");
 const players=Array.from({length:count},(_,i)=>({id:i,name:i===0?"You":"Agent "+String(i).padStart(2,"0"),credits:100,shield:0,protectedUntil:0,correct:0,attempted:0,deck:shuffle(pool,rng),pos:0,reward:false,nextAt:now+4+Math.floor(rng()*6)}));
 const end=now+duration;const challenges=new Map();const gameWords=["ROUTER","PACKET","SWITCH","PROTOCOL","BINARY","FIREWALL","ALGORITHM","CACHE"];
 const active=t=>t<end;
 const question=id=>players[id]?.deck[players[id].pos]||null;
 function submit(id,qid,correct,t){const p=players[id];if(!active(t)||!p||p.reward||question(id)?.id!==qid||typeof correct!=="boolean")return false;p.pos++;p.attempted++;if(correct){p.correct++;p.credits+=100;p.reward=true;}return true;}
 function targets(id,t){return players.filter(p=>p.id!==id&&p.credits>0&&p.protectedUntil<=t);}
 function claim(id,action,t,targetId=null){const p=players[id];if(!active(t)||!p?.reward||!["hack","firewall","mystery"].includes(action))return null;p.reward=false;
 if(action==="firewall"){p.shield=1;return "Firewall active: blocks the next hack.";}
 if(action==="mystery"){const n=[50,100,200][Math.floor(rng()*3)];p.credits+=n;return "Mystery reward: +"+n+" credits.";}
 const eligible=targets(id,t);if(!eligible.length){p.credits+=50;return "No eligible target: +50 credits.";}
 const victim=targetId===null?eligible[Math.floor(rng()*eligible.length)]:eligible.find(x=>x.id===targetId);if(!victim){p.credits+=50;return "Target now protected: +50 credits.";}victim.protectedUntil=t+25;
 if(victim.shield){victim.shield=0;return victim.name+" blocked the hack. Target protected for 25 seconds.";}
 const n=Math.min(100,Math.floor(victim.credits*.2));victim.credits-=n;p.credits+=n;return "Hacked "+victim.name+": +"+n+" credits.";
 }
 function beginHack(id,t){const p=players[id];if(!active(t)||!p?.reward||challenges.has(id))return null;const eligible=targets(id,t);if(!eligible.length)return {message:claim(id,"hack",t)};const victim=eligible[Math.floor(rng()*eligible.length)],options=shuffle(gameWords,rng).slice(0,4),secret=options[Math.floor(rng()*options.length)];challenges.set(id,{target:victim.id,secret});return {target:victim.name,options};}
 function resolveHack(id,guess,t){const c=challenges.get(id);if(!c||!active(t))return null;challenges.delete(id);if(guess!==c.secret){players[id].reward=false;return "Access denied — fictional password did not match.";}return claim(id,"hack",t,c.target);}
 function tick(t){if(!active(t))return [];const events=[];for(const p of players.slice(1)){if(t<p.nextAt)continue;p.nextAt=t+5+Math.floor(rng()*12);const q=question(p.id);if(!q)continue;if(submit(p.id,q.id,rng()<.67,t)&&p.reward){const before=players[0].credits,shield=players[0].shield;claim(p.id,["hack","firewall","mystery"][Math.floor(rng()*3)],t);if(players[0].credits<before)events.push(p.name+" stole "+(before-players[0].credits)+" credits from you.");else if(shield&&!players[0].shield)events.push("Your firewall blocked "+p.name+".");}}return events;}
 function standings(){return [...players].sort((a,b)=>b.credits-a.credits||a.id-b.id);}
 function percentage(id){const p=players[id];return p.attempted?Math.round(100*p.correct/p.attempted):null;}
 return {players,end,active,question,submit,claim,tick,standings,percentage,targets,beginHack,resolveHack};
}

export function checkGame(){
 let passes=0;const assert=(v,label)=>{if(!v)throw Error(label);passes++;};
 const pool=Array.from({length:30},(_,i)=>({id:"fixture-"+i}));
 const g=makeGame(pool,100,300,()=>.25);
 assert(g.players.length===100,"100 players");let refused=false;try{makeGame(pool,101)}catch{refused=true}assert(refused,"cap");
 assert(g.end===300&&g.active(299)&&!g.active(300),"timer");
 const q=g.question(0);assert(g.submit(0,q.id,true,1),"correct");assert(!g.submit(0,q.id,true,1),"duplicate");
 assert(g.percentage(0)===100&&g.players[0].credits===200,"score");
 assert(g.claim(0,"firewall",1)&&g.players[0].shield===1,"firewall");
 assert(g.claim(0,"mystery",1)===null,"reward one only");
 assert(g.submit(0,g.question(0).id,false,2)&&g.percentage(0)===50,"wrong academic");
 assert(!g.submit(0,g.question(0).id,true,300),"expiry");
 const h=makeGame(pool,2,300,()=>0);
 h.submit(0,h.question(0).id,true,1);h.claim(0,"firewall",1);
 h.submit(1,h.question(1).id,true,2);h.claim(1,"hack",2);
 assert(h.players[0].credits===200&&!h.players[0].shield&&h.players[0].protectedUntil===27,"shield");
 h.submit(1,h.question(1).id,true,3);h.claim(1,"hack",3);assert(h.players[0].credits===200,"cooldown");
 h.submit(1,h.question(1).id,true,28);h.claim(1,"hack",28);assert(h.players[0].credits===160,"steal capped");
 assert(h.percentage(0)===100,"credits independent");
 let seed=41;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const s=makeGame(pool,100,300,rand);
 assert(s.players[0].deck.map(x=>x.id).join()!==s.players[1].deck.map(x=>x.id).join(),"individual shuffle");
 for(let t=1;t<=300;t++)s.tick(t);
 assert(s.players.every(p=>p.credits>=0&&p.pos<=pool.length&&p.correct<=p.attempted),"100 simulated players");
 assert(s.players.slice(1).every(p=>p.attempted>0),"bot participation");
 assert(s.standings().length===100&&s.standings()[0].credits>=s.standings()[99].credits,"leaderboard");
 assert(s.percentage(0)===null,"no result if no answers");
 const tiny=makeGame([{id:"x"}],1);tiny.submit(0,"x",false,1);assert(tiny.question(0)===null,"finite pool no invented questions");
 return passes;
}
