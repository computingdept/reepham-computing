// Objective-linked extensions are separate practice, not replacement bank records.
// They never modify original challenge IDs, answers, trace scoring or evidence.
export function getSupplementaryPractice(data,challengeId){
 if(data?.schema_version!==1||!Array.isArray(data.rows)||!Array.isArray(data.supplementary_practice))throw Error("Invalid supplementary practice database");
 const ids=new Set();
 for(const p of data.supplementary_practice){
  if(typeof p.id!=="string"||ids.has(p.id)||typeof p.title!=="string"||!Array.isArray(p.requirements)||!p.requirements.length||!p.requirements.every(v=>typeof v==="string"&&v.trim())||!Array.isArray(p.lesson_objectives)||!p.lesson_objectives.length)throw Error("Invalid practice identity or content");
  ids.add(p.id);
  for(const o of p.lesson_objectives){
   if(!data.rows.some(r=>r.course==="J277"&&r.lesson_id===o.lesson_id&&r.objective_order===o.objective_order&&r.challenge_ids.includes(p.base_challenge_id)&&r.supplementary_practice_ids?.includes(p.id))&&!data.rows.some(r=>r.course==="J277"&&r.lesson_id===o.lesson_id&&r.objective_order===o.objective_order&&r.supplementary_practice_ids?.includes(p.id)&&data.rows.some(base=>base.lesson_id===o.lesson_id&&base.challenge_ids.includes(p.base_challenge_id))))throw Error("Invalid lesson objective link");
  }
  if(p.model_explanation){if(typeof p.model_explanation!=="string")throw Error("Invalid explanation");}
  else if(typeof p.model_erl!=="string"||typeof p.model_python!=="string"||!Array.isArray(p.tests)||!p.tests.length||!p.tests.every(t=>Array.isArray(t.input)&&Array.isArray(t.output)&&t.output.every(v=>typeof v==="string"))||!Array.isArray(p.hints)||typeof p.explanation!=="string")throw Error("Invalid programming practice");
 }
 return data.supplementary_practice.filter(p=>p.base_challenge_id==="j277-"+challengeId);
}
export function practiceEvidenceText(p,language){
 const lines=[p.title,"J277 supplementary practice: "+p.id,"Lesson(s): "+[...new Set(p.lesson_objectives.map(o=>o.lesson_id))].join(", "), "Language: "+(language==="python"?"Python":"OCR ERL"),"",...p.requirements.map((v,i)=>(i+1)+". "+v),"","My answer / code:",""];
 if(p.tests){lines.push("Test evidence:");for(const t of p.tests)lines.push("Input: "+t.input.join(", ")+" | Expected: "+t.output.join(" / ")+" | Actual: ______ | Pass/Fail: ______");lines.push("Explain your solution:","");}
 return lines.join("\n");
}
export async function attachSupplementaryPractice({challenge,host,requestedId=null,readJSON=async()=>{
 const r=await fetch(new URL("../../data/database/coding_lab/lesson-objective-links-pilot.json",import.meta.url),{cache:"no-cache"});
 if(!r.ok)throw Error("Practice source unavailable");
 return r.json();
 }}){
 if(!host)return 0;
 const data=await readJSON(),practices=getSupplementaryPractice(data,challenge.id);
 const language=challenge.language_id==="python"?"python":"ocr-erl";
 const node=(tag,value,cls)=>{const n=document.createElement(tag);if(value!==undefined)n.textContent=value;if(cls)n.className=cls;return n;};
 for(const p of practices){
  const details=node("details",undefined,"lab-section");details.dataset.supplementaryPractice=p.id;details.open=requestedId===p.id;
  details.append(node("summary","Additional lesson practice · "+p.title),node("p","Lesson "+[...new Set(p.lesson_objectives.map(o=>o.lesson_id))].join(" / ")+" · Complete separately after the original challenge. Use the same editor for this exercise.","notebook-note"));
  const tasks=node("ol");for(const req of p.requirements)tasks.append(node("li",req));details.append(tasks);
  if(p.hints?.length){const hints=node("details");hints.append(node("summary","Guidance"));const list=node("ul");for(const hint of p.hints)list.append(node("li",hint));hints.append(list);details.append(hints);}
  if(p.tests){const test=node("details");test.append(node("summary","Test cases"));for(const t of p.tests)test.append(node("p","Input: "+t.input.join(", ")+" · Expected output: "+t.output.join(" / ")));details.append(test);}
  const solution=node("details");solution.append(node("summary","Model answer — compare after attempting"));
  if(p.model_explanation)solution.append(node("p",p.model_explanation));
  else{solution.append(node("pre",language==="python"?p.model_python:p.model_erl),node("p",p.explanation));}
  details.append(solution);
  const copy=node("button","Copy practice to OneNote","primary");copy.type="button";const status=node("p","","notebook-note");status.setAttribute("role","status");
  copy.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(practiceEvidenceText(p,language));status.textContent="Practice copied. Paste into OneNote and add your own code and results.";}catch(e){status.textContent="Copy unavailable. Select and copy the practice requirements manually.";}});
  details.append(copy,status);host.append(details);
 }
 if(requestedId&&practices.some(p=>p.id===requestedId)&&host.tagName==="DETAILS")host.open=true;
 return practices.length;
}
