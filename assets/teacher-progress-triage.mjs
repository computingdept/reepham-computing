// Provisional teacher-review triage, NOT attainment grades or automated decisions.
// Use only actual recorded marks and verified completions. No inference from absent work.
export const groups=[
 {id:'red',label:'Intervention required',detail:'Repeated unresolved errors'},
 {id:'amber',label:'Borderline · Monitor',detail:'Specific weaknesses or mixed evidence'},
 {id:'green',label:'Making good progress',detail:'Consistent positive evidence'},
 {id:'grey',label:'Insufficient evidence',detail:'Not enough evidence for a judgement'}
];
export function triage(report){
 const items=new Map(),verified=new Set(),completed=new Set();
 for(const row of report.records||[]){
  if(row.kind==='codelab'){
   if(['verified','trace_checked','self_checked'].includes(row.status))completed.add(row.questionId);
   if(row.status==='verified')verified.add(row.questionId);
   continue;
  }
  if(!['auto','self_marks'].includes(row.kind)||row.status!=='marked'||!Number.isInteger(row.mark)||!Number.isInteger(row.maxMark)||row.maxMark<=0||row.mark<0||row.mark>row.maxMark)continue;
  if(!items.has(row.questionId))items.set(row.questionId,[]);
  items.get(row.questionId).push(row);
 }
 const histories=[...items.values()],latest=histories.map(h=>h.at(-1));
 const auto=latest.filter(r=>r.kind==='auto'),exam=latest.filter(r=>r.kind==='self_marks');
 const recallCorrect=auto.filter(r=>r.mark===r.maxMark).length, examEarned=exam.reduce((n,r)=>n+r.mark,0), examMax=exam.reduce((n,r)=>n+r.maxMark,0);
 const recurring=histories.filter(h=>h[0].kind==='auto'&&h.length>=2&&h.slice(-2).every(r=>r.mark<r.maxMark));
 const improved=histories.filter(h=>h.length>=2&&h.at(-1).mark/h.at(-1).maxMark>h[0].mark/h[0].maxMark).length;
 const declined=histories.filter(h=>h.length>=2&&h.at(-1).mark/h.at(-1).maxMark<h[0].mark/h[0].maxMark).length;
 const weakSpecs=new Map();
 for(const r of auto.filter(r=>r.mark<r.maxMark))for(const spec of new Set(r.specificationRefs||[])){if(!weakSpecs.has(spec))weakSpecs.set(spec,new Set());weakSpecs.get(spec).add(r.questionId)}
 const priority=[...weakSpecs.entries()].sort((a,b)=>b[1].size-a[1].size||a[0].localeCompare(b[0],undefined,{numeric:true})).slice(0,3).map(([spec,ids])=>({spec,errors:ids.size}));
 const evidence=[auto.length?'Recall '+recallCorrect+'/'+auto.length:'No marked recall',examMax?'Self-awarded exam '+examEarned+'/'+examMax:'No marked exam',verified.size+' automatically verified CodeLab; '+completed.size+' recorded completions'];
 if(improved||declined)evidence.push(improved+' repeat items improved; '+declined+' declined (first to latest)');
 let id='grey',reason='More marked evidence needed before categorising.',next='Gather a short recall check and reviewed exam response.';
 // Red needs persistent observed difficulty, not missing work or a single low score.
 if(auto.length>=5&&recurring.length>=2){id='red';reason=recurring.length+' recall questions still incorrect on their last two marked attempts.';next='Check the recurring errors with the student and plan a short targeted reteach.'}
 else if(auto.length>=5&&exam.length>=2&&verified.size>=2&&recallCorrect/auto.length>=0.8&&examEarned/examMax>=0.7&&recurring.length===0&&declined===0){id='green';reason='Secure recent recall and self-marked exam evidence, with verified CodeLab completions.';next='Check understanding independently and offer appropriate extension.'}
 else if((auto.length>=5||exam.length>=3)&&(recallCorrect<auto.length||examEarned<examMax||declined>0)){id='amber';reason='Marked work shows gaps or inconsistency, without the repeated-error pattern for red.';next='Review missed questions and use targeted retrieval or exam feedback.'}
 // Sparse or positive single-channel evidence stays grey, never a deficit judgement.
 return {id,reason,next,evidence,priority,recurring:recurring.length,improved,declined,autoCount:auto.length,examCount:exam.length,verifiedCount:verified.size};
}
