/* Shared read-only J277 core selector. Bulk migration is driven by reviewed
 * exact per-component placements; no second curriculum bank. */
import {parseCurriculumCsv} from "./curriculum-csv.mjs";
const require=(ok,msg)=>{if(!ok)throw Error(msg);};
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export const coreFields={
 objectives:{order:"objective_order",fields:["objective_text"],target:"o"},
 new_learning:{order:"stage_order",fields:["stage_title","teaching_text"],target:"c"},
 vocabulary:{order:"term_order",fields:["term","definition"],target:"v"}
};
export function indexCoreTables(sources){
 const tables={};
 for(const [name,spec] of Object.entries(coreFields)){
  const rows=parseCurriculumCsv(sources[name],["course","lesson_id","source_path",spec.order,...spec.fields]).filter(r=>r.course==="J277");
  const index=new Map();
  for(const row of rows){if(!index.has(row.lesson_id))index.set(row.lesson_id,[]);index.get(row.lesson_id).push(row);}
  tables[name]=index;
 }
 return tables;
}
function readField(index,id,name){
 const spec=coreFields[name],rows=(index[name].get(id)||[]).slice().sort((a,b)=>Number(a[spec.order])-Number(b[spec.order]));
 require(rows.length&&rows.every((r,i)=>r[spec.order]===String(i+1)&&spec.fields.every(f=>r[f]?.trim())),"Incomplete or non-contiguous core records");
 return {rows,orders:rows.map(r=>r[spec.order]),values:rows.map(r=>spec.fields.length===1?r[spec.fields[0]]:spec.fields.map(f=>r[f]))};
}
export function inspectCorePlacement(index,lesson,owner,route){
 const id=lesson.lesson_id,ownerPath=lesson.authoring_paths.length===1?lesson.authoring_paths[0]:null;
 const components={};
 for(const [name,spec] of Object.entries(coreFields)){
  let result={status:"review_required",reason:"unclassified"};
  if(lesson.protected)result={status:"protected",reason:"existing protected route"};
  else if(!ownerPath||!owner||!Array.isArray(owner[spec.target]))result={status:"review_required",reason:"non-JSON or missing authored field"};
  else {
   try{
    const field=readField(index,id,name);
    if(field.rows.some(r=>r.source_path!==ownerPath))result.reason="different recorded source path";
    else if(!eq(field.values,owner[spec.target]))result.reason="central and authored content differ";
    else result={status:"exact_match",owner_path:ownerPath,target:spec.target,orders:field.orders};
   }catch(e){result.reason=e.message;}
  }
  components[name]=result;
 }
 const supported=route.includes("J277Autumn2.render("+JSON.stringify(id))&&lesson.source_family==="autumn2_lesson_json";
 return {lesson_id:id,source_family:lesson.source_family,protected:lesson.protected,renderer_family:supported?"autumn2":"separate_renderer",components};
}
export function applyCorePlacement(index,lesson,placement){
 require(placement&&/^\d{3}$/.test(placement.lesson_id)&&!placement.protected,"Protected or invalid core placement");
 const next={...lesson};
 for(const [name,entry] of Object.entries(placement.components)){
  if(entry.status!=="exact_match")continue;
  const spec=coreFields[name];
  require(spec&&entry.target===spec.target,"Unknown core field");
  const field=readField(index,placement.lesson_id,name);
  require(eq(entry.orders,field.orders)&&field.rows.every(r=>r.source_path===entry.owner_path)&&Array.isArray(lesson[spec.target])&&lesson[spec.target].length===field.values.length,"Core source/shape changed");
  // Stage titles are existing visual attachment keys. Structural edits are a
  // distinct review, not an automatic text change.
  if(name==="new_learning")require(eq(field.values.map(r=>r[0]),lesson.c.map(r=>r[0])),"Teaching stage titles require visual review");
  if(name==="vocabulary")require(eq(field.values.map(r=>r[0]),lesson.v.map(r=>r[0])),"Vocabulary identity requires review");
  next[spec.target]=field.values;
 }
 return next;
}
