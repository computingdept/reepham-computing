/* Reconcile captured guided skill stages with their actual runtime model.
 * The exercise modules own code, trace values, predictions and practice links.
 * A preview may project only the explanation and final check answer. */
const require=(ok,msg)=>{if(!ok)throw Error(msg);};
const text=v=>v===undefined?"":String(v);
const practiceNote="Open the Skill on your device. Choose the level your teacher sets, and practise the method independently.";
function plain(row){
 return ["reference_code","stage_code","reference_visuals","stage_visuals"].every(k=>JSON.parse(row[k]).length===0);
}
export function describeSkill(config,model,rows,{collapseIndentation=false}={}){
 const sorted=rows.slice().sort((a,b)=>Number(a.example_order)-Number(b.example_order)||Number(a.stage_order)-Number(b.stage_order));
 require(sorted.length&&sorted.every(r=>r.example_kind==="skills_builder"&&r.status==="rendered_review_pending"&&plain(r)),"Nonstandard skill capture");
 if(config.preserve){
  require(sorted.length===1&&sorted[0].stage_order==="1","Appended skill identity changed");
  return {mode:"append",answer:{example_order:sorted[0].example_order,stage_order:"1",prompt:sorted[0].prompt,expected:config.answer},steps:[]};
 }
 require(model?.steps?.length&&sorted.length===model.steps.length+1,"Replacement skill stage count changed");
 const prompt="Work it out together"+model.task+(model.lines?model.lines.map((line,i)=>String(i+1)+(collapseIndentation?line.replace(/^ +/," "):line)).join(""):"")+model.predict;
 const steps=model.steps.map((s,i)=>{
  const row=sorted[i];
  require(row.example_order==="1"&&row.stage_order===String(i+1)&&row.prompt===prompt,"Guided skill reference changed");
  const prefix=model.lines?(model.source==="thinking"?"Reason through the plan":"Trace the current line")+model.columns.join("")+text(s.value)+text(s.result):s.title+text(s.value);
  const suffix=i<model.steps.length-1?"Predict next: "+model.steps[i+1].question:"";
  return {example_order:"1",stage_order:String(i+1),prompt,prefix,suffix,expected:s.explanation};
 });
 const last=sorted.at(-1),answerPrompt=config.title+practiceNote+"Practise "+config.title+" →Original guided practice";
 require(last.example_order==="2"&&last.stage_order==="1"&&last.prompt===answerPrompt,"Guided skill final check identity changed");
 return {mode:"replacement",steps,answer:{example_order:"2",stage_order:"1",prompt:answerPrompt,expected:model.answer}};
}
export function projectSkill(config,model,rows,placement,options={}){
 const current=describeSkill(config,model,rows,options);
 require(JSON.stringify(current)===JSON.stringify(placement),"Skill layout or owner changed");
 function select(p){
  const matches=rows.filter(r=>r.example_order===p.example_order&&r.stage_order===p.stage_order);
  require(matches.length===1&&matches[0].prompt===p.prompt,"Skill row identity changed");
  return matches[0].stage_text;
 }
 const answer=select(placement.answer);
 require(typeof answer==="string"&&answer.trim(),"Empty skill answer");
 if(placement.mode==="append")return {config:{...config,answer},model:null};
 const next=structuredClone(model);
 placement.steps.forEach((p,i)=>{
  const raw=select(p);
  require(raw.startsWith(p.prefix)&&raw.endsWith(p.suffix)&&raw.length>p.prefix.length+p.suffix.length,"Skill stage boundary changed");
  next.steps[i].explanation=raw.slice(p.prefix.length,p.suffix.length?-p.suffix.length:undefined);
 });
 next.answer=answer;
 return {config,model:next};
}
