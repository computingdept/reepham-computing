/* New Learning phase presentation: retain the teaching step heading,
   remove only redundant numeric footer counts from the same step. */
export function prepareNewLearningLabels(){
  if(!/^\/lessons\/(?:h446|j277)\/lesson-\d{3}(?:\/|\.html|$)/i.test(location.pathname))return;
  document.querySelectorAll('#new-learning .nl-stage').forEach(stage=>{
    const heading=stage.querySelector('.nl-stage-label');
    if(!heading||!/^STEP\s+\d+\s+OF\s+\d+$/i.test(heading.textContent.trim()))return;
    stage.querySelectorAll('.nl-stage-count').forEach(count=>{
      if(count.children.length===0&&/^\d+\s+of\s+\d+$/i.test(count.textContent.trim()))count.remove();
    });
  });
}

/* Shared ERL frame presentation; the phase supplies its code panel and state fields. */
export function attachErlExecution(panel,frames,fields){
  const lines=[...panel.querySelectorAll('.nl-erl-line')];
  if(!Array.isArray(frames)||!frames.length||!frames.every(f=>f&&Number.isInteger(f.line)&&lines.some(l=>Number(l.dataset.line)===f.line)&&typeof f.description==='string'))return null;
  const status=document.createElement('div');status.className='nl-exec-status';
  const count=document.createElement('span');count.className='nl-exec-count';
  const description=document.createElement('div');description.setAttribute('aria-live','polite');
  status.append(count,description);panel.after(status);
  const execution={at:0,last:frames.length-1,show(n){
    this.at=Math.max(0,Math.min(n,this.last));const f=frames[this.at];
    lines.forEach(l=>{const active=Number(l.dataset.line)===f.line;l.classList.toggle('nl-erl-active',active);if(active)l.setAttribute('aria-current','step');else l.removeAttribute('aria-current');});
    fields.forEach(el=>{const key=el.getAttribute('data-nl-exec-value');if(Object.prototype.hasOwnProperty.call(f.values||{},key))el.textContent=String(f.values[key]);});
    count.textContent='EXECUTION '+(this.at+1)+' OF '+frames.length+' · LINE '+f.line;
    description.textContent=f.description;
  }};
  execution.show(0);
  return execution;
}

/* Opt-in execution frames use the same Next/Back navigation as teaching slides.
   Authored source and geometry stay fixed; only line highlighting and state change. */
export function createNewLearningNavigation(createStageNavigator){
  const deck=createStageNavigator('.nl-stage',{first:'Next step →',next:'Next step →',last:'Continue → I Do',empty:'Continue →'});
  const root=document.getElementById('new-learning');
  if(!root||!root.querySelector('[data-nl-execution]'))return deck;
  const stages=[...root.querySelectorAll('.nl-stage')];
  const executions=new Map();
  stages.forEach((stage,i)=>{
    const panel=stage.querySelector('[data-nl-execution]');
    if(!panel)return;
    let frames;
    try{frames=JSON.parse(panel.getAttribute('data-nl-execution'));}catch{return;}
    const fields=[...root.querySelectorAll('[data-cpu-step="'+i+'"] [data-nl-exec-value]')];
    const execution=attachErlExecution(panel,frames,fields);
    if(!execution)return;
    executions.set(stage,execution);
  });
  if(!executions.size)return deck;
  const active=()=>stages.find(stage=>!stage.hidden);
  return {
    reset(page){deck.reset(page);executions.forEach(e=>e.show(0));},
    nextLabel(page){const e=executions.get(active());return e&&e.at<e.last?'Next line →':deck.nextLabel(page);},
    canBack(page){const e=executions.get(active());return !!(e&&e.at>0)||deck.canBack(page);},
    step(page,direction){
      const e=executions.get(active());
      if(e&&e.at+direction>=0&&e.at+direction<=e.last){e.show(e.at+direction);return true;}
      if(!deck.step(page,direction))return false;
      const entered=executions.get(active());
      if(entered)entered.show(direction<0?entered.last:0);
      return true;
    }
  };
}

/* Approved SVG/code pairs only. No automatic code generation or extra controls. */
export function prepareFlowchartCode(){
  const root=document.getElementById('new-learning');
  if(!root)return;
  root.querySelectorAll('figure[data-flowchart-code]').forEach(figure=>{
    if(figure.dataset.flowchartReady)return;
    const svg=figure.querySelector(':scope > svg');
    const code=figure.querySelector(':scope > pre.flowchart-code');
    if(!svg||!code)return;
    figure.dataset.flowchartReady='true';
    function toggle(){
      const showCode=code.hidden;
      code.hidden=!showCode;
      svg.toggleAttribute('hidden',showCode);
      figure.setAttribute('aria-pressed',String(showCode));
      figure.setAttribute('aria-label',showCode?'Show flowchart':'Show equivalent code');
    }
    figure.addEventListener('click',toggle);
    figure.addEventListener('keydown',event=>{
      if(event.key!=='Enter'&&event.key!==' ')return;
      event.preventDefault();event.stopPropagation();toggle();
    });
  });
}
