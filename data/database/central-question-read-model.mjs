/* Transitional read-only question model. Not a renderer, migration or release switch.
 * All existing CSV/JSON owners remain authoritative. No persisted secondary bank.
 */
import {parseBank} from "../../assets/rhs-youdo/student-answer-pilot.mjs";
import {fingerprint,groupModel,selectFeedback} from "../../assets/rhs-youdo/exam-feedback-preview.mjs";
import {selectBandedResponse,teachingAnnotationMarkup} from "../../assets/rhs-youdo/banded-response-preview.mjs";
import {loadAnswerSolutions,solutionText} from "../exam-questions/answer-solutions-loader.mjs";
import {selectLessonProse,approvedOriginalQuestions} from "../../assets/rhs-youdo/h446-lesson-prose-preview.mjs";

const copy = value => JSON.parse(JSON.stringify(value));
function freeze(value) {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}
function nonblank(value) { return typeof value === "string" && !!value.trim(); }
function sourceRef(source) {
  if (!nonblank(source?.path) || !/^[0-9a-f]{40}$/.test(source?.sha || ""))
    throw Error("Missing source snapshot reference");
  return {path:source.path,sha:source.sha};
}
function linkedData(input) {
  sourceRef(input);
  if (!input.records || typeof input.records !== "object" || Array.isArray(input.records))
    throw Error("Invalid linked source");
  return input.records;
}

/** Explicit compatibility adapter for the already-validated local pilot.
 * It does not infer any links for other lesson inventory rows.
 */
export function readOriginalLesson(source,lesson) {
  const capture=sourceRef(source);
  if(capture.path!=="data/database/you_do.csv")throw Error("Unexpected original source");
  return approvedOriginalQuestions(lesson).map(entry=>{
    const {record,config:annotation}=selectLessonProse(source.text,entry);
    groupModel(record,annotation);
    return {course_id:"H446",record,owner_path:"lessons/h446/lesson-"+lesson+"/index.html",
      capture,annotation,lesson_id:lesson,source_status:"existing_local_teacher_preview"};
  });
}
export function readOriginalLesson070(source){return readOriginalLesson(source,"070")[0];}
export function readApprovedOriginals(source){return ["070","053"].flatMap(lesson=>readOriginalLesson(source,lesson));}

/** Build an immutable in-memory index from caller-supplied source snapshots.
 * No course-specific conditions in the core. Original lesson adapters supply
 * explicit owner and identity evidence. All links fail closed on invalid data.
 */
