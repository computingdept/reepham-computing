/* Opt-in core and modelled example delivery, L032 only. Preserve all other owners. */
import {parseCurriculumCsv} from "./curriculum-csv.mjs";
import {sharedCurriculumReferences} from "./shared-curriculum-read-model.mjs";
const require=(ok,msg)=>{if(!ok)throw Error(msg);};
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function resolveL032Core(sources,data){
 const id="032",course="J277",shared=sharedCurriculumReferences(sources,id,course),selected=shared.selected;
 require(data?.m?.title==="Protect a school file server"&&data.m.headings?.length===4&&data.m.st?.length===4&&data.visuals?.length===4&&data.idoVisual?.layout==="security-layers","L032 existing renderer changed");
 require(selected.objectives.length===3&&selected.concepts.length===4&&selected.vocab.length===4&&eq(selected.concepts.map(r=>r[0]),data.c.map(r=>r[0])),"Core/visual stage relationship changed");
 const rows=parseCurriculumCsv(sources.i_do,["course","lesson_id","example_order","stage_order","prompt","stage_text","reference_code","stage_code","example_kind","authoring_source_paths","status"]).filter(r=>r.course===course&&r.lesson_id===id).sort((a,b)=>Number(a.stage_order)-Number(b.stage_order));
 require(rows.length===4&&rows.every((r,i)=>r.example_order==="1"&&r.stage_order===String(i+1)&&r.example_kind==="model"&&r.status==="rendered_review_pending"&&r.prompt.startsWith(data.m.title)&&r.stage_text.startsWith(data.m.headings[i])&&eq(JSON.parse(r.authoring_source_paths),["lessons/j277/autumn2-032.json"])&&!JSON.parse(r.reference_code).length&&!JSON.parse(r.stage_code).length),"Modelled stage identity changed");
 const prompt=rows[0].prompt.slice(data.m.title.length),steps=rows.map((r,i)=>r.stage_text.slice(data.m.headings[i].length));
 require(prompt.trim()&&steps.every(t=>t.trim())&&rows.every(r=>r.prompt===rows[0].prompt),"Model prompt or stage body incomplete");
 return {course,lesson_id:id,selected,model:{...data.m,q:prompt,st:steps},references:{...shared.references,i_do:{table:"i_do.csv",course,lesson_id:id,example_order:"1",prompt_stage:"1",stages:["1","2","3","4"]}},status:"review_only"};
}
export function applyL032Core(data,core){
 require(core?.lesson_id==="032"&&core.status==="review_only","Unapproved core delivery");
 return {...data,o:core.selected.objectives,c:core.selected.concepts,v:core.selected.vocab,m:core.model};
}
