/* Separate, read-only levels-of-response presentation; never awards marks. */
import {fingerprint} from "./exam-feedback-preview.mjs";
const ranges={"8":[[1,2],[3,5],[6,8]],"9":[[1,3],[4,6],[7,9]],"12":[[1,4],[5,8],[9,12]]};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export function selectBandedResponse(record,config){
 if(!record||!config||config.fingerprint!==fingerprint(record)||String(record.marks)!==config.scheme||!ranges[config.scheme]||!record.model_student_answer?.trim()||!record.rhs_verified_marking_rule?.trim()||!["stored_guidance","indicative_pending_source_check"].includes(config.range_status))throw Error("Banded response requires review");
 const levels=ranges[config.scheme];
 const explicit=levels.every(([lo,hi])=>new RegExp("\\b"+lo+"\\s*[–—-]\\s*"+hi+"\\b").test(record.rhs_verified_marking_rule));
 if(config.range_status==="stored_guidance"&&!explicit)throw Error("Band ranges not supported by stored guidance");
 return {levels,answer:record.model_student_answer,guidance:record.rhs_verified_marking_rule,indicative:config.range_status!=="stored_guidance",visualPending:record.visual_status!=="not_required"};
}
export function bandedResponseMarkup(record,config){
 const model=selectBandedResponse(record,config);
 const rows=model.levels.map(([lo,hi],i)=>'<div class="rhs-band-row"><span>Level '+(i+1)+'</span><span>'+lo+'–'+hi+' marks</span></div>').reverse().join("");
 return '<section class="rhs-banded-response"><div class="rhs-unannotated-ink">'+esc(model.answer)+'</div><div class="rhs-band-assessment"><h3>Levels of response</h3><p class="rhs-band-caption">Teacher assessment · no mark awarded</p>'+(model.indicative?'<p class="rhs-band-hold">Indicative ranges only — confirm against source before use.</p>':'')+'<div class="rhs-band-ranges">'+rows+'<div class="rhs-band-row"><span>No credit</span><span>0 marks</span></div></div><h4>Question-specific marking guidance</h4><p class="rhs-band-guidance">'+esc(model.guidance)+'</p><p class="rhs-band-caption">Stored RHS guidance, not a verbatim OCR mark scheme.'+(model.visualPending?' Supporting question/answer visual review remains pending.':'')+'</p></div></section>';
}
