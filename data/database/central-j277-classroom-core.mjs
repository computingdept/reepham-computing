import {parseCurriculumCsv} from "./curriculum-csv.mjs";
export const coreFields={
 objectives:["course","lesson_id","objective_order","objective_text","status","source_path"],
 new_learning:["course","lesson_id","stage_order","stage_title","teaching_text","source_kind","source_path","source_blob_sha","status"]
};
const protectedIds=new Set(["018","035","036","050","078","079","094","095","113","120","121","143","144","156","157"]);
const clean=s=>String(s??"").replace(/\s+/g," ").trim();
export async function gitBlobSha(text){
 const bytes=new TextEncoder().encode(text),prefix=new TextEncoder().encode("blob "+bytes.length+"\0");
 const all=new Uint8Array(prefix.length+bytes.length);all.set(prefix);all.set(bytes,prefix.length);
 return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-1",all)),b=>b.toString(16).padStart(2,"0")).join("");
}
export async function connectGeneratedCore(sources,id,sourceText,authored,data){
 const report={id,objectives:[],newLearning:[],held:[]};
 const held=reason=>({data,report:{...report,held:[reason]}});
 if(!/^\d{3}$/.test(id)||Number(id)<19||Number(id)>164||protectedIds.has(id)||data.isAssessment)return held("Protected or non-generated route");
 const path="lessons/j277/autumn2-"+id+".json";
 const rows=Object.fromEntries(Object.entries(coreFields).map(([name,fields])=>[name,parseCurriculumCsv(sources[name],fields).filter(r=>r.course==="J277"&&r.lesson_id===id)]));
 // The captured New Learning source blob identifies the exact authored
 // lesson, including its visual/code configuration. Never infer a slot
 // from topic or current edited database prose.
 const sha=await gitBlobSha(sourceText);
 const learning=rows.new_learning;
 const ordered=(rs,key)=>rs.length>0&&rs.every((r,i)=>r[key]===String(i+1));
 if(!ordered(learning,"stage_order")||learning.some(r=>r.source_path!==path||r.source_blob_sha!==sha||r.source_kind!=="json_base"||!r.stage_title.trim()||!r.teaching_text.trim()||r.status.includes("protected")))return held("Exact authored capture identity not established");
 if(!Array.isArray(authored.c)||!Array.isArray(data.c)||authored.c.length!==learning.length||data.c.length!==authored.c.length||learning.some((r,i)=>!Array.isArray(authored.c[i])||authored.c[i].length!==2||clean(r.stage_title)!==clean(authored.c[i][0])))return held("Existing stage titles, additions or count require reconciliation");
 // Titles are retained: existing SVG and code associations can be title-keyed.
 // Only prose is linked; original SVGs, code, stage count and all other fields stay as authored.
 const c=authored.c.map((pair,i)=>[pair[0],learning[i].teaching_text]);
 report.newLearning=learning.map(r=>r.stage_order);
 let o=data.o;
 const objectives=rows.objectives;
 if(Array.isArray(authored.o)&&ordered(objectives,"objective_order")&&objectives.length===authored.o.length&&objectives.every(r=>r.source_path===path&&r.objective_text.trim()&&!r.status.includes("protected"))){
   o=objectives.map(r=>r.objective_text);report.objectives=objectives.map(r=>r.objective_order);
 }else report.held.push("Objective identity or layout requires reconciliation");
 return {data:{...data,o,c},report};
}
