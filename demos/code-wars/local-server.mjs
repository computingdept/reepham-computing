// Run from repo root: node demos/code-wars/local-server.mjs
// Loopback only. No deployment, storage, external dependencies or real class access.
import http from 'node:http';
import {randomBytes,randomInt} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
import {buildPilotPool} from './bank.mjs';
import {prerequisiteLessons} from './eligibility.mjs';
import {createArena} from './arena.mjs';
import {createLocalApi} from './local-api.mjs';
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
const base='../../data/database/coding_lab/';
const pool=buildPilotPool(JSON.parse(read(base+'challenges.json')),['001-018','019-038','039-076'].flatMap(part=>JSON.parse(read(base+'implementations/'+part+'.json'))));
const html=read('./index.html'),start=html.indexOf('function execute('),end=html.indexOf('const $=id',start);
if(start<0||end<=start)throw Error('Marker extraction anchors changed');
const markChallenge=new Function(html.slice(start,end)+'\nreturn markChallenge;')();
const page=read('./multiplayer.html'),hostSecret=randomBytes(24).toString('hex');
const arena=createArena({pool,approvedIds:[...pool.keys()],markChallenge,makeToken:()=>randomBytes(32).toString('hex'),makeJoinCode:()=>String(randomInt(0,1000000)).padStart(6,'0'),now:()=>performance.now()});
const handle=createLocalApi({arena,hostSecret,taughtLessonIds:[...new Set(Object.values(prerequisiteLessons).flat())]});
const port=Number(process.env.CODE_WARS_PORT||8788);
if(!Number.isInteger(port)||port<1024||port>65535)throw Error('Invalid port');
const origin='http://127.0.0.1:'+port;
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"};
function json(res,status,value){res.writeHead(status,{...headers,'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(value))}
const server=http.createServer(async(req,res)=>{
 try{
  if(req.headers.host!=='127.0.0.1:'+port){json(res,403,{error:'Local preview only'});return}
  if(req.method==='GET'&&req.url==='/'){res.writeHead(200,{...headers,'Content-Type':'text/html; charset=utf-8'});res.end(page);return}
  if(req.method!=='POST'||!req.url?.startsWith('/api/')){json(res,404,{error:'Not found'});return}
  if(req.headers.origin&&req.headers.origin!==origin){json(res,403,{error:'Wrong origin'});return}
  if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||'')){json(res,415,{error:'JSON required'});return}
  let size=0,chunks=[];for await(const chunk of req){size+=chunk.length;if(size>65536){json(res,413,{error:'Request too large'});return}chunks.push(chunk)}
  const body=JSON.parse(Buffer.concat(chunks).toString('utf8'));
  const token=(req.headers.authorization||'').replace(/^Bearer /,'');
  json(res,200,handle(req.url,token,body));
 }catch(e){if(!res.headersSent)json(res,400,{error:String(e.message||'Request rejected').slice(0,300)})}
});
server.requestTimeout=15000;server.headersTimeout=10000;
const timer=setInterval(()=>arena.sweep(),1000);timer.unref();
server.on('close',()=>clearInterval(timer));
server.listen(port,'127.0.0.1',()=>{console.log('Code Wars LOCAL PREVIEW ONLY: '+origin);console.log('Teacher preview key: '+hostSecret);console.log('Synthetic taught-lesson evidence. No school deployment. Ctrl+C to discard all rooms.')});
