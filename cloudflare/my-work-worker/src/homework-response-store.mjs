// Assigned homework response pilot. No independent Revision writes,
// photo storage, client-supplied marks or implicit migrations.
import {pilotAllowed,courseFor,cohortMode} from './revision-progress.mjs';
import {learnerHomework,homeworkToday} from './homework-assignment-store.mjs';
import {homeworkRecallRecords} from './homework-recall-records.mjs';
import {homeworkRecallRule} from '../../../tools/revision/homework-recall-rule.mjs';
const uuid=x=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(x);
const qid=x=>typeof x==='string'&&x.length>0&&x.length<=150;
const version=x=>Number.isSafeInteger(x)&&x>=0;
const exact=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const fail=(status,error)=>({status,error});
const conflict=()=>fail(409,'The saved response has changed. Reload it before continuing.');
const fields='question_id AS questionId,answer,max_mark AS maxMark,status,mark,feedback,version,updated_at AS updatedAt,submitted_at AS submittedAt,marked_at AS markedAt';
const changes=r=>Number(r.meta?.changes??r.changes??0);
async function assigned(db,student,secret,id){
 if(!pilotAllowed(student,secret)||!uuid(id))return null;
 const row=await db.prepare(`SELECT a.id,a.title,a.due_date AS dueDate,a.core_json,r.responsive_json
 FROM homework_pilot_recipients r JOIN homework_pilot_assignments a ON a.id=r.assignment_id
 WHERE r.code=? AND a.id=? AND a.cohort=? AND a.course=? AND (a.release_date IS NULL OR a.release_date<=?)`).bind(student.code,id,student.cohort,courseFor(student.cohort),homeworkToday()).first();
 if(!row)return null;
 return {id:row.id,title:row.title,dueDate:row.dueDate,core:JSON.parse(row.core_json),responsive:JSON.parse(row.responsive_json)};
}
async function read(db,student,id,questionId){
 return db.prepare('SELECT '+fields+' FROM homework_pilot_responses WHERE assignment_id=? AND code=? AND question_id=?').bind(id,student.code,questionId).first();
}
async function rows(db,student,id){
 return (await db.prepare('SELECT '+fields+' FROM homework_pilot_responses WHERE assignment_id=? AND code=? ORDER BY question_id').bind(id,student.code).all()).results;
}
export async function responseStoreReady(db){
 await db.prepare('SELECT version FROM homework_pilot_responses LIMIT 0').all();
}
export async function learnerResponses(db,student,secret,assignmentId){
 if(!uuid(assignmentId))return fail(400,'Choose a valid homework assignment.');
 const a=await assigned(db,student,secret,assignmentId);
 if(!a)return fail(404,'Homework not available.');
 const allowed=new Set([...a.core,...a.responsive].map(q=>q.questionId));
 return {status:200,assignment:a,responses:(await rows(db,student,a.id)).filter(r=>allowed.has(r.questionId)),typedExamOnly:false,quickRecallEnabled:true};
}
export async function saveLearnerResponse(db,student,secret,body){
 if(!exact(body,['assignmentId','questionId','answer','action','version'])||!uuid(body.assignmentId)||!qid(body.questionId)||typeof body.answer!=='string'||body.answer.length>3000||!['save','submit'].includes(body.action)||!version(body.version)||(body.action==='submit'&&!body.answer.trim()))return fail(400,'Enter a valid response of up to 3000 characters.');
 const {assignmentId,questionId,answer,action,version:expected}=body;
 const a=await assigned(db,student,secret,assignmentId);
 if(!a)return fail(404,'Homework not available.');
 const item=[...a.core,...a.responsive].find(q=>q.questionId===questionId);
 if(!item)return fail(404,'Question not assigned to this account.');
 const auto=item.kind==='auto';
 if(!auto&&item.kind!=='teacher_marked')return fail(409,'Question type unavailable.');
 if(auto&&action!=='submit')return fail(400,'Submit a Quick Recall answer directly.');
 const record=auto?homeworkRecallRecords[questionId]:null;
 const rule=auto&&record?.course===courseFor(student.cohort)&&item.maxMark===1?homeworkRecallRule(record):null;
 if(auto&&(!rule||!rule.valid(answer)))return fail(400,'Choose a valid answer to an available Quick Recall question.');
 const next=auto?'marked':action==='submit'?'submitted':'draft';
 const old=await read(db,student,a.id,questionId);
 const same=r=>r&&r.status===next&&r.answer===answer&&r.version===expected+1;
 if(same(old))return {status:200,response:old,duplicate:true};
 if(old&&old.status!=='draft')return fail(409,'Original answer already submitted and locked.');
 if((old?.version??0)!==expected)return conflict();
 const now=new Date().toISOString();
 const mark=auto?Number(rule.check(answer)):null;
 const feedback=auto?[mark?'Correct.':'Incorrect. Correct answer: '+rule.expected,record.explanation||record.correction].filter(Boolean).join(' ').slice(0,2000):'';
 let result;
 if(!old){
  result=await db.prepare(`INSERT INTO homework_pilot_responses
   (assignment_id,code,question_id,answer,max_mark,status,version,submitted_at,created_at,updated_at,mark,feedback,marked_at)
   VALUES (?,?,?,?,?,?,1,?,?,?,?,?,?) ON CONFLICT(assignment_id,code,question_id) DO NOTHING`)
   .bind(a.id,student.code,questionId,answer,item.maxMark,next,next==='draft'?null:now,now,now,mark,feedback,auto?now:null).run();
 }else{
  result=await db.prepare(`UPDATE homework_pilot_responses SET answer=?,status=?,version=version+1,submitted_at=?,updated_at=?,mark=?,feedback=?,marked_at=?
   WHERE assignment_id=? AND code=? AND question_id=? AND status='draft' AND version=?`)
   .bind(answer,next,next==='draft'?null:now,now,mark,feedback,auto?now:null,a.id,student.code,questionId,expected).run();
 }
 const saved=await read(db,student,a.id,questionId);
 if(!same(saved))return conflict();
 return {status:200,response:saved,duplicate:changes(result)!==1};
}
export async function teacherResponses(db,roster,secret,cohort){
 if(!courseFor(cohort))return fail(400,'Choose a valid year group.');
 if(cohortMode(secret)){
  const eligible=roster.filter(p=>p.cohort===cohort&&pilotAllowed(p,secret));
  const byCode=new Map(eligible.map(p=>[p.code,{username:p.username,assignments:[]}]));
  for(let i=0;i<eligible.length;i+=50){
   const codes=eligible.slice(i,i+50).map(p=>p.code),marks=codes.map(()=>'?').join(',');
   const scope=`WITH ranked AS (SELECT r.code,a.id,a.title,a.due_date AS dueDate,a.created_at AS createdAt,a.release_date AS releaseDate,a.core_json,r.responsive_json,
    ROW_NUMBER() OVER(PARTITION BY r.code ORDER BY a.created_at DESC,a.id) AS rank
    FROM homework_pilot_recipients r JOIN homework_pilot_assignments a ON a.id=r.assignment_id
    WHERE r.code IN (${marks}) AND a.cohort=? AND a.course=?)`;
   const args=[...codes,cohort,courseFor(cohort)];
   const assignments=await db.prepare(scope+' SELECT * FROM ranked WHERE rank<=100 ORDER BY code,rank').bind(...args).all();
   const responses=await db.prepare(scope+' SELECT s.code,s.assignment_id,'+fields+' FROM homework_pilot_responses s JOIN ranked r ON r.code=s.code AND r.id=s.assignment_id WHERE r.rank<=100 ORDER BY s.question_id').bind(...args).all();
   const map=new Map();
   for(const a of assignments.results){
    const assignment={id:a.id,title:a.title,dueDate:a.dueDate,createdAt:a.createdAt,...(a.releaseDate?{releaseDate:a.releaseDate}:{}),core:JSON.parse(a.core_json),responsive:JSON.parse(a.responsive_json),responses:[]};
    byCode.get(a.code).assignments.push(assignment);map.set(a.code+'|'+a.id,assignment);
   }
   for(const {code,assignment_id,...r} of responses.results){
    const a=map.get(code+'|'+assignment_id);
    if(a&&[...a.core,...a.responsive].some(q=>q.questionId===r.questionId))a.responses.push(r.status==='draft'?{questionId:r.questionId,status:'draft'}:r);
   }
  }
  return {status:200,cohort,students:[...byCode.values()],typedExamOnly:false,quickRecallEnabled:true};
 }
 const students=[];
 for(const student of roster.filter(p=>p.cohort===cohort&&pilotAllowed(p,secret))){
  const data=await learnerHomework(db,student,secret,{includeScheduled:true});
  const assignments=[];
  for(const a of data.assignments){
   const eligible=new Set([...a.core,...a.responsive].map(q=>q.questionId));
   // Draft text remains private to the learner. Staff see submitted work only.
   const responses=(await rows(db,student,a.id)).filter(r=>eligible.has(r.questionId)).map(r=>r.status==='draft'?{questionId:r.questionId,status:'draft'}:r);
   assignments.push({...a,responses});
  }
  students.push({username:student.username,assignments});
 }
 return {status:200,cohort,students,typedExamOnly:false,quickRecallEnabled:true};
}
export async function markTeacherResponse(db,roster,secret,body){
 if(!exact(body,['cohort','username','assignmentId','questionId','version','mark','feedback'])||!courseFor(body.cohort)||typeof body.username!=='string'||!uuid(body.assignmentId)||!qid(body.questionId)||!version(body.version)||!Number.isInteger(body.mark)||body.mark<0||typeof body.feedback!=='string'||body.feedback.length>2000)return fail(400,'Enter a valid mark and feedback.');
 const student=roster.find(p=>p.username===body.username&&p.cohort===body.cohort&&pilotAllowed(p,secret));
 if(!student)return fail(404,'Pilot recipient not available.');
 const a=await assigned(db,student,secret,body.assignmentId);
 const item=a&&[...a.core,...a.responsive].find(q=>q.questionId===body.questionId);
 if(!item||item.kind!=='teacher_marked')return fail(404,'Written question not assigned to this account.');
 if(body.mark>item.maxMark)return fail(400,'Mark exceeds the question tariff.');
 const old=await read(db,student,a.id,body.questionId);
 if(!old||old.status==='draft')return fail(409,'Wait until the original answer has been submitted.');
 const same=r=>r&&r.status==='marked'&&r.mark===body.mark&&r.feedback===body.feedback&&r.version===body.version+1;
 if(same(old))return {status:200,response:old,duplicate:true};
 if(old.version!==body.version)return conflict();
 const now=new Date().toISOString();
 const result=await db.prepare(`UPDATE homework_pilot_responses SET status='marked',mark=?,feedback=?,marked_at=?,updated_at=?,version=version+1
 WHERE assignment_id=? AND code=? AND question_id=? AND status IN ('submitted','marked') AND version=?`)
 .bind(body.mark,body.feedback,now,now,a.id,student.code,body.questionId,body.version).run();
 const saved=await read(db,student,a.id,body.questionId);
 if(!same(saved))return conflict();
 return {status:200,response:saved,duplicate:changes(result)!==1};
}
