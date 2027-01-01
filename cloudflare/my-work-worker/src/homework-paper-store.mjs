import {learnerResponses} from './homework-response-store.mjs';
export const PHOTO_MARKER='Handwritten answer — see homework photographs.';
export const PHOTO_MAX=180000, PHOTO_COUNT=8;
const fail=(status,error)=>({status,error});
const uuid=x=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(x);
const exact=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const rowFor=(db,code,id)=>db.prepare('SELECT mode,answered_json AS answered,version,submitted_at AS submittedAt,request_id AS requestId,photo_count AS photoCount,expires_at AS expiresAt FROM homework_paper_modes WHERE assignment_id=? AND code=?').bind(id,code).first();
export async function paperStoreReady(db){await db.prepare('SELECT version FROM homework_paper_modes LIMIT 0').all();await db.prepare('SELECT position FROM homework_paper_photos LIMIT 0').all()}
const written=a=>[...a.core,...a.responsive].filter(q=>q.kind==='teacher_marked');
const publicMode=(r,typed=false)=>r?{mode:r.mode,answered:JSON.parse(r.answered),version:r.version,submittedAt:r.submittedAt,photoCount:r.photoCount,expiresAt:r.expiresAt}:{mode:typed?'typed':null,answered:[],version:0,submittedAt:null,photoCount:0,expiresAt:null};
export function validJpeg(x){if(typeof x!=='string'||x.length>PHOTO_MAX||x.length<16||x.length%4||!/^[A-Za-z0-9+/]+={0,2}$/.test(x))return false;try{const b=atob(x);return b.length>12&&b.charCodeAt(0)===255&&b.charCodeAt(1)===216&&b.charCodeAt(2)===255&&b.charCodeAt(b.length-2)===255&&b.charCodeAt(b.length-1)===217}catch{return false}}
export async function paperState(db,student,secret,id){
 const r=await learnerResponses(db,student,secret,id);if(r.status!==200)return r;
 const ids=new Set(written(r.assignment).map(q=>q.questionId));return {status:200,enabled:ids.size>0,...publicMode(await rowFor(db,student.code,id),r.responses.some(x=>ids.has(x.questionId)))};
}
export async function changePaper(db,student,secret,body){
 if(!body||!uuid(body.assignmentId))return fail(400,'Choose a valid homework assignment.');
 const id=body.assignmentId,r=await learnerResponses(db,student,secret,id);if(r.status!==200)return r;
 const questions=written(r.assignment),ids=new Set(questions.map(q=>q.questionId)),typed=r.responses.some(x=>ids.has(x.questionId));
 if(!questions.length)return fail(400,'No written questions.');
 let row=await rowFor(db,student.code,id);
 const state=async()=>({status:200,enabled:true,...publicMode(await rowFor(db,student.code,id),typed)});
 if(body.action==='choose'){
  if(!exact(body,['assignmentId','action','mode'])||!['typed','paper'].includes(body.mode))return fail(400,'Choose typed or paper.');
  if((row&&row.mode!==body.mode)||(!row&&body.mode==='paper'&&typed))return fail(409,'Written-answer method already fixed.');
  if(!row)try{await db.prepare('INSERT INTO homework_paper_modes(assignment_id,code,mode) VALUES(?,?,?) ON CONFLICT(assignment_id,code) DO NOTHING').bind(id,student.code,body.mode).run()}catch{return fail(409,'Written answers already started. Reload homework.')}
  row=await rowFor(db,student.code,id);if(row?.mode!==body.mode)return fail(409,'Reload homework.');return state();
 }
 if(!row||row.mode!=='paper')return fail(409,'Choose paper mode first.');
 if(body.action==='tick'){
  if(!exact(body,['assignmentId','action','questionId','checked','version'])||!ids.has(body.questionId)||typeof body.checked!=='boolean'||!Number.isSafeInteger(body.version))return fail(400,'Choose a written question.');
  if(row.submittedAt||row.version!==body.version)return fail(409,'Reload homework.');
  const ticks=new Set(JSON.parse(row.answered));if(body.checked)ticks.add(body.questionId);else ticks.delete(body.questionId);
  const updated=await db.prepare('UPDATE homework_paper_modes SET answered_json=?,version=version+1 WHERE assignment_id=? AND code=? AND version=? AND submitted_at IS NULL').bind(JSON.stringify([...ticks]),id,student.code,body.version).run();
  if(Number(updated.meta?.changes)!==1)return fail(409,'Reload homework.');return state();
 }
 if(body.action!=='submit'||!exact(body,['assignmentId','action','version','requestId','photos'])||!Number.isSafeInteger(body.version)||!uuid(body.requestId)||!Array.isArray(body.photos)||body.photos.length<1||body.photos.length>PHOTO_COUNT||!body.photos.every(validJpeg))return fail(400,'Attach 1–8 readable photographs.');
 if(row.submittedAt)return row.requestId===body.requestId?{...await state(),responses:r.responses}:fail(409,'Paper homework already submitted.');
 if(row.version!==body.version||typed)return fail(409,'Reload homework.');
 const ticks=new Set(JSON.parse(row.answered)),marked=new Set(r.responses.filter(x=>x.status==='marked').map(x=>x.questionId));
 if(questions.some(q=>!ticks.has(q.questionId)))return fail(400,'Tick every written question.');
 if([...r.assignment.core,...r.assignment.responsive].some(q=>q.kind==='auto'&&!marked.has(q.questionId)))return fail(400,'Complete all Quick Recall questions first.');
 const now=new Date().toISOString(),expiry=new Date(Date.now()+21*86400000).toISOString();
 const ops=[db.prepare("UPDATE homework_paper_modes SET submitted_at=?,request_id=?,photo_count=?,expires_at=?,version=version+1 WHERE assignment_id=? AND code=? AND mode='paper' AND submitted_at IS NULL AND version=?").bind(now,body.requestId,body.photos.length,expiry,id,student.code,body.version),
 ...body.photos.map((jpeg,i)=>db.prepare('INSERT INTO homework_paper_photos(assignment_id,code,position,jpeg,expires_at) VALUES(?,?,?,CASE WHEN EXISTS(SELECT 1 FROM homework_paper_modes WHERE assignment_id=? AND code=? AND request_id=? AND submitted_at=?) THEN ? ELSE NULL END,?)').bind(id,student.code,i+1,id,student.code,body.requestId,now,jpeg,expiry)),
 ...questions.map(q=>db.prepare("INSERT INTO homework_pilot_responses(assignment_id,code,question_id,answer,max_mark,status,version,created_at,updated_at,submitted_at) VALUES(?,?,?,?,?,'submitted',1,?,?,?)").bind(id,student.code,q.questionId,PHOTO_MARKER,q.maxMark,now,now,now))];
 try{await db.batch(ops)}catch{const saved=await rowFor(db,student.code,id);if(saved?.requestId!==body.requestId||!saved.submittedAt)return fail(409,'Submission not saved. Reload and retry.')}
 const final=await rowFor(db,student.code,id),fresh=await learnerResponses(db,student,secret,id);
 if(final?.requestId!==body.requestId||fresh.status!==200)return fail(409,'Could not confirm submission.');
 return {status:200,enabled:true,...publicMode(final),responses:fresh.responses};
}
export async function paperPhotos(db,student,secret,id){
 const r=await learnerResponses(db,student,secret,id);if(r.status!==200)return r;
 const row=await rowFor(db,student.code,id);if(!row?.submittedAt)return fail(404,'No paper submission.');
 const now=new Date().toISOString(),expired=row.expiresAt<=now;
 const photos=expired?[]:(await db.prepare('SELECT position,jpeg FROM homework_paper_photos WHERE assignment_id=? AND code=? AND expires_at>? ORDER BY position').bind(id,student.code,now).all()).results;
 return {status:200,photoCount:row.photoCount,expiresAt:row.expiresAt,expired,photos};
}
export async function purgeExpiredPaperPhotos(db,now=new Date().toISOString()){
 return db.prepare('DELETE FROM homework_paper_photos WHERE rowid IN (SELECT rowid FROM homework_paper_photos WHERE expires_at<=? LIMIT 500)').bind(now).run();
}
