// Shared marking contract: never accept marks or correct answers from a client.
// Typed questions must have an existing fingerprint-matched reviewed rule.
import {typedRecallRule} from './typed-recall-marking.mjs';
export function homeworkRecallRule(r){
 if(!r?.question?.trim()||!r.answer?.trim())return null;
 if(r.format==='true_false'){
  const key=r.answer.trim().toLowerCase();if(!['true','false'].includes(key))return null;
  const options=['True','False'];return {format:'choice',options,expected:options[key==='true'?0:1],valid:v=>options.includes(v),check:v=>v.toLowerCase()===key};
 }
 if(r.format==='mcq'){
  let options;try{options=JSON.parse(r.options_json)}catch{return null}
  const index=['A','B','C','D'].indexOf(r.correct_option);
  if(!Array.isArray(options)||options.length!==4||options.some(v=>typeof v!=='string'||!v.trim())||new Set(options).size!==4||index<0||options[index]!==r.answer)return null;
  return {format:'choice',options,expected:options[index],valid:v=>options.includes(v),check:v=>v===options[index]};
 }
 if(['constructed_response','authored_fallback'].includes(r.format)){
  const typed=typedRecallRule(r);
  return typed?{format:'typed',options:[],expected:typed.expected,valid:v=>typeof v==='string'&&v.trim().length>0,check:typed.check}:null;
 }
 return null;
}
