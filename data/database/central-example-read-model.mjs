import {parseCurriculumCsv} from "./shared-curriculum-read-model.mjs";

// Scoped read model for the existing rendered L155 snapshot records.
// First stage owns the prompt. Other rows own their stage text only.
// Existing layout headings are explicit, not guessed from concatenated text.
export const exampleFields=["course","lesson_id","example_order","stage_order","prompt","stage_text","reference_code","stage_code","example_kind","source_path","status"];
const layout={
  i_do:{title:"Paper 1: Software, Impacts and Legislation",headings:["Understand the problem","Set up the method","Follow the example","Check and explain"],kind:"model",consumers:[["lesson","learn","print"],["lesson","learn","print"],["lesson","learn","print"],["lesson","learn","print"]]},
  we_do:{title:"Solve the different example together",headings:["Read the data","Set up the solution","Calculate or trace","Check the answer"],kind:"guided",consumers:[["lesson","learn"],["lesson"],["lesson"],["lesson","print"]]}
};
export function resolvePilotExamples(sources,id="155",course="J277"){
  if(id!=="155"||course!=="J277")throw Error("Example pilot not approved");
  const result={};
  for(const [name,spec] of Object.entries(layout)){
    const rows=parseCurriculumCsv(sources[name],exampleFields).filter(r=>r.course===course&&r.lesson_id===id).sort((a,b)=>Number(a.stage_order)-Number(b.stage_order));
    if(rows.length!==4||rows.some((r,i)=>r.example_order!=="1"||r.stage_order!==String(i+1)||r.example_kind!==spec.kind||r.status!=="rendered_review_pending"||r.source_path!=="lessons/j277/lesson-155/index.html"||JSON.parse(r.reference_code).length||JSON.parse(r.stage_code).length))throw Error("Unreconciled example "+name);
    const split=(value,prefix)=>{if(!value.startsWith(prefix)||!value.slice(prefix.length).trim())throw Error("Example layout prefix requires review "+name);return value.slice(prefix.length).trim();};
    const prompt=split(rows[0].prompt,spec.title);
    const steps=rows.map((r,i)=>({heading:spec.headings[i],text:split(r.stage_text,spec.headings[i]),reference:{table:name+".csv",course,lesson_id:id,example_order:"1",stage_order:String(i+1),field:"stage_text"},consumers:spec.consumers[i]}));
    result[name]={title:spec.title,prompt,steps,promptReference:{table:name+".csv",course,lesson_id:id,example_order:"1",stage_order:"1",field:"prompt"},promptConsumers:["lesson","learn","print"],visuals:"existing assets retained"};
  }
  return result;
}
export function applyPilotExamples(data,examples){
  const i=examples.i_do,w=examples.we_do;
  if(data.m?.title!==i.title||data.m.st.length!==4||data.w?.length!==1||data.w[0].length!==2||data.wSteps?.[0]?.length!==4||JSON.stringify(data.m.headings)!==JSON.stringify(i.steps.map(s=>s.heading))||JSON.stringify(data.wSteps[0].map(s=>s[0]))!==JSON.stringify(w.steps.map(s=>s.heading)))throw Error("Example layout requires review");
  return {...data,m:{...data.m,q:i.prompt,st:i.steps.map(s=>s.text)},w:[[w.prompt,w.steps[3].text]],wSteps:[w.steps.map(s=>[s.heading,s.text])]};
}
