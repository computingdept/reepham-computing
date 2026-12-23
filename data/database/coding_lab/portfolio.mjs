// Shared A4 presentation. No marking, student storage, capture or network access.
export function renderProgrammingPortfolio(root,model){
 const document=root.ownerDocument;
 root.replaceChildren();
 const add=(parent,tag,value,cls)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;parent.append(n);return n;};
 if(!model){add(root,"p","Complete the challenge and achieve 1/1 before printing portfolio evidence.");return;}
 add(root,"p",model.kicker,"portfolio-kicker");
 add(root,"h1",model.heading);
 add(root,"p",model.meta,"portfolio-meta");
 const table=(parent,s)=>{const grid=add(parent,"table"),head=add(grid,"thead"),row=add(head,"tr");s.headers.forEach(v=>add(row,"th",v));const body=add(grid,"tbody");s.rows.forEach(r=>{const tr=add(body,"tr");r.forEach(v=>add(tr,"td",v));});if(!s.rows.length)add(parent,"p",s.emptyText||"No matching records.");};
 if(model.sources?.length){
  add(root,"h2",model.sourceHeading||"Source database");
  const group=add(root,"div",undefined,"portfolio-tables");group.style.setProperty("--portfolio-cols",Math.min(2,model.sources.length));
  for(const s of model.sources){const box=add(group,"section",undefined,"portfolio-source");add(box,"h3",s.heading);table(box,s);}
 }
 for(const s of model.sections){
  const section=add(root,"section",undefined,s.verdict?"portfolio-verdict":"portfolio-section");
  add(section,"h2",s.heading);
  if(s.headers)table(section,s);else add(section,s.code?"pre":"p",s.text);
 }
 if(model.review?.length){
  const review=add(root,"section",undefined,"portfolio-review");add(review,"h2",model.reviewHeading||"Examination practice");
  model.review.forEach((question,i)=>{
   const item=add(review,"div",undefined,"portfolio-review-item");
   add(item,"p",(i+1)+". "+question,"portfolio-review-question");
   const answer=add(item,"div",undefined,"portfolio-answer");answer.setAttribute("aria-label","Handwritten answer space");
   for(let line=0;line<3;line++)add(answer,"span");
  });
 }
}
export function createH446SqlPortfolio(task,exported){
 if(!exported)return null;
 const {record,doc,snapshot}=exported;
 if(record?.reference?.bank_id!=="h446-sql"||record.reference.challenge_id!==task.id||!record.assessments.some(a=>a.scope==="program"&&a.method==="automatic-execution"&&a.status==="passed"&&a.earned===1&&a.maximum===1))throw Error("SQL portfolio requires current verified evidence");
 const sources=doc.sections.filter(s=>s.title.startsWith("1. Source table: "));
 return {
  kicker:"OCR H446 | Programming Portfolio",
  heading:"SQL "+task.id.split("-").pop()+" — "+doc.heading,
  meta:"Level "+task.level+" | H446 1.3.2 Databases / Appendix 5d | "+snapshot.date,
  sources:sources.map(s=>({heading:s.title.replace("1. Source table: ",""),headers:s.headers,rows:s.rows})),
  sections:doc.sections.filter(s=>!s.title.startsWith("1. Source table: ")).map(s=>{const verdict=s.title.startsWith("5.");return {heading:verdict?"Automatic verification — 1/1":s.title.replace(/^\d+\. /,""),verdict,headers:s.headers,rows:s.rows,code:s.code,text:s.text};}),
  review:Array.isArray(task.portfolioReview)&&task.portfolioReview.length===2?task.portfolioReview:[]
 };
}

