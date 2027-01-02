// Validation for assigned Core + Responsive Revision homework only.
// No persistence, schema changes, live endpoint or changes to independent Revision.
import {revisionProgressCatalogue} from './revision-progress-catalogue.mjs';
import {pilotAllowed,courseFor,cohortMode,MAX_COHORT_RECIPIENTS} from './revision-progress.mjs';
const spec=s=>typeof s==='string'&&/^[12]\.\d\.\d$/.test(s);
const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const exact=(obj,keys)=>plain(obj)&&Object.keys(obj).length===keys.length&&keys.every(k=>Object.hasOwn(obj,k));
const date=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
const minutes=(kind,marks)=>kind==='auto'?1:Math.max(2,Math.ceil(1.5*marks));
const uniqueList=(list,max)=>Array.isArray(list)&&list.length<=max&&list.every(x=>typeof x==='string')&&new Set(list).size===list.length;
const fail=message=>({ok:false,error:message});
const fields=['cohort','title','dueDate','coreTopic','taughtTopics','coreMinutes','responsiveMinutes','coreQuestionIds','students'];

// roster must be resolved server-side from enabled login profiles, not supplied by the client.
// The returned plan includes internal practice codes and must never be returned to a browser.
export function validateHomeworkAssignment(body,{roster,pilotSecret,today,catalogue=revisionProgressCatalogue}={}){
 if(!(exact(body,fields)||exact(body,[...fields,'releaseDate']))||!date(today))return fail('Invalid homework assignment.');
 const {cohort,title,dueDate,coreTopic,taughtTopics,coreMinutes,responsiveMinutes,coreQuestionIds,students}=body;
 const course=courseFor(cohort),releaseDate=Object.hasOwn(body,'releaseDate')?body.releaseDate:null;
 if(releaseDate!==null&&(!date(releaseDate)||releaseDate<today||releaseDate>dueDate))return fail('Choose a release date from today through the deadline.');
 if(!course||typeof title!=='string'||title.trim().length<3||title.trim().length>90||!date(dueDate)||dueDate<today)return fail('Choose a valid year, title and deadline.');
 if(!Number.isInteger(coreMinutes)||!Number.isInteger(responsiveMinutes)||coreMinutes<1||responsiveMinutes<1||(course==='J277'?(coreMinutes!==25||responsiveMinutes!==15):coreMinutes+responsiveMinutes>300))return fail('Invalid homework time allocation.');
 if(!spec(coreTopic)||!uniqueList(taughtTopics,100)||!taughtTopics.every(spec))return fail('Confirm taught specification points.');
 if(!Array.isArray(roster)||!Array.isArray(students)||students.length<1||students.length>(cohortMode(pilotSecret)?MAX_COHORT_RECIPIENTS:2))return fail('Choose approved pilot students.');
 const eligible=roster.filter(p=>p?.cohort===cohort&&pilotAllowed(p,pilotSecret)&&typeof p.username==='string');
 const targets=new Map(eligible.map(p=>[p.username,p]));
 if(targets.size!==eligible.length||new Set(eligible.map(p=>p.code)).size!==eligible.length)return fail('Pilot roster is ambiguous.');
 const taught=new Set([coreTopic,...taughtTopics]);
 function part(ids,budget,isCore,exclude=new Set()){
  if(!uniqueList(ids,budget)||!ids.length)return null;
  const items=[];let used=0;
  for(const id of ids){
   if(exclude.has(id)||!Object.hasOwn(catalogue,id))return null;
   const [c,kind,marks,refs]=catalogue[id];
   if(c!==course||!['auto','self_marks'].includes(kind)||!Number.isInteger(marks)||marks<1||!Array.isArray(refs)||!refs.length||!refs.every(r=>spec(r)&&taught.has(r))||(isCore&&!refs.includes(coreTopic)))return null;
   const estimate=minutes(kind,marks);used+=estimate;
   if(used>budget)return null;
   items.push({questionId:id,kind:kind==='auto'?'auto':'teacher_marked',maxMark:marks,estimatedMinutes:estimate});
  }
  return {items,estimatedMinutes:used,shortfall:budget-used};
 }
 const core=part(coreQuestionIds,coreMinutes,true);
 if(!core)return fail('Core must contain distinct eligible questions from the taught topic within its time allocation.');
 const seen=new Set(),recipients=[],shared=new Set(coreQuestionIds);
 for(const s of students){
  if(!exact(s,['username','responsiveQuestionIds'])||typeof s.username!=='string'||seen.has(s.username)||!targets.has(s.username))return fail('Choose distinct approved students in the selected year.');
  seen.add(s.username);
  const responsive=part(s.responsiveQuestionIds,responsiveMinutes,false,shared);
  if(!responsive)return fail('Responsive questions must be distinct, taught, within time and not repeat Core.');
  recipients.push({code:targets.get(s.username).code,responsive});
 }
 return {ok:true,assignment:{cohort,course,title:title.trim(),dueDate,releaseDate,coreTopic,taughtTopics:[...taught],coreMinutes,responsiveMinutes,core,recipients}};
}
