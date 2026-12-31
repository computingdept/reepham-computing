// Disabled-by-default assignment pilot; no implicit migrations.
import {pilotAllowed,courseFor} from './revision-progress.mjs';
import {validateHomeworkAssignment} from './homework-assignment-validation.mjs';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export async function homeworkPilotRoster(db,secret){
 const codes=typeof secret==='string'?secret.split(',').map(x=>x.trim()).sort():[];
 if(!pilotAllowed({code:codes[0],cohort:'Y11'},secret))return [];
 const roster=[];
 for(const [i,code] of codes.entries()){
  const p=await db.prepare("SELECT p.code,p.cohort FROM practice_codes p WHERE p.code=? AND p.enabled=1 AND EXISTS (SELECT 1 FROM login_profiles l WHERE l.code=p.code)").bind(code).first();
  if(pilotAllowed(p,secret))roster.push({...p,username:'Pilot student '+(i+1)});
 }
 return roster;
}
export async function assignmentStoreReady(db){
 await db.prepare('SELECT id FROM homework_pilot_assignments LIMIT 0').all();
 await db.prepare('SELECT assignment_id FROM homework_pilot_recipients LIMIT 0').all();
 return true;
}
export async function issueHomework(db,body,{roster,pilotSecret,today}){
 if(!body||typeof body.requestId!=='string'||!uuid.test(body.requestId))return {status:400,error:'Invalid assignment request.'};
 const {requestId,...input}=body;
 const v=validateHomeworkAssignment(input,{roster,pilotSecret,today});
 if(!v.ok)return {status:400,error:v.error};
 const a=v.assignment,id=requestId.toLowerCase(),core=JSON.stringify(a.core.items);
 const recipients=a.recipients.map(r=>({code:r.code,responsive:JSON.stringify(r.responsive.items)})).sort((x,y)=>x.code.localeCompare(y.code));
 const existing=async()=>{
  const old=await db.prepare('SELECT cohort,course,title,due_date,core_json FROM homework_pilot_assignments WHERE id=?').bind(id).first();
  if(!old)return null;
  const rr=await db.prepare('SELECT code,responsive_json FROM homework_pilot_recipients WHERE assignment_id=? ORDER BY code').bind(id).all();
  const identical=old.cohort===a.cohort&&old.course===a.course&&old.title===a.title&&old.due_date===a.dueDate&&old.core_json===core&&JSON.stringify(rr.results.map(x=>({code:x.code,responsive:x.responsive_json})))===JSON.stringify(recipients);
  return identical?{status:200,id,recipientCount:recipients.length,duplicate:true}:{status:409,error:'This request ID already belongs to a different plan.'};
 };
 const old=await existing();if(old)return old;
 try{await db.batch([
  db.prepare('INSERT INTO homework_pilot_assignments(id,cohort,course,title,due_date,core_json) VALUES(?,?,?,?,?,?)').bind(id,a.cohort,a.course,a.title,a.dueDate,core),
  ...recipients.map(r=>db.prepare('INSERT INTO homework_pilot_recipients(assignment_id,code,responsive_json) VALUES(?,?,?)').bind(id,r.code,r.responsive))
 ])}catch(e){const retry=await existing();if(retry)return retry;throw e}
 return {status:201,id,recipientCount:recipients.length,duplicate:false};
}
export async function learnerHomework(db,student,secret){
 if(!pilotAllowed(student,secret))return null;
 const rows=await db.prepare(`SELECT a.id,a.title,a.due_date AS dueDate,a.created_at AS createdAt,a.core_json,r.responsive_json
 FROM homework_pilot_recipients r JOIN homework_pilot_assignments a ON a.id=r.assignment_id
 WHERE r.code=? AND a.cohort=? AND a.course=? ORDER BY a.created_at DESC,a.id LIMIT 100`).bind(student.code,student.cohort,courseFor(student.cohort)).all();
 return {course:courseFor(student.cohort),assignments:rows.results.map(r=>({id:r.id,title:r.title,dueDate:r.dueDate,createdAt:r.createdAt,core:JSON.parse(r.core_json),responsive:JSON.parse(r.responsive_json)}))};
}
