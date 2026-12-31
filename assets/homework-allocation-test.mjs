async function runAllocation(api,uuid,save,notify,today,previous=null){
 const counts={Y10:26,Y11:25,Y12:8,Y13:4};
 const ensure=(ok,msg)=>{if(!ok)throw Error(msg)};
 const unique=a=>new Set(a).size===a.length;
 const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 ensure((await api("/session",{})).role==="teacher","Teacher sign-in required.");
 const enabled=await api("/homework-assignments");
 ensure(enabled.enabled===true&&enabled.pilotOnly===false,"Full-cohort homework not enabled.");
 const rosters={},existing={};
 for(const [year,count] of Object.entries(counts)){
  const r=await api("/cohort-progress",{cohort:year});
  ensure(r.cohort===year&&r.pilotOnly===false&&Array.isArray(r.reports)&&r.reports.length===count,year+": unexpected roster size.");
  const names=r.reports.map(x=>x.username).sort();
  ensure(names.every(x=>typeof x==="string"&&x.length>0)&&unique(names),year+": invalid roster.");
  rosters[year]=names;
  const e=await api("/homework-responses?cohort="+year);
  ensure(e.cohort===year&&Array.isArray(e.students)&&equal(e.students.map(x=>x.username).sort(),names),year+": homework roster mismatch.");
  existing[year]=e.students;
 }
 ensure(unique(Object.values(rosters).flat()),"Duplicate cohort account.");
 let plans=previous?.plans;
 if(!plans){
  ensure(!Object.values(existing).flat().some(s=>s.assignments.some(a=>a.title.startsWith("TEST – cohort allocation "))),"Earlier allocation test exists. No new assignments issued.");
  plans=Object.keys(counts).map(year=>{
   const gcse=year==="Y10"||year==="Y11",topic=gcse?"2.5.2":"1.5.2",prefix=(gcse?"J277":"H446")+"-R-"+topic+"-";
   return {requestId:uuid(),cohort:year,title:"TEST – cohort allocation "+year+" "+today,dueDate:today,coreTopic:topic,taughtTopics:[topic],coreMinutes:25,responsiveMinutes:15,coreQuestionIds:[prefix+"001",prefix+"002"],students:rosters[year].map((username,i)=>({username,responsiveQuestionIds:i%2?[prefix+"004",prefix+"003"]:[prefix+"003",prefix+"004"]}))};
  });
 }else ensure(Array.isArray(plans)&&plans.length===4&&unique(plans.map(p=>p.cohort))&&plans.every(p=>counts[p.cohort]&&p.title.startsWith("TEST – cohort allocation ")&&p.dueDate>=today&&equal(p.students.map(s=>s.username).sort(),rosters[p.cohort])),"Previous test manifest no longer matches. Stopped.");
 const report={plans,verified:[],complete:false};
 save(report);
 notify("63 approved accounts verified. Issuing four labelled test assignments.");
 for(const plan of plans){
  const year=plan.cohort,count=counts[year],receipt=await api("/homework-assignments",plan);
  ensure(receipt.id===plan.requestId&&receipt.recipientCount===count,year+": unexpected allocation receipt.");
  const check=await api("/homework-responses?cohort="+year),students=check.students;
  ensure(Array.isArray(students)&&students.length===count&&unique(students.map(s=>s.username)),year+": unexpected recipient list.");
  for(const target of plan.students){
   const a=students.find(s=>s.username===target.username)?.assignments.find(x=>x.id===plan.requestId);
   ensure(a&&a.title===plan.title&&a.dueDate===plan.dueDate&&equal(a.core.map(q=>q.questionId),plan.coreQuestionIds)&&equal(a.responsive.map(q=>q.questionId),target.responsiveQuestionIds),year+": assigned question mismatch.");
  }
  report.verified.push({year,count,id:plan.requestId});save(report);notify(year+" — "+count+"/"+count+" allocations verified.");
 }
 report.complete=true;save(report);return report;
}
const base="https://rhsccs-my-work-api.jeromedthompson.workers.dev/v1/teacher";
const status=document.getElementById("status"),panel=document.getElementById("test"),button=document.getElementById("run"),results=document.getElementById("results"),download=document.getElementById("download"),key="synergy-homework-allocation-test-v1";
const today=()=>{const parts=Object.fromEntries(new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/London",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date()).map(p=>[p.type,p.value]));return parts.year+"-"+parts.month+"-"+parts.day};
const api=async(path,body)=>{const bearer=sessionStorage.getItem("rhs-computing-teacher-session-v1");if(!/^T\.[A-Za-z0-9_-]{43}$/.test(bearer||""))throw Error("Teacher sign-in required.");const r=await fetch(base+path,{method:body===undefined?"GET":"POST",cache:"no-store",headers:{authorization:"Bearer "+bearer,...(body===undefined?{}:{"content-type":"application/json"})},...(body===undefined?{}:{body:JSON.stringify(body)})});if(!r.ok)throw Error("HTTP "+r.status+" at "+path.split("?")[0]+".");return r.json();};
function save(report){sessionStorage.setItem(key,JSON.stringify(report));const ids=report.plans.map(p=>({year:p.cohort,id:p.requestId,title:p.title}));if(download.dataset.url)URL.revokeObjectURL(download.dataset.url);const url=URL.createObjectURL(new Blob([JSON.stringify({assignments:ids,verified:report.verified,complete:report.complete},null,2)],{type:"application/json"}));download.href=url;download.dataset.url=url;download.download="computing-homework-test-ids.json";download.hidden=false;}
function log(s){results.textContent+="\n"+s}
try{const a=await api("/session",{});if(a.role!=="teacher")throw Error("Teacher sign-in required.");status.textContent="Teacher verified. Ready for controlled allocation testing.";panel.hidden=false;const previous=JSON.parse(sessionStorage.getItem(key)||"null");if(previous){save(previous);if(previous.complete){results.textContent="PASS — "+previous.verified.reduce((n,v)=>n+v.count,0)+"/63 allocations verified.";button.textContent="Test completed";}else{button.disabled=false;button.textContent="Resume existing test";}}else button.disabled=false;
button.addEventListener("click",async()=>{if(!confirm("Create or resume four TEST assignments for all 63 approved accounts? Confirm students are not currently using the service."))return;button.disabled=true;results.textContent="Checking roster…";try{const r=await runAllocation(api,()=>crypto.randomUUID(),save,log,today(),JSON.parse(sessionStorage.getItem(key)||"null"));log("PASS — "+r.verified.reduce((n,v)=>n+v.count,0)+"/63 allocations verified.");button.textContent="Test completed";}catch(e){log("STOPPED: "+e.message);button.textContent="Resume existing test";button.disabled=false;}});
}catch(e){status.textContent=e.message+" Sign in as teacher from the Learning Hub, then open this address in the same browser tab.";}