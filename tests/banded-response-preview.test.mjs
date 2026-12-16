import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {parseBank} from "../assets/rhs-youdo/student-answer-pilot.mjs";
import {feedbackMarkup} from "../assets/rhs-youdo/exam-feedback-preview.mjs";
import {unannotatedModelMarkup} from "../assets/rhs-youdo/unannotated-model-answer.mjs";
import {bandedResponseMarkup,selectBandedResponse,teachingAnnotationMarkup} from "../assets/rhs-youdo/banded-response-preview.mjs";
import {loadAnswerSolutions,answerChoices} from "../data/exam-questions/answer-solutions-loader.mjs";
import {alternativeMarkup} from "../assets/rhs-youdo/alternative-programming-preview.mjs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const bank=new Map(["j277","h446"].flatMap(s=>[...parseBank(read("data/exam-questions/"+s+"-rhs-practice-drafts.csv"))]));
const bands=JSON.parse(read("data/exam-questions/banded-response-preview.json"));
const points=JSON.parse(read("data/exam-questions/exam-feedback-pilot.json"));
const alternatives=loadAnswerSolutions(bank,JSON.parse(read("data/exam-questions/alternative-programming-solutions.json")));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
test("banded responses preserve existing answers and guidance, without awarded marks",()=>{assert.equal(Object.keys(bands).length,34);const counts={};for(const [id,c] of Object.entries(bands)){const r=bank.get(id);assert.ok(r,id);assert.equal(points[id],undefined,id);const model=selectBandedResponse(r,c),html=bandedResponseMarkup(r,c);assert.equal(model.levels.at(-1)[1],Number(r.marks));assert.equal(teachingAnnotationMarkup(r,c).body.replace(/<span class="rhs-band-teaching-target[^"]*"[^>]*>/g,"").replace(/<\/span>/g,""),esc(r.model_student_answer));assert.ok(html.includes(esc(r.rhs_verified_marking_rule)));assert.doesNotMatch(html,/rhs-award-tick|rhs-feedback-total/);assert.match(html,/no mark awarded/);assert.equal((html.match(/class="rhs-band-row"/g)||[]).length,4);assert.throws(()=>bandedResponseMarkup({...r,model_student_answer:r.model_student_answer+" changed"},c));counts[r.marks]=(counts[r.marks]||0)+1;}assert.deepEqual(counts,{"8":4,"9":22,"12":8});assert.match(bandedResponseMarkup(bank.get("RHS-H446-303"),bands["RHS-H446-303"]),/Indicative ranges only/);});
test("all primary and optional answer routes remain available",()=>{assert.equal(alternatives.rejected.length,0);for(const [id,r] of bank){const html=points[id]?feedbackMarkup(r,points[id]):bands[id]?bandedResponseMarkup(r,bands[id]):unannotatedModelMarkup(r);assert.ok(html.length,id);if(points[id])assert.equal((html.match(/class="rhs-award-tick"/g)||[]).length,Number(r.marks),id);for(const choice of answerChoices(r,alternatives).slice(1))assert.equal((alternativeMarkup(r,choice.solution).match(/class="rhs-award-tick"/g)||[]).length,Number(r.marks),id);}});

test("two optional teaching-label trials preserve wording and fall back safely",()=>{for(const id of ["RHS-J277-130","RHS-H446-014"]){const r=bank.get(id),c=bands[id],m=teachingAnnotationMarkup(r,c);assert.ok(m.active);assert.equal((m.body.match(/data-label=/g)||[]).length,c.teaching_annotations.labels.length);const clean={...c};delete clean.teaching_annotations;const broken={...c,teaching_annotations:{...c.teaching_annotations,labels:[["AO9","not present"]]}};assert.equal(bandedResponseMarkup(r,broken),bandedResponseMarkup(r,clean));}assert.equal(Object.values(bands).filter(c=>c.teaching_annotations).length,2);});
