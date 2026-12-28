// Local teacher-preview API. No production authentication or deployed service.
export function createLocalApi({arena,hostSecret,taughtLessonIds}){
 if(typeof hostSecret!=='string'||hostSecret.length<32)throw Error('A strong preview secret is required');
 return function handle(path,token,body={}){
  if(!body||typeof body!=='object'||Array.isArray(body))throw Error('Invalid request');
  const {roomCode}=body;
  if(path==='/api/create'){
   if(token!==hostSecret)throw Error('Not authorised');
   // Fixed explicit PREVIEW evidence only. Client cannot override teaching or approval.
   return arena.createBattle({course:'J277',taughtLessonIds});
  }
  if(typeof roomCode!=='string'||!/^\d{6}$/.test(roomCode))throw Error('Enter a six-digit battle code');
  switch(path){
   case '/api/join':return arena.join(roomCode);
   case '/api/start':return {state:arena.start(roomCode,token)};
   case '/api/host-view':return {state:arena.hostView(roomCode,token)};
   case '/api/player-view':return {state:arena.playerView(roomCode,token)};
   case '/api/submit':return arena.submit(roomCode,token,{challengeId:body.challengeId,code:body.program});
   case '/api/end':return {state:arena.end(roomCode,token)};
   case '/api/close':return arena.close(roomCode,token);
   default:throw Error('Unknown operation');
  }
 };
}
