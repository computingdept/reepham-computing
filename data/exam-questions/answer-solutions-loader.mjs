/* Read-only linked solution records. One mandatory primary answer, up to four optional alternatives. */
import {fingerprint,groupModel} from "../../assets/rhs-youdo/exam-feedback-preview.mjs";
export function solutionText(s){return s?.answer ?? s?.code;}
export function loadAnswerSolutions(bank, raw) {
  if (!(bank instanceof Map)) throw Error("Expected question bank");
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw Error("Invalid solution database");
  const byQuestion = new Map(), rejected = [];
  for (const [id, rows] of Object.entries(raw)) {
    const record = bank.get(id);
    try {
      if (!record || record.rhs_question_id !== id || !record.model_student_answer?.trim() || !Array.isArray(rows) || rows.length > 4) throw Error("Invalid question link or solution count");
      const seen = new Set([record.model_student_answer.trim()]);
      const solutions = rows.map((s, i) => {
        const answer=solutionText(s), format=s?.annotation?.format;
        if (s?.solution_id !== id+"-ALT"+(i+1) || s.primary_fingerprint !== fingerprint(record) ||
            typeof s.label !== "string" || !s.label.trim() || typeof answer !== "string" || !answer.trim() ||
            (s.answer!==undefined && s.code!==undefined && s.answer!==s.code) || seen.has(answer.trim()) ||
            !["prose","code"].includes(format) || !s.validation?.status ||
            (format==="code" && (!s.language?.trim() || !Array.isArray(s.validation.cases) || !s.validation.cases.length))) throw Error("Invalid or stale solution");
        const model = groupModel({...record,model_student_answer:answer},s.annotation);
        if (model.format !== format || model.groups.filter(g=>g.credited).length !== Number(record.marks)) throw Error("Invalid alternative marks");
        seen.add(answer.trim());
        return s;
      });
      if(solutions.length)byQuestion.set(id, solutions);
    } catch (error) { rejected.push({question_id:id, reason:error.message}); }
  }
  return {byQuestion,rejected};
}
export function answerChoices(record, index) {
  if (!record?.rhs_question_id || !record.model_student_answer?.trim()) throw Error("Missing primary answer");
  const rows = index.byQuestion.get(record.rhs_question_id) || [];
  return [{number:1,solution:null,label:"Model answer"},...rows.map((s,i)=>({number:i+2,solution:s,label:s.label}))];
}
