/* Read-only bank adapter: no generated bank, no duplicate answer text, no approval inference. */
import {parseBank} from "./student-answer-pilot.mjs";
import {fingerprint,feedbackMarkup,groupModel} from "./exam-feedback-preview.mjs";
import {bandedResponseMarkup,selectBandedResponse} from "./banded-response-preview.mjs";
import {responseIndex,resolveResponse,buildResponseStages} from "./assessment-response-engine.mjs";
import {loadAnswerSolutions} from "../../data/exam-questions/answer-solutions-loader.mjs";
export async function openAssessmentBank(data,read){
 const index=responseIndex(data),bank=new Map(),courses=new Map(),configs=data.annotation_sources;
 const [points,bands,alternatives]=await Promise.all(["point","banded","alternatives"].map(async k=>JSON.parse(await read("/"+configs[k]))));
 for(const src of data.bank_sources){
  for(const [id,row] of parseBank(await read("/"+src.path))){
   if(bank.has(id)||!row.model_student_answer?.trim()||!row.rhs_verified_marking_rule?.trim())throw Error("Invalid or duplicate canonical bank question "+id);
   bank.set(id,row);courses.set(id,src.course_id);
  }
 }
 for(const id of [...Object.keys(points),...Object.keys(bands)])if(!bank.has(id)||points[id]&&bands[id])throw Error("Orphan or conflicting annotation "+id);
 const alt=loadAnswerSolutions(bank,alternatives);if(alt.rejected.length)throw Error("Stored alternative requires review");
 const holds=new Set((data.holds||[]).map(h=>h.question_id));
 function resolve(id){
  const record=bank.get(id);if(!record)throw Error("Unknown question "+id);
  const config=points[id]||bands[id]||null,kind=points[id]?"point":bands[id]?"banded":"unclassified";
  if(kind==="point")groupModel(record,config);
  if(kind==="banded")selectBandedResponse(record,config);
  const variants=index.get(id)?resolveResponse(index,record).group.variants:[];
  return {record,config,kind,course_id:courses.get(id),variants,held:holds.has(id),fingerprint:fingerprint(record)};
 }
 function stages(id){
  const v=resolve(id);
  if(v.held||v.kind==="unclassified")throw Error("No approved annotation mapping; retain existing delivery");
  if(index.has(id))return buildResponseStages(v.record,v.config,index);
  return {responses:[{title:"Model answer",html:v.kind==="point"?feedbackMarkup(v.record,v.config,{includeFeedback:false}):bandedResponseMarkup(v.record,v.config)}],scheme:v.record.rhs_verified_marking_rule};
 }
 return {ids:[...bank.keys()],resolve,stages,alternatives:alt};
}
