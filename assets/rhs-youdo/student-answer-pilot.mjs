/* Shared opt-in You Do student-answer pilot. No scoring or question changes. */
export function parseBank(text) {
  const rows=[];let row=[],cell="",quoted=false;
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(c==='"'){
      if(quoted&&text[i+1]==='"'){cell+='"';i++;}
      else quoted=!quoted;
    }else if(!quoted&&c===','){row.push(cell);cell="";}
    else if(!quoted&&(c==='\n'||c==='\r')){
      if(c==='\r'&&text[i+1]==='\n')i++;
      row.push(cell);if(row.some(Boolean))rows.push(row);row=[];cell="";
    }else cell+=c;
  }
  if(quoted)throw Error("Unclosed CSV quote");
  if(row.length||cell){row.push(cell);rows.push(row);}
  const headers=rows.shift();
  const required=["rhs_question_id","marks","rhs_question_text","model_student_answer","rhs_verified_answer_points","rhs_verified_marking_rule"];
  if(!headers||required.some(h=>!headers.includes(h))||new Set(headers).size!==headers.length)throw Error("Invalid student answer schema");
  const bank=new Map();
  for(const values of rows){
    if(values.length!==headers.length)throw Error("Invalid bank row length");
    const record=Object.fromEntries(headers.map((h,i)=>[h,values[i]]));
    if(!record.rhs_question_id||bank.has(record.rhs_question_id))throw Error("Missing or duplicate bank ID");
    bank.set(record.rhs_question_id,record);
  }
  return bank;
}
export function selectModel(record,id,marks){
  if(!record||record.rhs_question_id!==id||Number(record.marks)!==marks||
    !record.rhs_question_text?.trim()||!record.model_student_answer?.trim()||
    !record.rhs_verified_answer_points?.trim()||!record.rhs_verified_marking_rule?.trim()||
    record.visual_status!=="not_required")throw Error("Unmatched or specialist student answer: "+id);
  return record.model_student_answer;
}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export function modelMarkup(answer){
  // Keep paragraph/line boundaries; do not split prose into invented marks.
  return '<div class="rhs-db-model-response" data-student-answer-preview="true" style="color:#111">'+
    '<div class="rhs-db-student-ink" style="font-family:Kalam,\'Segoe Print\',\'Bradley Hand\',cursive;font-weight:400;font-size:clamp(20px,2.1vw,28px);line-height:1.55;white-space:pre-wrap;overflow-wrap:anywhere">'+esc(answer)+'</div>'+
    '<span class="rhs-teacher-tick" style="display:block;text-align:right;color:#176b37;font:700 30px/1.2 Arial" aria-label="Correct complete response">✓</span></div>';
}
