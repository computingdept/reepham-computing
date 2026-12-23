/* Explicit teacher-preview marks. Feedback reads the question bank only. No automatic grading. */
export function fingerprint(r){let h=2166136261;for(const c of JSON.stringify([r.rhs_question_id,r.marks,r.rhs_question_text,r.model_student_answer,r.rhs_verified_marking_rule])){h=Math.imul(h^c.charCodeAt(0),16777619)>>>0}return h.toString(16).padStart(8,"0")}
export function groupModel(record,config){if(!record||!config||fingerprint(record)!==config.fingerprint)throw Error("Model or marking rule changed; review annotations");const max=Number(record.marks);if(!Number.isInteger(max)||max<1||!["prose","code","mixed"].includes(config.format)||!Array.isArray(config.groups)||config.groups.length<max||config.groups.length>max+1)throw Error("Invalid award configuration");const answer=record.model_student_answer;if(config.format==="mixed"&&(!Number.isInteger(config.code_lines)||config.code_lines<1||config.code_lines>=answer.split("\n").length))throw Error("Invalid mixed code boundary");const found=config.groups.map(([label,anchor,target,targetOffset],i)=>{const pos=answer.indexOf(anchor);if(!anchor||pos<0||answer.indexOf(anchor,pos+anchor.length)!==-1)throw Error("Missing or ambiguous award anchor: "+anchor);if(typeof target!=="string"||!target||target.includes("\n")||!Number.isInteger(targetOffset)||targetOffset<0||anchor.slice(targetOffset,targetOffset+target.length)!==target)throw Error("Invalid tick target: "+label);return {label,anchor,pos,end:pos+anchor.length,credited:i<max,target,tickPos:pos+targetOffset,tickEnd:pos+targetOffset+target.length}}).sort((a,b)=>a.pos-b.pos);if(found.some((g,i)=>i>0&&g.pos<found[i-1].end))throw Error("Overlapping mark anchors");return {max,format:config.format,answer,groups:found}}
const escapeHtml=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
// Separate from the marking fingerprint: edits to feedback or assessed content invalidate feedback.
export function feedbackFingerprint(r){
  let h=2166136261;
  for(const c of JSON.stringify([r.rhs_question_id,r.marks,r.rhs_question_text,r.model_student_answer,r.rhs_verified_marking_rule,r.rhs_examiner_insight,r.common_misconceptions,r.examiner_report_source,r.examiner_report_location,r.feedback_relevance_status,r.rhs_exam_technique])){
    h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;
  }
  return h.toString(16).padStart(8,"0");
}
export function selectFeedback(r){
  const status=r?.feedback_relevance_status;
  if(!["ocr_observation_verified","ocr_report_guidance","ocr_series_feedback","adapted_technique_only"].includes(status)||
     !r.feedback_review_date||!r.feedback_review_fingerprint||
     feedbackFingerprint(r)!==r.feedback_review_fingerprint||
     !/^https:\/\/www\.ocr\.org\.uk\/Images\/[^\s]+\.pdf$/i.test(r.examiner_report_source||"")||
     !r.examiner_report_location?.trim())return null;
  const technique=r.rhs_exam_technique?.trim()||"";
  if(status==="adapted_technique_only")return technique?{status,technique}:null;
  const comment=r.rhs_examiner_insight?.trim()||"";
  if(!comment&&!technique)return null;
  return {status,comment,technique,misconception:status==="ocr_observation_verified"&&r.misconception_source==="OCR_examiner_report"?r.common_misconceptions?.trim()||"":"",source:r.examiner_report_source,location:r.examiner_report_location};
}
export function feedbackMarkup(record,config,{includeFeedback=true}={}){
 const m=groupModel(record,config);
 const annotate=(start,end)=>{
   let cursor=start,body="";
   for(const g of m.groups.filter(g=>g.credited&&g.tickPos>=start&&g.tickEnd<=end)){
     body+=escapeHtml(m.answer.slice(cursor,g.tickPos))+'<span class="rhs-mark-target"><span class="rhs-award-tick" role="img" aria-label="'+escapeHtml(g.label)+', one mark" title="'+escapeHtml(g.label)+'">✓</span>'+escapeHtml(g.target)+'</span>';
     cursor=g.tickEnd;
   }
   return body+escapeHtml(m.answer.slice(cursor,end));
 };
 let body=annotate(0,m.answer.length);
 if(m.format==="code"||m.format==="mixed"){
   let offset=0;
   body=m.answer.split("\n").map((line,i)=>{
     const end=offset+line.length;
     const html=annotate(offset,end);
     offset=end+1;
     return '<div class="'+(m.format==="code"||i<config.code_lines?"rhs-feedback-code-line":"rhs-feedback-prose-line")+'">'+html+'</div>';
   }).join("");
 }
 const alternate=m.groups.filter(g=>!g.credited).map(g=>escapeHtml(g.label));
 const review=includeFeedback?selectFeedback(record):null;
 const heading=review?.status==="ocr_report_guidance"?"OCR examination guidance":review?.status==="ocr_series_feedback"?"OCR series feedback":"OCR examiner feedback";
 const note=review?.comment?'<details class="rhs-feedback-notes"><summary>'+heading+'</summary><p>'+escapeHtml(review.comment)+'</p>'+(review.misconception?'<p><strong>Common misconception:</strong> '+escapeHtml(review.misconception)+'</p>':'')+'<p><a href="'+escapeHtml(review.source)+'" target="_blank" rel="noopener noreferrer">OCR examiner report</a> '+escapeHtml(review.location)+'</p></details>':'';
 const advice=review?.technique?'<details class="rhs-feedback-notes"><summary>RHS exam technique</summary><p>'+escapeHtml(review.technique)+'</p></details>':'';
 return '<div class="rhs-feedback-model"><div class="rhs-feedback-answer '+(m.format==="code"?"rhs-feedback-code":"")+'">'+body+'</div><p class="rhs-feedback-total">'+m.max+'/'+m.max+' illustrative model marks · not automated grading</p>'+(alternate.length?'<p class="rhs-feedback-alternatives">Other available credit (maximum already reached): '+alternate.join('; ')+'</p>':'')+note+advice+'</div>';
}
