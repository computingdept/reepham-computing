/* Offline visual owner reconciliation. Never rewrites SVGs, HTML, JS or renderer. */
import {readFileSync,existsSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {parseCurriculumCsv} from "./curriculum-csv.mjs";
const read=p=>readFileSync(new URL("../../"+p,import.meta.url),"utf8"),exists=p=>existsSync(new URL("../../"+p,import.meta.url)),json=p=>JSON.parse(read(p)),sha=s=>createHash("sha256").update(s).digest("hex");
const rows=parseCurriculumCsv(read("data/database/visual_assets.csv"),["asset_id","course","lesson_id","phase","asset_type","label","locator","source_path","fingerprint","fingerprint_type","example_order","stage_order","parent_widget","linked_asset"]);
const pilot=json("data/database/visual-placement-pilot.json"),byId=new Map(rows.map(r=>[r.asset_id,r])),byLocator=new Map(rows.map(r=>[[r.course,r.lesson_id,r.phase,r.locator].join("|"),r]));
const cache=new Map(),clean=s=>String(s||"").replace(/\s+/g," ").trim(),label=s=>clean((s.match(/\baria-label\s*=\s*(?:"([^"]*)"|'([^']*)')/i)||[]).slice(1).find(x=>x!==undefined));
function sources(r){
 const key=r.course+":"+r.lesson_id;if(cache.has(key))return cache.get(key);
 const out=[];
 if(r.course==="J277"){
  const n=Number(r.lesson_id),paths=n>=19?["lessons/j277/autumn2-"+r.lesson_id+".json"]:["lessons/j277/autumn1-004-008.json","lessons/j277/autumn1-009-013.json","lessons/j277/autumn1-014-018.json"];
  for(const path of paths.filter(exists)){
   const root=json(path),data=root[r.lesson_id];if(!data)continue;
   const add=(value,pointer,phase,example,stage)=>{
    if(typeof value!=="string"||!value.trimStart().startsWith("<svg"))return;
    out.push({path,pointer,phase,example,stage,label:label(value),hash:sha(value),kind:"json_svg"});
   };
   for(const [i,v] of (data.visuals||[]).entries())if(v&&typeof v==="object")add(v.approvedFlowchartSvg,[r.lesson_id,"visuals",i,"approvedFlowchartSvg"],"new-learning",0,Number.isInteger(v.focus)?v.focus+1:null);
   for(const [i,v] of (data.idoVisual?.artworkStages||[]).entries())add(v,[r.lesson_id,"idoVisual","artworkStages",i],"i-do",1,i+1);
   for(const [j,v] of (data.wVisuals||[]).entries())for(const [i,s] of (v?.artworkStages||[]).entries())add(s,[r.lesson_id,"wVisuals",j,"artworkStages",i],"we-do",j+1,i+1);
  }
 }
 // Literal SVG markup in the existing classroom file. A byte-identical
 // rendered fingerprint is strong evidence; label-only is never sufficient.
 if(exists(r.source_path)){
  const html=read(r.source_path);let ordinal=0;
  for(const m of html.matchAll(/<svg\b[^>]*>[\s\S]*?<\/svg\s*>/gi)){
   const s=m[0];ordinal++;
   out.push({path:r.source_path,svg_ordinal:ordinal,byte_offset:Buffer.byteLength(html.slice(0,m.index)),label:label(s),hash:sha(s),kind:"literal_html_svg"});
  }
 }
 cache.set(key,out);return out;
}
const records=[],exceptions=[];
for(const r of rows){
 assert.equal(byId.get(r.asset_id),r,"Duplicate visual ID");
 const base={asset_id:r.asset_id,course:r.course,lesson_id:r.lesson_id,phase:r.phase,asset_type:r.asset_type,source_path:r.source_path,locator:r.locator,rendered_fingerprint:r.fingerprint,release_state:"unchanged"};
 if(r.linked_asset){
  const path=r.linked_asset.split(/[?#]/)[0].replace(/^\//,"");
  assert.ok(exists(path),"Missing existing linked visual "+path);
  records.push({...base,status:"existing_linked_file",owner:{path,linked_asset:r.linked_asset}});continue;
 }
 const parent=r.parent_widget?byLocator.get([r.course,r.lesson_id,r.phase,r.parent_widget].join("|")):null;
 const parent_ref=parent?parent.asset_id:null;
 if(!["static_svg","staged_svg","animated_svg"].includes(r.asset_type)||r.parent_widget){
  records.push({...base,status:"retain_runtime_or_structured_asset",parent_ref,owner:null});continue;
 }
 const candidates=sources(r);
 const exact=candidates.filter(c=>c.hash===r.fingerprint&&(!c.phase||c.phase===r.phase)&&(!c.example||String(c.example)===r.example_order)&&(!c.stage||r.stage_order==="0"||String(c.stage)===r.stage_order));
 const slot=candidates.filter(c=>c.kind==="json_svg"&&c.phase===r.phase&&c.label&&c.label===clean(r.label)&&(r.phase==="new-learning"?r.stage_order==="0"||String(c.stage)===r.stage_order:String(c.example)===r.example_order&&String(c.stage)===r.stage_order));
 const labelOnly=candidates.filter(c=>c.kind==="literal_html_svg"&&c.label&&c.label===clean(r.label));
 const prior=pilot.placements.find(p=>p.asset_id===r.asset_id);
 let status,owner=null,possible=[];
 if(exact.length===1){status="exact_rendered_markup_source_match";owner=exact[0];}
 else if(prior&&slot.length===1&&JSON.stringify(slot[0].pointer)===JSON.stringify(prior.owner_pointer)){status="existing_pilot_pointer_reconfirmed";owner=slot[0];}
 else if(slot.length===1){status="unique_json_label_slot_candidate";possible=slot;}
 else if(exact.length>1||slot.length>1){status="ambiguous_source_candidates";possible=exact.length>1?exact:slot;}
 else if(labelOnly.length===1){status="unique_literal_label_candidate";possible=labelOnly;}
 else{status="retain_existing_route_no_exact_owner";possible=labelOnly;}
 const ref=c=>{const {label,hash,...rest}=c;return {...rest,source_sha256:hash};};
 records.push({...base,status,owner:owner?ref(owner):null,candidate_refs:possible.map(ref)});
}
for(const p of [...pilot.placements,...pilot.runtime])if(!byId.has(p.asset_id))exceptions.push({asset_id:p.asset_id,kind:"historical_pilot_occurrence_not_in_current_capture",source:"data/database/visual-placement-pilot.json",action:"retain_pilot_and_reconcile_capture_without_guessing"});
assert.equal(records.length,4836);assert.equal(new Set(records.map(r=>r.asset_id)).size,4836);
const counts=records.reduce((a,r)=>(a[r.status]=(a[r.status]||0)+1,a),{});
const summary={counts,historicalPilotCaptureExceptions:exceptions.length,releaseChanged:false};
writeFileSync("qa-output/central-database-only/visual-owner-candidate-report.json",JSON.stringify({summary,records,exceptions},null,2)+"\n");
console.log("DATABASE_ONLY_VISUAL_OWNER_CANDIDATES "+JSON.stringify(summary));
