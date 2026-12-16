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
export function selectModel(record,id,marks,approvedVisual=null){
  if(!record||record.rhs_question_id!==id||Number(record.marks)!==marks||
    !record.rhs_question_text?.trim()||!record.model_student_answer?.trim()||
    !record.rhs_verified_answer_points?.trim()||!record.rhs_verified_marking_rule?.trim()||
    (record.visual_status!=="not_required"||approvedVisual!==null)&&record.visual_status!==approvedVisual)throw Error("Unmatched or specialist student answer: "+id);
  return record.model_student_answer;
}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export function modelMarkup(answer,format="prose"){
  const tick='<span class="rhs-teacher-tick" style="display:block;text-align:right;color:#176b37;font:700 30px/1.2 Arial" aria-label="Correct complete response">✓</span>';
  const ink="font-family:Kalam,'Segoe Print','Bradley Hand',cursive;font-weight:400;font-size:clamp(20px,2.1vw,28px);line-height:1.55";
  let body;
  if(format==="code"){
    body='<pre class="rhs-db-student-code" style="margin:0;white-space:pre-wrap;tab-size:4;font-family:monospace;font-size:clamp(18px,1.7vw,25px);line-height:1.5"><code>'+esc(answer)+'</code></pre>';
  }else if(format==="recursion-trace"){
    const lines=answer.trim().split(/\r?\n/);
    const final=lines.pop()?.match(/^Final result:\s*(-?\d+)$/);
    const rows=lines.map(line=>line.match(/^sumTrail\((\d+)\)\s*=\s*((?:-?\d+\s*\+\s*-?\d+\s*=\s*)?)(-?\d+)$/));
    if(!final||rows.length!==5||rows.some((row,i)=>!row||Number(row[1])!==i+1)||
       final[1]!==rows[4][3])throw Error("Invalid recursion trace");
    body='<table class="h446-trace-answer rhs-db-student-table" style="width:100%;border-collapse:collapse;text-align:center;'+ink+'"><thead><tr><th scope="col">Argument n</th><th scope="col">Returned value</th></tr></thead><tbody>'+
      rows.slice().reverse().map(row=>'<tr><td style="border-bottom:1px dotted #777;padding:5px">'+esc(row[1])+'</td><td style="border-bottom:1px dotted #777;padding:5px">'+esc(row[2]+row[3])+'</td></tr>').join("")+
      '</tbody></table><p style="'+ink+';margin:8px 0 0">Final result: '+esc(final[1])+'</p>';
  }else if(format==="table"){
    const rows=answer.split(/\r?\n/).map(line=>line.split("|").map(cell=>cell.trim()));
    if(rows.length<2||rows[0].length<2||rows.some(row=>row.length!==rows[0].length||row.some(cell=>!cell)))throw Error("Invalid model answer table");
    body='<table class="rhs-db-student-table" style="width:100%;border-collapse:collapse;text-align:left;'+ink+'"><thead><tr>'+rows[0].map(cell=>'<th scope="col" style="border-bottom:2px solid #777;padding:5px 8px">'+esc(cell)+'</th>').join("")+'</tr></thead><tbody>'+rows.slice(1).map(row=>'<tr>'+row.map(cell=>'<td style="border-bottom:1px dotted #777;padding:5px 8px">'+esc(cell)+'</td>').join("")+'</tr>').join("")+'</tbody></table>';
  }else if(format==="prose"){
    body='<div class="rhs-db-student-ink" style="'+ink+';white-space:pre-wrap;overflow-wrap:anywhere;background-image:radial-gradient(circle at 1px calc(100% - 2px),#999 .8px,transparent 1px);background-size:6px 1.55em">'+esc(answer)+'</div>';
  }else throw Error("Unsupported model answer format");
  return '<div class="rhs-db-model-response" data-student-answer-preview="true" style="color:#111">'+body+tick+'</div>';
}
