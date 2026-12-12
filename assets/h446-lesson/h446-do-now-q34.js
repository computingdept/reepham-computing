/* Shared H446 Do Now Q3/Q4 replacement contract.
   Text replacements own the entire prompt and answer, including working.
   Media-rich authored cards remain intact until a compatible replacement
   is explicitly reviewed. No layout, navigation or other phase changes. */
export function validReplacement(source) {
  const r=source?.replacement;
  if(r?.worked)return validWorked(r)?r:null;
  return r&&typeof r.question==='string'&&r.question.trim()
    &&typeof r.answer==='string'&&r.answer.trim()?r:null;
}

/* A compact trace is explicit, reviewed data, never inferred from answer prose.
   The renderer is course-neutral and can be reused by J277 question sources. */
export function buildDoNowTrace(trace) {
  if(!trace||!Array.isArray(trace.columns)||trace.columns.length<2||trace.columns.length>6
    ||!trace.columns.every(value=>typeof value==='string'&&value.trim())
    ||!Array.isArray(trace.rows)||!trace.rows.length||trace.rows.length>8
    ||!trace.rows.every(row=>Array.isArray(row)&&row.length===trace.columns.length
      &&row.every(value=>typeof value==='string'&&value.trim()))
    ||typeof trace.result!=='string'||!trace.result.trim()
    ||typeof trace.note!=='string')return null;
  const working=document.createElement('div');
  working.className='donow-worked-trace';
  const table=document.createElement('table');
  table.className='donow-trace-table';
  table.setAttribute('aria-label','Worked trace table');
  const head=document.createElement('thead');
  const headerRow=document.createElement('tr');
  for(const value of trace.columns){
    const cell=document.createElement('th');
    cell.scope='col';cell.textContent=value;headerRow.append(cell);
  }
  head.append(headerRow);table.append(head);
  const body=document.createElement('tbody');
  for(const row of trace.rows){
    const tr=document.createElement('tr');
    row.forEach((value,index)=>{
      const cell=document.createElement(index===0?'th':'td');
      if(index===0)cell.scope='row';
      cell.textContent=value;tr.append(cell);
    });
    body.append(tr);
  }
  table.append(body);working.append(table);
  if(trace.note){
    const note=document.createElement('p');
    note.className='donow-trace-note';note.textContent=trace.note;working.append(note);
  }
  return working;
}

export function replaceDoNowText(card,review,answerPanel,replacement,headingText) {
  const prompts=[...card.querySelectorAll(':scope > p')];
  const reviewPrompt=review.querySelector('.review-question');
  const reviewAnswer=answerPanel.querySelector('.review-answer');
  const label=answerPanel.querySelector('.review-label');
  if(!prompts.length||!reviewPrompt||!reviewAnswer)return false;

  // Text-only bank records cannot safely replace diagrams, tables or
  // separately formatted working. Keep the authored content in those cases.
  const media='svg,img,figure,table,pre,canvas,video,audio,iframe,object,embed,math';
  if([card,review,answerPanel].some(node=>node.querySelector(media)))return false;

  prompts[0].textContent=replacement.question;
  for(const extra of prompts.slice(1))extra.remove();
  reviewPrompt.textContent=replacement.question;
  const title=review.querySelector(':scope > h2');
  if(title)title.textContent=headingText==='RETRIEVAL'?'Retrieval':'Challenge';
  reviewAnswer.textContent=replacement.answer;
  // The bank answer is complete: do not retain an explanation for the
  // superseded question. Preserve the existing label and answer elements.
  const steps=replacement.steps;
  const trace=buildDoNowTrace(replacement.trace);
  answerPanel.classList.toggle('donow-has-trace',Boolean(trace));
  if(trace){
    const resultLabel=document.createElement('span');
    resultLabel.className='donow-worked-result-label';
    resultLabel.textContent='FINAL ANSWER';
    reviewAnswer.textContent=replacement.trace.result;
    reviewAnswer.classList.add('donow-worked-result');
    answerPanel.replaceChildren(...(label?[label]:[]),trace,resultLabel,reviewAnswer);
  }else if(Array.isArray(steps)&&steps.length>=2&&steps.every(step=>typeof step==='string'&&step.trim())){
    const working=document.createElement('ol');
    working.className='donow-worked-steps';
    working.setAttribute('aria-label','Worked steps');
    for(const step of steps){
      const item=document.createElement('li');
      item.textContent=step;
      working.append(item);
    }
    const resultLabel=document.createElement('span');
    resultLabel.className='donow-worked-result-label';
    resultLabel.textContent='FINAL ANSWER';
    reviewAnswer.classList.add('donow-worked-result');
    answerPanel.replaceChildren(...(label?[label]:[]),working,resultLabel,reviewAnswer);
  }else{
    reviewAnswer.classList.remove('donow-worked-result');
    answerPanel.replaceChildren(...(label?[label]:[]),reviewAnswer);
  }
  return true;
}

