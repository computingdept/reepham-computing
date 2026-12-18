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
const teachingLabels={P:{short:"P",name:"Point",tone:"point"},Example:{short:"E",name:"Evidence / example",tone:"example"},Explain:{short:"E",name:"Explain",tone:"explain"},AO1:{short:"AO1",name:"Knowledge and understanding",tone:"point"},AO2:{short:"AO2",name:"Application",tone:"example"},AO3:{short:"AO3",name:"Evaluation",tone:"explain"}};
function validatePolicy(p,trial){
 if(!p||!["PEE","AO"].includes(p.kind)||p.kind!==trial?.kind||typeof p.heading!=="string"||!p.heading.trim()||typeof p.guidance_caption!=="string"||!p.guidance_caption.trim()||!Array.isArray(p.labels)||!p.labels.length||p.labels.length>8||p.labels.some(l=>!l||typeof l.key!=="string"||!l.key.trim()||typeof l.short!=="string"||!l.short.trim()||typeof l.name!=="string"||!l.name.trim()||!["point","example","explain"].includes(l.tone))||new Set(p.labels.map(l=>l.key)).size!==p.labels.length)throw Error("Invalid presentation policy");
}
export function teachingAnnotationMarkup(record,config){
 const answer=record.model_student_answer,trial=config.teaching_annotations;
 if(!trial)return {body:esc(answer),legend:"",active:false};
 const policy=config.presentation_policy;
 if(policy)validatePolicy(policy,trial);
 const expected=policy?policy.kind:record.rhs_question_id.startsWith("RHS-J277-")?"PEE":record.rhs_question_id.startsWith("RHS-H446-")?"AO":null;
 if(trial.kind!==expected||!Array.isArray(trial.labels)||!trial.labels.length||typeof trial.note!=="string"||!trial.note.trim())throw Error("Teaching annotation review required");
 const permitted=policy?policy.labels.map(l=>l.key):trial.kind==="PEE"?["P","Example","Explain"]:["AO1","AO2","AO3"];
 const labels=policy?Object.fromEntries(policy.labels.map(l=>[l.key,l])):teachingLabels;
 const spans=trial.labels.map(([key,anchor])=>{
  const pos=answer.indexOf(anchor),style=labels[key];
  if(!permitted.includes(key)||typeof anchor!=="string"||!anchor.trim()||anchor.includes("\n")||pos<0||answer.indexOf(anchor,pos+anchor.length)!==-1)throw Error("Missing or ambiguous teaching annotation");
  return {pos,end:pos+anchor.length,anchor,style};
 }).sort((a,b)=>a.pos-b.pos);
 if(spans.some((s,i)=>i&&s.pos<spans[i-1].end))throw Error("Overlapping teaching annotations");
 let cursor=0,body="";
 for(const s of spans){body+=esc(answer.slice(cursor,s.pos))+'<span class="rhs-band-teaching-target rhs-band-tone-'+s.style.tone+'" data-label="'+esc(s.style.short)+'" title="'+esc(s.style.name)+'">'+esc(s.anchor)+'</span>';cursor=s.end;}
 body+=esc(answer.slice(cursor));
 const legend='<div class="rhs-band-teaching-legend"><span>'+ (policy?esc(policy.heading):trial.kind==="PEE"?"Writing scaffold":"Assessment objectives") +'</span>'+permitted.map(k=>'<span class="rhs-band-tone-'+labels[k].tone+'"><strong>'+esc(labels[k].short)+'</strong> '+esc(esc(labels[k].name))+'</span>').join("")+'</div>';
 return {body,legend,active:true};
}

export function bandedResponseMarkup(record,config){
 const model=selectBandedResponse(record,config);
 if(config.presentation_policy)validatePolicy(config.presentation_policy,config.teaching_annotations);
 let teaching={body:esc(model.answer),legend:"",active:false};
 if(config.presentation_policy)teaching=teachingAnnotationMarkup(record,config);
 else try{teaching=teachingAnnotationMarkup(record,config);}catch(error){/* Invalid optional labels must not hide the existing banded answer. */}
 const rows=model.levels.map(([lo,hi],i)=>'<div class="rhs-band-row"><span>Level '+(i+1)+'</span><span>'+lo+'–'+hi+' marks</span></div>').reverse().join("");
 return '<section class="rhs-banded-response">'+teaching.legend+'<div class="rhs-unannotated-ink'+(teaching.active?' rhs-band-teaching-ink':'')+'">'+teaching.body+'</div><div class="rhs-band-assessment"><h3>Levels of response</h3><p class="rhs-band-caption">Teacher assessment · no mark awarded</p>'+(model.indicative?'<p class="rhs-band-hold">Indicative ranges only — confirm against source before use.</p>':'')+'<div class="rhs-band-ranges">'+rows+'<div class="rhs-band-row"><span>No credit</span><span>0 marks</span></div></div><h4>Question-specific marking guidance</h4><p class="rhs-band-guidance">'+esc(model.guidance)+'</p><p class="rhs-band-caption">'+(config.presentation_policy?esc(config.presentation_policy.guidance_caption):'Stored RHS guidance, not a verbatim OCR mark scheme.')+(model.visualPending?' Supporting question/answer visual review remains pending.':'')+'</p></div></section>';
}
