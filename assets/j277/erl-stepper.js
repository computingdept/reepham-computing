/* J277 ERL component: reuse the existing coloured code panel, execution
   frame attachment and central lesson-stepper navigation. */
import {attachErlExecution} from '../h446-lesson/new-learning.js?v=20261213-erl-shared1';

/* A run is a complete execution, not a loop iteration or function call.
   No run metadata means a single continuous execution (legacy contract). */
export function planErlRuns(frames){
  if(!Array.isArray(frames)||!frames.length)return null;
  const explicit=frames.some(f=>f?.run!==undefined);
  const runs=frames.map(f=>explicit?f?.run:1);
  if(runs[0]!==1||runs.some((run,i)=>!Number.isInteger(run)||run<1||(i>0&&run!==runs[i-1]&&run!==runs[i-1]+1)))return null;
  return {runs,count:runs[runs.length-1]};
}

export function buildErlStepper(worked,renderPanel){
  const block=worked?.steps?.[0]?.blocks?.[0],frames=worked?.execution;
  if(worked?.stepperType!=='j277-erl-stepper'||block?.type!=='code'||block.language!=='erl'||typeof block.text!=='string'||typeof renderPanel!=='function'||!Array.isArray(frames)||!frames.length)return null;
  const code=block.text.split('\n'),keys=Object.keys(frames[0]?.values||{});
  if(!keys.length||!frames.every(f=>f&&Number.isInteger(f.line)&&f.line>0&&f.line<=code.length&&code[f.line-1].trim()&&typeof f.description==='string'&&f.values&&keys.every(k=>Object.prototype.hasOwnProperty.call(f.values,k))))return null;
  const plan=planErlRuns(frames);
  if(!plan)return null;
  const {runs,count:runCount}=plan;
  const root=document.createElement('div');
  root.className='lesson-stepper';
  root.dataset.stepperType='j277-erl-stepper';
  root.innerHTML=renderPanel({code,activeLines:[frames[0].line-1],execution:frames});
  const panel=root.querySelector('[data-nl-execution]');
  if(!panel)return null;
  const codeArea=document.createElement('div'),side=document.createElement('div');
  codeArea.className='erl-stepper-code';side.className='erl-stepper-side';
  codeArea.append(...Array.from(root.children));root.append(codeArea,side);
  const fields=[];
  // Variable changes and newly printed output occupy trace rows in execution
  // order. The synthetic returned-value field and scope exits are not assignments.
  const variables=keys.filter(key=>key!=='output'&&key!=='returned');
  const hasOutput=keys.includes('output');
  const rows=[];
  const table=document.createElement('table'),head=document.createElement('thead'),header=document.createElement('tr'),body=document.createElement('tbody');
  table.className='erl-stepper-trace';table.setAttribute('aria-label','Trace table');
  const caption=document.createElement('caption');caption.textContent='Trace table';table.append(caption);
  for(const name of ['Line',...variables,...(hasOutput?['Output']:[])]){
    const th=document.createElement('th');th.scope='col';th.textContent=name;header.append(th);
  }
  head.append(header);table.append(head,body);
  const known=value=>value!==undefined&&value!==null&&value!=='—'&&value!=='Out of scope';
  frames.forEach((frame,i)=>{
    const previous=i&&runs[i]===runs[i-1]?frames[i-1].values:{};
    const changes=variables.map(key=>known(frame.values[key])&&frame.values[key]!==previous[key]?String(frame.values[key]):'');
    if(hasOutput){
      const before=String(previous.output??''),after=String(frame.values.output??'');
      const printed=after===before?'':after.startsWith(before)?after.slice(before.length).replace(/^\n/,''):after;
      changes.push(printed);
    }
    if(!changes.some(value=>value!==''))return;
    const row=document.createElement('tr'),values=[String(frame.line),...changes];
    const cells=values.map(()=>{const td=document.createElement('td');row.append(td);return td;});
    body.append(row);rows.push({frame:i,run:runs[i],row,cells,values});
  });
  if(variables.length||hasOutput)side.append(table);
  if(hasOutput){
    const terminal=document.createElement('div'),label=document.createElement('span'),output=document.createElement('pre');
    terminal.className='erl-stepper-terminal';
    label.textContent='Terminal output';output.setAttribute('data-nl-exec-value','output');
    output.setAttribute('aria-label','Terminal output');
    terminal.append(label,output);side.append(terminal);fields.push(output);
  }
  const execution=attachErlExecution(panel,frames,fields);
  if(!execution)return null;
  const status=panel.nextElementSibling;
  if(status?.classList.contains('nl-exec-status'))root.append(status);
  const show=n=>{
    execution.show(n);
    const run=runs[execution.at];
    caption.textContent=runCount>1?'Trace table · Test '+run+' of '+runCount:'Trace table';
    for(const row of rows){
      const sameRun=row.run===run;
      row.row.hidden=!sameRun;
      const visible=sameRun&&row.frame<=execution.at;
      row.cells.forEach((cell,i)=>{cell.textContent=visible?row.values[i]:'';});
    }
  };
  show(0);
  root.lessonStepper={
    canStep(direction){return (direction===1||direction===-1)&&execution.at+direction>=0&&execution.at+direction<=execution.last;},
    step(direction){if(!this.canStep(direction))return false;show(execution.at+direction);return true;}
  };
  root.addEventListener('lesson-stepper-reset',()=>show(0));
  return root;
}

/* Published Q3/Q4 rendering remains owned by the shared Do Now module.
   Enhance only its successfully rendered, explicitly opted-in ERL answer.
   No changes to the published question, LHS or navigation. */
export async function installDoNowErlStepper(renderPanel){
  const match=location.pathname.match(/\/lessons\/j277\/lesson-(\d{3})(?:\/|\.html|$)/i);
  const section=document.getElementById('do-now');
  if(!match||!section)return;
  const response=new URLSearchParams(location.search).get('central-do-now')==='1'
    ?await (await import("/data/database/central-j277-retrieval.mjs")).centralJ277BankResponse("q34",fetch)
    :await fetch('../../../data/do-now/j277-q34-sources.json',{cache:'no-store'});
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
      if(stepper){
        original.replaceWith(stepper);
        answer.closest('.donow-review')?.classList.add('j277-erl-review');
      }
    }
    return true;
  };
  if(enhance())return;
  const observer=new MutationObserver(()=>{if(enhance())observer.disconnect();});
  observer.observe(section,{attributes:true,attributeFilter:['data-j277-q34-reviewed']});
}