/* Structured bank records, rendered with the approved worked-answer layout. No HTML from bank data. */
/* Reviewed expected results: two labelled columns, never inferred from prose. */
function validExpectedResults(tests) {
  const nonBlank=value=>typeof value==='string'&&value.trim().length>0;
  return Boolean(tests&&Array.isArray(tests.columns)&&tests.columns.length===2&&
    tests.columns.every(nonBlank)&&Array.isArray(tests.rows)&&tests.rows.length>=1&&tests.rows.length<=6&&
    tests.rows.every(row=>Array.isArray(row)&&row.length===2&&row.every(nonBlank)));
}
export function validWorked(replacement) {
  const nonBlank=value=>typeof value==='string'&&value.trim().length>0;
  const blockValid=block=>block&&(
    (['text','code'].includes(block.type)&&nonBlank(block.text))||
    (block.type==='normalise'&&['beforeMantissa','beforeExponent','afterMantissa','afterExponent'].every(k=>nonBlank(block[k]))&&
      ['mantissaAction','exponentAction'].every(k=>nonBlank(block[k])))
  );
  const w=replacement?.worked;
  return Boolean(replacement&&nonBlank(replacement.question)&&w&&Array.isArray(w.steps)&&w.steps.length>=1&&w.steps.length<=5&&
    w.steps.every(step=>step&&nonBlank(step.title)&&Array.isArray(step.blocks)&&step.blocks.length>=1&&step.blocks.length<=4&&step.blocks.every(blockValid))&&
    w.final&&nonBlank(w.final.label)&&
    (nonBlank(w.final.value)||nonBlank(w.final.note)||validExpectedResults(w.final.tests))&&
    (w.final.tests===undefined||validExpectedResults(w.final.tests))&&
    (w.final.value===undefined||typeof w.final.value==='string')&&
    (w.final.note===undefined||typeof w.final.note==='string')&&
    (replacement.questionCode===undefined||nonBlank(replacement.questionCode)));
}
function buildWorked(replacement) {
  if(!validWorked(replacement))return null;
  const el=(tag,cls,text)=>{
    const node=document.createElement(tag);
    if(cls)node.className=cls;
    if(text!==undefined)node.textContent=text;
    return node;
  };
  const blockNode=block=>{
    if(block.type==='text')return el('p','',block.text);
    if(block.type==='code'){
      const pre=el('pre',['csharp','erl'].includes(block.language)?'donow-source-code':'');
      if(block.emphasizeLast===true&&block.text.includes('\n')){
        const i=block.text.lastIndexOf('\n');
        pre.append(document.createTextNode(block.text.slice(0,i+1)),el('strong','',block.text.slice(i+1)));
      }else pre.textContent=block.text;
      return pre;
    }
    const grid=el('div','pilot-normalise');
    grid.setAttribute('aria-label',`Mantissa ${block.beforeMantissa} becomes ${block.afterMantissa}; exponent ${block.beforeExponent} becomes ${block.afterExponent}`);
    grid.append(el('span','','Mantissa'),el('span','','Exponent'),el('code','',block.beforeMantissa),el('code','',block.beforeExponent),el('span','pilot-shift',block.mantissaAction),el('span','pilot-shift',block.exponentAction),el('code','',block.afterMantissa),el('code','',block.afterExponent));
    return grid;
  };
  const answer=el('div','review-answer worked-pilot');
  for(const step of replacement.worked.steps){
    const part=el('div','pilot-step');
    part.append(el('h3','',step.title),...step.blocks.map(blockNode));
    answer.append(part);
  }
  const results=replacement.worked.final.tests;
  const final=el('div',results?'pilot-final pilot-expected-results':'pilot-final');
  final.append(el(results?'h3':'span','',replacement.worked.final.label));
  if(results){
    const table=el('table','pilot-results-table');
    table.setAttribute('aria-label','Expected results');
    const head=el('thead'),header=el('tr');
    for(const value of results.columns){
      const th=el('th','',value);
      th.scope='col';header.append(th);
    }
    head.append(header);table.append(head);
    const body=el('tbody');
    for(const row of results.rows){
      const tr=el('tr');
      const input=el('th','',row[0]);input.scope='row';
      tr.append(input,el('td','',row[1]));
      body.append(tr);
    }
    table.append(body);final.append(table);
  }
  if(replacement.worked.final.value)final.append(el('code','',replacement.worked.final.value));
  if(replacement.worked.final.note)final.append(el('p','',replacement.worked.final.note));
  answer.append(final);
  return answer;
}
export function replaceWorkedDoNow(card,review,answerPanel,replacement,headingText) {
  const answer=buildWorked(replacement);
  const label=answerPanel.querySelector('.review-label');
  const heading=card.querySelector(':scope > strong');
  const reviewPrompt=review.querySelector('.review-question');
  const title=review.querySelector(':scope > h2');
  if(!answer||!heading||!reviewPrompt||!title)return false;
  const promptNodes=()=>{
    const nodes=replacement.question.split(/\n+/).filter(Boolean).map(line=>{
      const p=document.createElement('p');
      if(line.startsWith('Write ')){
        const command=document.createElement('strong');command.textContent='Write';
        p.append(command,document.createTextNode(line.slice(5)));
      }else p.textContent=line;
      return p;
    });
    if(replacement.questionCode){
      const pre=document.createElement('pre');
      pre.className='donow-source-code';
      pre.textContent=replacement.questionCode;
      nodes.push(pre);
    }
    return nodes;
  };
  card.replaceChildren(heading,...promptNodes());
  const prompt=document.createElement('div');
  prompt.className='review-question';
  prompt.append(...promptNodes());
  reviewPrompt.replaceWith(prompt);
  title.textContent=headingText==='RETRIEVAL'?'Retrieval':'Challenge';
  answerPanel.classList.remove('donow-has-trace');
  answerPanel.replaceChildren(...(label?[label]:[]),answer);
  return true;
}
