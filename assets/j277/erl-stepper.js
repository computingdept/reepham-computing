/* J277 ERL component: reuse the existing coloured code panel, execution
   frame attachment and central lesson-stepper navigation. */
import {attachErlExecution} from '../h446-lesson/new-learning.js?v=20261213-erl-shared1';

export function buildErlStepper(worked,renderPanel){
  const block=worked?.steps?.[0]?.blocks?.[0],frames=worked?.execution;
  if(worked?.stepperType!=='j277-erl-stepper'||block?.type!=='code'||block.language!=='erl'||typeof block.text!=='string'||typeof renderPanel!=='function'||!Array.isArray(frames)||!frames.length)return null;
  const code=block.text.split('\n'),keys=Object.keys(frames[0]?.values||{});
  if(!keys.length||!frames.every(f=>f&&Number.isInteger(f.line)&&f.line>0&&f.line<=code.length&&code[f.line-1].trim()&&typeof f.description==='string'&&f.values&&keys.every(k=>Object.prototype.hasOwnProperty.call(f.values,k))))return null;
  const root=document.createElement('div');
  root.className='lesson-stepper';
  root.dataset.stepperType='j277-erl-stepper';
  root.innerHTML=renderPanel({code,activeLines:[frames[0].line-1],execution:frames});
  const panel=root.querySelector('[data-nl-execution]');
  if(!panel)return null;
  const state=document.createElement('div');state.className='erl-stepper-state';
  state.setAttribute('aria-label','Execution values');
  const fields=keys.filter(key=>key!=='output').map(key=>{
    const cell=document.createElement('div'),label=document.createElement('span'),value=document.createElement('strong');
    label.textContent=key;value.setAttribute('data-nl-exec-value',key);cell.append(label,value);state.append(cell);return value;
  });
  if(state.children.length)root.append(state);
  if(keys.includes('output')){
    const terminal=document.createElement('div'),label=document.createElement('span'),output=document.createElement('pre');
    terminal.className='erl-stepper-terminal';
    label.textContent='Terminal output';output.setAttribute('data-nl-exec-value','output');
    output.setAttribute('aria-label','Terminal output');
    terminal.append(label,output);root.append(terminal);fields.push(output);
  }
  const execution=attachErlExecution(panel,frames,fields);
  if(!execution)return null;
  root.lessonStepper={
    canStep(direction){return (direction===1||direction===-1)&&execution.at+direction>=0&&execution.at+direction<=execution.last;},
    step(direction){if(!this.canStep(direction))return false;execution.show(execution.at+direction);return true;}
  };
  root.addEventListener('lesson-stepper-reset',()=>execution.show(0));
  return root;
}

/* Published Q3/Q4 rendering remains owned by the shared Do Now module.
   Enhance only its successfully rendered, explicitly opted-in ERL answer.
   No changes to the published question, LHS or navigation. */
export async function installDoNowErlStepper(renderPanel){
  const match=location.pathname.match(/\/lessons\/j277\/lesson-(\d{3})(?:\/|\.html|$)/i);
  const section=document.getElementById('do-now');
  if(!match||!section)return;
  const response=await fetch('../../../data/do-now/j277-q34-sources.json',{cache:'no-store'});
  if(!response.ok)return;
  const bank=await response.json();
  if(bank.course!=='j277'||bank.status!=='reviewed')return;
  const entry=bank.lessons?.[match[1]];
  if(!entry||![entry.q3,entry.q4].some(q=>q?.replacement?.worked?.stepperType==='j277-erl-stepper'))return;
  const enhance=()=>{
    if(section.dataset.j277Q34Reviewed!=='true')return false;
    const answers=section.querySelectorAll('.donow-review-answer');
    for(const position of [2,3]){
      const worked=entry['q'+(position+1)]?.replacement?.worked;
      if(worked?.stepperType!=='j277-erl-stepper')continue;
      const answer=answers[position],original=answer?.querySelector('.worked-pilot');
      if(!original||original.querySelector('pre')?.textContent!==worked.steps[0].blocks[0].text)continue;
      const stepper=buildErlStepper(worked,renderPanel);
      if(stepper)original.replaceWith(stepper);
    }
    return true;
  };
  if(enhance())return;
  const observer=new MutationObserver(()=>{if(enhance())observer.disconnect();});
  observer.observe(section,{attributes:true,attributeFilter:['data-j277-q34-reviewed']});
}
