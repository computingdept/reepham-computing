/* Plain model answers for unannotated bank records. No marks or feedback inferred. */
const codeIds=new Set(["RHS-J277-049","RHS-J277-055","RHS-J277-112","RHS-J277-115","RHS-J277-162","RHS-J277-166","RHS-J277-169","RHS-J277-217","RHS-J277-225","RHS-H446-023","RHS-H446-033","RHS-H446-034","RHS-H446-048","RHS-H446-055","RHS-H446-056","RHS-H446-066","RHS-H446-071","RHS-H446-072","RHS-H446-073","RHS-H446-075","RHS-H446-083","RHS-H446-114","RHS-H446-123","RHS-H446-133","RHS-H446-152","RHS-H446-153","RHS-H446-155","RHS-H446-156","RHS-H446-158","RHS-H446-194","RHS-H446-197","RHS-H446-201","RHS-H446-226","RHS-H446-237","RHS-H446-238","RHS-H446-241","RHS-H446-248","RHS-H446-259","RHS-H446-268","RHS-H446-269","RHS-H446-296","RHS-H446-322","RHS-H446-331","RHS-H446-333","RHS-H446-351","RHS-H446-367","RHS-H446-370","RHS-H446-376","RHS-H446-394","RHS-H446-395","RHS-H446-396","RHS-H446-400","RHS-H446-407","RHS-H446-408"]);
const alignedIds=new Set(["RHS-H446-019","RHS-H446-272","RHS-H446-349","RHS-H446-401"]);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export function unannotatedModelMarkup(record){
 if(!record?.rhs_question_id||!record.model_student_answer?.trim())throw Error("Missing model student answer");
 const id=record.rhs_question_id,answer=esc(record.model_student_answer);
 if(codeIds.has(id))return '<div class="rhs-unannotated-model"><pre class="rhs-unannotated-code"><code>'+answer+'</code></pre></div>';
 if(alignedIds.has(id))return '<div class="rhs-unannotated-model"><pre class="rhs-unannotated-code rhs-unannotated-working">'+answer+'</pre></div>';
 return '<div class="rhs-unannotated-model"><div class="rhs-unannotated-ink">'+answer+'</div></div>';
}
