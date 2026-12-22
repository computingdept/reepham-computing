/* Use existing registered objective identities, never change layout. */
import {parseCurriculumCsv} from "./curriculum-csv.mjs";
const root="/data/database/",selector="#overview .objectives li,#overview ul.objectives > li";
const norm=s=>String(s??"").replace(/\s+/g," ").trim(),need=(ok,msg)=>{if(!ok)throw Error(msg);};
// Four verified assessment-specific overview layouts use an unclassed list.
const assessmentOverviewSelectors=Object.freeze({
 "214":"#overview .lesson-grid13 > .lesson-pane13:first-child > strong + ul > li",
 "215":"#overview .lesson-grid13 > .lesson-pane13:first-child > strong + ul > li",
 "250":"#overview .h13-grid > .h13-pane:first-child > strong + ul > li",
 "280":"#overview .h13-grid > .h13-pane:first-child > strong + ul > li"
});
const nodes=(doc,id)=>[...doc.querySelectorAll(assessmentOverviewSelectors[id]&&doc.getElementById("overview")?.dataset.legacyObjectivesShared!=="true"?assessmentOverviewSelectors[id]:selector)];

// Match unchanged authoring evidence to the immutable captured baseline.
// This permits later database edits without requiring the capture-era HTML
// blob to be the current authoring blob. The current HTML SHA remains checked.
const captureFingerprint=values=>{
 let h=14695981039346656037n;
 for(const ch of JSON.stringify(values)){
  h^=BigInt(ch.codePointAt(0));h=BigInt.asUintN(64,h*1099511628211n);
 }
 return h.toString(16).padStart(16,"0");
};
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
 const original=new DOMParser().parseFromString(new TextDecoder().decode(bytes),"text/html"),baseline=nodes(original,id),live=nodes(doc,id);
 const rows=parseCurriculumCsv(await csvResponse.text(),["course","lesson_id","objective_order","objective_text","source_path"]).filter(r=>r.course==="H446"&&r.lesson_id===id);
 need(new Set(rows.map(r=>r.objective_order)).size===rows.length,"Duplicate objective identity");
 need(rows.length===baseline.length&&live.length===baseline.length,"Objective layout changed");
 const connected=[],retained=[],edits=[];
 const assessmentOverview=Object.hasOwn(assessmentOverviewSelectors,id);
 // Preserve exact list identity and protect any changed runtime assessment.
 // These additional slots are not added to the historical compressed register.
 if(assessmentOverview){
  need(register[id][0].length===0&&rows.length===3&&baseline.length===3&&live.length===3,"Assessment objective layout changed");
  need(baseline.every((n,i)=>!n.children.length&&norm(n.textContent)&&rows.some(r=>r.objective_order===String(i+1)&&r.source_path===path.slice(1)))&&live.every((n,i)=>norm(n.textContent)===norm(baseline[i].textContent)),"Assessment objective identity changed");
 }
 const objectiveOrders=assessmentOverview?[1,2,3]:register[id][0];
 for(const order of objectiveOrders){
  const source=rows.find(r=>r.objective_order===String(order)),authored=baseline[order-1],target=live[order-1];
  need(source&&source.source_path===path.slice(1)&&norm(source.objective_text)&&authored&&target&&authored.children.length===0,"Invalid registered objective "+order);
  const generated=[...target.children].every(c=>c.matches('mark[data-rhsc-page-generated="true"].rhsc-shared-keyword')&&!c.children.length);
  if(!generated||norm(target.textContent)!==norm(authored.textContent)){retained.push({order,reason:"Existing runtime presentation boundary"});continue;}
  connected.push(order);
  if(norm(source.objective_text)!==norm(target.textContent))edits.push(()=>{target.textContent=source.objective_text;});
 }

 // Connect the remaining objective slots only when their independently
 // frozen source text matches the authored list and current presentation.
 // Inline formatting remains untouched except a single matched text node.
 const additionalObjectives={connected:[],retained:[],changed:0};
 for(const source of rows.filter(r=>!objectiveOrders.includes(Number(r.objective_order)))){
  const order=Number(source.objective_order),authored=baseline[order-1],target=live[order-1],changes=[];
  try{
   need(Number.isInteger(order)&&order>0&&source.source_path===path.slice(1)&&authored&&target&&norm(source.objective_text),"Objective owner not verified");
   const originalText=norm(authored.textContent);
   need(originalText&&originalText===norm(target.textContent),"Objective runtime identity changed");
   need(provenance.capture_evidence?.objectives?.[id+":"+order]===captureFingerprint([source.source_path,source.source_blob_sha,originalText]),"Frozen objective capture differs");
   const passive=n=>[...n.querySelectorAll("*")].every(c=>c.matches("strong,b,em,i,span,mark,small,code")&&[...c.attributes].every(a=>!/^on|^role$|^tabindex$|^contenteditable$/i.test(a.name)));
   need(passive(authored)&&passive(target),"Specialist objective markup retained");
   const chunks=n=>{const w=n.ownerDocument.createTreeWalker(n,4),out=[];for(let x=w.nextNode();x;x=w.nextNode())if(norm(x.textContent))out.push(x);return out;};
   const a=chunks(authored),b=chunks(target);
   need(a.length===b.length&&a.length&&a.every((n,i)=>n.textContent===b[i].textContent),"Objective inline text identity changed");
   const value=norm(source.objective_text);
   if(value!==originalText){
    if(a.length===1){
     need(!b[0].parentElement.closest("code"),"Code objective retained");
     changes.push(()=>{b[0].textContent=source.objective_text;});
    }else{
     const full=a.map(n=>n.textContent).join(""),matches=[];
     for(let i=0;i<a.length;i++){
      if(a[i].parentElement.closest("code"))continue;
      const prefix=a.slice(0,i).map(n=>n.textContent).join(""),suffix=a.slice(i+1).map(n=>n.textContent).join("");
      if(value.startsWith(prefix)&&value.endsWith(suffix)&&value.length>prefix.length+suffix.length){
       const replacement=value.slice(prefix.length,value.length-suffix.length);
       if(replacement!==a[i].textContent)matches.push({i,replacement});
      }
     }
     need(norm(full)===originalText&&matches.length===1,"Multi-node objective rewrite retained");
     const {i,replacement}=matches[0];changes.push(()=>{b[i].textContent=replacement;});
    }
   }
   additionalObjectives.connected.push(order);additionalObjectives.changed+=changes.length;edits.push(...changes);
  }catch(e){additionalObjectives.retained.push({order,reason:String(e.message)});}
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

  // Legacy vocabulary uses a term/definition card in authored HTML. The
  // shared lesson engine can turn it into a generated recall card and
  // introduction. Connect those exact existing nodes without rebuilding them.
  const legacyReport=extra.vocabulary_legacy={connected:[],retained:[],changed:0};
  for(const r of tables.vocabulary.filter(r=>r.status==="extracted"&&!r.retrieval_prompt&&!register[id][1].includes(Number(r.term_order)))){
   const changes=[],order=Number(r.term_order);
   try{
    const term=norm(r.term),value=r.definition;
    need(r.source_path===path.slice(1)&&Number.isInteger(order)&&order>0&&term&&norm(value),"Legacy vocabulary identity");
    const unique=(nodes,predicate)=>{const hits=nodes.filter(predicate);need(hits.length===1,"Legacy vocabulary term not unique");return hits[0];};
    const oldCard=unique(a.review,n=>norm(n.querySelector(":scope > h2")?.textContent)===term);
    const def=oldCard.querySelector(":scope > p");
    const oldChip=unique(a.chips,n=>norm(n.textContent)===term);
    need(plain(def)&&norm(oldChip.getAttribute("data-definition"))===norm(def.textContent),"Legacy authored definition mismatch");
    const expected=norm(def.textContent);
    const target=unique(b.review,n=>norm(n.querySelector(".vocab-answer-value,:scope > h2")?.textContent)===term);
    const recall=target.querySelector(".vocab-question,:scope > p");
    safeText(def,recall,value,expected,changes);
    const chip=unique(b.chips,n=>norm(n.textContent)===term);
    need(norm(chip.getAttribute("data-definition"))===expected,"Legacy runtime chip mismatch");
    if(norm(value)!==expected){
     changes.push(()=>chip.setAttribute("data-definition",value));
     if(chip.hasAttribute("aria-label")){
      need(norm(chip.getAttribute("aria-label"))===term+": "+expected,"Legacy aria definition mismatch");
      changes.push(()=>chip.setAttribute("aria-label",term+": "+value));
     }
    }
    // Some assessment routes intentionally retain the two-pane screen.
    // Only update the generated introduction if it already exists.
    if(b.intro.length){
     const intro=unique(b.intro,n=>norm(n.querySelector("h2")?.textContent)===term);
     safeText(def,intro.querySelector("[data-objective-vocab-definition] p"),value,expected,changes);
    }
    legacyReport.connected.push(order);legacyReport.changed+=changes.length;edits.push(...changes);
   }catch(e){legacyReport.retained.push({order,reason:String(e.message)});}
  }

  // Match remaining standard vocabulary cards by unique term rather than
  // requiring every card to be in the historical positional register.
  // A definition may be wrapped by passive inline markup; update its sole
  // text leaf rather than replacing the wrapper. Never split rich phrases.
  const singleLeaf=n=>{
   if(!n)return null;
   let leaf=n;
   while(leaf.children.length){
    if(leaf.children.length!==1||[...leaf.childNodes].some(x=>x.nodeType===3&&x.textContent.trim()))return null;
    leaf=leaf.firstElementChild;
    if(!leaf.matches("strong,b,em,i,span,mark,small")||[...leaf.attributes].some(a=>/^on|^role$|^tabindex$|^contenteditable$/i.test(a.name)))return null;
   }
   return leaf.childNodes.length===1&&leaf.firstChild.nodeType===3?leaf.firstChild:null;
  };
  const preserveText=(old,target,value,changes)=>{
   need(old&&target&&norm(value)&&norm(old.textContent)===norm(target.textContent),"Existing text identity changed");
   if(!old.children.length)return safeText(old,target,value,old.textContent,changes);
   const a=singleLeaf(old),b=singleLeaf(target);
   need(a&&b&&a.parentElement.tagName===b.parentElement.tagName,"Rich text spans require review");
   if(norm(value)!==norm(old.textContent))changes.push(()=>{b.textContent=value;});
  };
  const uniqueMatch=(nodes,predicate,message)=>{const hits=nodes.filter(predicate);need(hits.length===1,message);return hits[0];};
  const standardReport=extra.vocabulary_standard={connected:[],retained:[],changed:0};
  for(const r of tables.vocabulary.filter(r=>r.retrieval_prompt&&!register[id][1].includes(Number(r.term_order)))){
   const changes=[],order=Number(r.term_order);
   try{
    const term=norm(r.term);
    // The full-course baseline showed deliberately different definition and
    // recall wording on these two review lessons. Retain the original until
    // those source fields have been reconciled by the teacher.
    need(!["024","035"].includes(id),"Review lesson vocabulary source wording differs");
    need(r.source_path===path.slice(1)&&/^[a-f0-9]{40}$/.test(r.source_blob_sha||"")&&term&&Number.isInteger(order)&&order>0,"Standard vocabulary source identity");
    need(tables.vocabulary.filter(x=>norm(x.term)===term).length===1,"Duplicate vocabulary term");
    const chipMatch=n=>norm(n.textContent)===term;
    const introMatch=n=>norm(n.querySelector("h2")?.textContent)===term;
    const recallMatch=n=>norm(n.querySelector(".vocab-answer-value")?.textContent)===term;
    const oldChip=uniqueMatch(a.chips,chipMatch,"Original chip not unique"),chip=uniqueMatch(b.chips,chipMatch,"Runtime chip not unique");
    const oldIntro=uniqueMatch(a.intro,introMatch,"Original introduction not unique"),intro=uniqueMatch(b.intro,introMatch,"Runtime introduction not unique");
    const oldRecall=uniqueMatch(a.review,recallMatch,"Original recall not unique"),recall=uniqueMatch(b.review,recallMatch,"Runtime recall not unique");
    const definition=oldIntro.querySelector("[data-objective-vocab-definition] p"),expected=norm(definition?.textContent);
    need(expected&&norm(oldChip.getAttribute("data-definition"))===expected&&norm(chip.getAttribute("data-definition"))===expected,"Definition attribute identity changed");
    need(provenance.capture_evidence?.vocabulary?.[id+":"+order]===captureFingerprint([r.source_path,r.source_blob_sha,term,expected,norm(oldRecall.querySelector(".vocab-question")?.textContent)]),"Frozen vocabulary capture differs from authored wording");
    preserveText(definition,intro.querySelector("[data-objective-vocab-definition] p"),r.definition,changes);
    preserveText(oldRecall.querySelector(".vocab-question"),recall.querySelector(".vocab-question"),r.retrieval_prompt,changes);
    for(const [attr,old,value] of [["data-definition",expected,r.definition],["aria-label",term+": "+expected,term+": "+r.definition]]){
     if(attr==="aria-label"&&!oldChip.hasAttribute(attr)&&!chip.hasAttribute(attr))continue;
     need(norm(oldChip.getAttribute(attr))===old&&norm(chip.getAttribute(attr))===old,"Vocabulary attribute identity changed");
     if(norm(value)!==old)changes.push(()=>chip.setAttribute(attr,value));
    }
    standardReport.connected.push(order);standardReport.changed+=changes.length;edits.push(...changes);
   }catch(e){standardReport.retained.push({order,reason:String(e.message)});}
  }

  // Some later terminology is present in recall but not in the older
  // overview. Do not infer an equivalent term or insert a new card.
  // Connect the independently verified recall field and explicitly retain
  // the missing overview relationship for teacher reconciliation.
  const recallReport=extra.vocabulary_recall_only={connected:[],retained:[],changed:0};
  const reviewOverview=extra.vocabulary_review_overview={connected:[],retained:[],changed:0};
  for(const r of tables.vocabulary.filter(r=>r.retrieval_prompt&&!register[id][1].includes(Number(r.term_order))&&!standardReport.connected.includes(Number(r.term_order)))){
   const order=Number(r.term_order),changes=[];
   try{
    // Review lessons 024/035 retain their distinct overview wording. Their
    // recall prompts have independent frozen capture evidence and use the
    // same exact term, authored source and rendered text identity checks.
    const term=norm(r.term);
    need(r.source_path===path.slice(1)&&term&&Number.isInteger(order)&&order>0&&tables.vocabulary.filter(x=>norm(x.term)===term).length===1,"Recall source identity");
    const match=n=>norm(n.querySelector(".vocab-answer-value")?.textContent)===term;
    const old=uniqueMatch(a.review,match,"Original recall term not unique"),target=uniqueMatch(b.review,match,"Runtime recall term not unique");
    const oldPrompt=old.querySelector(".vocab-question"),prompt=target.querySelector(".vocab-question");
    need(provenance.capture_evidence?.vocabulary_recall?.[id+":"+order]===captureFingerprint([r.source_path,r.source_blob_sha,term,norm(oldPrompt?.textContent)]),"Frozen recall wording differs");
    preserveText(oldPrompt,prompt,r.retrieval_prompt,changes);
    recallReport.connected.push({order,overview_state:"unresolved",reason:standardReport.retained.find(x=>x.order===order)?.reason||"Overview relationship unverified"});
    recallReport.changed+=changes.length;edits.push(...changes);
    // Review overview uses the independently frozen retrieval prompt, not
    // the distinct answer note stored in definition. Retain both authored roles.
    if(["024","035"].includes(id)){
     const overviewChanges=[];
     try{
      const expected=norm(oldPrompt.textContent),matchChip=n=>norm(n.textContent)===term,matchIntro=n=>norm(n.querySelector("h2")?.textContent)===term;
      const oldChip=uniqueMatch(a.chips,matchChip,"Review chip not unique"),chip=uniqueMatch(b.chips,matchChip,"Review runtime chip not unique");
      const oldIntro=uniqueMatch(a.intro,matchIntro,"Review introduction not unique"),intro=uniqueMatch(b.intro,matchIntro,"Review runtime introduction not unique");
      const definition=oldIntro.querySelector("[data-objective-vocab-definition] p");
      need(norm(definition?.textContent)===expected,"Review overview differs from frozen recall prompt");
      preserveText(definition,intro.querySelector("[data-objective-vocab-definition] p"),r.retrieval_prompt,overviewChanges);
      for(const [attr,base,value] of [["data-definition",expected,r.retrieval_prompt],["aria-label",term+": "+expected,term+": "+r.retrieval_prompt]]){
       need(norm(oldChip.getAttribute(attr))===base&&norm(chip.getAttribute(attr))===base,"Review overview attribute identity changed");
       if(norm(value)!==base)overviewChanges.push(()=>chip.setAttribute(attr,value));
      }
      reviewOverview.connected.push({order,field:"retrieval_prompt"});
      reviewOverview.changed+=overviewChanges.length;edits.push(...overviewChanges);
     }catch(e){reviewOverview.retained.push({order,reason:String(e.message)});}
    }
   }catch(e){recallReport.retained.push({order,reason:String(e.message)});}
  }
  const ap=q(original,"#new-learning p"),bp=q(doc,"#new-learning p");
  for(const [order,i] of register[id][2]){
   const changes=[];
   try{
    const r=tables.new_learning.find(r=>r.stage_order===String(order)),n=ap[i];
    need(r&&r.source_path===path.slice(1),"Knowledge layout or source changed");
    let target=bp[i];
    if(ap.length!==bp.length){
     // Reuse the frozen original paragraph placement, but locate its
     // unique matching stage when runtime adds unrelated paragraphs.
     const owner=n?.closest(".nl-stage")||n?.closest("article");
     const title=norm(r.stage_title);
     const find=d=>q(d,"#new-learning h2").filter(h=>norm(h.textContent)===title);
     const ah=find(original),bh=find(doc);
     need(owner&&ah.length===1&&bh.length===1&&owner.contains(ah[0]),"Knowledge layout or source changed");
     const liveOwner=bh[0].closest(".nl-stage")||bh[0].closest("article");
     need(liveOwner&&liveOwner.matches(owner.classList.contains("nl-stage")?".nl-stage":"article"),"Knowledge owner differs");
     const a=q(owner,"p"),b=q(liveOwner,"p"),position=a.indexOf(n);
     need(position>=0&&a.length===b.length&&a.every((x,j)=>x.outerHTML===b[j].outerHTML),"Knowledge paragraph identity changed");
     target=b[position];
    }
    for(const p of [n,target]){
     const stage=p?.closest(".nl-stage")||p?.closest("article");
     need(stage&&q(stage,"h2").some(h=>norm(h.textContent)===norm(r.stage_title)),"Knowledge stage identity changed");
    }
    safeText(n,target,r.teaching_text,n?.textContent,changes);
    extra.new_learning.connected.push(order);extra.new_learning.changed+=changes.length;edits.push(...changes);
   }catch(e){extra.new_learning.retained.push({order,reason:String(e.message)});}
  }

  // Additional knowledge stages with one uniquely identifiable prose block.
  // Keep multi-part/code/visual-only explanations in their authored format.
  const knowledgeReport=extra.new_learning_standard={connected:[],retained:[],changed:0};
  for(const r of tables.new_learning.filter(r=>!register[id][2].some(([order])=>order===Number(r.stage_order)))){
   const changes=[],order=Number(r.stage_order);
   try{
    const title=norm(r.stage_title);
    need(r.source_path===path.slice(1)&&/^[a-f0-9]{40}$/.test(r.source_blob_sha||"")&&title&&norm(r.teaching_text)&&r.source_kind==="static_html"&&r.status==="source_extracted_audit_pending","Specialist or empty knowledge source");
    need(tables.new_learning.filter(x=>norm(x.stage_title)===title).length===1,"Duplicate knowledge stage title");
    const stageOf=d=>{
     const headings=q(d,"#new-learning h2").filter(n=>norm(n.textContent)===title);
     need(headings.length===1,"Knowledge stage heading not unique");
     const h=headings[0],stage=h.closest(".nl-stage")||h.closest("article");
     need(stage&&q(stage,"h2").length===1,"Knowledge stage boundary uncertain");
     const ps=q(stage,"p");
     need(ps.length===1&&!ps[0].closest("svg,table,pre,code")&&!stage.querySelector("pre,table,iframe,canvas,button,input,.nl-key,.nl-reference-note"),"Composite knowledge stage retained");
     return {stage,p:ps[0]};
    };
    const a=stageOf(original),b=stageOf(doc);
    // Reject stage content outside the one prose block except the fixed
    // heading, navigation labels and visual nodes. Those stay untouched.
    const residue=n=>{
     const copy=n.cloneNode(true);
     copy.querySelectorAll("h2,p,.phase-tag,.nl-stage-label,.nl-stage-count,svg,img").forEach(c=>c.remove());
     return norm(copy.textContent);
    };
    need(!residue(a.stage)&&!residue(b.stage),"Additional teaching text retained");
    need(!register[id][2].some(([,i])=>ap[i]===a.p),"Knowledge paragraph already registered");
    need(provenance.capture_evidence?.knowledge?.[id+":"+order]===captureFingerprint([r.source_path,r.source_blob_sha,title,norm(a.p.textContent)]),"Frozen knowledge capture differs from authored wording");
    preserveText(a.p,b.p,r.teaching_text,changes);
    knowledgeReport.connected.push(order);knowledgeReport.changed+=changes.length;edits.push(...changes);
   }catch(e){knowledgeReport.retained.push({order,reason:String(e.message)});}
  }

  // A composite teaching_text field is a flattened capture, not a markup
  // template. Resolve its original stage once and permit a change within
  // exactly one prose text node, preserving the other nodes and visuals.
  // Multi-node rewrites require an explicit structured source and stay held.
  const compositeReport=extra.new_learning_composite={connected:[],retained:[],changed:0};
  const omitText="h1,h2,h3,.phase-tag,.nl-stage-label,.nl-stage-count,svg,pre,table,img,iframe,canvas,button,input,script,style,video,audio,object,embed";
  const stageChunks=stage=>{
   const walker=stage.ownerDocument.createTreeWalker(stage,4),chunks=[];
   for(let n=walker.nextNode();n;n=walker.nextNode()){
    if(!norm(n.textContent)||n.parentElement.closest(omitText))continue;
    const editable=!n.parentElement.closest("code,a,[contenteditable],[role=button],[tabindex],[onclick],[onkeydown]");
    chunks.push({node:n,value:norm(n.textContent),editable,tag:n.parentElement.tagName});
   }
   return chunks;
  };
  for(const r of tables.new_learning.filter(r=>!register[id][2].some(([o])=>o===Number(r.stage_order))&&!knowledgeReport.connected.includes(Number(r.stage_order)))){
   const order=Number(r.stage_order),changes=[];
   try{
    const title=norm(r.stage_title);
    need(r.source_path===path.slice(1)&&/^[a-f0-9]{40}$/.test(r.source_blob_sha||"")&&title&&norm(r.teaching_text)&&r.source_kind==="static_html"&&r.status==="source_extracted_audit_pending","Specialist or stale knowledge source");
    need(tables.new_learning.filter(x=>norm(x.stage_title)===title).length===1,"Duplicate knowledge heading");
    const stageOf=d=>{
     const hs=q(d,"#new-learning h2").filter(n=>norm(n.textContent)===title);
     need(hs.length===1,"Knowledge heading identity changed");
     const h=hs[0],stage=h.closest(".nl-stage")||h.closest("article")||h.closest(".lesson-pane13,.h13-pane,.model-card,.nl-reference,.nl-explanation");
     need(stage&&q(stage,"h2").length===1&&!stage.querySelector("iframe,canvas,button,input,[contenteditable]"),"Specialist stage boundary retained");
     return stage;
    };
    const before=stageOf(original),after=stageOf(doc);
    need(!register[id][2].some(([,i])=>ap[i]&&before.contains(ap[i])),"Already registered paragraph");
    const a=stageChunks(before),b=stageChunks(after);
    need(a.length>=1&&a.length===b.length&&a.every((x,i)=>x.value===b[i].value&&x.tag===b[i].tag&&x.editable===b[i].editable),"Composite runtime text identity changed");
    const base=a.map(x=>x.value).join(" "),value=norm(r.teaching_text);
    need(provenance.capture_evidence?.knowledge?.[id+":"+order]===captureFingerprint([r.source_path,r.source_blob_sha,title,base]),"Frozen composite capture differs from authored wording");
    // Capture joins stripped text nodes with spaces, including inline
    // formatting. Do not guess other serialization formats.
    if(base!==value){
     const matches=[];
     for(let i=0;i<a.length;i++){
      if(!a[i].editable)continue;
      const prefix=a.slice(0,i).map(x=>x.value).join(" ")+(i?" ":""),suffix=(i<a.length-1?" ":"")+a.slice(i+1).map(x=>x.value).join(" ");
      if(!value.startsWith(prefix)||!value.endsWith(suffix)||value.length<=prefix.length+suffix.length)continue;
      const replacement=value.slice(prefix.length,value.length-suffix.length);
      if(replacement!==a[i].value&&norm(replacement)===replacement)matches.push({i,replacement});
     }
     need(matches.length===1,"Multi-node or ambiguous composite edit retained");
     const {i,replacement}=matches[0],target=b[i].node;
     const leading=target.textContent.match(/^\s*/)[0],trailing=target.textContent.match(/\s*$/)[0];
     changes.push(()=>{target.textContent=leading+replacement+trailing;});
    }
    need(a[0].editable,"Composite starts with non-editable content");
    compositeReport.connected.push(order);compositeReport.changed+=changes.length;edits.push(...changes);
   }catch(e){compositeReport.retained.push({order,reason:String(e.message)});}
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

   // Additional prose in older two-pane and structured example layouts.
   // Verify the frozen full-stage capture and the original prompt before
   // projecting a single direct paragraph; never replace a table, diagram,
   // code block, label, reveal control or practice-grid answer.
   const proseReport=(extra.example_prose??={})[table]={connected:[],retained:[],changed:0};
   for(const r of source.filter(r=>r.stage_code==="[]"&&!register[id][ri].some(([e,s])=>e===Number(r.example_order)&&s===Number(r.stage_order)))){
    const example=Number(r.example_order),stage=Number(r.stage_order),key={example,stage},changes=[];
    try{
     need(r.example_kind===kind&&r.status==="rendered_review_pending"&&r.source_path===path.slice(1)&&JSON.stringify(JSON.parse(r.authoring_source_paths))===JSON.stringify([path.slice(1)])&&Number.isInteger(example)&&example>0&&Number.isInteger(stage)&&stage>0,"Specialist example retained");
     need(source.filter(x=>x.example_order===r.example_order&&x.stage_order===r.stage_order).length===1,"Duplicate example identity");
     const ae=a[example-1],be=b[example-1];
     need(a.length===b.length&&ae&&be&&!ae.matches(".skill-wedo-example")&&!be.matches(".skill-wedo-example"),"Example identity changed");
     const ast=q(ae,stageSelector),bst=q(be,stageSelector),as=ast[stage-1],bs=bst[stage-1];
     need(ast.length===bst.length&&as&&bs&&!as.querySelector("iframe,canvas,button,input,[contenteditable]"),"Specialist stage retained");
     const refOf=n=>n.querySelector(referenceSelector)||n.querySelector(".h13-grid > .h13-pane:first-child,.lesson-grid13 > .lesson-pane13:first-child");
     const ref=refOf(ae),liveRef=refOf(be);
     need(ref&&liveRef&&!ref.contains(as)&&!liveRef.contains(bs),"Example reference boundary not verified");
     const serializations=(node,labels)=>{
      const clone=node.cloneNode(true);
      clone.querySelectorAll(labels+",svg,img").forEach(n=>n.remove());
      return [...new Set([norm(clone.textContent),norm([...clone.children].map(n=>norm(n.textContent)).join(" "))])];
     };
     const refLabels=".phase-tag,.ido-example-count,.wedo-example-count";
     const refs=serializations(ref,refLabels),liveRefs=serializations(liveRef,refLabels);
     // The older reference layout captures the direct prompt nodes, excluding
     // the separately authored code/result. Full rendered reference text
     // must still match the authored reference before accepting this capture.
     const promptParts=n=>q(n,":scope > h2,:scope > p,:scope > .focus-code").map(x=>norm(x.textContent));
     const rp=promptParts(ref),lp=promptParts(liveRef);
     const exactDirect=rp.length&&JSON.stringify(rp)===JSON.stringify(lp)&&[""," "].some(sep=>norm(rp.join(sep))===norm(r.prompt));
     need(JSON.stringify(refs)===JSON.stringify(liveRefs)&&(refs.includes(norm(r.prompt))||exactDirect),"Example prompt capture differs");
     const ap=q(as,":scope > p"),bp=q(bs,":scope > p"),ah=q(as,":scope > h2"),bh=q(bs,":scope > h2");
     // Keep the original plain-paragraph path; extend it only to one
     // authored rich paragraph whose full inline markup is identical.
     const rich=ap.length===1&&bp.length===1&&ap[0].children.length>0&&ap[0].outerHTML===bp[0].outerHTML&&[...ap[0].querySelectorAll("*")].every(n=>n.matches("strong,b,em,i,small,sub,sup,code,span")&&n.attributes.length===0);
     need(ap.length>0&&ap.length===bp.length&&ah.length===1&&bh.length===1&&(rich||ap.every((n,i)=>plain(n)&&(ap.length===1?[...bp[i].children].every(c=>c.matches('mark[data-rhsc-page-generated="true"].rhsc-shared-keyword')&&!c.children.length):!bp[i].children.length)&&norm(n.textContent)===norm(bp[i].textContent)))&&norm(ah[0].textContent)===norm(bh[0].textContent),"Example prose boundary not unique");
     const labels=".ido-step-label,.wedo-step-label";
     const captures=serializations(as,labels),liveCaptures=serializations(bs,labels);
     need(JSON.stringify(captures)===JSON.stringify(liveCaptures),"Example runtime stage changed");
     const proof=provenance.capture_evidence?.examples?.[[table,id,example,stage].join(":")];
     const matched=captures.filter(s=>proof===captureFingerprint([r.source_path,r.source_commit,norm(r.prompt),s]));
     need(matched.length===1,"Frozen example capture differs");
     const originalText=matched[0],value=norm(r.stage_text);
     const placements=ap.map((n,i)=>{const old=norm(n.textContent),start=originalText.indexOf(old);return {i,old,start};}).filter(({old,start})=>old&&start>=0&&originalText.indexOf(old,start+old.length)===-1);
     need(placements.length===ap.length,"Prose segment not unique");
     if(value!==originalText){
      const matches=placements.flatMap(({i,old,start})=>{
       const prefix=originalText.slice(0,start),suffix=originalText.slice(start+old.length);
       if(!value.startsWith(prefix)||!value.endsWith(suffix)||value.length<=prefix.length+suffix.length)return [];
       return [{i,old,replacement:value.slice(prefix.length,value.length-suffix.length)}];
      });
      need(matches.length===1,"Non-prose or ambiguous multiple-paragraph change retained");
      const {i,old,replacement}=matches[0];
      if(!rich)safeText(ap[i],bp[i],replacement,old,changes);
      else{
       // Change exactly one non-code text leaf; do not replace its parent,
       // strip formatting, or infer the meaning of a flattened edit.
       const leaves=n=>{const w=n.ownerDocument.createTreeWalker(n,4),out=[];for(let x=w.nextNode();x;x=w.nextNode())out.push(x);return out;};
       const a=leaves(ap[i]),b=leaves(bp[i]),matches=[];
       need(a.length===b.length&&a.every((x,j)=>x.textContent===b[j].textContent),"Rich prose leaf identity changed");
       for(let j=0;j<a.length;j++){
        const leaf=a[j];if(!norm(leaf.textContent)||leaf.parentElement.closest("code"))continue;
        const before=a.slice(0,j).map(x=>x.textContent).join(""),after=a.slice(j+1).map(x=>x.textContent).join("");
        const start=norm(before),end=norm(after);
        const lead=start&&/\s$/.test(before)?start+" ":start,tail=end&&/^\s/.test(after)?" "+end:end;
        if(!replacement.startsWith(lead)||!replacement.endsWith(tail)||replacement.length<=lead.length+tail.length)continue;
        const mid=replacement.slice(lead.length,replacement.length-tail.length);
        const value=leaf.textContent.match(/^\s*/)[0]+norm(mid)+leaf.textContent.match(/\s*$/)[0];
        if(norm(before+value+after)===replacement&&value!==leaf.textContent)matches.push({j,value});
       }
       need(matches.length===1,"Rich prose edit not unique");
       changes.push(()=>{b[matches[0].j].textContent=matches[0].value;});
      }
     }
     proseReport.connected.push(key);proseReport.changed+=changes.length;edits.push(...changes);
    }catch(e){proseReport.retained.push({...key,reason:String(e.message)});}
   }
   // Exact direct code blocks, including mixed prose/result stages. Preserve
   // all adjacent content, reveal controls, and nested code wrappers. Grids,
   // tables, diagrams, widgets and syntax-highlighted spans stay authored.
   // stage_text remains capture evidence; stage_code is the delivery field.
   // An edit affecting a result or explanation needs its own coordinated review.
   // Reuse the existing language renderer's tokenizer. Export only its
   // pure helpers; do not change the ordinary rendering or layout routines.
   const listingModule=await import(table==="i_do"?"/assets/h446-lesson/i-do.js?v=20261129-ido-code1":"/assets/h446-lesson/we-do.js?v=20261129-wedo-fit1");
   const listingAttr=table==="i_do"?"data-h446-ido-legacy-listing":"data-h446-wedo-listing";
   const renderListing=(owner,source,lang)=>{
    const rows=source.split("\n").map((_,i)=>{const row=owner.createElement("span");row.className="h446-code-line";row.dataset.line=String(i+1);return row;});
    let index=0;
    for(const token of listingModule.h446ListingTokens(source,lang))token.value.split("\n").forEach((part,i)=>{if(i)index++;if(!part)return;const span=owner.createElement("span");if(token.kind)span.className="h446-cs-"+token.kind;span.textContent=part;rows[index].append(span);});
    need(rows.map(r=>r.textContent).join("\n")===source,"Listing source changed during tokenisation");
    return rows.flatMap((row,i)=>i?[owner.createTextNode("\n"),row]:[row]);
   };
   const attrs=n=>JSON.stringify([...n.attributes].map(a=>[a.name,a.value]).sort((a,b)=>a[0].localeCompare(b[0])));
   const generatedListing=(original,live)=>{
    const lang=live.getAttribute(listingAttr);
    if(!["csharp","sql"].includes(lang))return null;
    if(original.closest(".h446-code-model,[data-interactive],[data-no-zoom],[data-flowchart-code]")||original.hasAttribute("data-addressed-code")||live.hasAttribute("data-addressed-code"))return null;
    const originalCode=original.firstElementChild,code=live.firstElementChild;
    if((originalCode&&(!originalCode.matches("code")||original.children.length!==1||originalCode.children.length))||!code?.matches("code")||live.children.length!==1||live.textContent!==original.textContent)return null;
    const allowed=new Map([[listingAttr,lang],["data-classroom-code-zoom",""],["data-classroom-zoom",""],["tabindex","0"],["role","button"],["aria-label","Enlarge programming code"]]);
    if(table==="we_do")allowed.set("data-h446-wedo-code-size",listingModule.h446ListingSize([original.textContent]));
    const expected=original.cloneNode(false);
    for(const [k,v] of allowed){if(original.hasAttribute(k)&&original.getAttribute(k)!==v)return null;expected.setAttribute(k,v);}
    if(attrs(expected)!==attrs(live))return null;
    const expectedCode=originalCode?originalCode.cloneNode(false):original.ownerDocument.createElement("code");
    expectedCode.append(...renderListing(expectedCode.ownerDocument,original.textContent,lang));
    if(expectedCode.outerHTML!==code.outerHTML)return null;
    return {lang,code};
   };
   const normalizeListings=(original,live)=>{
    const copy=live.cloneNode(true),a=q(original,"pre"),b=q(live,"pre"),c=q(copy,"pre"),listings=new Map();
    if(a.length!==b.length||b.length!==c.length)return {copy,listings};
    for(let i=0;i<a.length;i++){
     const generated=generatedListing(a[i],b[i]);
     if(generated){c[i].replaceWith(a[i].cloneNode(true));listings.set(i,generated);}
    }
    return {copy,listings};
   };
   const codeReport=(extra.structured_code??={})[table]={connected:[],retained:[],changed:0};
   for(const r of source){
    let codes;
    try{codes=JSON.parse(r.stage_code);}catch{continue;}
    if(!Array.isArray(codes)||!codes.length)continue;
    const example=Number(r.example_order),stage=Number(r.stage_order),key={example,stage};
    const changes=[];
    try{
     need(Number.isSafeInteger(example)&&example>0&&Number.isSafeInteger(stage)&&stage>0,"Invalid code stage identity");
     need(source.filter(x=>x.example_order===r.example_order&&x.stage_order===r.stage_order).length===1,"Duplicate stage identity");
     need(r.example_kind===kind&&r.status==="rendered_review_pending"&&r.source_path===path.slice(1)&&JSON.stringify(JSON.parse(r.authoring_source_paths))===JSON.stringify([path.slice(1)]),"Specialist source retained");
     need(codes.every(c=>typeof c==="string"&&c.trim())&&JSON.parse(r.stage_visuals||"[]").length===0,"Complex code/visual stage retained");
     const ae=a[example-1],be=b[example-1];
     need(a.length===b.length&&ae&&be,"Example layout changed");
     const ast=q(ae,stageSelector),bst=q(be,stageSelector),as=ast[stage-1],bs=bst[stage-1];
     need(ast.length===bst.length&&as&&bs,"Stage layout changed");
     const ref=ae.querySelector(referenceSelector),liveRef=be.querySelector(referenceSelector);
     need(ref&&liveRef,"Reference missing");
     const parts=n=>q(n,":scope > h2,:scope > p,:scope > .focus-code").map(x=>norm(x.textContent));
     const originalParts=parts(ref);
     const directReference=originalParts.length&&JSON.stringify(originalParts)===JSON.stringify(parts(liveRef))&&[""," "].some(sep=>norm(originalParts.join(sep))===norm(r.prompt));
     const referenceText=n=>{
      const clone=n.cloneNode(true);
      clone.querySelectorAll(".phase-tag,.ido-example-count,.wedo-example-count").forEach(c=>c.remove());
      return norm(clone.textContent);
     };
     const compositeReference=!ref.querySelector("iframe,button,input,script,canvas,video,audio,[contenteditable]")&&ref.outerHTML===liveRef.outerHTML&&referenceText(ref)===norm(r.prompt);
     // Compare detached copies only. The numbered page marker and screen-fit
     // controllers add these exact presentation decorations, never code text.
     const unmark=n=>{
      q(n,'mark[data-rhsc-page-generated="true"].rhsc-shared-command,mark[data-rhsc-page-generated="true"].rhsc-shared-keyword').forEach(c=>{
       if(!c.children.length)c.replaceWith(n.ownerDocument.createTextNode(c.textContent));
      });
      n.normalize();
      return n;
     };
     const passiveReference=n=>!n.querySelector("svg,img,iframe,button,input,select,textarea,script,canvas,video,audio,object,embed,a,[contenteditable],[role=button],[tabindex],[onclick],[onkeydown],[data-classroom-zoom]")&&[...n.querySelectorAll("*")].every(c=>c.matches("div,section,h2,h3,h4,p,pre,code,span,strong,b,em,i,small,ul,ol,li,br,samp,kbd,sub,sup,mark,table,caption,thead,tbody,tfoot,tr,th,td"));
     const compactReference=()=>{
      const captured=originalParts.length&&[""," "].some(sep=>norm(originalParts.join(sep))===norm(r.prompt))||referenceText(ref)===norm(r.prompt);
      if(!captured)return false;
      const expected=ref.cloneNode(true),actual=normalizeListings(ref,liveRef).copy;
      // Four previously audited static-reference illustrations. Verify the
      // entire SVG, allowing only the exact generated classroom zoom metadata.
      // Replace with matching sentinels on detached comparison copies ONLY.
      // No live diagram, code, reveal control or specialist stage is touched.
      if(table==="i_do"&&["006","023","027","030"].includes(id)){
       const before=q(expected,"svg"),after=q(actual,"svg");
       if(before.length!==1||after.length!==1)return false;
       const a=before[0],b=after[0],label=a.getAttribute("aria-label");
       if(!label||a.getAttribute("role")!=="img"||!a.matches(".lesson-concept-diagram,.model-gate-picture")||a.querySelector("script,foreignObject,a,animate,animateTransform,set,[onclick],[onkeydown],[tabindex]"))return false;
       const reconstructed=a.cloneNode(true);
       for(const [k,v] of [["role","button"],["aria-label","Enlarge "+label],["data-classroom-zoom",""],["tabindex","0"],["data-classroom-zoom-fit","screen"],["data-classroom-zoom-state","snapshot"]])reconstructed.setAttribute(k,v);
       const canonical=n=>JSON.stringify([n.namespaceURI,n.localName,[...n.attributes].map(x=>[x.name,x.value]).sort((a,b)=>a[0].localeCompare(b[0])),n.innerHTML]);
       if(canonical(reconstructed)!==canonical(b))return false;
       for(const n of [a,b]){const token=n.ownerDocument.createElement("span");token.textContent=n.textContent;n.replaceWith(token);}
      }
      if(!passiveReference(expected)||!passiveReference(actual))return false;
      const headers=q(actual,":scope > .rhs-ido-compact-header");
      if(headers.length){
       if(table!=="i_do"||headers.length!==1)return false;
       const header=headers[0],children=[...header.children];
       if(children.length!==2||!children[0].matches(".phase-tag")||!children[1].matches("h2")||norm(children[0].textContent)!=="EXAMPLE")return false;
       const heading=children[1];header.replaceWith(heading);
      }
      // These labels are presentation chrome, excluded by original capture.
      for(const n of [expected,actual]){
       q(n,":scope > .phase-tag,:scope > .ido-example-count,:scope > .wedo-example-count").forEach(c=>c.remove());
       unmark(n);
      }
      // Strict compare of every remaining authored node, including any
      // passive reference table and its contents. Only outer fit metadata
      // is ignored, as the existing direct-reference check already does.
      const x=[...expected.children],y=[...actual.children];
      return x.length===y.length&&x.every((n,i)=>n.outerHTML===y[i].outerHTML)&&norm(expected.textContent)===norm(actual.textContent);
     };
     const compact=compactReference();
     need(directReference||compositeReference||compact,"Reference identity changed");
     const stageNormalization=normalizeListings(as,bs),normalizedStage=stageNormalization.copy;
     const ah=q(as,":scope > h2"),bh=q(normalizedStage,":scope > h2"),ap=q(as,"pre"),bp=q(bs,"pre");
     const labelSelector=".ido-step-label,.wedo-step-label";
     const excluded="svg,table,iframe,button,input,select,textarea,script,canvas,video,audio,img,object,embed,a,[contenteditable],[role=button],[tabindex],[onclick],[onkeydown],[data-classroom-zoom],.practice-grid,.answer-grid,.trace-table";
     const passive=n=>!n.querySelector(excluded)&&[...n.querySelectorAll("*")].every(c=>c.matches("div,section,h2,h3,h4,p,pre,code,span,strong,b,em,i,small,ul,ol,li,br,samp,kbd,sub,sup,mark"));
     need(ah.length===1&&bh.length===1&&ap.length===codes.length&&bp.length===ap.length&&passive(as)&&passive(normalizedStage)&&plain(ah[0])&&norm(ah[0].textContent)===norm(bh[0].textContent),"Complex stage layout retained");
     const blockParts=n=>[...n.children].filter(c=>!c.matches(labelSelector));
     const originalParts2=blockParts(as),liveParts=blockParts(normalizedStage);
     need(originalParts2.length===liveParts.length&&originalParts2.every((n,i)=>unmark(n.cloneNode(true)).outerHTML===unmark(liveParts[i].cloneNode(true)).outerHTML),"Mixed stage runtime markup changed");
     const texts=originalParts2.map(n=>norm(n.textContent));
     const clone=as.cloneNode(true);clone.querySelectorAll(labelSelector).forEach(n=>n.remove());
     need([""," "].some(sep=>norm(texts.join(sep))===norm(r.stage_text))||norm(clone.textContent)===norm(r.stage_text),"Captured stage composite not exact");
     const leaf=n=>{
      if(!n.children.length)return n;
      const code=n.firstElementChild;
      return n.children.length===1&&code.matches("code")&&!code.children.length&&n.textContent===code.textContent?code:null;
     };
     for(const [i,pre] of ap.entries()){
      const old=leaf(pre),generated=stageNormalization.listings.get(i);
      if(generated){
       need(old&&generated.code.textContent===old.textContent,"Generated listing identity changed");
       const value=codes[i],originalCode=old.textContent;
       need(value===originalCode||value===originalCode.trim()||value.trim()!==originalCode.trim(),"Non-identical code whitespace retained");
       if(value!==originalCode&&value!==originalCode.trim()){
        const nodes=renderListing(generated.code.ownerDocument,value,generated.lang);
        changes.push(()=>{generated.code.replaceChildren(...nodes);if(table==="we_do")bp[i].dataset.h446WedoCodeSize=listingModule.h446ListingSize([value]);});
       }
       continue;
      }
      const target=leaf(bp[i]);
      need(old&&target&&target.tagName===old.tagName&&target.textContent===old.textContent,"Code markup or runtime identity changed");
      const originalCode=old.textContent,value=codes[i];
      need(value===originalCode||value===originalCode.trim()||value.trim()!==originalCode.trim(),"Non-identical code whitespace retained");
      if(value!==originalCode&&value!==originalCode.trim())changes.push(()=>{target.textContent=value;});
     }
     codeReport.connected.push({...key,layout:ap.every(n=>n.parentElement===as)?"direct":"nested_passive",reference:directReference?"direct":compact?"verified_compact_header":"exact_composite"});codeReport.changed+=changes.length;edits.push(...changes);
    }catch(e){codeReport.retained.push({...key,reason:String(e.message)});}
   }
  }
 }
 edits.forEach(edit=>edit());
 return {id,protected:false,connected,retained,additionalObjectives,changed:edits.length,...(core?{core:extra}:{})};
}