// The student may paste their own code for printing. Never substitute the
// model program or claim that the external editor has been automatically checked.
export function createH446CsharpPortfolio(challenge,shared,studentCode="",date=""){
 if(!shared)return null;
 const {record,trace,score}=shared,f=challenge.source_fields;
 if(record?.reference?.bank_id!=="h446-csharp"||record.reference.implementation_id!==challenge.id||record.reference.challenge_id!==challenge.challenge_id||!record.assessments.some(a=>a.scope==="trace"&&a.method==="automatic-trace"&&a.status==="passed"&&a.earned===a.maximum)||typeof studentCode!=="string")throw Error("C# portfolio requires current checked trace evidence");
 const paradigm=challenge.paradigm==="oop"?"Object-oriented":"Procedural";
 return {
  kicker:"OCR H446 | Programming Portfolio",
  heading:"C# "+challenge.challenge_id.split("-").pop()+" — "+challenge.title,
  meta:"Level "+f.level+" | "+paradigm+" | "+date,
  sources:[],
  sections:[
   {heading:"Challenge scenario",text:challenge.story},
   {heading:"Programming requirements",text:f.req.map((r,i)=>(i+1)+". "+r).join("\n")},
   {heading:"Student C# program",text:studentCode.trim()?studentCode:"No code supplied. Attach your completed program separately.",code:!!studentCode.trim()},
   {heading:"Trace task",text:f.trace.scenario},
   {heading:"Student trace table",headers:f.trace.headers,rows:f.trace.rows.map((r,i)=>[r[0],...trace[i]])},
   {heading:"Automatic trace verification — "+score.correct+" / "+score.total,verdict:true,text:"Only trace cells have been automatically checked. Student program execution has not been verified."}
  ],
  reviewHeading:"Review",
  review:["Explain how your program meets one requirement and how you checked it."]
 };
}

// LMC retains its native written-response scores. A captured simulator
// screenshot may be attached separately; it is not substituted for a current
// written response or treated as verified execution.
export function createH446LmcPortfolio(task,doc){
 if(!doc)return null;
 const record=doc.record;
 if(record?.reference?.bank_id!=="h446-lmc"||record.reference.challenge_id!==task.id||record.reference.language_id!=="lmc")throw Error("LMC portfolio requires current challenge evidence");
 return {
  kicker:"OCR H446 | Programming Portfolio",
  heading:doc.title.replace(/^H446 /,""),
  meta:doc.meta,
  sources:[],
  sections:doc.sections.map(s=>({heading:s.heading,code:s.code===true,verdict:s.heading==="Self-assessment",text:s.answer?s.text+"\n\nMy answer:\n"+s.response:s.text})),
  review:Array.isArray(task.portfolioReview)?task.portfolioReview:[]
 };
}

// Web portfolios use the same checked independent answers as OneNote.
// Each question remains separate; practical checks are not examination marks.
export function createH446WebPortfolio(task,exported,date=""){
 if(!exported)return null;
 const records=exported.records;
 if(!Array.isArray(records)||records.length!==task.parts.length)throw Error("Web portfolio requires checked evidence for every question");
 const names={html:"HTML",css:"CSS",javascript:"JavaScript"};
 const sections=[{heading:"Challenge scenario",text:task.scenario}];
 let count=0;
 for(const [i,q] of task.parts.entries()){
  const r=records[i],a=r?.assessments?.find(a=>a.part_id===q.id&&a.scope==="program"&&a.method==="automatic-execution");
  const code=r?.artifacts?.find(a=>a.kind==="student-code"&&a.part_id===q.id&&a.source==="student-entered");
  const tests=r?.artifacts?.find(a=>a.kind==="test-results"&&a.part_id===q.id&&a.source==="runtime-observed");
  if(r?.reference?.bank_id!=="h446-web"||r.reference.challenge_id!==task.id||r.reference.language_id!==q.language||!a||a.status!=="passed"||a.earned!==q.checks.length||a.maximum!==q.checks.length||typeof code?.text!=="string"||tests?.text!==q.checks.map(c=>"PASS "+c[0]).join("\n"))throw Error("Web portfolio requires current checked evidence for "+q.id);
  const label=task.parts.length===1?"Question":"Question ("+String.fromCharCode(97+i)+")";
  sections.push({heading:label+" — "+names[q.language],text:q.prompt},{heading:"Student "+names[q.language]+" code",code:true,text:code.text},{heading:"Practical checks — "+a.earned+" / "+a.maximum,text:tests.text});
  count+=a.earned;
 }
 sections.push({heading:"Automatic verification — "+count+" / "+count,verdict:true,text:"All required practical checks passed. These are practice checks, not OCR examination marks."});
 return {kicker:"OCR H446 | Programming Portfolio",heading:task.id+" — "+task.title,meta:"Level "+task.level+" | H446 1.3.4 Web Technologies / Appendix 5d | "+date,sources:[],sections,reviewHeading:"Review",review:["Explain how your code meets one requirement and how you verified it."]};
}
