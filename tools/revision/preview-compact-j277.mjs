/* School-aligned compact revision projection, teacher review only. */
import {readFileSync,writeFileSync} from "node:fs";
import {resolve} from "node:path";
import {runInNewContext} from "node:vm";
import {createHash} from "node:crypto";
import {feedbackMarkup} from "../../assets/rhs-youdo/exam-feedback-preview.mjs";
import {visualMarkingSvg} from "../../assets/rhs-youdo/visual-marking.mjs";
import {selectBandedResponse,teachingAnnotationMarkup,bandedResponseMarkup} from "../../assets/rhs-youdo/banded-response-preview.mjs";
import {unannotatedModelMarkup} from "../../assets/rhs-youdo/unannotated-model-answer.mjs";
import {parseCurriculumCsv} from "../../data/database/curriculum-csv.mjs";
export function buildCompact(read,parse,snapshot,selection){
 const selectionMap=new Map(selection.records.map(r=>[r.requirement,r]));if(selection.source_commit!==snapshot||selection.status!=="teacher_review_only"||selectionMap.size!==selection.records.length)throw Error('Selection requires review against pinned source');
 const db="data/database/",course="J277";if(!/^[0-9a-f]{40}$/.test(snapshot))throw Error("Pin source commit");
 const sections=["1.1","1.2","1.3","1.4","1.5","1.6","2.1","2.2","2.3","2.4","2.5"];
 const titles=["Systems architecture","Memory and storage","Computer networks, connections and protocols","Network security","Systems software","Ethical, legal, cultural and environmental impacts","Algorithms","Programming fundamentals","Producing robust programs","Boolean logic","Programming languages and IDEs"];
 const e=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
 const csv=(n,required)=>parse(read(db+n+".csv"),["course",...required]).filter(r=>r.course===course);
 const lessons=csv("lessons",["lesson_id","hub_title","hub_spec_ref","source_path"]),byId=new Map(lessons.map(r=>[r.lesson_id,r]));const protectedIds=new Set(JSON.parse(read(db+"j277-rollout-classification-2026-12-19.json")).records.filter(r=>r.protected).map(r=>r.lesson_id));
 const coverage=csv("j277_specification_coverage",["specification_ref","requirement_group","planned_teaching_lesson_ids","planned_retrieval_lesson_ids","status"]).filter(r=>/^[12]\.\d\.\d$/.test(r.specification_ref));
 const objectives=csv("objectives",["lesson_id","objective_order","objective_text"]),knowledge=csv("new_learning",["lesson_id","stage_order","stage_title","teaching_text","worked_text_example"]),vocab=csv("vocabulary",["lesson_id","term_order","term","definition"]),models=csv("i_do",["lesson_id","example_order","stage_order","prompt","stage_text","stage_code","reference_code"]);
 const guided=csv("we_do",["lesson_id","example_order","stage_order","prompt","stage_text","stage_code","reference_code","example_kind","reference_visuals","stage_visuals"]);
 const visualInventory=csv("visual_assets",["asset_id","lesson_id","phase","linked_asset","qa_status"]);
 const cmds=csv("command_words",["command_id","command_word","definition","status"]).filter(r=>r.status==="verified"&&r.eligible_for_blue_brush==="true");
 const bank=parse(read("data/exam-questions/j277-rhs-practice-drafts.csv"),["rhs_question_id","spec_point","marks","rhs_question_text","model_student_answer","rhs_verified_marking_rule","draft_status","visual_status","rhs_visual_layout_status","feedback_relevance_status"]);
 const usable=bank.filter(q=>q.visual_status==="not_required"&&q.rhs_visual_layout_status==="not_required"&&q.rhs_question_text.trim()&&q.model_student_answer.trim()&&q.rhs_verified_marking_rule.trim()&&/^[1-9]\d*$/.test(q.marks));
 const feedback=q=>["ocr_observation_verified","ocr_report_guidance","adapted_technique_only"].includes(q.feedback_relevance_status);
 const ref=(t,r,order)=>`<small class="ref">${e(t)}#J277:${e(r.lesson_id)}:${e(order)}</small>`;
 const code=s=>JSON.parse(s||"[]").map(x=>`<pre>${e(x)}</pre>`).join("");
 const split=s=>s.split(";").map(x=>x.trim()).filter(Boolean);
 const uniq=(rs,fn)=>{let m=new Map();for(const r of rs){const k=fn(r);if(!m.has(k))m.set(k,[]);m.get(k).push(r);}return [...m.values()];};
 const groupModels=[...uniq(models,r=>r.lesson_id+":"+r.example_order).map(rows=>({table:"i_do",rows})),...uniq(guided,r=>r.lesson_id+":"+r.example_order).filter(rows=>rows.every(r=>r.example_kind==="guided")).map(rows=>({table:"we_do",rows}))].filter(g=>g.rows.every(r=>r.prompt===g.rows[0].prompt&&r.stage_text.trim()&&r.prompt.trim()));
 const visualDependent=g=>g.rows.some(r=>JSON.parse(r.reference_visuals||"[]").length>0||JSON.parse(r.stage_visuals||"[]").length>0);
 const modelKey=g=>g.table+":"+g.rows[0].lesson_id+":"+g.rows[0].example_order;
 const meta={source_commit:snapshot,scope:"Compact J277 review draft; exact central planned-teaching selection, not certified coverage",sections:[],holds:["Exam overview: verified central paper metadata not established.","All artwork withheld until registered revision consumer approval. Conditional model text is a review aid, not approved independent material.","Candidate exam questions are teacher review only, not publication-approved.","Planned lesson associations are not individual specification-point mappings; cross-topic rows need review.","Actual class teaching dates and full semantic coverage not established.","No arbitrary page-limit truncation; print pagination untested."]};
 meta.visual_inventory={total:visualInventory.length,linked:visualInventory.filter(r=>r.linked_asset).length,linked_new_learning_or_i_do:visualInventory.filter(r=>r.linked_asset&&["new-learning","i-do"].includes(r.phase)).length,revision_embedded:0};
 const body=sections.map((s,si)=>{
  const groups=coverage.filter(r=>r.specification_ref.startsWith(s+".")), ids=[...new Set(groups.flatMap(r=>split(r.planned_teaching_lesson_ids)))];if(ids.some(id=>!byId.has(id)))throw Error("Unknown planned teaching ID");
  const included=ids.filter(id=>!protectedIds.has(id)), includedSet=new Set(included);
  const vs=uniq(vocab.filter(r=>includedSet.has(r.lesson_id)&&r.term.trim()&&r.definition.trim()),r=>JSON.stringify([r.term,r.definition]));
  const ks=uniq(knowledge.filter(r=>includedSet.has(r.lesson_id)&&r.teaching_text.trim()&&r.stage_title.trim()),r=>JSON.stringify([r.stage_title,r.teaching_text,r.worked_text_example]));
  const os=uniq(objectives.filter(r=>includedSet.has(r.lesson_id)&&r.objective_text.trim()),r=>r.objective_text);
  const selectedModels=[],used=new Set();
  const modelSelectionAudit=[];
  for(const g of groups){
   const planned=split(g.planned_teaching_lesson_ids);
   const decision=selectionMap.get(g.requirement_group);if(!decision)throw Error("Missing selection");if(!decision.model){modelSelectionAudit.push({requirement:g.requirement_group,disposition:"explicit_no_separate_model",reason:decision.reason});continue;}const chosen=groupModels.find(c=>modelKey(c)===decision.model);if(!chosen||!planned.includes(chosen.rows[0].lesson_id)||!includedSet.has(chosen.rows[0].lesson_id)||used.has(modelKey(chosen)))throw Error("Invalid selected model");
   used.add(modelKey(chosen));
   const rows=chosen.rows.slice().sort((a,b)=>Number(a.stage_order)-Number(b.stage_order)),id=rows[0].lesson_id;
   const shared=byId.get(id).hub_spec_ref!==g.specification_ref;
   const artwork=visualDependent(chosen);
   const info={requirement:g.requirement_group,table:chosen.table,lesson:id,example:rows[0].example_order,stages:rows.map(r=>r.stage_order),shared_topic_review:shared,visual_dependency:artwork,disposition:artwork?"conditional_text_review_artwork_withheld":shared?"conditional_topic_review":"text_candidate_teacher_review"};
   modelSelectionAudit.push(info);selectedModels.push({...info,rows});
  }
  const specPoints=[...new Set(groups.map(g=>g.specification_ref))];const qs=[];for(const sp of specPoints){const q=usable.filter(q=>q.spec_point===sp).sort((a,b)=>Number(a.marks)-Number(b.marks)||a.rhs_question_id.localeCompare(b.rhs_question_id));if(q.length){qs.push(q[0]);if(q[q.length-1].marks!==q[0].marks)qs.push(q[q.length-1]);}}
  const allFeedback=bank.filter(q=>specPoints.includes(q.spec_point)&&feedback(q));const mis=uniq(allFeedback.filter(q=>q.common_misconceptions?.trim()),q=>q.common_misconceptions).slice(0,3);
  const tips=uniq(allFeedback.flatMap(q=>[q.rhs_exam_technique,q.rhs_examiner_insight].filter(t=>t?.trim()).map(t=>({id:q.rhs_question_id,text:t}))),q=>q.text).slice(0,3);
  const m={section:s,requirements:groups.map(g=>({spec:g.specification_ref,group:g.requirement_group,planned:split(g.planned_teaching_lesson_ids),status:g.status})),selected_lessons:included,protected:ids.filter(id=>protectedIds.has(id)),cross_scope:included.filter(id=>!byId.get(id).hub_spec_ref.startsWith(s+".")||byId.get(id).hub_spec_ref.includes("/")||/[–—]/.test(byId.get(id).hub_spec_ref)),vocabulary:vs.map(g=>g.map(r=>r.lesson_id+":"+r.term_order)),knowledge:ks.map(g=>g.map(r=>r.lesson_id+":"+r.stage_order)),objectives:os.map(g=>g.map(r=>r.lesson_id+":"+r.objective_order)),examples:selectedModels.map(g=>({requirement:g.requirement,table:g.table,disposition:g.disposition,visual_dependency:g.visual_dependency,shared_topic_review:g.shared_topic_review,records:g.rows.map(r=>r.lesson_id+":"+r.example_order+":"+r.stage_order)})),model_selection:modelSelectionAudit,questions:qs.map(q=>q.rhs_question_id),question_holds:specPoints.filter(sp=>!qs.some(q=>q.spec_point===sp)),misconception_ids:mis.flatMap(g=>g.map(q=>q.rhs_question_id)),tip_ids:tips.flatMap(g=>g.map(q=>q.id))};meta.sections.push(m);
  const h=(t,content)=>`<h3>${t}</h3>${content||'<p class="hold">No eligible record in this first-pass selection. Review required.</p>'}`;
  const html=`<section id="S${s}"><h2>${s} ${titles[si]}</h2><p class="note">Planned teaching sources: ${included.map(id=>`<a href="https://rhsccs.org/${e(byId.get(id).source_path)}">L${id}</a>`).join(" · ")}. ${m.cross_scope.length?"Shared teaching relationships require topic-placement review.":""}</p>
  ${h("Key Vocabulary",vs.length?`<table>${vs.map(g=>`<tr><td><mark>${e(g[0].term)}</mark></td><td>${e(g[0].definition)} ${g.map(r=>ref("vocabulary",r,r.term_order)).join(" ")}</td></tr>`).join("")}</table>`:"")}
  ${h("Specification Requirements",`<ul>${groups.map(g=>`<li><strong>${e(g.specification_ref)}</strong> ${e(g.requirement_group)} <small class="ref">j277_specification_coverage.csv · ${e(g.status)}</small></li>`).join("")}</ul><details class="audit"><summary>Linked lesson objectives (teacher review)</summary><ul>${os.map(g=>`<li>${e(g[0].objective_text)} ${g.map(r=>ref("objectives",r,r.objective_order)).join(" ")}</li>`).join("")}</ul></details>`)}
  ${h("Essential Knowledge",ks.map(g=>`<p><b>${e(g[0].stage_title)}</b> — ${e(g[0].teaching_text)}${g[0].worked_text_example?" "+e(g[0].worked_text_example):""} ${g.map(r=>ref("new_learning",r,r.stage_order)).join(" ")}</p>`).join("")+'<p class="hold">Existing illustrations awaiting registered revision-use approval.</p>')}
  ${h("Worked Examples",selectedModels.map(g=>`<article class="worked"><p class="note">${g.table==="i_do"?"I Do":"We Do"} · <a href="https://rhsccs.org/${e(byId.get(g.lesson).source_path)}">Lesson ${e(g.lesson)}</a></p>${g.visual_dependency?'<p class="hold">Conditional text preview only — original artwork not embedded; independent-use suitability pending.</p>':""}${g.shared_topic_review?'<p class="hold">Shared lesson: confirm this example belongs to the requirement before release.</p>':""}<b>${e(g.rows[0].prompt)}</b>${code(g.rows[0].reference_code)}<ol>${g.rows.map(r=>`<li>${e(r.stage_text)}${code(r.stage_code)} ${ref(g.table,r,r.example_order+":"+r.stage_order)}</li>`).join("")}</ol></article>`).join(""))}
  ${h("Common Misconceptions",mis.map(g=>`<p>${e(g[0].common_misconceptions)} <small class="ref">${g.map(q=>e(q.rhs_question_id)).join(", ")}</small></p>`).join(""))}
  ${h("Exam Practice",qs.map((q,i)=>`<article class="question"><p><b>${i+1}. (${e(q.marks)} marks)</b> ${e(q.rhs_question_text)} <small class="ref">${e(q.rhs_question_id)} · ${e(q.draft_status)}</small></p></article>`).join("")+(m.question_holds.length?`<p class="hold">Question selection held: ${m.question_holds.join(", ")}.</p>`:""))}
  ${h("Model Answers and Marking Guidance",qs.map((q,i)=>`<details class="answer"><summary>${i+1}. ${e(q.marks)} marks</summary><p>${e(q.model_student_answer)}</p><p>${e(q.rhs_verified_marking_rule)}</p><small class="ref">${e(q.rhs_question_id)}</small></details>`).join(""))}
  ${h("Examiner Tips",tips.map(g=>`<p>${e(g[0].text)} <small class="ref">${g.map(q=>e(q.id)).join(", ")}</small></p>`).join(""))}</section>`;
  return html;
 });
 const style=`*{box-sizing:border-box}body{margin:0;font:15px/1.46 system-ui,sans-serif;color:#222;background:#f6f7f8}main{max-width:880px;margin:auto;background:white;padding:30px 34px;border-left:8px solid #85b9c5}h1{font-size:32px;line-height:1.2}h2{font-size:25px;border-bottom:2px solid #52899a;padding-bottom:7px;color:#245868}h3{font-size:17px;color:#244e5c;margin:19px 0 7px}p{margin:7px 0;white-space:pre-wrap}li{margin:3px 0}section{margin:30px 0}table{width:100%;border-collapse:collapse}td{border:1px solid #c9cdd0;padding:5px 8px;vertical-align:top}td:first-child{width:30%;font-weight:600}mark{background:#ffe995;color:inherit}.note,.hold{font-size:12px;color:#555}.hold{border-left:3px solid #b7a16b;padding-left:8px}.notice{background:#edf5f7;padding:12px}.ref{display:none;color:#666;font-size:10px}body.showrefs .ref{display:inline}nav{display:flex;gap:8px 16px;flex-wrap:wrap}a{color:#245868}button{padding:7px 12px;border:1px solid #b9c8cc;background:white;border-radius:4px;cursor:pointer}details{padding:5px 8px;border:1px solid #dce2e5;margin:5px 0}summary{cursor:pointer;font-weight:600}pre{background:#f0f3f5;padding:8px;white-space:pre-wrap;font:13px/1.4 monospace}article{margin-bottom:8px}.question{border-bottom:1px solid #ddd}strong{font-weight:650}@media print{body{background:white;font-size:10pt}main{padding:0;border-left:0;max-width:none}section{break-before:page}h2,h3{break-after:avoid}tr,pre{break-inside:avoid}button,nav,.audit,.ref{display:none!important}details.answer>*{display:block!important}}`;
 const header=`<p class="note">OCR J277 · Teacher review only · Source snapshot ${e(snapshot)}</p><h1>GCSE Computer Science<br>Revision guide</h1><p class="notice">Compact school-aligned structure. Existing educational records only. Selection, not publication approval. No Ireland content copied.</p><button onclick="document.body.classList.toggle('showrefs')">Show / hide source references</button>`;
 const intro=`<h2>Exam Overview</h2><p class="hold">Verified central paper metadata not established in this build.</p><h2>Exam Technique and Command Words</h2><table>${cmds.map(r=>`<tr><td>${e(r.command_word)}</td><td>${e(r.definition)} <small class="ref">${e(r.command_id)}</small></td></tr>`).join("")}</table><h2>Contents</h2><nav>${sections.map((s,i)=>`<a href="#S${s}">${s} ${titles[i]}</a>`).join("")}</nav>`;
 const wrap=content=>`<!doctype html><html lang="en-GB"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>J277 compact revision preview</title><style>${style}</style><main>${header}${content}</main></html>`;
 return {html:wrap(intro+body.join("")),sample:wrap(body[0]),meta};
}
export function createOriginalDiagramReader(read,evaluate){
 const p="lessons/j277/autumn2-rebuilt.js",source=read(p),anchor="window.J277Autumn2={render:load,renderErlPanel:newLearningErlPanel};";
 if(typeof source!=="string"||source.split(anchor).length!==2)throw Error("Original diagram renderer export changed");
 const window={};
 evaluate(read("lessons/j277/year11-diagrams.js"),window);
 evaluate(source.replace(anchor,"window.J277Autumn2={renderDiagram:diagram,upgradeVisuals:j277UpgradeVisuals};"),window);
 if(typeof window.J277Autumn2?.renderDiagram!=="function")throw Error("Original diagram renderer unavailable");
 return (spec,context)=>{
  if(context?.upgrade){if(context.lessonId!=="086"||!Number.isInteger(context.index)||context.index<0||context.index>1)throw Error("Unregistered upgrade context");const lesson=JSON.parse(read("lessons/j277/autumn2-086.json"))["086"];if(JSON.stringify(lesson.visuals[context.index])!==JSON.stringify(spec))throw Error("Original descriptor mismatch");spec=window.J277Autumn2.upgradeVisuals(lesson,"086").visuals[context.index];}
  if(!(typeof spec==="string"&&/^nl-(character-codes|unicode|bitmap-grid|colour-depth|image-size|sound-sampling|sound-rate|sound-depth|sound-size|sound-compression|shift-left|shift-right|shift-round-down|binary-overflow)$/.test(spec))&&!(spec&&typeof spec==="object"&&["binary","hex","addition"].includes(spec.y11)&&Number.isInteger(spec.focus)&&spec.focus>=0&&spec.focus<=3)&&!(context?.upgrade&&spec?.rich?.phase==="learning"&&["array","merge"].includes(spec.rich.family)))throw Error("Unregistered renderer component");
  const html=window.J277Autumn2.renderDiagram(spec);
  const svg=html?.match(/<svg\b[\s\S]*?<\/svg>/g);
  if(svg?.length!==1)throw Error("Expected one original SVG "+spec);
  return svg[0];
 };
}
export function integrateRevisionVisuals(html,read,parse,manifest,visualSnapshot,renderDiagram){
 if(manifest.course!=="J277"||manifest.source_commit!==visualSnapshot||manifest.status!=="teacher_review_only")throw Error("Visual selection must be reviewed against pinned visual source");
 const inv=parse(read("data/database/visual_assets.csv"),["course","asset_id","lesson_id","phase","example_order","stage_order","label","fingerprint"]).filter(r=>r.course==="J277"),byId=new Map(inv.map(r=>[r.asset_id,r]));
 const e=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
 const seen=new Set(),owners=new Map(),figs=new Map(),records=[],sequences=new Map();
 for(const x of manifest.records){
  const r=byId.get(x.asset_id);
  if(r?.asset_type==="staged_svg"){
   const key=x.lesson_id+":"+x.phase+":"+x.example_order;
   if(x.sequence_id!==key)throw Error("Staged SVG requires complete sequence: "+x.asset_id);
   sequences.set(key,[...(sequences.get(key)||[]),x]);
  }else if(x.sequence_id)throw Error("Nonstaged asset in sequence "+x.asset_id);
  if(r?.asset_type==="animated_svg")throw Error("Animated asset requires dedicated animation and print handling "+x.asset_id);
 }
 for(const [key,items] of sequences){
  const expected=inv.filter(r=>r.lesson_id+":"+r.phase+":"+r.example_order===key&&r.asset_type==="staged_svg").sort((a,b)=>Number(a.stage_order)-Number(b.stage_order));
  if(expected.length!==items.length||expected.some((r,i)=>Number(r.stage_order)!==i+1||!items.some(x=>x.asset_id===r.asset_id)))throw Error("Incomplete staged sequence "+key);
 }
 for(const x of manifest.records){
  const r=byId.get(x.asset_id);
  if(seen.has(x.asset_id)||!r||x.status!=="teacher_review_only"||x.proposed_consumer!=="revision"||!["new-learning","i-do","we-do"].includes(x.phase)||!/^([12]\.[1-6])$/.test(x.section)||["lesson_id","phase","example_order","stage_order","label"].some(k=>x[k]!==r[k])||r.fingerprint!==x.rendered_fingerprint)throw Error("Visual relationship changed: "+x.asset_id);
  const {path,pointer}=x.owner_ref;if(!/^lessons\/j277\/[a-z0-9-]+\.json$/.test(path)||pointer[0]!==x.lesson_id)throw Error("Invalid owner reference");
  if(!owners.has(path))owners.set(path,JSON.parse(read(path)));
  const value=pointer.reduce((v,k)=>v?.[k],owners.get(path));
  if(x.renderer_ref&&(x.renderer_ref.path!=="lessons/j277/autumn2-rebuilt.js"||JSON.stringify(value)!==JSON.stringify(x.renderer_ref.component)||typeof renderDiagram!=="function"))throw Error("Renderer relationship mismatch "+x.asset_id);
  const svg=x.renderer_ref?renderDiagram(value,x.renderer_ref.upgrade?{upgrade:true,lessonId:x.lesson_id,index:pointer[2]}:undefined):value;
  const svgLabel=svg?.match(/aria-label="([^"]*)"/)?.[1]?.replace(/&(amp|lt|gt|quot|apos|#39);/g,(_,x)=>({amp:"&",lt:"<",gt:">",quot:'"',apos:"'","#39":"'"}[x]));
  if(typeof svg!=="string"||!svg.startsWith("<svg ")||!svg.endsWith("</svg>")||svgLabel!==x.label||/<script\b|<foreignObject\b|\son[a-z]+\s*=|(?:href|src)\s*=\s*["'](?:https?:|javascript:|\/\/)/i.test(svg))throw Error("Owner markup changed: "+x.asset_id);
  const f=`<figure class="revision-visual" data-asset-id="${e(x.asset_id)}">${x.sequence_id?`<img src="data:image/svg+xml,${encodeURIComponent(svg)}" alt="${e(x.label)}">`:svg}<figcaption>${e(x.label)} <small class="ref">L${e(x.lesson_id)} · ${e(x.asset_id)}</small></figcaption></figure>`;
  const key=x.section+":"+x.phase+":"+(x.phase==="new-learning"?(x.knowledge_anchor?"anchor:"+x.knowledge_anchor:"knowledge"):x.lesson_id+":"+x.example_order);
  const target=x.sequence_id?key+":stage:"+x.stage_order:key;figs.set(target,[...(figs.get(target)||[]),f]);seen.add(x.asset_id);records.push({asset_id:x.asset_id,section:x.section,lesson_id:x.lesson_id,phase:x.phase,owner_ref:x.owner_ref,status:x.status});
 }
 for(const group of manifest.knowledge_series||[]){
  if(!group.insert_after)continue;
  const cov=parse(read("data/database/j277_specification_coverage.csv"),["course","specification_ref","planned_retrieval_lesson_ids"]).filter(r=>r.course==="J277"&&r.specification_ref.startsWith(group.section+"."));
  if(!cov.some(r=>r.planned_retrieval_lesson_ids.split(";").includes(group.lesson_id)))throw Error("Unverified retrieval relationship "+group.series_id);
  const rows=parse(read("data/database/new_learning.csv"),["course","lesson_id","stage_order","stage_title","teaching_text","worked_text_example"]).filter(r=>r.course==="J277"&&r.lesson_id===group.lesson_id).sort((a,b)=>Number(a.stage_order)-Number(b.stage_order));
  if(rows.length!==group.ordered_asset_ids.length||rows.some((r,i)=>Number(r.stage_order)!==i+1||!r.stage_title||!r.teaching_text))throw Error("Incomplete central recap "+group.series_id);
  const recap='<div class="revision-knowledge-recap"><h4>Visual recap</h4>'+rows.map(r=>'<p><b>'+e(r.stage_title)+'</b> — '+e(r.teaching_text)+(r.worked_text_example?' '+e(r.worked_text_example):'')+' <small class="ref">new_learning#J277:'+e(r.lesson_id)+':'+e(r.stage_order)+'</small></p>').join("")+'</div>';
  let count=0;
  html=html.replace(/<section id="S([^"]+)">[\s\S]*?<\/section>/g,(block,s)=>s!==group.section?block:block.replace(/<p><b>[\s\S]*?<\/p>/g,p=>{if(!p.includes("new_learning#J277:"+group.insert_after+"</small>"))return p;count++;return p+recap;}));
  if(count!==1)throw Error("Recap placement mismatch "+group.series_id);
 }
 for(const group of manifest.knowledge_series||[]){
  const owner=owners.get(group.owner_path)?.[group.lesson_id];
  if(!owner||!Array.isArray(owner.visuals)||owner.visuals.length!==group.ordered_asset_ids.length||new Set(group.ordered_asset_ids).size!==group.ordered_asset_ids.length)throw Error("Invalid knowledge series "+group.series_id);
  let previous=-1;
  const section=html.match(new RegExp('<section id="S'+group.section.replace(".","\\.")+'">([\\s\\S]*?)<\\/section>'))?.[1];
  if(!section)throw Error("Missing series topic "+group.series_id);
  for(const [index,id] of group.ordered_asset_ids.entries()){
   const record=manifest.records.find(x=>x.asset_id===id);
   if(!record||record.section!==group.section||record.lesson_id!==group.lesson_id||record.phase!=="new-learning"||record.knowledge_anchor!==(group.ordered_knowledge_anchors?.[index]??group.lesson_id+":"+(index+1))||record.owner_ref.path!==group.owner_path||record.owner_ref.pointer[2]!==index)throw Error("Incomplete knowledge series "+group.series_id);
   const position=section.indexOf("new_learning#J277:"+record.knowledge_anchor+"</small>");
   if(position<=previous)throw Error("Knowledge sequence order mismatch "+group.series_id);
   previous=position;
  }
 }
 let placed=0;
 const wrap=f=>`<div class="revision-visuals">${f.join("")}</div>`;
 html=html.replace(/<section id="S([^"]+)">[\s\S]*?<\/section>/g,(block,s)=>{
  let anchored=0;
  block=block.replace(/<p><b>[\s\S]*?<\/p>/g,paragraph=>{
   const refs=[...paragraph.matchAll(/new_learning#J277:(\d+:\d+)<\/small>/g)].map(x=>x[1]);
   const f=refs.flatMap(ref=>figs.get(s+":new-learning:anchor:"+ref)||[]);
   anchored+=f.length;return paragraph+(f.length?wrap(f):"");
  });placed+=anchored;
  const nl=figs.get(s+":new-learning:knowledge")||[];
  if(nl.length){const heading="<h3>Worked Examples</h3>";if(!block.includes(heading))throw Error("Missing knowledge placement");block=block.replace(heading,()=>wrap(nl)+heading);placed+=nl.length;}
  block=block.replace(/<article class="worked">[\s\S]*?<\/article>/g,(article)=>{
   const id=article.match(/Lesson (\d+)<\/a>/)?.[1],phase=article.includes(">I Do ·")?"i-do":"we-do";
   const ref=article.match(/(?:i_do|we_do)#J277:\d+:(\d+):\d+/)?.[1];
   const seq=sequences.get(id+":"+phase+":"+ref);
   if(seq){
    let count=0;
    article=article.replace(/<ol>([\s\S]*?)<\/ol>/,(whole,inner)=>{
     const steps=inner.replace(/<li>([\s\S]*?)<\/li>/g,(li,body)=>{
      const stage=body.match(/(?:i_do|we_do)#J277:\d+:\d+:(\d+)<\/small>/)?.[1];
      const f=figs.get(s+":"+phase+":"+id+":"+ref+":stage:"+stage)||[];
      if(f.length!==1)throw Error("Unmatched worked stage "+id+":"+stage);
      count+=f.length;return '<li class="revision-sequence-step">'+body+wrap(f)+'</li>';
     });
     return '<div class="revision-sequence"><ol>'+steps+'</ol><div class="revision-sequence-controls" hidden><button type="button" data-step="-1">Previous</button><span aria-live="polite"></span><button type="button" data-step="1">Next</button></div></div>';
    });
    if(count!==seq.length)throw Error("Sequence placement mismatch "+id);
    placed+=count;
    return article.replace("Conditional text preview only — original artwork not embedded; independent-use suitability pending.","Original staged artwork included; independent-use suitability pending.").replace("Representative original artwork included; independent-use suitability pending.","Original staged artwork included; independent-use suitability pending.");
   }
   const f=figs.get(s+":"+phase+":"+id+":"+ref)||[];if(!f.length)return article;
   placed+=f.length;
   return article.replace("Conditional text preview only — original artwork not embedded; independent-use suitability pending.","Representative original artwork included; independent-use suitability pending.").replace("</article>",()=>wrap(f)+"</article>");
  });
  if(nl.length||anchored)block=block.replace("Existing illustrations awaiting registered revision-use approval.","Selected original illustrations included for teacher review; remaining visuals awaiting review.");
  return block;
 });
 if(placed!==manifest.records.length)throw Error("Missing or duplicate visual placement: "+placed+" / "+manifest.records.length);
 html=html.replace("</style>",".revision-visuals{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:12px;margin:12px 0}.revision-visual{margin:0;padding:8px;border:1px solid #dce2e5;break-inside:avoid}.revision-visual svg{width:100%;height:auto;display:block;max-height:300px}.revision-visual figcaption{font-size:12px;line-height:1.35;color:#444;margin-top:4px}@media print{.revision-visuals{display:block}.revision-visual{max-width:155mm;margin:3mm auto}.revision-visual svg{max-height:65mm}}</style>");
 if(sequences.size){
  html=html.replace("</style>",".revision-visual img{display:block;width:100%;height:auto;max-height:300px;object-fit:contain}.revision-sequence-controls:not([hidden]){display:flex;justify-content:space-between;align-items:center;gap:8px}.revision-sequence-step[hidden]{display:none}@media print{.revision-sequence-step[hidden]{display:list-item!important}.revision-sequence-controls{display:none!important}.revision-sequence-step{break-inside:avoid}.revision-visual img{max-height:65mm}}</style>");
  html=html.replace("</body>","</body>");
  const script='<script>document.querySelectorAll(".revision-sequence").forEach(function(seq){const steps=Array.from(seq.querySelectorAll(".revision-sequence-step")),controls=seq.querySelector(".revision-sequence-controls"),prev=controls.querySelectorAll("button")[0],next=controls.querySelectorAll("button")[1],status=controls.querySelector("span");let i=0;function show(){steps.forEach((step,j)=>{step.hidden=i!==j;step.value=j+1});prev.disabled=i===0;next.disabled=i===steps.length-1;status.textContent="Stage "+(i+1)+" of "+steps.length}prev.addEventListener("click",()=>{if(i>0)i--;show()});next.addEventListener("click",()=>{if(i<steps.length-1)i++;show()});controls.hidden=false;show()});<\/script>';
  html=html.replace("</html>",()=>script+"</html>");
 }
 return {html,records,visual_source_commit:visualSnapshot};
}
export function consolidateRevisionKnowledge(html,manifest,visual,snapshot){
 if(manifest.course!=="J277"||manifest.status!=="teacher_review_only"||manifest.source_commit!==snapshot)throw Error("Consolidation requires pinned source");
 const e=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
 const anchors=new Set(visual.records.filter(x=>x.knowledge_anchor).map(x=>x.section+":"+x.knowledge_anchor));
 const titles={"1.2":"Memory and storage","2.1":"Algorithms","2.2":"Programming fundamentals","2.3":"Producing robust programs"};
 const sections=new Map([...html.matchAll(/<section id="S([^"]+)">[\s\S]*?<\/section>/g)].map(x=>[x[1],x[0]]));
 const before=html,seen=new Set(),audit=[];
 const paragraphs=(section,id)=>[...section.matchAll(/<p><b>[\s\S]*?<\/p>/g)].map(x=>x[0]).filter(p=>p.includes("new_learning#J277:"+id+"</small>"));
 for(const group of manifest.groups){
  if(!titles[group.to]||!sections.has(group.from)||!sections.has(group.to)||group.from===group.to||!group.stages.length)throw Error("Invalid consolidation group");
  const ids=group.stages.map(n=>group.lesson+":"+n),source=sections.get(group.from),dest=sections.get(group.to);
  let src=source,keep=dest,first=true;
  const target="revision-knowledge-"+group.lesson+"-"+group.stages[0];
  for(const id of ids){
   const key=group.from+":"+id;if(seen.has(key)||anchors.has(key))throw Error("Duplicate or protected visual anchor "+key);
   const a=paragraphs(src,id),b=paragraphs(keep,id);
   if(a.length!==1||b.length!==1||a[0]!==b[0]||[...a[0].matchAll(/new_learning#J277:/g)].length!==1)throw Error("Not an exact single-source duplicate "+id);
   if(first){
    keep=keep.replace(b[0],()=>b[0].replace("<p>",'<p id="'+target+'">'));
    const link='<p class="revision-crossref"><strong>Related knowledge:</strong> <a href="#'+target+'">'+e(group.label)+'</a> — see '+e(group.to+" "+titles[group.to])+'. <small class="ref">'+ids.map(x=>"new_learning#J277:"+x).join(" · ")+'</small></p>';
    src=src.replace(a[0],()=>link);first=false;
   }else src=src.replace(a[0],"");
   seen.add(key);audit.push({record:id,from:group.from,to:group.to,disposition:"exact_duplicate_replaced_by_cross_reference"});
  }
  sections.set(group.from,src);sections.set(group.to,keep);
 }
 html=html.replace(/<section id="S([^"]+)">[\s\S]*?<\/section>/g,(_,s)=>sections.get(s));
 const figures=s=>[...s.matchAll(/data-asset-id="([^"]+)"/g)].map(x=>x[1]).join("|");
 if(figures(before)!==figures(html))throw Error("Visual order changed");
 html=html.replace("</style>",".revision-crossref{font-size:14px;border-left:3px solid #85b9c5;padding-left:8px}@media print{.revision-crossref{font-size:9pt;break-inside:avoid}}</style>");
 return {html,audit};
}
export function addCompactCodeExamples(html,read,parse,manifest,snapshot){
 if(manifest.course!=="J277"||manifest.source_commit!==snapshot||manifest.status!=="teacher_review_only")throw Error("Supplemental selection requires pinned source");
 const e=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
 const rows=parse(read("data/database/i_do.csv"),["course","lesson_id","example_order","stage_order","prompt","stage_text","stage_code","reference_code","reference_visuals","stage_visuals"]).filter(r=>r.course==="J277");
 const coverage=parse(read("data/database/j277_specification_coverage.csv"),["course","specification_ref","planned_teaching_lesson_ids"]).filter(r=>r.course==="J277");
 const protectedIds=new Set(JSON.parse(read("data/database/j277-rollout-classification-2026-12-19.json")).records.filter(r=>r.protected).map(r=>r.lesson_id));
 const audit=[],seen=new Set(),blocks=new Map();
 for(const item of manifest.records){
  const match=item.model.match(/^i_do:(\d{3}):(\d+)$/);if(!match||seen.has(item.model)||item.presentation!=="final_code_with_source_step_explanations")throw Error("Invalid supplemental model");
  const [,id,example]=match;
  if(protectedIds.has(id)||!coverage.some(r=>r.specification_ref.startsWith(item.section+".")&&r.planned_teaching_lesson_ids.split(";").includes(id)))throw Error("Unverified model relationship "+id);
  const stages=rows.filter(r=>r.lesson_id===id&&r.example_order===example).sort((a,b)=>Number(a.stage_order)-Number(b.stage_order));
  if(stages.length!==4||stages.some((r,i)=>Number(r.stage_order)!==i+1||r.prompt!==stages[0].prompt||!r.prompt||JSON.parse(r.reference_visuals||"[]").length||JSON.parse(r.stage_visuals||"[]").length||JSON.parse(r.reference_code||"[]").length||JSON.parse(r.stage_code||"[]").length!==1))throw Error("Incomplete or visual-dependent model "+id);
  const final=JSON.parse(stages.at(-1).stage_code)[0];
  const flat=s=>s.replace(/\s+/g,"");
  const explanations=stages.map((r,i)=>{
   const fragment=JSON.parse(r.stage_code)[0];
   if(!final.startsWith(fragment))throw Error("Noncumulative code "+id);
   const pos=r.stage_text.indexOf("CONSTRUCT "+(i+1)+" OF "+stages.length+" · ");
   if(pos<0||flat(r.stage_text.slice(0,pos))!==flat("OCR ERL"+fragment))throw Error("Unresolved source text prefix "+id+":"+i);
   const text=r.stage_text.slice(pos).replace(/^CONSTRUCT \d+ OF \d+ · /,"");
   if(!text.trim())throw Error("Missing explanation");
   return '<li>'+e(text)+' <small class="ref">i_do#J277:'+id+':'+example+':'+r.stage_order+'</small></li>';
  });
  const htmlBlock='<article class="worked revision-code-example" data-model="'+item.model+'"><p class="note">I Do · <a href="https://rhsccs.org/lessons/j277/lesson-'+id+'/index.html">Lesson '+id+'</a></p><b>'+e(stages[0].prompt)+'</b><pre>'+e(final)+'</pre><ol>'+explanations.join("")+'</ol></article>';
  blocks.set(item.section,[...(blocks.get(item.section)||[]),htmlBlock]);seen.add(item.model);audit.push({section:item.section,model:item.model,stages:stages.map(r=>r.stage_order),code_source:"final stage",status:"teacher_review_only"});
 }
 let placed=0;
 html=html.replace(/<section id="S([^"]+)">[\s\S]*?<\/section>/g,(block,s)=>{
  const b=blocks.get(s)||[];if(!b.length)return block;
  if(!block.includes("<h3>Common Misconceptions</h3>"))throw Error("Missing example placement");
  for(const item of manifest.records.filter(x=>x.section===s)){const [,id,ex]=item.model.split(":");if(block.includes("i_do#J277:"+id+":"+ex+":"))throw Error("Duplicate selected model");}
  placed+=b.length;
  return block.replace("<h3>Common Misconceptions</h3>",()=>b.join("")+"<h3>Common Misconceptions</h3>");
 });
 if(placed!==manifest.records.length)throw Error("Missing examples");
 return {html,audit};
}
export function addCompactTraceExamples(html,read,parse,manifest,snapshot){
 if(manifest.course!=="J277"||manifest.status!=="teacher_review_only"||manifest.source_commit!==snapshot)throw Error("Trace selection requires pinned source");
 const e=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
 const rows=parse(read("data/database/i_do.csv"),["course","lesson_id","example_order","stage_order","prompt","stage_text","stage_code","reference_code","reference_visuals","stage_visuals"]).filter(r=>r.course==="J277");
 const coverage=parse(read("data/database/j277_specification_coverage.csv"),["course","specification_ref","planned_teaching_lesson_ids"]).filter(r=>r.course==="J277");
 const protectedIds=new Set(JSON.parse(read("data/database/j277-rollout-classification-2026-12-19.json")).records.filter(r=>r.protected).map(r=>r.lesson_id));
 const audit=[],seen=new Set(),blocks=new Map();
 for(const item of manifest.records){
  const match=item.model.match(/^i_do:(\d{3}):(\d+)$/);if(!match||seen.has(item.model)||item.presentation!=="standalone_text_trace")throw Error("Invalid trace model");
  const [,id,example]=match;
  if(protectedIds.has(id)||!coverage.some(r=>r.specification_ref.startsWith(item.section+".")&&r.planned_teaching_lesson_ids.split(";").includes(id)))throw Error("Unverified trace relationship "+id);
  const stages=rows.filter(r=>r.lesson_id===id&&r.example_order===example).sort((a,b)=>Number(a.stage_order)-Number(b.stage_order));
  if(stages.length!==4||item.stage_prefixes.length!==stages.length||stages.some((r,i)=>Number(r.stage_order)!==i+1||r.prompt!==stages[0].prompt||!r.prompt||!r.stage_text||JSON.parse(r.stage_code||"[]").length||JSON.parse(r.reference_code||"[]").length))throw Error("Incomplete trace "+id);
  if(!stages[0].prompt.startsWith(item.prompt_prefix))throw Error("Prompt formatting changed "+id);
  const prompt=stages[0].prompt.slice(item.prompt_prefix.length);
  if(!prompt.trim())throw Error("Missing prompt "+id);
  const stepHtml=stages.map((r,i)=>{
   const prefix=item.stage_prefixes[i];if(!prefix||!r.stage_text.startsWith(prefix)||!r.stage_text.slice(prefix.length).trim())throw Error("Stage formatting changed "+id+":"+i);
   return '<li><strong>'+e(prefix)+':</strong> '+e(r.stage_text.slice(prefix.length))+' <small class="ref">i_do#J277:'+id+':'+example+':'+r.stage_order+'</small></li>';
  }).join("");
  const visualRefs=JSON.parse(stages[0].reference_visuals||"[]");
  if(visualRefs.length!==4)throw Error("Original visual sequence changed "+id);
  const block='<article class="worked revision-trace-example" data-model="'+item.model+'"><p class="note">I Do · <a href="https://rhsccs.org/lessons/j277/lesson-'+id+'/index.html#i-do">Original Lesson '+id+' visual sequence</a></p><b>'+e(prompt)+'</b><ol>'+stepHtml+'</ol></article>';
  blocks.set(item.section,[...(blocks.get(item.section)||[]),block]);seen.add(item.model);audit.push({section:item.section,model:item.model,stages:stages.map(r=>r.stage_order),original_visuals:visualRefs.length,visual_disposition:"complete visual sequence remains in original lesson; linked, not extracted",status:"teacher_review_only"});
 }
 let placed=0;
 html=html.replace(/<section id="S([^"]+)">[\s\S]*?<\/section>/g,(block,s)=>{
  const b=blocks.get(s)||[];if(!b.length)return block;
  if(!block.includes("<h3>Common Misconceptions</h3>"))throw Error("Missing trace placement");
  for(const item of manifest.records.filter(x=>x.section===s)){const [,id,ex]=item.model.split(":");if(block.includes("i_do#J277:"+id+":"+ex+":"))throw Error("Duplicate selected trace");}
  placed+=b.length;
  return block.replace("<h3>Common Misconceptions</h3>",()=>b.join("")+"<h3>Common Misconceptions</h3>");
 });
 if(placed!==manifest.records.length)throw Error("Missing traces");
 return {html,audit};
}
export function applyRevisionExamSelection(html,read,parse,manifest,snapshot,readAsset){
 if(manifest.course!=="J277"||manifest.source_commit!==snapshot||manifest.status!=="teacher_review_only")throw Error("Exam selection requires pinned teaching source");
 const e=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
 const bank=parse(read("data/exam-questions/j277-rhs-practice-drafts.csv"),["rhs_question_id","spec_point","marks","rhs_question_text","model_student_answer","rhs_verified_marking_rule","rhs_answer_verification_status","visual_status","rhs_visual_layout_status","feedback_relevance_status"]);
 const cov=parse(read("data/database/j277_specification_coverage.csv"),["course","specification_ref"]).filter(r=>r.course==="J277"&&/^[12]\.\d\.\d$/.test(r.specification_ref));
 const byId=new Map(bank.map(q=>[q.rhs_question_id,q])),bySection=new Map(manifest.sections.map(x=>[x.section,x.question_ids])),seen=new Set(),audit=[];
 const visualById=new Map((manifest.exam_visuals||[]).map(x=>[x.id,x]));
 const figures=new Map();
 const figure=(q,role)=>{
  const entry=visualById.get(q.rhs_question_id),asset=entry?.[role],expected=q[role==="question"?"rhs_visual_question_svg":"rhs_visual_answer_svg"];
  if(!entry){if(expected)throw Error("Unregistered exam figure");return "";}
  if(!expected&&!asset)return "";
  if(!asset||expected!=="/"+asset.path||!/^assets\/j277\/exam-figures\/[a-z0-9-]+\.svg$/.test(asset.path)||!/^([0-9a-f]{40})$/.test(asset.blob)||entry.status!=="source_markup_and_answer_reviewed_render_pending"||typeof readAsset!=="function")throw Error("Invalid exam figure relationship "+q.rhs_question_id);
  const {svg,blob}=readAsset(asset.path);
  if(blob!==asset.blob||typeof svg!=="string"||!svg.trim().startsWith("<svg ")||!svg.trim().endsWith("</svg>")||/<script\b|<foreignObject\b|\son[a-z]+\s*=|(?:href|src)\s*=\s*["'](?:https?:|javascript:|\/\/)/i.test(svg))throw Error("Exam figure source changed "+asset.path);
  const key=q.rhs_question_id+":"+role;
  if(figures.has(key))throw Error("Duplicate exam figure "+key);
  figures.set(key,asset.path);
  return '<figure class="revision-exam-figure" data-exam-figure="'+e(key)+'"><img alt="'+e(q.rhs_question_id+" "+role+" figure")+'" src="data:image/svg+xml,'+encodeURIComponent(svg)+'"></figure>';
 };
 const validFeedback=q=>["ocr_observation_verified","ocr_report_guidance","adapted_technique_only"].includes(q.feedback_relevance_status);
 const uniq=(rs,key)=>[...new Map(rs.map(r=>[key(r),r])).values()];
 html=html.replace(/<section id="S([^"]+)">[\s\S]*?<\/section>/g,(block,s)=>{
  const ids=bySection.get(s);if(!ids||!ids.length)throw Error("Missing exam topic "+s);
  const specs=[...new Set(cov.filter(x=>x.specification_ref.startsWith(s+".")).map(x=>x.specification_ref))];
  const qs=ids.map(id=>{
   const q=byId.get(id);if(!q||seen.has(id)||!specs.includes(q.spec_point)||(visualById.has(id)?q.rhs_visual_layout_status!=="svg_created_qa_pending":q.visual_status!=="not_required"||q.rhs_visual_layout_status!=="not_required")||!/^verified_/.test(q.rhs_answer_verification_status)||!/^marking_verified_/.test(q.draft_status)||!q.rhs_question_text.trim()||!q.model_student_answer.trim()||!q.rhs_verified_marking_rule.trim()||!/^[1-9]\d*$/.test(q.marks)||/currently ambiguous/i.test(q.rhs_verified_marking_rule))throw Error("Ineligible exam record "+id);
   seen.add(id);return q;
  });
  const holds=specs.filter(sp=>!qs.some(q=>q.spec_point===sp));
  if(holds.some(sp=>!manifest.holds.some(x=>x.spec===sp)))throw Error("Unrecorded exam coverage hold");
  const markLabel=q=>q.marks+" mark"+(q.marks==="1"?"":"s");
  const questions=qs.map((q,i)=>'<article class="question"><p><b>'+(i+1)+'. ('+e(markLabel(q))+')</b> '+e(q.rhs_question_text)+' <small class="ref">'+e(q.rhs_question_id)+' · '+e(q.draft_status)+'</small></p>'+figure(q,'question')+'</article>').join("")+(holds.length?'<p class="hold">Question selection held: '+e(holds.join(", "))+'.</p>':"");
  const answers=qs.map((q,i)=>'<details class="answer"><summary>'+(i+1)+'. '+e(markLabel(q))+'</summary><p>'+e(q.model_student_answer)+'</p>'+figure(q,'answer')+'<p>'+e(q.rhs_verified_marking_rule)+'</p><small class="ref">'+e(q.rhs_question_id)+'</small></details>').join("");
  const feedback=uniq(qs.filter(validFeedback).flatMap(q=>[q.rhs_exam_technique,q.rhs_examiner_insight].filter(t=>t?.trim()).map(text=>({text,id:q.rhs_question_id,status:q.feedback_relevance_status}))),x=>x.text).slice(0,3);
  const tips=feedback.map(t=>'<p>'+e(t.text)+' <small class="ref">'+e(t.id)+' · '+e(t.status)+'</small></p>').join("")||'<p class="hold">No selected question-linked examiner guidance verified for this topic.</p>';
  const start=block.indexOf("<h3>Exam Practice</h3>"),end=block.lastIndexOf("</section>");if(start<0||end<start||!block.includes("<h3>Model Answers and Marking Guidance</h3>")||!block.includes("<h3>Examiner Tips</h3>"))throw Error("Unexpected exam section "+s);
  audit.push({section:s,questions:qs.map(q=>({id:q.rhs_question_id,marks:Number(q.marks),spec:q.spec_point,answer_status:q.rhs_answer_verification_status})),question_holds:holds,tip_ids:feedback.map(t=>t.id)});
  return block.slice(0,start)+"<h3>Exam Practice</h3>"+questions+'\n  <h3>Model Answers and Marking Guidance</h3>'+answers+'\n  <h3>Examiner Tips</h3>'+tips+block.slice(end);
 });
 if(audit.length!==manifest.sections.length||seen.size!==manifest.sections.reduce((n,x)=>n+x.question_ids.length,0)||figures.size!==(manifest.exam_visuals||[]).reduce((n,x)=>n+Number(!!x.question)+Number(!!x.answer),0))throw Error("Question or exam figure count mismatch");
 html=html.replace("</style>",".revision-exam-figure{margin:8px 0;break-inside:avoid}.revision-exam-figure img{display:block;width:100%;max-width:680px;height:auto;margin:auto}@media print{.revision-exam-figure img{max-width:165mm;max-height:125mm;object-fit:contain}}</style>");
 return {html,audit,exam_figures:[...figures]};
}
export function applyRevisionMarking(html,bank,manifest,points,bands,render,styles,snapshot,visuals={},readVisual){
 if(manifest.course!=="J277"||manifest.status!=="teacher_review_only"||manifest.teaching_source_commit!==snapshot)throw Error("Marking source mismatch");
 const e=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
 const byId=new Map(bank.map(r=>[r.rhs_question_id,r])),configs=new Map(manifest.records.map(x=>[x.id,x.mode])),seen=new Set(),audit=[];
 html=html.replace(/<details class="answer">[\s\S]*?<\/details>/g,block=>{
  const id=block.match(/<small class="ref">(RHS-J277-\d+)<\/small>/)?.[1],r=byId.get(id),mode=configs.get(id);
  if(!r||!mode||seen.has(id))throw Error("Unregistered marking answer "+id);
  const original='<p>'+e(r.model_student_answer)+'</p>',rule='<p>'+e(r.rhs_verified_marking_rule)+'</p>';
  if(!block.includes(original)||!block.includes(rule))throw Error("Answer content mismatch "+id);
  if(Number(!!points[id])+Number(!!bands[id])+Number(!!visuals[id])>1)throw Error("Conflicting mark schemes "+id);
  let markup,ticks=0,labels=0;
  if(mode==="point"&&points[id]){
   markup=render.feedbackMarkup(r,points[id],{includeFeedback:false});
   ticks=[...markup.matchAll(/class="rhs-award-tick"/g)].length;
   if(ticks!==Number(r.marks))throw Error("Tick count mismatch "+id);
  }else if(mode==="banded"&&bands[id]){
   render.selectBandedResponse(r,bands[id]);render.teachingAnnotationMarkup(r,bands[id]);
   markup=render.bandedResponseMarkup(r,bands[id]).replace(/^<section class="rhs-banded-response">/,'<div class="rhs-banded-response">').replace(/<\/section>$/,"</div>");
   labels=[...markup.matchAll(/data-label=/g)].length;
   if(markup.includes("rhs-award-tick")||labels!==bands[id].teaching_annotations?.labels.length)throw Error("Banded annotation mismatch "+id);
   block=block.replace(rule,"");
  }else if(mode==="visual"&&visuals[id]&&typeof readVisual==="function"){
   const cfg=visuals[id],asset=readVisual(cfg.asset_path),source='<figure class="revision-exam-figure" data-exam-figure="'+e(id+':answer')+'"><img alt="'+e(id+" answer figure")+'" src="data:image/svg+xml,'+encodeURIComponent(asset.svg)+'"></figure>';
   if(block.split(source).length!==2)throw Error("Visual answer placement changed "+id);
   const svg=render.visualMarkingSvg(r,cfg,asset);
   ticks=[...svg.matchAll(/data-rhs-visual-award="1"/g)].length;
   if(ticks!==Number(r.marks))throw Error("Visual tick count mismatch "+id);
   block=block.replace(source,()=>source.replace(encodeURIComponent(asset.svg),()=>encodeURIComponent(svg)).replace(id+" answer figure",()=>id+" marked answer figure"));
   markup=render.unannotatedModelMarkup(r);
  }else if(mode==="unannotated"&&!points[id]&&!bands[id]&&!visuals[id]){
   markup=render.unannotatedModelMarkup(r);
  }else throw Error("Marking disposition mismatch "+id);
  seen.add(id);audit.push({id,mode,ticks,labels});
  return block.replace(original,()=>markup);
 });
 if(seen.size!==manifest.records.length||configs.size!==manifest.records.length)throw Error("Marking placement mismatch");
 const css=styles.join("\n").replace(/url\('\.\.\/h446-lesson\/fonts\/Kalam-Regular\.ttf'\)/g,"url('../../../assets/h446-lesson/fonts/Kalam-Regular.ttf')");
 html=html.replace("</style>",()=>css+"\n"+".answer .rhs-feedback-model,.answer .rhs-banded-response,.answer .rhs-unannotated-model{padding:8px 0}.answer .rhs-feedback-answer,.answer .rhs-unannotated-ink{font-size:18px}.answer .rhs-feedback-code,.answer .rhs-unannotated-code{font-size:15px}.answer .rhs-band-assessment{font-size:14px}@media print{.answer .rhs-feedback-answer,.answer .rhs-unannotated-ink{font-size:11pt}.answer .rhs-feedback-code,.answer .rhs-unannotated-code{font-size:9pt}.answer .rhs-band-assessment{font-size:10pt}.rhs-award-tick,.rhs-band-teaching-target{print-color-adjust:exact;-webkit-print-color-adjust:exact}}"+ "</style>");
 return {html,audit};
}

