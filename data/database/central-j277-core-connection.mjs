import {parseCurriculumCsv} from "./curriculum-csv.mjs";
// Existing registered row identities only; no editable curriculum copy.
const specs={
 objectives:{order:"objective_order",ref:"preview_objective_orders",field:"o",values:r=>r.objective_text},
 new_learning:{order:"stage_order",ref:"preview_knowledge_orders",field:"c",values:r=>[r.stage_title,r.teaching_text]}
};
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
async function hash(value){const bytes=new TextEncoder().encode(JSON.stringify(value));return [...new Uint8Array(await crypto.subtle.digest("SHA-256",bytes))].map(x=>x.toString(16).padStart(2,"0")).join("");}
export const coreFields={catchup:["course","lesson_id","stage_order","protected","preview_objective_orders","preview_knowledge_orders"],objectives:["course","lesson_id","objective_order","objective_text","source_path"],new_learning:["course","lesson_id","stage_order","stage_title","teaching_text","source_path"]};
export function parseCoreSources(sources){return Object.fromEntries(Object.entries(coreFields).map(([k,fields])=>[k,parseCurriculumCsv(sources[k],fields).filter(r=>r.course==="J277")]));}
function selected(tables,id,table){
 const spec=specs[table],register=tables.catchup.filter(r=>r.lesson_id===id);
 if(register.length!==5||register.some(r=>r.protected!=="no"))return null;
 const stage=register.find(r=>r.stage_order==="2");
 const refs=stage?.[spec.ref]?.split(";").filter(Boolean)||[];
 if(!refs.length||new Set(refs).size!==refs.length||refs.some(r=>!/^([1-9]\d*)$/.test(r)))return null;
 const source="lessons/j277/autumn2-"+id+".json";
 const rows=tables[table].filter(r=>r.lesson_id===id);
 const targets=refs.map(order=>rows.filter(r=>r[spec.order]===order&&r.source_path===source));
 if(targets.some(rs=>rs.length!==1))return null;
 return targets.map(rs=>({order:Number(rs[0][spec.order]),value:spec.values(rs[0])}));
}
export async function captureCore(data,tables,id){
 if(Number(id)<31||Number(id)>164||data.isAssessment)return null;
 const proof={};
 for(const [table,spec] of Object.entries(specs)){
  const rows=selected(tables,id,table),authored=data[spec.field];
  if(!rows||!Array.isArray(authored))continue;
  const orders=rows.filter(r=>r.order<=authored.length&&eq(r.value,authored[r.order-1])).map(r=>r.order);
  if(orders.length)proof[table]={authoredHash:await hash(authored),orders};
 }
 return Object.keys(proof).length?proof:null;
}
export async function projectCore(data,tables,id,proof){
 const result={expected:{},values:{},connected:{},retained:{}};
 if(!proof||data.isAssessment)return result;
 for(const [table,spec] of Object.entries(specs)){
  const record=proof[table],authored=data[spec.field],rows=selected(tables,id,table);
  if(!record||!rows||!Array.isArray(authored)||await hash(authored)!==record.authoredHash){result.retained[table]="No verified original placement";continue;}
  const updated=structuredClone(authored),orders=[];
  for(const order of record.orders){
   const row=rows.find(r=>r.order===order);
   if(!row||order>authored.length)continue;
   const value=row.value;
   if(table==="objectives"?(typeof value!=="string"||!value.trim()):(!Array.isArray(value)||value[0]!==authored[order-1][0]||!value[1]?.trim()))continue;
   updated[order-1]=value;orders.push(order);
  }
  if(orders.length){result.expected[spec.field]=structuredClone(authored);result.values[spec.field]=updated;result.connected[table]=orders;}
 }
 return result;
}
export function applyCoreProjection(data,projection){
 if(!projection)return data;
 const next={...data};
 for(const [field,value] of Object.entries(projection.values)){
  if(eq(data[field],projection.expected[field]))next[field]=value;
  else delete projection.connected[field==="o"?"objectives":"new_learning"];
 }
 return next;
}