export function createQuestionReadModel({banks,points,bands,alternatives,originals=[],capturedInventory=null}) {
  if (!Array.isArray(banks) || !Array.isArray(originals) || (!banks.length && !originals.length)) throw Error("Expected source banks");
  const bank = new Map(), entries = new Map(), byVersion = new Map(), metadata = new Map();
  const pointData=linkedData(points), bandData=linkedData(bands), altData=linkedData(alternatives);
  function add(record,meta) {
    const id=record?.rhs_question_id;
    if (!nonblank(id) || bank.has(id)) throw Error("Missing or duplicate question ID: "+id);
    if (!nonblank(meta.course_id) || !nonblank(record.rhs_question_text) ||
        !nonblank(record.model_student_answer) || !nonblank(record.rhs_verified_marking_rule) ||
        !/^[1-9][0-9]*$/.test(String(record.marks)) || !Number.isSafeInteger(Number(record.marks)))
      throw Error("Invalid primary record: "+id);
    bank.set(id,copy(record)); metadata.set(id,meta);
  }
  for (const source of banks) {
    const owner=sourceRef(source);
    for (const record of parseBank(source.text).values()) {
      if (!nonblank(record.rhs_verified_answer_points)) throw Error("Missing answer points: "+record.rhs_question_id);
      const origin_kind=source.origin_kind??"rhs_practice";
      if(!["rhs_practice","synthetic_demo"].includes(origin_kind)||(origin_kind==="synthetic_demo"&&(record.draft_status!=="synthetic_demo_only"||record.ocr_question_id||record.ocr_reference||record.rhs_answer_source)))throw Error("Invalid bank origin or synthetic provenance");
      add(record,{course_id:source.course_id,origin_kind,owner,capture:owner,
        source_status:record.draft_status});
    }
  }
  for (const original of originals) {
    const capture=sourceRef(original.capture);
    if (!nonblank(original.owner_path)||!nonblank(original.lesson_id)||!original.annotation ||
        original.record?.ocr_question_id || original.record?.ocr_reference)
      throw Error("Unverified original lesson reference");
    groupModel(original.record,original.annotation);
    add(original.record,{course_id:original.course_id,origin_kind:"original_teaching_question",
      owner:{path:original.owner_path},capture,lesson_id:original.lesson_id,
      source_status:original.source_status,annotation:copy(original.annotation)});
  }
  for (const [id,config] of Object.entries(pointData)) {
    if (!["rhs_practice","synthetic_demo"].includes(metadata.get(id)?.origin_kind) || Object.hasOwn(bandData,id))
      throw Error("Invalid or conflicting point link: "+id);
    groupModel(bank.get(id),config);
  }
  for (const [id,config] of Object.entries(bandData)) {
    if (!["rhs_practice","synthetic_demo"].includes(metadata.get(id)?.origin_kind)) throw Error("Invalid banded link: "+id);
    if(metadata.get(id)?.origin_kind==="synthetic_demo"&&(!config.presentation_policy||!config.teaching_annotations))throw Error("Synthetic banded policy required");
    selectBandedResponse(bank.get(id),config);
    if (config.teaching_annotations) teachingAnnotationMarkup(bank.get(id),config);
  }
  for (const id of Object.keys(altData)) {
    if (metadata.get(id)?.origin_kind!=="rhs_practice" || Object.hasOwn(bandData,id))
      throw Error("Invalid alternative link: "+id);
  }
  const solutions=loadAnswerSolutions(bank,altData);
  if (solutions.rejected.length) throw Error("Rejected alternatives: "+JSON.stringify(solutions.rejected));

  for (const [id,record] of bank) {
    const meta=metadata.get(id), version_id=id+"-V1", scheme_id=version_id+"-MARKING";
    const point=meta.annotation || (Object.hasOwn(pointData,id)?pointData[id]:null);
    const band=Object.hasOwn(bandData,id)?bandData[id]:null;
    const primary_id=id+"-PRIMARY", fp=fingerprint(record);
    const annotation=point?{kind:"point",config:copy(point),source:meta.annotation?meta.capture:sourceRef(points)}:
      band?{kind:"banded",config:copy(band),source:sourceRef(bands)}:null;
    const answers=[{answer_id:primary_id,version_id,role:"primary",ordinal:1,
      content:record.model_student_answer,annotation,
      review_status:meta.source_status??null,source:meta.capture}];
    for (const [i,s] of (solutions.byQuestion.get(id)||[]).entries()) {
      answers.push({answer_id:s.solution_id,version_id,role:"alternative",ordinal:i+2,
        content:solutionText(s),language:s.language??null,review_status:s.validation.status,
        annotation:{kind:"point",config:copy(s.annotation),source:sourceRef(alternatives)},
        source:sourceRef(alternatives),source_record:copy(s)});
    }
    const feedback=meta.origin_kind==="rhs_practice"?selectFeedback(record):null;
    const aggregate=freeze(copy({
      question:{question_id:id,course_id:meta.course_id,origin_kind:meta.origin_kind,
        owner_ref:{...meta.owner,record_id:id},capture_ref:{...meta.capture,record_id:id},
        current_version_id:version_id,source_status:meta.source_status??null,
        release_state:"not_assessed_by_adapter"},
      version:{version_id,question_id:id,version_number:1,prompt:record.rhs_question_text,
        max_marks:Number(record.marks),fingerprint:fp,release_state:"not_assessed_by_adapter",
        snapshot_only:true},
      answers,
      marking_scheme:{scheme_id,version_id,scheme_type:point?"point":band?"banded":"unclassified",
        max_marks:Number(record.marks),rule:record.rhs_verified_marking_rule,
        source_status:record.rhs_answer_verification_status??meta.source_status??null,
        annotation},
      source_references:record.ocr_question_id?[{source_type:"OCR_provenance_only",
        source_record_id:record.ocr_question_id,citation:record.ocr_reference,
        answer_source:record.rhs_answer_source??null}]:[],
      spec_references:record.spec_point?[record.spec_point]:[],
      feedback:feedback?{...feedback,source_ref:meta.capture}:null,
      original_lesson_id:meta.lesson_id??null,
      renderer_record:record
    }));
    entries.set(id,aggregate);byVersion.set(version_id,aggregate);
  }
  // Captured occurrences are not additional bank questions. Their own IDs,
  // layout data and provenance stay intact; no tariff or annotation is inferred.
  const captured=new Map();
  if(capturedInventory){
    const capture=sourceRef(capturedInventory);
    if(capture.path!=="data/database/you_do.csv"||!Array.isArray(capturedInventory.records))throw Error("Invalid captured inventory source");
    const array=(r,k)=>{const v=JSON.parse(r[k]);if(!Array.isArray(v))throw Error("Invalid captured array "+r.record_id+" "+k);return v;};
    for(const r of capturedInventory.records){
      if(r.course!=="H446"||r.record_type!=="exam_question")continue;
      if(!nonblank(r.record_id)||captured.has(r.record_id)||!nonblank(r.lesson_id)||!nonblank(r.question_text)||!nonblank(r.source_path)||r.granularity!=="individual_question")throw Error("Invalid captured occurrence "+r.record_id);
      const questionCode=array(r,"question_code"),questionVisuals=array(r,"question_visuals"),answerCode=array(r,"answer_code"),answerVisuals=array(r,"answer_visuals");
      if(!nonblank(r.answer_text)&&!answerCode.length&&!answerVisuals.length)throw Error("Missing captured answer "+r.record_id);
      const existing=entries.get(r.record_id);
      if(existing&&(existing.question.origin_kind!=="original_teaching_question"||existing.original_lesson_id!==r.lesson_id||existing.version.prompt!==r.question_text))throw Error("Conflicting captured identity "+r.record_id);
      captured.set(r.record_id,freeze(copy({
        record_id:r.record_id,course_id:r.course,lesson_id:r.lesson_id,granularity:r.granularity,
        prompt:{text:r.question_text,code:questionCode,visuals:questionVisuals,stage:r.question_stage},
        answer:{text:r.answer_text,code:answerCode,visuals:answerVisuals,stage:r.answer_stage},
        marks_label:r.marks_label,exam_reference:r.exam_reference,
        source:{...capture,record_id:r.record_id},owner:{path:r.source_path,answer_path:r.answer_source},
        evidence:{path:r.evidence_path,commit:r.evidence_commit,capture:r.source_capture},
        mapping_status:r.mapping_status,marking_status:r.marking_status,
        explicit_question_id:existing?.question.question_id??null,
        release_state:"captured_not_semantically_verified"
      })));
    }
  }

  return Object.freeze({
    getCapturedOccurrence:id=>captured.get(id)??null,
    listCapturedOccurrences:lesson_id=>Object.freeze([...captured.values()].filter(r=>lesson_id===undefined||r.lesson_id===lesson_id)),
    getQuestion:id=>entries.get(id)??null,
    getVersion:id=>byVersion.get(id)??null,
    listQuestions:course_id=>Object.freeze([...entries.values()].filter(e=>course_id===undefined||e.question.course_id===course_id)),
    getRendererRecord:id=>entries.get(id)?.renderer_record??null
  });
}
