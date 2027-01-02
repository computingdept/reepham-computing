// Disabled-by-default assignment pilot; no implicit migrations.
import {pilotAllowed,pilotEntries,courseFor,cohortMode} from './revision-progress.mjs';
import {validateHomeworkAssignment} from './homework-assignment-validation.mjs';
export const homeworkToday=(now=new Date())=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export async function homeworkPilotRoster(db,secret){
 const entries=pilotEntries(secret),codes=entries.map(x=>x.code);
 if(!codes.length)return [];
 const roster=[];
 if(cohortMode(secret)){
  const named=entries.every(x=>typeof x.username==='string'),byCode=new Map(entries.map(x=>[x.code,x]));
  for(let i=0;i<codes.length;i+=50){
   const chunk=codes.slice(i,i+50);
   const query=named?"SELECT p.code,p.cohort,l.username_key FROM practice_codes p JOIN login_profiles l ON l.code=p.code WHERE p.code IN ("+chunk.map(()=>'?').join(',')+") AND p.enabled=1":"SELECT p.code,p.cohort FROM practice_codes p WHERE p.code IN ("+chunk.map(()=>'?').join(',')+") AND p.enabled=1 AND EXISTS (SELECT 1 FROM login_profiles l WHERE l.code=p.code)";
   const rows=await db.prepare(query).bind(...chunk).all();
   for(const p of rows.results){
    if(!pilotAllowed(p,secret))continue;
    if(named){
     const username=byCode.get(p.code).username;
     const expected=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('rhs-my-work-login:v1:'+username));
     if([...new Uint8Array(expected)].map(x=>x.toString(16).padStart(2,'0')).join('')!==p.username_key)continue;
     roster.push({code:p.code,cohort:p.cohort,username});continue;
    }
    const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('rhs-progress-alias:v1:'+p.code));
    const alias=[...new Uint8Array(hash)].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,16);
    roster.push({...p,username:'Student '+alias});
   }
  }
  if(new Set(roster.map(p=>p.username)).size!==roster.length)throw Error('Ambiguous cohort roster');
  return roster.sort((a,b)=>a.username.localeCompare(b.username));
 }
 for(const [i,code] of codes.entries()){
  const p=await db.prepare("SELECT p.code,p.cohort FROM practice_codes p WHERE p.code=? AND p.enabled=1 AND EXISTS (SELECT 1 FROM login_profiles l WHERE l.code=p.code)").bind(code).first();
  if(pilotAllowed(p,secret))roster.push({...p,username:'Pilot student '+(i+1)});
 }
 return roster;
}
export async function assignmentStoreReady(db){
 await db.prepare('SELECT id,release_date FROM homework_pilot_assignments LIMIT 0').all();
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
  const old=await db.prepare('SELECT cohort,course,title,due_date,release_date,core_json FROM homework_pilot_assignments WHERE id=?').bind(id).first();
  if(!old)return null;
  const rr=await db.prepare('SELECT code,responsive_json FROM homework_pilot_recipients WHERE assignment_id=? ORDER BY code').bind(id).all();
  const identical=old.cohort===a.cohort&&old.course===a.course&&old.title===a.title&&old.due_date===a.dueDate&&old.release_date===a.releaseDate&&old.core_json===core&&JSON.stringify(rr.results.map(x=>({code:x.code,responsive:x.responsive_json})))===JSON.stringify(recipients);
  return identical?{status:200,id,recipientCount:recipients.length,duplicate:true}:{status:409,error:'This request ID already belongs to a different plan.'};
 };
 const old=await existing();if(old)return old;
 const insertRecipients=[];
 for(let i=0;i<recipients.length;i+=30){
  const chunk=recipients.slice(i,i+30);
  insertRecipients.push(db.prepare('INSERT INTO homework_pilot_recipients(assignment_id,code,responsive_json) VALUES '+chunk.map(()=>'(?,?,?)').join(',')).bind(...chunk.flatMap(r=>[id,r.code,r.responsive])));
 }
 try{await db.batch([
  db.prepare('INSERT INTO homework_pilot_assignments(id,cohort,course,title,due_date,release_date,core_json) VALUES(?,?,?,?,?,?,?)').bind(id,a.cohort,a.course,a.title,a.dueDate,a.releaseDate,core),
  ...insertRecipients
 ])}catch(e){const retry=await existing();if(retry)return retry;throw e}
 return {status:201,id,recipientCount:recipients.length,duplicate:false};
}
export async function learnerHomework(db,student,secret,{includeScheduled=false,today=homeworkToday()}={}){
 if(!pilotAllowed(student,secret))return null;
 const rows=await db.prepare(`SELECT a.id,a.title,a.due_date AS dueDate,a.created_at AS createdAt,a.release_date AS releaseDate,a.core_json,r.responsive_json
 FROM homework_pilot_recipients r JOIN homework_pilot_assignments a ON a.id=r.assignment_id
 WHERE r.code=? AND a.cohort=? AND a.course=? AND (?=1 OR a.release_date IS NULL OR a.release_date<=?) ORDER BY a.created_at DESC,a.id LIMIT 100`).bind(student.code,student.cohort,courseFor(student.cohort),Number(includeScheduled),today).all();
 return {course:courseFor(student.cohort),assignments:rows.results.map(r=>({id:r.id,title:r.title,dueDate:r.dueDate,createdAt:r.createdAt,...(r.releaseDate?{releaseDate:r.releaseDate}:{}),core:JSON.parse(r.core_json),responsive:JSON.parse(r.responsive_json)}))};
}
