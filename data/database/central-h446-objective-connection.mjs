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
export async function connectH446Objectives(doc,id,fetchSource,{core=false}={}){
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
 const extra={vocabulary:{connected:[],retained:[],changed:0},new_learning:{connected:[],retained:[],changed:0}};
 if(core){
  const [v,k]=await Promise.all([get(root+"vocabulary.csv"),get(root+"new_learning.csv")]);
  const tables={
   vocabulary:parseCurriculumCsv(await v.text(),["course","lesson_id","term_order","term","definition","retrieval_prompt","source_path"]),
   new_learning:parseCurriculumCsv(await k.text(),["course","lesson_id","stage_order","stage_title","teaching_text","source_path"])
  };
  for(const [table,source] of Object.entries(tables))tables[table]=source.filter(r=>r.course==="H446"&&r.lesson_id===id);
  const q=(d,s)=>[...d.querySelectorAll(s)],plain=n=>n&&n.children.length===0&&norm(n.textContent);
  const safeText=(original,target,value,expected,changes)=>{
   need(plain(original)&&target&&norm(original.textContent)===norm(expected)&&norm(target.textContent)===norm(expected)&&norm(value),"Text identity changed");
   need([...target.children].every(c=>c.matches('mark[data-rhsc-page-generated="true"].rhsc-shared-keyword')&&!c.children.length),"Existing rich text retained");
   if(norm(value)!==norm(expected))changes.push(()=>{target.textContent=value;});
  };
  const vocabularyNodes=d=>({chips:q(d,"#overview .vocab-intro-list .vocab-tip"),intro:q(d,"#overview .objective-vocab-stage"),review:q(d,"#vocabulary .vocab-stage")});
  const a=vocabularyNodes(original),b=vocabularyNodes(doc);
  for(const order of register[id][1]){
   const changes=[];
   try{
    const r=tables.vocabulary.find(r=>r.term_order===String(order)),i=order-1;
    need(r&&r.source_path===path.slice(1),"Vocabulary source identity");
    need(Object.keys(a).every(key=>a[key].length===tables.vocabulary.length&&b[key].length===a[key].length),"Vocabulary layout changed");
    const chip=a.chips[i],target=b.chips[i],term=norm(chip?.textContent);
    need(term===norm(r.term)&&term===norm(target?.textContent)&&term===norm(a.intro[i]?.querySelector("h2")?.textContent)&&term===norm(b.intro[i]?.querySelector("h2")?.textContent)&&term===norm(a.review[i]?.querySelector(".vocab-answer-value")?.textContent)&&term===norm(b.review[i]?.querySelector(".vocab-answer-value")?.textContent),"Vocabulary term changed");
    const def=a.intro[i].querySelector("[data-objective-vocab-definition] p"),recall=a.review[i].querySelector(".vocab-question");
    safeText(def,b.intro[i].querySelector("[data-objective-vocab-definition] p"),r.definition,def?.textContent,changes);
    safeText(recall,b.review[i].querySelector(".vocab-question"),r.retrieval_prompt,recall?.textContent,changes);
    for(const [attr,expected,value] of [["data-definition",norm(def.textContent),r.definition],["aria-label",term+": "+norm(def.textContent),term+": "+r.definition]]){
     need(norm(chip.getAttribute(attr))===norm(expected)&&norm(target.getAttribute(attr))===norm(expected),"Vocabulary attribute changed");
     if(norm(value)!==norm(expected))changes.push(()=>target.setAttribute(attr,value));
    }
    extra.vocabulary.connected.push(order);extra.vocabulary.changed+=changes.length;edits.push(...changes);
   }catch(e){extra.vocabulary.retained.push({order,reason:String(e.message)});}
  }
  const ap=q(original,"#new-learning p"),bp=q(doc,"#new-learning p");
  for(const [order,i] of register[id][2]){
   const changes=[];
   try{
    const r=tables.new_learning.find(r=>r.stage_order===String(order)),n=ap[i],target=bp[i];
    need(r&&r.source_path===path.slice(1)&&ap.length===bp.length,"Knowledge layout or source changed");
    for(const p of [n,target]){
     const stage=p?.closest(".nl-stage")||p?.closest("article");
     need(stage&&q(stage,"h2").some(h=>norm(h.textContent)===norm(r.stage_title)),"Knowledge stage identity changed");
    }
    safeText(n,target,r.teaching_text,n?.textContent,changes);
    extra.new_learning.connected.push(order);extra.new_learning.changed+=changes.length;edits.push(...changes);
   }catch(e){extra.new_learning.retained.push({order,reason:String(e.message)});}
  }
  // Reuse the exact stage placements from the earlier authored audit.
  // Only the registered prose body is replaceable. Heading, code, artwork,
  // stage count and reference prompt remain in their original owner.
  const definitions=[["i_do",3,"#i-do",".ido-example",".ido-step",".ido-reference","model"],["we_do",4,"#we-do",".wedo-example",".wedo-step",".wedo-reference","guided"]];
  const stageSources=await Promise.all(definitions.map(async ([table])=>parseCurriculumCsv(await(await get(root+table+".csv")).text(),["course","lesson_id","example_order","stage_order","prompt","stage_text","stage_code","example_kind","status","authoring_source_paths"]).filter(r=>r.course==="H446"&&r.lesson_id===id)));
  for(const [di,[table,ri,phase,exampleSelector,stageSelector,referenceSelector,kind]] of definitions.entries()){
   const report=extra[table]={connected:[],retained:[],changed:0};
   const source=stageSources[di],a=q(original,phase+" "+exampleSelector),b=q(doc,phase+" "+exampleSelector);
   for(const [example,stage,space] of register[id][ri]){
    const changes=[],key={example,stage};
    try{
     const hits=source.filter(r=>r.example_order===String(example)&&r.stage_order===String(stage));
     const r=hits[0],ae=a[example-1],be=b[example-1];
     need(hits.length===1&&r.example_kind===kind&&r.status==="rendered_review_pending"&&JSON.stringify(JSON.parse(r.authoring_source_paths))===JSON.stringify([path.slice(1)])&&JSON.parse(r.stage_code).length===0,"Specialist or changed source identity");
     need(a.length===b.length&&ae&&be,"Example layout changed");
     const ast=q(ae,stageSelector),bst=q(be,stageSelector),as=ast[stage-1],bs=bst[stage-1];
     need(ast.length===bst.length&&as&&bs,"Stage layout changed");
     const ref=ae.querySelector(referenceSelector);
     need(ref,"Original example reference missing");
     const parts=q(ref,":scope > h2,:scope > p,:scope > .focus-code").map(n=>norm(n.textContent));
     need(parts.length&&[""," "].some(sep=>norm(parts.join(sep))===norm(r.prompt)),"Reference prompt identity changed");
     const ah=q(as,":scope > h2"),bh=q(bs,":scope > h2"),ap=q(as,":scope > p"),bp=q(bs,":scope > p");
     need(ah.length===1&&bh.length===1&&ap.length===1&&bp.length===1&&plain(ah[0])&&norm(ah[0].textContent)===norm(bh[0].textContent),"Stage heading or body layout changed");
     const prefix=norm(ah[0].textContent)+(space?" ":"");
     need(r.stage_text.startsWith(prefix)&&norm(r.stage_text.slice(prefix.length)),"Stage text boundary changed");
     safeText(ap[0],bp[0],r.stage_text.slice(prefix.length),ap[0].textContent,changes);
     report.connected.push(key);report.changed+=changes.length;edits.push(...changes);
    }catch(e){report.retained.push({...key,reason:String(e.message)});}
   }
  }
 }
 edits.forEach(edit=>edit());
 return {id,protected:false,connected,retained,changed:edits.length,...(core?{core:extra}:{})};
}