export function applyRevisionExamOverview(html,meta,source,parse){
 const rows=parse(source,["course","component_id","title","marks","duration_minutes","weighting_percent","calculator_allowed","all_questions_compulsory","section_a_marks","section_b_marks","extended_response_marks","topic_range","assessment_note","source_url","source_version"]).filter(r=>r.course==="J277");
 const positive=v=>/^[1-9][0-9]*$/.test(v);
 if(rows.length!==2||new Set(rows.map(r=>r.component_id)).size!==rows.length||rows.some(r=>!positive(r.marks)||!positive(r.duration_minutes)||!positive(r.weighting_percent)||!["true","false"].includes(r.calculator_allowed)||!["true","false"].includes(r.all_questions_compulsory)||!r.title||!r.topic_range||!r.source_version||!/^https:\/\/www\.ocr\.org\.uk\//.test(r.source_url)||((r.section_a_marks||r.section_b_marks)&&(!positive(r.section_a_marks)||!positive(r.section_b_marks)||Number(r.section_a_marks)+Number(r.section_b_marks)!==Number(r.marks))))||rows.reduce((s,r)=>s+Number(r.weighting_percent),0)!==100)throw Error("Invalid central assessment components");
 const e=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const marker='<p class="hold">Verified central paper metadata not established in this build.</p>';
 if(html.split(marker).length!==2)throw Error("Missing unique exam overview placement");
 const body='<table><thead><tr><th>Paper and topics</th><th>Time</th><th>Marks</th><th>Weighting</th></tr></thead><tbody>'+rows.map(r=>'<tr><td><b>'+e(r.component_id)+' — '+e(r.title)+'</b> ('+e(r.topic_range)+')</td><td>'+e(r.duration_minutes)+' min</td><td>'+e(r.marks)+'</td><td>'+e(r.weighting_percent)+'%</td></tr>').join("")+'</tbody></table>'+rows.map(r=>'<p><b>'+e(r.component_id)+':</b> '+(r.calculator_allowed==="false"?"No calculator. ":"Calculator allowed. ")+(r.all_questions_compulsory==="true"?"Answer all questions. ":"")+(r.section_a_marks?'Section A: '+e(r.section_a_marks)+' marks; Section B: '+e(r.section_b_marks)+' marks. ':'')+e(r.assessment_note)+'</p>').join("")+'<p class="note">Source: <a href="'+e(rows[0].source_url)+'">OCR J277 specification</a> — '+e(rows[0].source_version)+'.</p>';
 meta.holds=meta.holds.filter(t=>t!=="Exam overview: verified central paper metadata not established.");
 meta.exam_overview={source:"data/database/assessment_components.csv",records:rows.map(r=>r.component_id),source_version:rows[0].source_version,source_blob:createHash("sha1").update("blob "+Buffer.byteLength(source)+"\0").update(source).digest("hex")};
 return html.replace(marker,()=>body);
}
const [root,html,audit,sha,visualRoot,visualSha,mode,controlFile]=process.argv.slice(2);
const refresh=mode==="--refresh-reviewed-selection";
if(mode&&!refresh)throw Error("Unknown revision source mode");
if(refresh&&(!controlFile||sha!==visualSha||resolve(root)!==resolve(visualRoot)))throw Error("Refresh requires one current source snapshot and registered review controls");
const controlPath="data/database/j277-rollout-classification-2026-12-19.json";
const gitBlob=text=>createHash("sha1").update("blob "+Buffer.byteLength(text)+"\0").update(text).digest("hex");
const controls=refresh?readFileSync(controlFile,"utf8"):null;
if(refresh&&gitBlob(controls)!=="d7ade429dbf12d38c9e4a8ff81c344ffb1e5bd95")throw Error("Reviewed lesson selection controls changed");
const teachingRead=p=>refresh&&p===controlPath?controls:readFileSync(resolve(root,p),"utf8");
const reviewOrigins={};
const bindReviewed=(manifest,name,key="source_commit",sourceSha=sha)=>{
 if(!refresh)return manifest;
 if(manifest.status!=="teacher_review_only"||!/^[0-9a-f]{40}$/.test(manifest[key]||""))throw Error("Invalid review manifest "+name);
 reviewOrigins[name]=manifest[key];
 return {...manifest,[key]:sourceSha};
};if(!root||!html||!audit||!sha||!visualRoot||!visualSha)throw Error("Usage: PINNED_TEACHING_ROOT NEW_HTML NEW_AUDIT TEACHING_COMMIT PINNED_VISUAL_ROOT VISUAL_COMMIT");const selection=bindReviewed(JSON.parse(readFileSync(new URL("./j277-compact-model-selection.json",import.meta.url),"utf8")),"model_selection");const visualSelection=bindReviewed(JSON.parse(readFileSync(new URL("./j277-central-visual-selection.json",import.meta.url),"utf8")),"visual_selection","source_commit",visualSha);const result=buildCompact(teachingRead,parseCurriculumCsv,sha,selection);const visualRead=p=>readFileSync(resolve(visualRoot,p),"utf8");const originalRenderer=visualSelection.records.some(x=>x.renderer_ref)?createOriginalDiagramReader(visualRead,(source,window)=>runInNewContext(source,{window},{timeout:2000})):undefined;const integrated=integrateRevisionVisuals(result.html,visualRead,parseCurriculumCsv,visualSelection,visualSha,originalRenderer);result.meta.visual_inventory.revision_embedded=integrated.records.length;result.meta.visual_selection={source_commit:integrated.visual_source_commit,records:integrated.records};result.meta.holds=result.meta.holds.map(t=>t.startsWith("All artwork withheld")?"Only registered revision-use SVGs embedded for teacher review; remaining artwork held.":t);const consolidation=bindReviewed(JSON.parse(readFileSync(new URL("./j277-knowledge-consolidation.json",import.meta.url),"utf8")),"knowledge_consolidation");const compact=consolidateRevisionKnowledge(integrated.html,consolidation,visualSelection,sha);result.meta.knowledge_consolidation=compact.audit;const extra=bindReviewed(JSON.parse(readFileSync(new URL("./j277-supplemental-code-models.json",import.meta.url),"utf8")),"supplemental_code");const expanded=addCompactCodeExamples(compact.html,teachingRead,parseCurriculumCsv,extra,sha);result.meta.supplemental_models=expanded.audit;const traces=bindReviewed(JSON.parse(readFileSync(new URL("./j277-supplemental-trace-models.json",import.meta.url),"utf8")),"supplemental_trace");const traced=addCompactTraceExamples(expanded.html,teachingRead,parseCurriculumCsv,traces,sha);result.meta.supplemental_trace_models=traced.audit;const examSelection=bindReviewed(JSON.parse(readFileSync(new URL("./j277-exam-selection.json",import.meta.url),"utf8")),"exam_selection");const examAssetRead=path=>{const svg=readFileSync(new URL("../../"+path,import.meta.url),"utf8");const blob=createHash("sha1").update("blob "+Buffer.byteLength(svg)+"\0").update(svg).digest("hex");return {svg,blob};};const exams=applyRevisionExamSelection(traced.html,teachingRead,parseCurriculumCsv,examSelection,sha,examAssetRead);result.meta.exam_figures=exams.exam_figures;result.meta.exam_selection=exams.audit;for(const x of exams.audit){const s=result.meta.sections.find(y=>y.section===x.section);s.questions=x.questions.map(q=>q.id);s.question_holds=x.question_holds;s.tip_ids=x.tip_ids;}const marking=bindReviewed(JSON.parse(readFileSync(new URL("./j277-marking-presentation.json",import.meta.url),"utf8")),"marking_selection","teaching_source_commit");const currentMarkingBlobs={};const checkedMarkingRead=path=>{const text=readFileSync(new URL("../../"+path,import.meta.url),"utf8");const blob=createHash("sha1").update("blob "+Buffer.byteLength(text)+"\0").update(text).digest("hex");const centralConfig=/^data\/exam-questions\/(exam-feedback-pilot|banded-response-preview|visual-marking-config)\.json$/.test(path);if(marking.source_blobs[path]!==blob&&!(refresh&&centralConfig))throw Error("Marking source changed: "+path);currentMarkingBlobs[path]=blob;return text;};for(const path of Object.keys(marking.source_blobs))checkedMarkingRead(path);const marked=applyRevisionMarking(exams.html,parseCurriculumCsv(readFileSync(resolve(root,"data/exam-questions/j277-rhs-practice-drafts.csv"),"utf8"),["rhs_question_id"]),marking,JSON.parse(checkedMarkingRead("data/exam-questions/exam-feedback-pilot.json")),JSON.parse(checkedMarkingRead("data/exam-questions/banded-response-preview.json")),{feedbackMarkup,selectBandedResponse,teachingAnnotationMarkup,bandedResponseMarkup,unannotatedModelMarkup,visualMarkingSvg},["assets/rhs-youdo/exam-feedback-preview.css","assets/rhs-youdo/banded-response-preview.css","assets/rhs-youdo/unannotated-model-answer.css"].map(checkedMarkingRead),sha,JSON.parse(checkedMarkingRead("data/exam-questions/visual-marking-config.json")),examAssetRead);result.meta.marking_presentation=marked.audit;const finalHtml=applyRevisionExamOverview(marked.html,result.meta,readFileSync(new URL("../../data/database/assessment_components.csv",import.meta.url),"utf8"),parseCurriculumCsv);const stageScript=readFileSync(new URL("../../assets/revision/j277-animation-stages.js",import.meta.url),"utf8");if(stageScript.includes("</script>")||finalHtml.split("</html>").length!==2||finalHtml.split("</style>").length!==2)throw Error("Invalid revision animation projection");const animatedHtml=finalHtml.replace("</style>",()=>".revision-animation-controls{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:6px 0}.revision-print-stage-label{font-size:12px;font-weight:600;color:#245868}.revision-visual [data-revision-animation-stage][hidden]{display:none!important}@media print{.revision-animation-controls{display:none!important}.revision-visual [data-revision-animation-stage][hidden]{display:block!important}}"+"</style>").replace("</html>",()=>"<script>"+stageScript+"</script></html>");writeFileSync(html,animatedHtml,{flag:"wx"});result.meta.refresh={mode:refresh?"current_review_candidate":"historical_review_snapshot",review_origins:reviewOrigins,source_commit:sha,visual_source_commit:visualSha,marking_source_blobs:currentMarkingBlobs,selection_control_blob:refresh?gitBlob(controls):null,publication_approved:false};writeFileSync(audit,JSON.stringify(result.meta,null,2)+"\n",{flag:"wx"});
