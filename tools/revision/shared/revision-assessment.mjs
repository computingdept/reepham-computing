/* Shared assessment presentation. Uses existing point/band/visual renderers; does not grade or select questions. */
import {createHash} from "node:crypto";
export function applyRevisionMarking(html,bank,manifest,points,bands,render,styles,snapshot,visuals={},readVisual,config){
 const {course,questionIdPattern,fontPath}=config;
 if(!course||!(questionIdPattern instanceof RegExp)||questionIdPattern.global||questionIdPattern.sticky||!fontPath)throw Error("Invalid revision marking configuration");
 if(manifest.course!==course||manifest.status!=="teacher_review_only"||manifest.teaching_source_commit!==snapshot)throw Error("Marking source mismatch");
 const e=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
 const byId=new Map(bank.map(r=>[r.rhs_question_id,r])),configs=new Map(manifest.records.map(x=>[x.id,x.mode])),seen=new Set(),audit=[];
 html=html.replace(/<details class="answer">[\s\S]*?<\/details>/g,block=>{
  const id=[...block.matchAll(/<small class="ref">([^<]+)<\/small>/g)].map(m=>m[1]).find(value=>questionIdPattern.test(value)),r=byId.get(id),mode=configs.get(id);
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
 const css=styles.join("\n").replace(/url\('\.\.\/h446-lesson\/fonts\/Kalam-Regular\.ttf'\)/g,()=>`url('${fontPath}')`);
 html=html.replace("</style>",()=>css+"\n"+".answer .rhs-feedback-model,.answer .rhs-banded-response,.answer .rhs-unannotated-model{padding:8px 0}.answer .rhs-feedback-answer,.answer .rhs-unannotated-ink{font-size:18px}.answer .rhs-feedback-code,.answer .rhs-unannotated-code{font-size:15px}.answer .rhs-band-assessment{font-size:14px}@media print{.answer .rhs-feedback-answer,.answer .rhs-unannotated-ink{font-size:11pt}.answer .rhs-feedback-code,.answer .rhs-unannotated-code{font-size:9pt}.answer .rhs-band-assessment{font-size:10pt}.rhs-award-tick,.rhs-band-teaching-target{print-color-adjust:exact;-webkit-print-color-adjust:exact}}"+ "</style>");
 return {html,audit};
}

export function applyRevisionExamOverview(html,meta,source,parse,config){
 const {course,assessmentComponentCount,specificationLabel}=config;
 if(!course||!Number.isInteger(assessmentComponentCount)||assessmentComponentCount<1||!specificationLabel)throw Error("Invalid revision assessment configuration");
 const rows=parse(source,["course","component_id","title","marks","duration_minutes","weighting_percent","calculator_allowed","all_questions_compulsory","section_a_marks","section_b_marks","extended_response_marks","topic_range","assessment_note","source_url","source_version"]).filter(r=>r.course===course);
 const positive=v=>/^[1-9][0-9]*$/.test(v);
 if(rows.length!==assessmentComponentCount||new Set(rows.map(r=>r.component_id)).size!==rows.length||rows.some(r=>!positive(r.marks)||!positive(r.duration_minutes)||!positive(r.weighting_percent)||!["true","false"].includes(r.calculator_allowed)||!["true","false"].includes(r.all_questions_compulsory)||!r.title||!r.topic_range||!r.source_version||!/^https:\/\/www\.ocr\.org\.uk\//.test(r.source_url)||((r.section_a_marks||r.section_b_marks)&&(!positive(r.section_a_marks)||!positive(r.section_b_marks)||Number(r.section_a_marks)+Number(r.section_b_marks)!==Number(r.marks))))||rows.reduce((s,r)=>s+Number(r.weighting_percent),0)!==100)throw Error("Invalid central assessment components");
 const e=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const marker='<p class="hold">Verified central paper metadata not established in this build.</p>';
 if(html.split(marker).length!==2)throw Error("Missing unique exam overview placement");
 const body='<table><thead><tr><th>Paper and topics</th><th>Time</th><th>Marks</th><th>Weighting</th></tr></thead><tbody>'+rows.map(r=>'<tr><td><b>'+e(r.component_id)+' — '+e(r.title)+'</b> ('+e(r.topic_range)+')</td><td>'+e(r.duration_minutes)+' min</td><td>'+e(r.marks)+'</td><td>'+e(r.weighting_percent)+'%</td></tr>').join("")+'</tbody></table>'+rows.map(r=>'<p><b>'+e(r.component_id)+':</b> '+(r.calculator_allowed==="false"?"No calculator. ":"Calculator allowed. ")+(r.all_questions_compulsory==="true"?"Answer all questions. ":"")+(r.section_a_marks?'Section A: '+e(r.section_a_marks)+' marks; Section B: '+e(r.section_b_marks)+' marks. ':'')+e(r.assessment_note)+'</p>').join("")+'<p class="note">Source: <a href="'+e(rows[0].source_url)+'">'+e(specificationLabel)+'</a> — '+e(rows[0].source_version)+'.</p>';
 meta.holds=meta.holds.filter(t=>t!=="Exam overview: verified central paper metadata not established.");
 meta.exam_overview={source:"data/database/assessment_components.csv",records:rows.map(r=>r.component_id),source_version:rows[0].source_version,source_blob:createHash("sha1").update("blob "+Buffer.byteLength(source)+"\0").update(source).digest("hex")};
 return html.replace(marker,()=>body);
}
