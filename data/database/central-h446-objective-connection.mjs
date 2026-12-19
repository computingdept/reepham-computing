/* Use existing registered objective identities, never change layout. */
import {parseCurriculumCsv} from "./curriculum-csv.mjs";
const root="/data/database/",selector="#overview .objectives li,#overview ul.objectives > li";
const norm=s=>String(s??"").replace(/\s+/g," ").trim(),need=(ok,msg)=>{if(!ok)throw Error(msg);};
const nodes=doc=>[...doc.querySelectorAll(selector)];
async function blobSha(bytes){
 const prefix=new TextEncoder().encode("blob "+bytes.byteLength+"\0"),input=new Uint8Array(prefix.length+bytes.byteLength);
 input.set(prefix);input.set(new Uint8Array(bytes),prefix.length);
 return [...new Uint8Array(await crypto.subtle.digest("SHA-1",input))].map(v=>v.toString(16).padStart(2,"0")).join("");
}
export async function connectH446Objectives(doc,id,fetchSource){
 need(/^\d{3}$/.test(id),"Invalid lesson ID");
 const get=async p=>{const r=await fetchSource(p,{cache:"no-store"});need(r.ok,"Source unavailable "+p);return r;};
 const provenance=await(await get(root+"h446-exact-placement-provenance.json")).json();
 if(!Object.hasOwn(provenance.authoring_blob_sha,id))return {id,protected:true,connected:[],retained:[]};
 const path="/lessons/h446/lesson-"+id+"/index.html";
 const [registerResponse,originalResponse,csvResponse]=await Promise.all([get(root+"h446-exact-placement-register.deflate"),get(path),get(root+"objectives.csv")]);
 const bytes=await originalResponse.arrayBuffer();
 need(await blobSha(bytes)===provenance.authoring_blob_sha[id],"Authored lesson changed");
 const register=JSON.parse(await new Response(registerResponse.body.pipeThrough(new DecompressionStream("deflate"))).text());
 need(Array.isArray(register[id]?.[0]),"Missing objective register");
 const original=new DOMParser().parseFromString(new TextDecoder().decode(bytes),"text/html"),baseline=nodes(original),live=nodes(doc);
 const rows=parseCurriculumCsv(await csvResponse.text(),["course","lesson_id","objective_order","objective_text","source_path"]).filter(r=>r.course==="H446"&&r.lesson_id===id);
 need(new Set(rows.map(r=>r.objective_order)).size===rows.length,"Duplicate objective identity");
 need(rows.length===baseline.length&&live.length===baseline.length,"Objective layout changed");
 const connected=[],retained=[],edits=[];
 for(const order of register[id][0]){
  const source=rows.find(r=>r.objective_order===String(order)),authored=baseline[order-1],target=live[order-1];
  need(source&&source.source_path===path.slice(1)&&norm(source.objective_text)&&authored&&target&&authored.children.length===0,"Invalid registered objective "+order);
  const generated=[...target.children].every(c=>c.matches('mark[data-rhsc-page-generated="true"].rhsc-shared-keyword')&&!c.children.length);
  if(!generated||norm(target.textContent)!==norm(authored.textContent)){retained.push({order,reason:"Existing runtime presentation boundary"});continue;}
  connected.push(order);
  if(norm(source.objective_text)!==norm(target.textContent))edits.push(()=>{target.textContent=source.objective_text;});
 }
 edits.forEach(edit=>edit());
 return {id,protected:false,connected,retained,changed:edits.length};
}
