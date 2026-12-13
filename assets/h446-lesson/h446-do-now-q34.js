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
function validVisual(block){
  const str=x=>typeof x==='string'&&x.trim().length>0;
  const int=x=>Number.isInteger(x);
  if(block.type==='logic-truth-table'){
    if(block.mode==='inputs')return [2,3].includes(block.inputs)&&int(block.reveal)&&block.reveal>=1&&block.reveal<=block.inputs;
    if(block.mode==='gate')return ['AND','OR'].includes(block.gate)&&[1,2,3].includes(block.reveal);
    if(block.mode==='selected-circuit')return ['AND','OR'].includes(block.first)&&['AND','OR'].includes(block.second)&&Array.isArray(block.combinations)&&block.combinations.length>=1&&block.combinations.length<=8&&block.combinations.every(v=>typeof v==='string'&&/^[01]{3}$/.test(v))&&new Set(block.combinations).size===block.combinations.length&&[1,2].includes(block.reveal);
    return ['AND','OR'].includes(block.first)&&['AND','OR'].includes(block.second)&&[0,1,2].includes(block.reveal);
  }
  if(block.type==='simple-diagram'){
    if(block.kind==='logic-gate')return ['AND','OR'].includes(block.gate)&&[1,2].includes(block.reveal);
    if(block.kind==='logic-circuit')return ['AND','OR'].includes(block.first)&&['AND','OR'].includes(block.second)&&[1,2].includes(block.reveal);
    if(block.kind==='mesh')return [1,2].includes(block.reveal);
    if(block.kind==='sequence')return ['input','process','output'].every(k=>str(block[k])&&block[k].length<=28)&&[1,2].includes(block.reveal);
    if(block.kind==='hierarchy'){
      const base=str(block.root)&&block.root.length<=22&&Array.isArray(block.children)&&block.children.length===3&&block.children.every(v=>str(v)&&v.length<=20);
      if(!base)return false;
      if(block.branch===undefined)return [1,2].includes(block.reveal);
      const b=block.branch;
      return b&&int(b.parent)&&b.parent>=0&&b.parent<3&&Array.isArray(b.children)&&b.children.length===2&&b.children.every(v=>str(v)&&v.length<=14)&&[1,2,3].includes(block.reveal);
    }
    return false;
  }
  if(block.type==='array-index-grid'){
    return Array.isArray(block.values)&&block.values.length>=2&&block.values.length<=6&&block.values.every(v=>int(v)&&Math.abs(v)<=999)&&int(block.index)&&block.index>=0&&block.index<block.values.length&&str(block.name)&&block.name.length<=18;
  }
  if(block.type==='star-topology-grid'){
    return int(block.endpoints)&&block.endpoints>=3&&block.endpoints<=6&&[1,2].includes(block.reveal)&&(block.failedCable===undefined||(block.reveal===2&&int(block.failedCable)&&block.failedCable>=1&&block.failedCable<=block.endpoints))&&(block.switchFailed===undefined||(block.reveal===2&&block.switchFailed===true&&block.failedCable===undefined));
  }
  if(block.type==='selection-flowchart'){
    return ['input','condition','yes','no'].every(k=>str(block[k])&&block[k].length<=26)&&[1,2].includes(block.reveal)&&(block.mode===undefined||block.mode==='validation');
  }
  if(block.type==='linear-search-grid'){
    return Array.isArray(block.values)&&block.values.length>=2&&block.values.length<=6&&block.values.every(v=>int(v)&&Math.abs(v)<=999)&&int(block.target)&&int(block.checked)&&block.checked>=1&&block.checked<=block.values.length&&(block.values.indexOf(block.target)<0||block.checked<=block.values.indexOf(block.target)+1);
  }
  if(block.type==='numerical-calculation'){
    const count=v=>int(v)&&v>0&&v<=1000000000;
    if(block.mode==='capacity')return Array.isArray(block.depths)&&block.depths.length>=1&&block.depths.length<=2&&block.depths.every(v=>int(v)&&v>=1&&v<=16)&&['characters','colours'].includes(block.unit)&&(block.required===undefined||count(block.required));
    if(block.mode==='image-scale')return count(block.width)&&count(block.height)&&int(block.factor)&&block.factor>=2&&block.factor<=4;
    if(block.mode==='formula')return Array.isArray(block.factors)&&block.factors.length>=1&&block.factors.length<=3&&block.factors.every(f=>f&&count(f.value)&&str(f.label)&&f.label.length<=25)&&(block.divisor===undefined||(count(block.divisor)&&str(block.divisorLabel)&&block.divisorLabel.length<=25))&&str(block.unit)&&block.unit.length<=16&&typeof block.showResult==='boolean';
    if(block.mode==='compression')return count(block.original)&&count(block.compressed)&&block.compressed<=block.original&&['bytes','KB','MB','GB'].includes(block.unit);
    return false;
  }
  if(block.type==='binary-place-grid'){
    if(block.mode==='hex')return typeof block.hex==='string'&&/^[0-9A-F]{2}$/.test(block.hex)&&[1,2].includes(block.reveal);
    if(block.mode==='shift')return typeof block.bits==='string'&&/^[01]{8}$/.test(block.bits)&&['left','right'].includes(block.direction);
    if(block.mode==='addition')return typeof block.a==='string'&&/^[01]{8}$/.test(block.a)&&typeof block.b==='string'&&/^[01]{8}$/.test(block.b)&&int(block.reveal)&&block.reveal>=0&&block.reveal<=8;
    const rows=block.rows;
    return Array.isArray(rows)&&rows.length>=1&&rows.length<=2&&rows.every(row=>row&&typeof row.bits==='string'&&/^[01]{8}$/.test(row.bits)&&str(row.label)&&row.label.length<=22)&&typeof block.showValue==='boolean';
  }
  if(block.type==='network-process'){
    if(!int(block.stage)||block.stage<0||block.stage>2)return false;
    if(['encapsulation','dns-routing'].includes(block.kind))return true;
    if(block.kind!=='packet-recovery')return false;
    const e=block.expected,a=block.arrival;
    return Array.isArray(e)&&e.length>=2&&e.length<=5&&e.every(n=>int(n)&&n>=1&&n<=99)&&new Set(e).size===e.length&&Array.isArray(a)&&a.length===e.length-1&&new Set(a).size===a.length&&a.every(n=>e.includes(n));
  }
  if(block.type==='network-route'){
    return ['local','remote'].includes(block.route);
  }
  if(block.type==='erd'){
    const e=block.entities,r=block.relationships;
    return Array.isArray(e)&&e.length>=2&&e.length<=3&&e.every(n=>str(n)&&n.length<=16)&&new Set(e).size===e.length&&Array.isArray(r)&&r.length===e.length-1&&r.every((link,i)=>link&&link.from===e[i]&&link.to===e[i+1]&&['one','many'].includes(link.fromCardinality)&&['one','many'].includes(link.toCardinality));
  }
  if(block.type==='matrix'){
    const rows=block.rowLabels,cols=block.columnLabels,v=block.values;
    if(!Array.isArray(rows)||!Array.isArray(cols)||rows.length<2||rows.length>4||cols.length<2||cols.length>4||!rows.every(str)||!cols.every(str)||!str(block.rowAxis)||!str(block.columnAxis)||!Array.isArray(v)||v.length!==rows.length||!v.every(row=>Array.isArray(row)&&row.length===cols.length&&row.every(n=>n===0||n===1)))return false;
    return block.groups===undefined||Array.isArray(block.groups)&&block.groups.every(g=>g&&[g.row,g.col,g.rows,g.cols].every(int)&&g.row>=0&&g.col>=0&&g.rows>0&&g.cols>0&&g.row+g.rows<=rows.length&&g.col+g.cols<=cols.length&&[1,2,4,8,16].includes(g.rows*g.cols)&&v.slice(g.row,g.row+g.rows).every(row=>row.slice(g.col,g.col+g.cols).every(n=>n===1)));
  }
  if(block.type==='comparison-table'){
    return Array.isArray(block.columns)&&block.columns.length>=2&&block.columns.length<=4&&block.columns.every(str)&&Array.isArray(block.rows)&&block.rows.length>0&&block.rows.length<=6&&block.rows.every(row=>Array.isArray(row)&&row.length===block.columns.length&&row.every(str))&&(block.emphasizeRows===undefined||Array.isArray(block.emphasizeRows)&&block.emphasizeRows.every(i=>int(i)&&i>=0&&i<block.rows.length));
  }
  if(block.type==='structure-trace'){
    const c=block.capacity;
    return ['stack','queue'].includes(block.kind)&&int(c)&&c>=1&&c<=5&&Array.isArray(block.states)&&block.states.length>=1&&block.states.length<=6&&block.states.every(s=>{
      if(!s||!str(s.operation)||!Array.isArray(s.cells)||s.cells.length!==c||!s.cells.every(n=>n===null||int(n))||(s.removed!==undefined&&!int(s.removed)))return false;
      if(block.kind==='stack')return int(s.top)&&s.top>=-1&&s.top<c&&s.cells.every((n,i)=>i<=s.top?n!==null:n===null);
      return int(s.front)&&int(s.rear)&&s.front>=0&&s.front<=c&&s.rear>=-1&&s.rear<c&&s.front<=s.rear+1&&s.cells.every((n,i)=>i>=s.front&&i<=s.rear?n!==null:n===null);
    });
  }
  return false;
}
function buildVisual(block){
  if(!validVisual(block))return null;
  const h=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
  const svgEl=(tag,attrs,text)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [key,val] of Object.entries(attrs))n.setAttribute(key,String(val));if(text!==undefined)n.textContent=String(text);return n;};
  const svg=(w,h,label)=>svgEl('svg',{class:'pilot-visual',viewBox:`0 0 ${w} ${h}`,role:'img','aria-label':label});
  const label=(parent,x,y,text,cls='pv-label',extra={})=>parent.append(svgEl('text',{x,y,class:cls,'text-anchor':'middle',...extra},text));
  const rect=(parent,x,y,w,h,cls,rx=0)=>parent.append(svgEl('rect',{x,y,width:w,height:h,rx,class:cls}));
  if(block.type==='logic-truth-table'){
    if(block.mode){
      const op=(a,b,g)=>g==='AND'?a&b:a|b;
      const inputs=block.mode==='gate'?2:block.mode==='inputs'?block.inputs:3;
      const heads=['A','B','C'].slice(0,inputs);
      if(block.mode==='gate')heads.push('Q');
      if(block.mode==='selected-circuit')heads.push('X','Q');
      const combinations=block.mode==='selected-circuit'?block.combinations:Array.from({length:2**inputs},(_,i)=>i.toString(2).padStart(inputs,'0'));
      const active=block.mode==='selected-circuit'?inputs+block.reveal-1:block.reveal-1;
      const rows=combinations.map(bits=>{
        const row=bits.split('').map(Number);
        if(block.mode==='gate')row.push(op(row[0],row[1],block.gate));
        if(block.mode==='selected-circuit'){const x=op(row[0],row[1],block.first);row.push(x,op(x,row[2],block.second));}
        return row.map((v,j)=>j<=active?v:null);
      });
      const w=Math.min(100,480/heads.length),rh=28,x0=(520-w*heads.length)/2,y0=6;
      const s=svg(520,(rows.length+1)*rh+12,'Truth table; '+heads.join(', ')+'; '+rows.map(row=>row.map(v=>v===null?'not revealed':v).join(', ')).join('; '));
      const cell=(i,j,v,header=false)=>{
        const x=x0+j*w,y=y0+(i+1)*rh,focus=j===active,shown=v!==null;
        s.append(svgEl('rect',{x,y,width:w,height:rh,fill:focus?'#fef3c7':header?'#e3f2e8':shown?'#eef6f0':'#f8faf9',stroke:focus?'#b45309':'#90b2a1','stroke-width':focus?1.6:1}));
        s.append(svgEl('text',{x:x+w/2,y:y+20,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':17,'font-weight':header||focus?700:500,fill:focus?'#92400e':shown?'#183d2f':'#64748b'},shown?v:'—'));
      };
      heads.forEach((v,j)=>cell(-1,j,v,true));
      rows.forEach((row,i)=>row.forEach((v,j)=>cell(i,j,v)));
      return s;
    }
    const op=(a,b,gate)=>gate==='AND'?a&b:a|b;
    const rows=Array.from({length:8},(_,i)=>{
      const a=(i>>2)&1,b=(i>>1)&1,c=i&1,x=op(a,b,block.first),q=op(x,c,block.second);
      return [a,b,c,block.reveal>=1?x:null,block.reveal>=2?q:null];
    });
    const headings=['A','B','C','X','Q'],s=svg(440,302,'Truth table; '+headings.join(', ')+'; '+rows.map(row=>row.map(v=>v===null?'not revealed':v).join(', ')).join('; '));
    const w=80,h=28,x0=20,y0=20;
    const ink='#183d2f',green='#16754c';
    const cell=(x,y,v,output,header)=>{
      const revealed=v!==null;
      s.append(svgEl('rect',{x,y,width:w,height:h,fill:header?'#e3f2e8':output&&revealed?'#e3f2e8':'#f8faf9',stroke:'#90b2a1','stroke-width':1}));
      s.append(svgEl('text',{x:x+w/2,y:y+20,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':17,'font-weight':header||output&&revealed?700:500,fill:output&&revealed?green:revealed?ink:'#64748b'},revealed?v:'—'));
    };
    headings.forEach((v,j)=>cell(x0+j*w,y0,v,j>=3,true));
    rows.forEach((row,i)=>row.forEach((v,j)=>cell(x0+j*w,y0+(i+1)*h,v,j>=3,false)));
    return s;
  }
  if(block.type==='simple-diagram'){
    const s=svg(520,block.kind==='sequence'?240:block.kind==='hierarchy'&&block.branch?260:190,block.kind+' diagram, stage '+block.reveal);
    const ink='#183d2f',green='#16754c',border='#90b2a1';
    const t=(x,y,v,size=17)=>s.append(svgEl('text',{x,y,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':size,'font-weight':700,fill:ink},v));
    const line=(x1,y1,x2,y2,color=green,dash=false)=>s.append(svgEl('line',{x1,y1,x2,y2,stroke:color,'stroke-width':2,...(dash?{'stroke-dasharray':'5 4'}:{})}));
    const node=(x,y,w,h,v,rx=4)=>{s.append(svgEl('rect',{x,y,width:w,height:h,rx,fill:'#e3f2e8',stroke:border,'stroke-width':1.6}));t(x+w/2,y+h/2+6,v);};
    const arrow=(x,y1,y2)=>{line(x,y1,x,y2);s.append(svgEl('path',{d:'M'+(x-5)+' '+(y2-6)+' L'+x+' '+y2+' L'+(x+5)+' '+(y2-6),stroke:green,fill:'none','stroke-width':2}));};
    if(block.kind==='logic-circuit'){
      const gate=(x,y,kind)=>{
        const and=kind==='AND';
        const d=and?'M0 -36 H46 A36 36 0 0 1 46 36 H0 Z':'M0 -36 Q57 -43 82 0 Q57 43 0 36 Q24 0 0 -36 Z';
        s.append(svgEl('path',{d,transform:'translate('+x+' '+y+')',fill:'#e3f2e8',stroke:ink,'stroke-width':2.3}));
        t(x+40,y+6,kind,15);
        return and?x:x+13;
      };
      const first=gate(90,57,block.first);
      line(32,39,first,39);line(32,75,first,75);t(18,44,'A');t(18,80,'B');
      line(172,57,240,57);t(207,45,'X',15);
      if(block.reveal===2){
        const second=gate(305,75,block.second);
        line(240,57,second,57);line(245,93,second,93);t(231,99,'C');
        line(387,75,478,75);t(496,81,'Q');
        t(260,163,'Q = (A '+block.first+' B) '+block.second+' C',18);
      }else t(260,163,'X = A '+block.first+' B',18);
      s.setAttribute('aria-label',block.reveal===1?'First gate: A '+block.first+' B gives X':'A '+block.first+' B gives X; X '+block.second+' C gives Q');
    }else if(block.kind==='logic-gate'){
      const and=block.gate==='AND';
      line(48,54,and?176:179,54);line(48,112,and?176:179,112);line(and?304:330,83,470,83);
      const path=and?'M176 32 H253 A51 51 0 0 1 253 134 H176 Z':'M160 32 Q270 19 330 83 Q270 147 160 134 Q213 83 160 32 Z';
      s.append(svgEl('path',{d:path,fill:'#e3f2e8',stroke:ink,'stroke-width':2.3}));
      t(30,60,'A');t(30,118,'B');t(488,89,'Q');t(258,166,block.reveal===2?block.gate+' · Q = A '+block.gate+' B':block.gate,19);
      s.setAttribute('aria-label',block.gate+' gate with inputs A and B and output Q');
    }else if(block.kind==='mesh'){
      const pts=[[105,39],[415,39],[105,145],[415,145]];
      const names=['A','B','C','D'];
      for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){
        const failed=block.reveal===2&&i===0&&j===1, route=block.reveal===2&&((i===0&&j===2)||(i===1&&j===2));
        line(...pts[i],...pts[j],failed?'#b45309':route?'#16754c':'#90b2a1',failed);
      }
      pts.forEach(([x,y],i)=>node(x-26,y-17,52,34,names[i]));
      if(block.reveal===2){t(260,22,'A–B link fails',16);t(260,181,'Alternative route: A → C → B',17);}
      else t(260,181,'Each device connects to the other three',17);
      s.setAttribute('aria-label',block.reveal===2?'Four-device mesh; A to B link failed; alternative A to C to B':'Four-device full mesh with six links');
    }else if(block.kind==='hierarchy'){
      if(block.branch){
        const centers=[86,260,434],parent=centers[block.branch.parent];
        node(170,8,180,38,block.root);
        if(block.reveal>=2){
          line(260,46,260,68);line(86,68,434,68);
          centers.forEach((x,i)=>{line(x,68,x,85);node(x-80,85,160,40,block.children[i]);});
        }
        if(block.reveal===3){
          const middle=Math.max(110,Math.min(410,parent)),left=middle-56,right=middle+56;
          line(parent,125,parent,150);line(Math.min(parent,left),150,Math.max(parent,right),150);
          [left,right].forEach((x,i)=>{line(x,150,x,170);node(x-52,170,104,42,block.branch.children[i]);});
          t(260,244,'Links show subproblems, not execution order',15);
        }
        s.setAttribute('aria-label',block.root+(block.reveal>=2?' decomposed into '+block.children.join(', '):'')+(block.reveal===3?'; '+block.children[block.branch.parent]+' decomposed into '+block.branch.children.join(', '):''));
        return s;
      }
      node(170,8,180,38,block.root);
      if(block.reveal===2){line(260,46,260,75);line(86,75,434,75);[86,260,434].forEach((x,i)=>{line(x,75,x,101);node(x-80,101,160,44,block.children[i]);});t(260,177,'Links show subproblems, not execution order',15);}
      s.setAttribute('aria-label',block.root+(block.reveal===2?' decomposed into '+block.children.join(', '):''));
    }else{
      const para=(y,v)=>{s.append(svgEl('polygon',{points:'158,'+y+' 382,'+y+' 362,'+(y+32)+' 138,'+(y+32),fill:'#f1f6f2',stroke:border,'stroke-width':1.6}));t(260,y+22,v,16);};
      node(208,4,104,28,'Start',14);arrow(260,32,46);para(46,block.input);
      if(block.reveal===2){arrow(260,78,92);node(138,92,244,34,block.process);arrow(260,126,140);para(140,block.output);arrow(260,172,190);node(208,190,104,30,'End',15);}
      s.setAttribute('aria-label','Start; '+block.input+(block.reveal===2?'; '+block.process+'; '+block.output+'; End':''));
    }
    return s;
  }
  if(block.type==='array-index-grid'){
    const {values,index,name}=block,s=svg(520,130,name+': '+values.join(', ')+'; index '+index+' contains '+values[index]);
    const cell=Math.min(82,Math.floor(440/values.length)),gap=5,x0=(520-(cell*values.length+gap*(values.length-1)))/2;
    label(s,260,20,name+' — index '+index,'pv-axis');
    values.forEach((value,j)=>{const x=x0+j*(cell+gap);label(s,x+cell/2,44,String(j),'pv-axis');rect(s,x,52,cell,44,j===index?'pv-one':'pv-cell',4);if(j===index)s.append(svgEl('rect',{x,y:52,width:cell,height:44,rx:4,fill:'none',stroke:'#16754c','stroke-width':3}));label(s,x+cell/2,81,String(value),'pv-value');});
    label(s,260,121,name+'['+index+'] = '+values[index],'pv-value');return s;
  }
  if(block.type==='star-topology-grid'){
    const failed=block.failedCable,offline=block.switchFailed===true;
    const description=block.reveal===1?'devices placed, cables not yet drawn':offline?'central switch failed; all computers disconnected':failed?'PC '+failed+' cable broken; other computers remain connected':'all computers connected to central switch';
    const s=svg(520,266,'Star topology: '+block.endpoints+' computers; '+description);
    const ink='#183d2f', green='#48685b', red='#a12b2b', grey='#87948e';
    const line=(x1,y1,x2,y2,colour=green,width=2.4,dash=false)=>s.append(svgEl('line',{x1,y1,x2,y2,stroke:colour,'stroke-width':width,'stroke-linecap':'round',...(dash?{'stroke-dasharray':'5 4'}:{})}));
    const shape=(x,y,w,h,fill,stroke=ink,rx=4)=>s.append(svgEl('rect',{x,y,width:w,height:h,rx,fill,stroke,'stroke-width':1.8}));
    const cross=(x,y)=>{line(x-5,y-5,x+5,y+5,red,2.6);line(x-5,y+5,x+5,y-5,red,2.6);};
    const rowPositions=n=>n===1?[120]:n===2?[54,186]:[40,120,200];
    const rightCount=Math.ceil(block.endpoints/2),leftCount=Math.floor(block.endpoints/2);
    const points=[...rowPositions(rightCount).map((y,i)=>({x:425,y,side:1,i,n:rightCount})),...rowPositions(leftCount).map((y,i)=>({x:95,y,side:-1,i,n:leftCount}))].map((p,i)=>({...p,id:i+1}));
    if(block.reveal===2)points.forEach(({x,y,side,i,n,id})=>{
      const x1=260+side*53,y1=120+(i-(n-1)/2)*12,x2=x-side*34,y2=y;
      if(id===failed){
        const mx=(x1+x2)/2,my=(y1+y2)/2,dx=x2-x1,dy=y2-y1,length=Math.hypot(dx,dy),gx=dx/length*13,gy=dy/length*13;
        line(x1,y1,mx-gx,my-gy,red,2.4,true);line(mx+gx,my+gy,x2,y2,red,2.4,true);cross(mx,my);
      }else line(x1,y1,x2,y2,offline?grey:green,2.4,offline);
    });
    // Switch chassis and visible ports are distinct from workstation screens.
    shape(207,99,106,42,offline?'#fce8e8':'#e3f2e8',offline?red:ink,5);
    for(let i=0;i<6;i++)shape(216+i*14,115,10,8,offline?'#fff':'#fff',offline?red:green,1);
    if(offline)cross(260,106);
    label(s,260,160,offline?'Switch failed':'Switch','pv-label',offline?{fill:red}:{});
    points.forEach(({x,y,id})=>{
      const down=offline||id===failed,colour=down?red:ink;
      shape(x-34,y-20,68,40,down?'#fce8e8':'#f1f6f2',colour,4);
      shape(x-28,y-14,56,28,'#ffffff',down?red:'#90b2a1',2);
      line(x,y+20,x,y+27,colour,2);
      line(x-15,y+28,x+15,y+28,colour,2.5);
      if(down)cross(x,y);
      label(s,x,y+45,'PC '+id+(down?' · offline':''),'pv-label',down?{fill:red}:{});
    });
    return s;
  }
  if(block.type==='selection-flowchart'){
    const s=svg(520,276,'Selection flowchart: input '+block.input+', decision '+block.condition+(block.reveal===2?', Yes '+block.yes+', No '+block.no:''));
    const ink='#183d2f',green='#16754c',border='#90b2a1';
    const t=(x,y,v,size=17)=>s.append(svgEl('text',{x,y,'text-anchor':'middle','font-size':size,'font-family':'Arial,sans-serif','font-weight':700,fill:ink},v));
    const shape=(points,fill='#f1f6f2')=>s.append(svgEl('polygon',{points,fill,stroke:border,'stroke-width':1.7}));
    const arrow=(x1,y1,x2,y2)=>{
      const angle=Math.atan2(y2-y1,x2-x1),h=7;
      s.append(svgEl('path',{d:'M'+x1+' '+y1+' L'+x2+' '+y2+' M'+(x2-h*Math.cos(angle-.55))+' '+(y2-h*Math.sin(angle-.55))+' L'+x2+' '+y2+' L'+(x2-h*Math.cos(angle+.55))+' '+(y2-h*Math.sin(angle+.55)),fill:'none',stroke:green,'stroke-width':1.6}));
    };
    const terminal=(y,v)=>{s.append(svgEl('rect',{x:210,y,width:100,height:28,rx:14,fill:'#e3f2e8',stroke:border,'stroke-width':1.7}));t(260,y+19,v,16);};
    terminal(4,'Start');arrow(260,32,260,46);
    shape('176,47 359,47 344,78 161,78');t(260,68,block.input);
    arrow(260,78,260,88);
    shape('260,88 366,123 260,158 154,123','#e3f2e8');t(260,128,block.condition,16);
    if(block.reveal===2&&block.mode==='validation'){
      arrow(260,158,260,181);t(281,171,'Yes',15);
      shape('176,182 359,182 344,213 161,213');t(260,203,block.yes,16);
      arrow(260,213,260,241);terminal(242,'End');
      s.append(svgEl('path',{d:'M366 123 H459 V62 H359',stroke:green,fill:'none','stroke-width':1.6}));
      arrow(379,62,359,62);t(413,113,'No',15);t(452,150,block.no,13);
      s.setAttribute('aria-label','Validation flowchart: '+block.input+'; '+block.condition+'; Yes '+block.yes+' then End; No returns to input.');
    }else if(block.reveal===2){
      arrow(154,123,122,123);arrow(122,123,122,174);t(132,113,'Yes',15);
      arrow(366,123,398,123);arrow(398,123,398,174);t(389,113,'No',15);
      shape('43,175 213,175 201,209 31,209');t(122,197,block.yes,16);
      shape('319,175 489,175 477,209 307,209');t(398,197,block.no,16);
      arrow(122,209,122,227);arrow(398,209,398,227);
      s.append(svgEl('path',{d:'M122 227 H398',stroke:green,fill:'none','stroke-width':1.6}));
      arrow(260,227,260,241);terminal(242,'End');
    }
    return s;
  }
  if(block.type==='linear-search-grid'){
    const {values,target,checked}=block, i=checked-1, found=values[i]===target, done=found||checked===values.length;
    const s=svg(520,160,'Linear search for '+target+'; checked '+values.slice(0,checked).join(', ')+(found?'; found at index '+i:done?'; not found':''));
    const cell=Math.min(74,Math.floor(430/values.length)),gap=6,x0=(520-(cell*values.length+gap*(values.length-1)))/2;
    label(s,260,21,'Target: '+target,'pv-axis');
    values.forEach((v,j)=>{const x=x0+j*(cell+gap);label(s,x+cell/2,47,String(j),'pv-axis');rect(s,x,55,cell,43,j===i&&found?'pv-one':'pv-cell',4);if(j===i)s.append(svgEl('rect',{x,y:55,width:cell,height:43,rx:4,fill:'none',stroke:'#16754c','stroke-width':3}));label(s,x+cell/2,83,String(v),'pv-value');label(s,x+cell/2,117,j<checked?(v===target?'Match':'No match'):'—','pv-axis');});
    label(s,260,148,found?'Found at index '+i:done?'Not found':values[i]+' ≠ '+target+'; move right','pv-value');return s;
  }
  if(block.type==='numerical-calculation'){
    const ink='#183d2f', muted='#48685b', border='#90b2a1', active='#e3f2e8', pale='#f1f6f2', green='#16754c';
    const fmt=n=>n.toLocaleString('en-GB',{maximumFractionDigits:6});
    const s=svg(520,block.mode==='image-scale'?234:190,'Numerical calculation: '+block.mode);
    const t=(x,y,text,size=20,weight=700,color=ink,anchor='middle')=>s.append(svgEl('text',{x,y,'text-anchor':anchor,'font-family':'Arial,sans-serif','font-size':size,'font-weight':weight,fill:color},text));
    const box=(x,y,w,h,fill=active,stroke=border)=>s.append(svgEl('rect',{x,y,width:w,height:h,rx:5,fill,stroke,'stroke-width':1.5}));
    if(block.mode==='capacity'){
      const max=Math.max(...block.depths.map(n=>2**n),block.required||0);
      block.depths.forEach((n,i)=>{
        const y=20+i*66, count=2**n;
        t(14,y+18,n+' bits',18,800,ink,'start');
        t(14,y+41,'2^'+n,15,600,muted,'start');
        box(104,y,390,27,pale);
        box(104,y,390*count/max,27,active,green);
        t(104,y+48,fmt(count)+' '+block.unit,18,800,ink,'start');
      });
      if(block.required!==undefined){
        const x=104+390*block.required/max;
        s.append(svgEl('line',{x1:x,y1:7,x2:x,y2:block.depths.length*66+2,stroke:'#92520b','stroke-width':2,'stroke-dasharray':'4 3'}));
        t(260,174,'Required: '+fmt(block.required)+' '+block.unit,18,800,'#92520b');
      }
      s.setAttribute('aria-label',block.depths.map(n=>n+' bits: '+2**n+' '+block.unit).join('; ')+(block.required?'; required '+block.required:''));
      return s;
    }
    if(block.mode==='image-scale'){
      const w=block.width,h=block.height,f=block.factor,scale=Math.min(164/(w*f),106/(h*f)), bw=w*scale,bh=h*scale;
      const images=[[126,w,h,bw,bh],[390,w*f,h*f,bw*f,bh*f]];
      images.forEach(([cx,iw,ih,dw,dh],i)=>{
        t(cx,20,i?'Enlarged':'Original',18);
        const x=cx-dw/2,y=36+(106-dh)/2;
        box(x,y,dw,dh,active);
        for(let k=1;k<4;k++){
          s.append(svgEl('line',{x1:x+dw*k/4,y1:y,x2:x+dw*k/4,y2:y+dh,stroke:border,'stroke-width':.8}));
          s.append(svgEl('line',{x1:x,y1:y+dh*k/4,x2:x+dw,y2:y+dh*k/4,stroke:border,'stroke-width':.8}));
        }
        t(cx,164,fmt(iw)+' × '+fmt(ih),20,800);
        t(cx,188,fmt(iw*ih)+' pixels',18,700);
      });
      t(260,96,'×'+f,22,800,green);
      t(260,221,'Pixel count: ×'+f*f,21,800);
      s.setAttribute('aria-label',w+' by '+h+' becomes '+w*f+' by '+h*f+'; pixel count multiplied by '+f*f+'; rectangles schematic');
      return s;
    }
    if(block.mode==='formula'){
      const factors=block.factors, width=Math.min(140,Math.floor(440/factors.length)), gap=22, total=factors.length*width+(factors.length-1)*gap, left=(520-total)/2;
      factors.forEach((f,i)=>{
        const x=left+i*(width+gap),mid=x+width/2;
        t(mid,23,f.label,14,700,muted);
        box(x,34,width,43,pale);
        t(mid,63,fmt(f.value),22,800);
        if(i<factors.length-1)t(x+width+gap/2,61,'×',20,800);
      });
      const divisor=block.divisor||1, value=factors.reduce((a,f)=>a*f.value,1)/divisor;
      if(block.divisor){
        s.append(svgEl('line',{x1:left,y1:89,x2:left+total,y2:89,stroke:muted,'stroke-width':2}));
        t(260,112,fmt(divisor),22,800);t(260,130,block.divisorLabel,13,700,muted);
      }
      box(88,144,344,38,block.showResult?active:'#f1f3f2');
      t(260,170,block.showResult?fmt(value)+' '+block.unit:'? '+block.unit,23,800,block.showResult?ink:'#727b76');
      s.setAttribute('aria-label',factors.map(f=>f.label+' '+f.value).join(' times ')+(block.divisor?' divided by '+divisor:'')+(block.showResult?' = '+value+' '+block.unit:''));
      return s;
    }
    if(block.mode==='compression'){
      const saved=block.original-block.compressed, max=block.original;
      [['Before',block.original,22],['After',block.compressed,83]].forEach(([label,value,y])=>{
        t(14,y+22,label,17,800,ink,'start');
        box(104,y,390,32,pale);
        box(104,y,390*value/max,32,active,green);
        t(104,y+49,fmt(value)+' '+block.unit,17,800,ink,'start');
      });
      t(260,176,fmt(block.original)+' − '+fmt(block.compressed)+' = '+fmt(saved)+' '+block.unit+' saved',19,800);
      s.setAttribute('aria-label','Original '+block.original+' '+block.unit+'; compressed '+block.compressed+'; saved '+saved);
      return s;
    }
  }
  if(block.type==='binary-place-grid'){
    if(block.mode==='addition'){
      const a=block.a,b=block.b,reveal=block.reveal, result=Array(8).fill(null), carries=Array(8).fill(0);
      let overflow=0;
      for(let j=7;j>=8-reveal;j--){
        const sum=Number(a[j])+Number(b[j])+carries[j];
        result[j]=sum%2;
        if(j>0)carries[j-1]=Math.floor(sum/2);else overflow=Math.floor(sum/2);
      }
      const done=reveal===8, boundary=8-reveal, s=svg(520,242,'Binary addition; '+reveal+' of 8 columns solved; result '+result.map(v=>v===null?'?':v).join('')+(done?'; overflow '+(overflow?'yes':'no'):''));
      const x0=87,cell=45,gap=5, mid=j=>x0+j*(cell+gap)+cell/2;
      const t=(x,y,value,size=20,weight=700,color='#183d2f',anchor='middle')=>s.append(svgEl('text',{x,y,'text-anchor':anchor,'font-family':'Arial,sans-serif','font-size':size,'font-weight':weight,fill:color},value));
      const box=(x,y,fill,stroke='#90b2a1')=>s.append(svgEl('rect',{x,y,width:cell,height:32,rx:4,fill,stroke,'stroke-width':1.4}));
      t(6,23,'Place',15,700,'#48685b','start');
      t(6,62,'First',15,700,'#48685b','start');
      t(6,103,'+ Second',15,700,'#48685b','start');
      t(6,150,'Result',15,700,'#48685b','start');
      t(6,190,'Carry in',15,700,'#48685b','start');
      for(let j=0;j<8;j++){
        const x=mid(j)-cell/2;
        t(mid(j),23,String(2**(7-j)),15,700,'#48685b');
        for(const [value,y] of [[a[j],40],[b[j],81]]){
          box(x,y,value==='1'?'#e3f2e8':'#ffffff');
          t(mid(j),y+24,value,24,800);
        }
        const v=result[j];box(x,128,v===null?'#f1f3f2':v===1?'#e3f2e8':'#ffffff',j===boundary?'#16754c':'#90b2a1');
        t(mid(j),152,v===null?'?':String(v),24,800,v===null?'#727b76':'#183d2f');
        if(j<7&&carries[j]===1){box(x,168,'#fff4df','#c58b35');t(mid(j),192,'1',23,800,'#92520b');}
        else t(mid(j),190,'–',18,700,'#727b76');
      }
      s.append(svgEl('line',{x1:87,y1:119,x2:482,y2:119,stroke:'#48685b','stroke-width':2}));
      if(done&&overflow){
        box(36,128,'#fff4df','#c58b35');t(58.5,152,'1',24,800,'#92520b');
        t(58.5,174,'9th bit',11,700,'#92520b');
      }
      if(done)t(285,231,overflow?'Overflow: yes — ninth bit cannot be stored':'Overflow: no',17,800,overflow?'#92520b':'#183d2f');
      else t(285,231,reveal===0?'Start with the rightmost column':reveal+' of 8 columns completed',17,700);
      return s;
    }
    if(block.mode==='shift'){
      const bits=block.bits, left=block.direction==='left', next=left?bits.slice(1)+'0':'0'+bits.slice(0,-1);
      const s=svg(520,225,'Logical '+block.direction+' shift: '+bits+' becomes '+next+'; discarded bit '+(left?bits[0]:bits[7])+'; zero fills the '+(left?'right':'left')+' end.');
      const x0=54, cell=46, gap=5, mid=j=>x0+j*(cell+gap)+cell/2;
      label(s,12,16,'Before','pv-axis',{'text-anchor':'start'});
      label(s,12,147,'After','pv-axis',{'text-anchor':'start'});
      for(let j=0;j<8;j++){
        label(s,mid(j),33,String(2**(7-j)),'pv-axis');
        rect(s,mid(j)-cell/2,39,cell,42,bits[j]==='1'?'pv-one':'pv-cell',4);
        label(s,mid(j),67,bits[j],'pv-value');
        rect(s,mid(j)-cell/2,151,cell,42,next[j]==='1'?'pv-one':'pv-cell',4);
        label(s,mid(j),179,next[j],'pv-value');
      }
      const arrow=(x1,y1,x2,y2,color)=>{
        const angle=Math.atan2(y2-y1,x2-x1),h=8;
        s.append(svgEl('path',{d:'M'+x1+' '+y1+' L'+x2+' '+y2+' M'+(x2-h*Math.cos(angle-.55))+' '+(y2-h*Math.sin(angle-.55))+' L'+x2+' '+y2+' L'+(x2-h*Math.cos(angle+.55))+' '+(y2-h*Math.sin(angle+.55)),fill:'none',stroke:color,'stroke-width':1.8,'stroke-linejoin':'round'}));
      };
      for(let j=0;j<8;j++){
        const dest=j+(left?-1:1);
        if(dest>=0&&dest<8)arrow(mid(j),84,mid(dest),146,'#48685b');
      }
      const discard=left?0:7, fill=left?7:0;
      arrow(mid(discard),84,left?18:504,110,'#b45309');
      label(s,left?29:491,126,'Lost '+bits[discard],'pv-axis');
      arrow(mid(fill),119,mid(fill),146,'#16754c');
      label(s,mid(fill),111,'0','pv-axis');
      label(s,260,217,'Result: '+next+' = '+parseInt(next,2),'pv-value');
      return s;
    }
    if(block.mode==='hex'){
      const digits=[...block.hex], values=digits.map(d=>parseInt(d,16));
      const s=svg(520,235,digits.map((d,i)=>i<block.reveal?d+' = '+values[i].toString(2).padStart(4,'0'):d+' not yet revealed').join('; '));
      const ink='#183d2f', muted='#48685b', border='#90b2a1';
      const t=(x,y,text,size=18,weight=700,color=ink)=>s.append(svgEl('text',{x,y,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':size,'font-weight':weight,fill:color},text));
      const box=(x,y,w,h,fill,stroke=border)=>s.append(svgEl('rect',{x,y,width:w,height:h,rx:6,fill,stroke,'stroke-width':1.5}));
      digits.forEach((digit,i)=>{
        const left=8+i*260, mid=left+122, shown=i<block.reveal, bits=values[i].toString(2).padStart(4,'0');
        box(left,4,244,205,'#f1f6f2','#b4c9bd');
        t(mid,24,i===0?'HIGH NIBBLE':'LOW NIBBLE',15,700,muted);
        box(mid-36,34,72,40,'#ffffff');
        t(mid,62,digit,27,800);
        t(mid,95,shown?String(values[i]):'?',20,700,shown?ink:'#727b76');
        s.append(svgEl('path',{d:'M'+mid+' 101 v12 m-5 -5 l5 5 l5 -5',fill:'none',stroke:muted,'stroke-width':1.5}));
        [8,4,2,1].forEach((weight,j)=>{
          const x=left+12+j*56;
          t(x+25,135,String(weight),17,700,muted);
          box(x,143,50,48,!shown?'#f1f3f2':bits[j]==='1'?'#e3f2e8':'#ffffff');
          t(x+25,176,shown?bits[j]:'?',27,800,shown?ink:'#727b76');
        });
      });
      if(block.reveal===2)t(260,229,values.map(v=>v.toString(2).padStart(4,'0')).join('  '),22,800);
      return s;
    }
    const rows=block.rows, width=520, cell=48, gap=3, x0=12, rowHeight=104;
    const s=svg(width,rows.length*rowHeight+24,rows.map(row=>row.label+': '+row.bits+(block.showValue?' = '+parseInt(row.bits,2):'')).join('; '));
    rows.forEach((row,i)=>{
      const y=12+i*rowHeight;
      label(s,x0,y+13,row.label,'pv-axis',{'text-anchor':'start'});
      [...row.bits].forEach((bit,j)=>{
        const x=x0+j*(cell+gap),value=2**(7-j);
        label(s,x+cell/2,y+35,String(value),'pv-axis');
        rect(s,x,y+41,cell,43,bit==='1'?'pv-one':'pv-cell',4);
        label(s,x+cell/2,y+69,bit,'pv-value');
      });
      if(block.showValue)label(s,470,y+68,String(parseInt(row.bits,2)),'pv-value');
    });
    if(block.showValue)label(s,470,47,'Denary','pv-axis');
    return s;
  }
  if(block.type==='network-process'){
    const stage=block.stage,kind=block.kind;
    const s=svg(510,kind==='packet-recovery'?154:kind==='encapsulation'?146:165,kind+' stage '+(stage+1));
    const box=(x,y,w,h,lines,active=false,muted=false)=>{
      s.append(svgEl('rect',{x,y,width:w,height:h,rx:4,fill:muted?'#f4f4f5':active?'#e4f5ee':'#ffffff',stroke:muted?'#a1a1aa':active?'#17663e':'#64748b','stroke-width':active?2.5:1.5,...(muted?{'stroke-dasharray':'5 4'}:{})}));
      lines.forEach((v,i)=>s.append(svgEl('text',{x:x+w/2,y:y+h/2+5+(i-(lines.length-1)/2)*18,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':16,'font-weight':700,fill:'#173c31'},v)));
    };
    const note=(x,y,t)=>s.append(svgEl('text',{x,y,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':15,fill:'#173c31'},t));
    const arrow=(x1,y1,x2,y2,active=true)=>{
      const angle=Math.atan2(y2-y1,x2-x1),h=9,c=active?'#17663e':'#9ca3af';
      s.append(svgEl('path',{d:'M'+x1+' '+y1+' L'+x2+' '+y2+' M'+(x2-h*Math.cos(angle-.5))+' '+(y2-h*Math.sin(angle-.5))+' L'+x2+' '+y2+' L'+(x2-h*Math.cos(angle+.5))+' '+(y2-h*Math.sin(angle+.5)),fill:'none',stroke:c,'stroke-width':2.5,'stroke-linejoin':'round'}));
    };
    if(kind==='encapsulation'){
      const fields=stage===0?[['TCP header','Ports'],['HTTP','Message']]:stage===1?[['IP header','IP addresses'],['TCP header','Ports'],['HTTP','Message']]:[['Frame','Header'],['IP','Header'],['TCP','Header'],['HTTP','Message'],['Frame','Trailer']];
      const width=490/fields.length;
      fields.forEach((f,i)=>box(10+i*width,48,width-2,54,f,i===0||(stage===2&&i===fields.length-1)));
      note(255,24,['TCP segment','IP packet','Link frame'][stage]);
      note(255,127,['TCP adds its header','IP adds its header','Link adds a header and trailer'][stage]);
      s.setAttribute('aria-label',fields.map(f=>f.join(' ')).join(', '));return s;
    }
    if(kind==='packet-recovery'){
      const e=block.expected,a=block.arrival,missing=e.find(n=>!a.includes(n)),size=54,gap=12;
      const row=(values,y,highlight,missingSlot=false)=>{
        const x=(510-(values.length*size+(values.length-1)*gap))/2;
        values.forEach((n,i)=>box(x+i*(size+gap),y,size,38,[String(n)],n===highlight,missingSlot&&n===missing));
      };
      if(stage===0){note(255,18,'Sent in order');row(e,25,null);note(255,84,'Arrival order');row(a,91,null);}
      if(stage===1){note(255,18,'Received data');row(a,25,null);note(255,84,'Missing data — retransmit');row([missing],91,missing);}
      if(stage===2){note(255,18,'Original arrival order + retransmission');row([...a,missing],25,missing);note(255,84,'Delivered in sequence');row(e,91,missing);}
      s.setAttribute('aria-label',stage===0?'Sent '+e.join(', ')+', received '+a.join(', '):stage===1?'Missing '+missing+' is retransmitted':'Reassembled '+e.join(', '));return s;
    }
    if(stage===0){
      box(15,50,145,60,['Browser'],true);box(350,50,145,60,['DNS server'],true);
      arrow(160,67,350,67);arrow(350,98,160,98);
      note(255,55,'Hostname');note(255,123,'Server IP address');
      s.setAttribute('aria-label','Browser asks DNS for hostname and receives server IP address');
    }else{
      const devices=[['Browser'],['Switch'],['Router'],['Remote','server']];
      devices.forEach((d,i)=>box(10+i*125,51,113,54,d,stage===1?i>=2:i===1||i===2));
      for(let i=0;i<3;i++)arrow(123+i*125,78,135+i*125,78,stage===1?i===2:i<2);
      note(255,25,stage===1?'Route towards destination IP':'Local Ethernet forwarding');
      note(255,134,stage===1?'Router uses destination IP':'Switch uses destination MAC');
      s.setAttribute('aria-label',stage===1?'Browser via switch and router to remote server; router uses destination IP':'Switch forwards local frames using destination MAC; router uses destination IP');
    }
    return s;
  }
  if(block.type==='network-route'){
    // Reusable schematic for a wireless laptop, wired printer and remote server.
    const remote=block.route==='remote';
    const s=svg(510,202,remote?'Laptop via wireless access point and switch, then router to a remote server':'Laptop via wireless access point and switch to a wired printer on the same LAN');
    const link=(d,active,wifi=false)=>s.append(svgEl('path',{d,fill:'none',stroke:active?'#17663e':'#9ca3af','stroke-width':active?4:2,'stroke-linecap':'round',...(wifi?{'stroke-dasharray':'5 5'}:{})}));
    const device=(x,y,lines,active)=>{
      s.append(svgEl('rect',{x,y,width:118,height:46,rx:6,fill:active?'#e4f5ee':'#f4f4f5',stroke:active?'#17663e':'#a1a1aa','stroke-width':2}));
      lines.forEach((line,i)=>s.append(svgEl('text',{x:x+59,y:y+23+(lines.length===1?6:(i===0?-3:15)),'text-anchor':'middle','font-size':17,'font-weight':700,'font-family':'Arial,sans-serif',fill:'#173c31'},line)));
    };
    // All active routes start with the wireless link, then enter the wired LAN.
    link('M133 57 H196',true,true);link('M314 57 H377',true);
    link('M436 80 V125',!remote);
    link('M436 80 V100 H255 V125',remote);
    link('M196 148 H133',remote);
    device(15,34,['Laptop'],true);device(196,34,['Access','point'],true);device(377,34,['Switch'],true);
    device(377,125,['Printer'],!remote);device(196,125,['Router'],remote);device(15,125,['Remote','server'],remote);
    s.append(svgEl('text',{x:164,y:26,'text-anchor':'middle','font-size':14,fill:'#173c31'},'Wi-Fi'));
    s.append(svgEl('text',{x:345,y:26,'text-anchor':'middle','font-size':14,fill:'#173c31'},'Wired LAN'));
    s.append(svgEl('text',{x:74,y:191,'text-anchor':'middle','font-size':14,fill:'#173c31'},'Other network'));
    return s;
  }
  if(block.type==='erd'){
    // OCR H446 ERD symbols: a plain end for one, a three-pronged end for many.
    const n=block.entities.length,boxW=132,gap=64,margin=10,w=2*margin+n*boxW+(n-1)*gap,y=17,boxH=48,mid=y+boxH/2;
    const description=block.relationships.map(r=>r.from+' '+r.fromCardinality+' to '+r.toCardinality+' '+r.to).join('; ');
    const s=svg(w,82,description);
    const line=(d)=>s.append(svgEl('path',{d,fill:'none',stroke:'#173c31','stroke-width':2.2,'stroke-linecap':'round','stroke-linejoin':'round'}));
    block.relationships.forEach((r,i)=>{
      const left=margin+i*(boxW+gap)+boxW,right=left+gap;
      line('M'+left+' '+mid+' H'+right);
      if(r.fromCardinality==='many')line('M'+left+' '+(mid-10)+' L'+(left+18)+' '+mid+' L'+left+' '+(mid+10));
      if(r.toCardinality==='many')line('M'+right+' '+(mid-10)+' L'+(right-18)+' '+mid+' L'+right+' '+(mid+10));
    });
    block.entities.forEach((name,i)=>{
      const x=margin+i*(boxW+gap);
      s.append(svgEl('rect',{x,y,width:boxW,height:boxH,fill:'#ffffff',stroke:'#173c31','stroke-width':2}));
      s.append(svgEl('text',{x:x+boxW/2,y:mid+6,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':18,'font-weight':700,fill:'#173c31'},name));
    });
    return s;
  }
  if(block.type==='comparison-table'){
    const table=h('table','pilot-results-table pilot-comparison-table');
    table.setAttribute('aria-label','Compare inputs in the group');
    const head=h('thead'),tr=h('tr');for(const v of block.columns){const cell=h('th','',v);cell.scope='col';tr.append(cell);}head.append(tr);table.append(head);
    const body=h('tbody');block.rows.forEach((row,i)=>{const tr=h('tr',block.emphasizeRows?.includes(i)?'pilot-keep':'');row.forEach((v,j)=>{const cell=h(j===0?'th':'td','',v);if(j===0)cell.scope='row';tr.append(cell);});body.append(tr);});table.append(body);return table;
  }
  if(block.type==='matrix'){
    const nr=block.rowLabels.length,nc=block.columnLabels.length,cell=48,x0=74,y0=51,w=x0+nc*cell+8,height=y0+nr*cell+8;
    const map=(showGroups)=>{
      const groupDesc=showGroups&&block.groups?.length?'; grouped cells '+block.groups.map(g=>`rows ${g.row+1} to ${g.row+g.rows}, columns ${g.col+1} to ${g.col+g.cols}`).join('; '):'';
      const s=svg(w,height,`${block.rowAxis} rows, ${block.columnAxis} columns; ${block.values.map(row=>row.join(' ')).join('; ')}${groupDesc}`);
      label(s,x0+nc*cell/2,16,`${block.columnAxis} columns`,'pv-axis');
      label(s,6,31,`${block.rowAxis} rows`,'pv-axis',{'text-anchor':'start'});
      block.columnLabels.forEach((v,j)=>label(s,x0+(j+.5)*cell,y0-8,v,'pv-axis'));
      block.rowLabels.forEach((v,i)=>label(s,x0-17,y0+(i+.5)*cell+6,v,'pv-axis'));
      block.values.forEach((row,i)=>row.forEach((v,j)=>{rect(s,x0+j*cell,y0+i*cell,cell,cell,v===1?'pv-one':'pv-cell');label(s,x0+(j+.5)*cell,y0+(i+.5)*cell+8,v,'pv-value');}));
      if(showGroups)for(const g of block.groups||[])rect(s,x0+g.col*cell+3,y0+g.row*cell+3,g.cols*cell-6,g.rows*cell-6,'pv-group',12);
      return s;
    };
    if(block.showBefore){const pair=h('div','pilot-visual-pair');for(const [title,grouped] of [['Complete map',false],['Grouped 1s',true]]){const panel=h('div','pilot-visual-panel');panel.append(h('h4','',title),map(grouped));pair.append(panel);}return pair;}
    const panel=h('div','pilot-visual-single');panel.append(map(true));return panel;
  }
  if(block.kind==='queue'){
    const c=block.capacity,w=510,rowH=40,x0=156,cell=48,y0=32,s=svg(w,y0+block.states.length*rowH+6,'Linear queue states, with array cells and front and rear indexes. '+block.states.map(s=>`${s.operation}: ${s.cells.map(v=>v??'empty').join(', ')}, front ${s.front}, rear ${s.rear}${s.removed===undefined?'':', removed '+s.removed}`).join('; '));
    label(s,5,18,'Operation','pv-axis',{'text-anchor':'start'});for(let i=0;i<c;i++)label(s,x0+(i+.5)*cell,18,i,'pv-axis');
    const fx=x0+c*cell+40,rx=fx+68;label(s,fx,18,'Front','pv-axis');label(s,rx,18,'Rear','pv-axis');
    block.states.forEach((state,i)=>{const y=y0+i*rowH;label(s,5,y+24,state.operation+(state.removed!==undefined?` (${state.removed})`:''),'pv-label',{'text-anchor':'start'});state.cells.forEach((v,j)=>{rect(s,x0+j*cell,y,cell-4,rowH-6,v===null?'pv-cell':'pv-one',4);if(v!==null)label(s,x0+j*cell+(cell-4)/2,y+24,v,'pv-value');});label(s,fx,y+24,state.front,'pv-value');label(s,rx,y+24,state.rear,'pv-value');});
    return s;
  }
  const c=block.capacity,n=block.states.length,colW=100,cellW=58,cellH=34,x0=35,y0=30,w=x0+n*colW+5,height=y0+c*cellH+53;
  const s=svg(w,height,'Stack states from bottom to top. '+block.states.map(s=>`${s.operation}: ${s.cells.map(v=>v??'empty').join(', ')}, top ${s.top}${s.removed===undefined?'':', removed '+s.removed}`).join('; '));
  for(let i=0;i<c;i++)label(s,15,y0+(c-1-i)*cellH+22,i,'pv-axis');
  block.states.forEach((state,i)=>{const x=x0+i*colW+(colW-cellW)/2;label(s,x+cellW/2,18,state.operation,'pv-label');state.cells.forEach((v,j)=>{const y=y0+(c-1-j)*cellH;rect(s,x,y,cellW,cellH-3,j===state.top?'pv-one':'pv-cell',4);if(v!==null)label(s,x+cellW/2,y+22,v,'pv-value');});label(s,x+cellW/2,y0+c*cellH+20,`top = ${state.top}`,'pv-axis');if(state.removed!==undefined)label(s,x+cellW/2,y0+c*cellH+40,`out: ${state.removed}`,'pv-output');});
  return s;
}
function validKmapStepper(b){
  const str=s=>typeof s==='string'&&s.trim().length>0;
  if(!b||b.type!=='kmap-stepper'||!/^[A-Z]$/.test(b.rowAxis)||!/^[A-Z]{1,2}$/.test(b.columnAxis)||new Set(b.rowAxis+b.columnAxis).size!==1+b.columnAxis.length||JSON.stringify(b.rowLabels)!=='["0","1"]'||!validVisual({...b,type:'matrix'}))return false;
  const three=b.columnAxis.length===2;
  const labels=three?['00','01','11','10']:['0','1'];
  if(JSON.stringify(b.columnLabels)!==JSON.stringify(labels))return false;
  // Reviewed pilot: a single rectangular group covering every 1.
  // Three-input maps use a group of four, leaving one constant literal.
  const size=three?4:2;
  if(!Array.isArray(b.groups)||b.groups.length!==1||b.groups[0].rows*b.groups[0].cols!==size)return false;
  if(b.values.flat().filter(n=>n===1).length!==size)return false;
  if(b.presentation!==undefined&&b.presentation!=='simplify')return false;
  return Array.isArray(b.stages)&&b.stages.length===(b.presentation==='simplify'?3:4)&&b.stages.every(s=>s&&str(s.title)&&[s.lines,s.equations].some(a=>Array.isArray(a)&&a.length>0)&&[s.lines,s.equations].every(a=>a===undefined||Array.isArray(a)&&a.length>=1&&a.length<=3&&a.every(str)));
}
function buildKmapStepper(b,final){
  const h=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
  const svgEl=(tag,attrs,text)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(text!==undefined)n.textContent=String(text);return n;};
  const three=b.columnAxis.length===2;
  const root=h('div','pilot-kmap-stepper lesson-stepper'),s=svgEl('svg',{viewBox:three?'0 0 585 207':'0 0 360 207',class:'pilot-kmap-svg',role:'img'});
  const txt=(x,y,text,cls)=>svgEl('text',{x,y,'text-anchor':'middle',class:cls},text);
  const group=b.groups[0],inside=(i,j)=>i>=group.row&&i<group.row+group.rows&&j>=group.col&&j<group.col+group.cols;
  const rowChanges=group.rows>1,colChanges=group.cols>1;
  const startX=three?75:90,cellWidth=120;
  const columnChanges=[...b.columnAxis].map((_,k)=>new Set(b.columnLabels.slice(group.col,group.col+group.cols).map(v=>v[k])).size>1);
  s.append(txt(startX+b.columnLabels.length*cellWidth/2,17,b.columnAxis,'pv-axis'),txt(25,125,b.rowAxis,'pv-axis'));
  const rowAxes=[],colAxes=[],cells=[];
  for(let i=0;i<2;i++){const a=txt(startX-24,93+i*76,b.rowLabels[i],'pv-axis');rowAxes.push(a);s.append(a);}
  for(let j=0;j<b.columnLabels.length;j++){const a=txt(startX+j*cellWidth+60,41,b.columnLabels[j],'pv-axis');colAxes.push(a);s.append(a);}
  for(let i=0;i<2;i++)for(let j=0;j<b.columnLabels.length;j++){
    const x=startX+j*cellWidth,y=50+i*76,box=svgEl('rect',{x,y,width:cellWidth,height:76,class:'pv-cell'});
    const vars=[b.rowAxis,...b.columnAxis],bits=b.rowLabels[i]+b.columnLabels[j];
    const offsets=three?[18,60,102]:[29,91],terms=vars.map((v,k)=>txt(x+offsets[k],y+25,(bits[k]==='0'?'¬':'')+v,'pk-term'));
    const ands=(three?[39,81]:[60]).map(o=>txt(x+o,y+25,'∧','pk-term'));
    const v=txt(x+60,y+60,b.values[i][j],'pk-value');
    s.append(box,...terms,...ands,v);cells.push({i,j,box,terms,ands,v});
  }
  const outline=svgEl('rect',{x:startX+group.col*cellWidth+5,y:50+group.row*76+5,width:group.cols*cellWidth-10,height:group.rows*76-10,rx:14,class:'pv-group'});
  s.append(outline);
  const top=h('div','pk-top'),status=h('span','pk-status');
  top.append(h('h3','','Worked Karnaugh map'),status);
  const detail=h('div','pk-detail');detail.setAttribute('aria-live','polite');
  root.append(top,s,detail);
  let step=0;
  const update=()=>{
    const stage=b.stages[step],offset=b.presentation==='simplify'?1:0,show=step+offset>=1,compare=step+offset>=2;
    status.textContent=`Step ${step+1} of ${b.stages.length}`;
    s.setAttribute('aria-label',`${b.rowAxis} rows, ${b.columnAxis} columns; ${b.values.map(row=>row.join(' ')).join('; ')}. ${stage.title}`);
    outline.setAttribute('visibility',show?'visible':'hidden');
    for(const {i,j,box,terms,ands,v} of cells){
      const grouped=show&&inside(i,j);
      box.setAttribute('class',grouped?'pv-one':'pv-cell');
      v.setAttribute('class',grouped?'pk-value pk-group-value':'pk-value');
      const changes=[rowChanges,...columnChanges];
      terms.forEach((term,k)=>term.setAttribute('class','pk-term'+(grouped&&compare?(changes[k]?' pk-changes':' pk-kept'):'')));
      ands.forEach(and=>and.setAttribute('class','pk-term'+(grouped&&compare?' pk-muted':'')));
    }
    rowAxes.forEach((a,i)=>a.setAttribute('class','pv-axis'+(compare?(rowChanges?' pk-muted':i===group.row?' pk-kept':''):'')));
    colAxes.forEach((a,i)=>a.setAttribute('class','pv-axis'+(compare?(colChanges?' pk-muted':i===group.col?' pk-kept':''):'')));
    const content=[h('h3','',stage.title)];
    for(const line of stage.lines||[])content.push(h('p','',line));
    for(const eq of stage.equations||[])content.push(h('p','pk-equation',eq));
    if(step===b.stages.length-1){
      content.push(h('div','pk-final',final.value));
      if(final.note)content.push(h('p','',final.note));
    }
    detail.replaceChildren(...content);
  };
  root.lessonStepper={
    canStep(direction){return (direction===1||direction===-1)&&step+direction>=0&&step+direction<b.stages.length;},
    step(direction){if(!this.canStep(direction))return false;step+=direction;update();return true;}
  };
  root.addEventListener('lesson-stepper-reset',()=>{step=0;update();});
  update();return root;
}
function validTreeStepper(b){
  if(!b||b.type!=='bst-stepper'||!Array.isArray(b.nodes)||b.nodes.length<2||b.nodes.length>7)return false;
  const used=new Map(),slots=new Set();
  for(const [i,n] of b.nodes.entries()){
    if(!n||!Number.isInteger(n.value)||used.has(n.value)||typeof n.explanation!=='string'||!n.explanation.trim())return false;
    if(i===0){if(n.parent!==null||n.side!=='root')return false;used.set(n.value,{path:'',low:-Infinity,high:Infinity});continue;}
    const parent=used.get(n.parent);
    if(!parent||!['left','right'].includes(n.side)||slots.has(n.parent+':'+n.side))return false;
    const left=n.side==='left',path=parent.path+(left?'L':'R'),low=left?parent.low:n.parent,high=left?n.parent:parent.high;
    if(path.length>2||n.value<=low||n.value>=high)return false;
    slots.add(n.parent+':'+n.side);used.set(n.value,{path,low,high});
  }
  return true;
}
function buildTreeStepper(b,final){
  const h=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;};
  const svgEl=(tag,attrs,value)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(value!==undefined)n.textContent=String(value);return n;};
  const root=h('div','pilot-step lesson-stepper'),top=h('div','pk-top'),status=h('span','pk-status');
  top.append(h('h3','','Construct the binary search tree'),status);
  const s=svgEl('svg',{viewBox:'0 0 400 218',class:'pilot-visual',role:'img'});
  const detail=h('div','pk-detail');detail.setAttribute('aria-live','polite');root.append(top,s,detail);
  const positions=new Map();
  for(const [i,n] of b.nodes.entries()){
    if(i===0)positions.set(n.value,{x:200,y:32,depth:0});
    else {const p=positions.get(n.parent),offset=p.depth===0?100:50;positions.set(n.value,{x:p.x+(n.side==='left'?-offset:offset),y:p.y+76,depth:p.depth+1});}
  }
  let step=0;
  const update=()=>{
    const visible=b.nodes.slice(0,step+1),current=visible[step];
    status.textContent='Step '+(step+1)+' of '+b.nodes.length;
    s.setAttribute('aria-label',visible.map(n=>n.side==='root'?n.value+' is root':n.value+' is '+n.side+' child of '+n.parent).join('; '));
    const edges=[],nodes=[];
    for(const n of visible){
      const p=positions.get(n.value);
      if(n.parent!==null){const q=positions.get(n.parent);const dx=p.x-q.x,dy=p.y-q.y,len=Math.hypot(dx,dy),ox=24*dx/len,oy=24*dy/len;edges.push(svgEl('line',{x1:q.x+ox,y1:q.y+oy,x2:p.x-ox,y2:p.y-oy,stroke:'currentColor','stroke-width':2,opacity:.65}));}
      nodes.push(svgEl('circle',{cx:p.x,cy:p.y,r:24,class:n===current?'pv-one':'pv-cell'}),svgEl('text',{x:p.x,y:p.y+8,'text-anchor':'middle',class:'pv-value'},n.value));
    }
    s.replaceChildren(...edges,...nodes);
    const content=[h('h3','','Insert '+current.value),h('p','',current.explanation)];
    if(step===b.nodes.length-1){content.push(h('p','pk-final',final.value));if(final.note)content.push(h('p','',final.note));}
    detail.replaceChildren(...content);
  };
  root.lessonStepper={canStep(direction){return (direction===1||direction===-1)&&step+direction>=0&&step+direction<b.nodes.length;},step(direction){if(!this.canStep(direction))return false;step+=direction;update();return true;}};
  root.addEventListener('lesson-stepper-reset',()=>{step=0;update();});
  update();return root;
}








/* Construct an adjacency matrix from the explicit edges of a small graph.
   Undirected edges populate both cells; directed edges populate one. */
function adjacencyStates(b){
  if(!b||b.type!=='adjacency-stepper'||typeof b.directed!=='boolean'||!Array.isArray(b.vertices)||b.vertices.length<3||b.vertices.length>4||!b.vertices.every(v=>typeof v==='string'&&/^[A-Z]$/.test(v))||new Set(b.vertices).size!==b.vertices.length||!Array.isArray(b.edges)||b.edges.length<1)return null;
  if(b.operations!==undefined&&(!Array.isArray(b.operations)||b.operations.length<1||b.operations.length>6))return null;
  const n=b.vertices.length,values=Array.from({length:n},()=>Array(n).fill(0)),states=[],seen=new Set();
  const edgeKey=(i,j)=>b.directed?i+':'+j:[i,j].sort((a,c)=>a-c).join(':');
  let current=[];
  for(const edge of b.edges){
    if(!Array.isArray(edge)||edge.length!==2)return null;
    const [u,v]=edge,i=b.vertices.indexOf(u),j=b.vertices.indexOf(v);
    if(i<0||j<0||i===j)return null;
    const key=edgeKey(i,j);
    if(seen.has(key))return null;seen.add(key);current.push([u,v]);
    values[i][j]=1;if(!b.directed)values[j][i]=1;
    if(!b.operations)states.push({u,v,i,j,kind:'record',value:1,edges:b.edges,values:values.map(row=>row.slice())});
  }
  if(b.operations){
    states.push({kind:'initial',edges:current.slice(),values:values.map(row=>row.slice())});
    for(const op of b.operations){
      if(!op||!['add','remove'].includes(op.kind)||!Array.isArray(op.edge)||op.edge.length!==2)return null;
      const [u,v]=op.edge,i=b.vertices.indexOf(u),j=b.vertices.indexOf(v);
      if(i<0||j<0||i===j)return null;
      const key=edgeKey(i,j),adding=op.kind==='add';
      if(adding===seen.has(key))return null;
      if(adding){seen.add(key);current.push([u,v]);}
      else{seen.delete(key);current=current.filter(([a,c])=>edgeKey(b.vertices.indexOf(a),b.vertices.indexOf(c))!==key);}
      const value=adding?1:0;values[i][j]=value;if(!b.directed)values[j][i]=value;
      states.push({u,v,i,j,kind:op.kind,value,edges:current.slice(),values:values.map(row=>row.slice())});
    }
  }
  return states;
}
function buildAdjacencyStepper(b,final){
  const states=adjacencyStates(b),h=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;};
  const svgEl=(tag,attrs,value)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(value!==undefined)n.textContent=String(value);return n;};
  const root=h('div','pilot-step lesson-stepper'),top=h('div','pk-top'),status=h('span','pk-status');
  top.append(h('h3','',b.operations?'Update the adjacency matrix':'Construct the adjacency matrix'),status);
  const svg=svgEl('svg',{viewBox:'0 0 460 210',class:'pilot-visual',role:'img'});
  const detail=h('div','pk-detail');detail.setAttribute('aria-live','polite');root.append(top,svg,detail);
  const positions=b.vertices.length===3?[[105,44],[44,167],[166,167]]:[[44,50],[166,50],[44,164],[166,164]];
  let stage=0;
  const update=()=>{
    const state=states[stage],parts=[],n=b.vertices.length;
    status.textContent='Step '+(stage+1)+' of '+states.length;
    const label=(x,y,value,cls,extra={})=>parts.push(svgEl('text',{x,y,'text-anchor':'middle',class:cls,...extra},value));
    label(105,17,b.directed?'Directed graph':'Undirected graph','pv-axis');
    label(340,17,'Adjacency matrix','pv-axis');
    for(const [k,[u,v]] of state.edges.entries()){
      const i=b.vertices.indexOf(u),j=b.vertices.indexOf(v),[x1,y1]=positions[i],[x2,y2]=positions[j],dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len;
      const active=state.kind==='record'?k===stage:state.kind==='add'&&u===state.u&&v===state.v,color=active?'#bd8129':'currentColor';
      // Offset opposed directed edges so their arrowheads remain distinct.
      const offset=b.directed&&state.edges.some(e=>e[0]===v&&e[1]===u)?7:0;
      const sx=x1+ux*20-uy*offset,sy=y1+uy*20+ux*offset,ex=x2-ux*20-uy*offset,ey=y2-uy*20+ux*offset;
      parts.push(svgEl('line',{x1:sx,y1:sy,x2:ex,y2:ey,stroke:color,'stroke-width':active?3.5:2,opacity:state.kind==='record'&&k>stage?.45:1}));
      if(b.directed)parts.push(svgEl('polygon',{points:[[ex,ey],[ex-9*ux+4*uy,ey-9*uy-4*ux],[ex-9*ux-4*uy,ey-9*uy+4*ux]].map(p=>p.join(',')).join(' '),fill:color,opacity:state.kind==='record'&&k>stage?.45:1}));
    }
    b.vertices.forEach((v,i)=>{const [x,y]=positions[i];parts.push(svgEl('circle',{cx:x,cy:y,r:19,class:'pv-cell'}));label(x,y+7,v,'pv-value');});
    const cell=34,x0=280,y0=56;
    label(x0+n*cell/2,32,'To','pv-axis');
    for(let i=0;i<n;i++){
      label(x0+i*cell+cell/2,y0-7,b.vertices[i],'pv-axis');
      label(x0-12,y0+i*cell+23,b.vertices[i],'pv-axis');
      for(let j=0;j<n;j++){
        const x=x0+j*cell,y=y0+i*cell,v=state.values[i][j],active=(i===state.i&&j===state.j)||(!b.directed&&i===state.j&&j===state.i);
        parts.push(svgEl('rect',{x,y,width:cell-2,height:cell-2,rx:3,class:v?'pv-one':'pv-cell'}));
        if(active)parts.push(svgEl('rect',{x:x+1,y:y+1,width:cell-4,height:cell-4,rx:3,fill:'none',stroke:'#bd8129','stroke-width':2.5}));
        label(x+16,y+24,v,'pv-value');
      }
    }
    parts.push(svgEl('text',{x:241,y:y0+n*cell/2,'text-anchor':'middle',transform:'rotate(-90 241 '+(y0+n*cell/2)+')',class:'pv-axis'},'From'));
    svg.replaceChildren(...parts);
    const arrow=b.directed?' → ':' – ',content=[];
    const initial=state.kind==='initial',action=initial?'Original graph':({record:'Record',add:'Add',remove:'Remove'}[state.kind]+' edge '+state.u+arrow+state.v);
    content.push(h('h3','',action));
    if(initial)content.push(h('p','','Start with the original connections and their matrix entries.'));
    else{
      content.push(h('div','pk-equation','['+state.u+','+state.v+'] = '+state.value+(b.directed?'':'   ['+state.v+','+state.u+'] = '+state.value)));
      content.push(h('p','',state.kind==='remove'?(b.directed?'Remove only this directed edge.':'Remove both directions of the edge.'):(b.directed?'Only the outgoing edge is recorded.':'An undirected edge is recorded in both directions.')));
    }
    if(stage===states.length-1)content.push(h('h3','','Final adjacency matrix'));
    detail.replaceChildren(...content);
    svg.setAttribute('aria-label',action+'. Matrix with rows and columns '+b.vertices.join(', ')+': '+state.values.map(row=>row.join(', ')).join('; '));
  };
  root.lessonStepper={canStep(direction){return (direction===1||direction===-1)&&stage+direction>=0&&stage+direction<states.length;},step(direction){if(!this.canStep(direction))return false;stage+=direction;update();return true;}};
  root.addEventListener('lesson-stepper-reset',()=>{stage=0;update();});update();return root;
}

/* Breadth-first traversal: discover when enqueued, process in FIFO order.
   Explicit graph geometry is authored data; never inferred from prose. */
function bfsStates(b){
  if(!b||b.type!=='bfs-stepper'||!Array.isArray(b.vertices)||b.vertices.length<2||b.vertices.length>6||!b.vertices.every(v=>typeof v==='string'&&/^[A-Z]$/.test(v))||new Set(b.vertices).size!==b.vertices.length||!b.vertices.includes(b.start)||!Array.isArray(b.edges)||!b.edges.length||!Array.isArray(b.positions)||b.positions.length!==b.vertices.length||!b.positions.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&p[0]>=22&&p[0]<=242&&p[1]>=25&&p[1]<=119))return null;
  if(b.positions.some((p,i)=>b.positions.slice(i+1).some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<42)))return null;
  const adj=new Map(b.vertices.map(v=>[v,[]]));
  for(const edge of b.edges){
    if(!Array.isArray(edge)||edge.length!==2)return null;
    const [u,v]=edge;if(!adj.has(u)||!adj.has(v)||u===v||adj.get(u).includes(v))return null;
    adj.get(u).push(v);adj.get(v).push(u);
  }
  const queue=[b.start],seen=new Set(queue),processed=[],states=[{current:null,added:[b.start],skipped:[],queue:queue.slice(),processed:[]}];
  while(queue.length){
    const current=queue.shift(),added=[],skipped=[];
    processed.push(current);
    for(const v of adj.get(current).slice().sort()){
      if(seen.has(v)){if(queue.includes(v))skipped.push(v);continue;}
      seen.add(v);queue.push(v);added.push(v);
    }
    states.push({current,added,skipped,queue:queue.slice(),processed:processed.slice()});
  }
  return states;
}
function buildBfsStepper(b,final){
  const states=bfsStates(b),h=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;};
  const svgEl=(tag,attrs,value)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(value!==undefined)n.textContent=String(value);return n;};
  const root=h('div','pilot-step lesson-stepper'),top=h('div','pk-top'),status=h('span','pk-status');
  top.append(h('h3','','Breadth-first traversal'),status);
  const svg=svgEl('svg',{viewBox:'0 0 460 144',class:'pilot-visual',role:'img'});
  const detail=h('div','pk-detail');detail.setAttribute('aria-live','polite');root.append(top,svg,detail);
  const pos=v=>b.positions[b.vertices.indexOf(v)],display=a=>a.length?a.join(', '):'Empty';let stage=0;
  const update=()=>{
    const s=states[stage],parts=[];
    status.textContent='Step '+(stage+1)+' of '+states.length;
    const label=(x,y,value,cls,extra={})=>parts.push(svgEl('text',{x,y,'text-anchor':'middle',class:cls,...extra},value));
    for(const [u,v] of b.edges){
      const [x1,y1]=pos(u),[x2,y2]=pos(v),dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy),active=s.current===u&&s.added.includes(v)||s.current===v&&s.added.includes(u);
      parts.push(svgEl('line',{x1:x1+18*dx/len,y1:y1+18*dy/len,x2:x2-18*dx/len,y2:y2-18*dy/len,stroke:active?'#bd8129':'currentColor','stroke-width':active?3:1.8,opacity:active?1:.65}));
    }
    for(const v of b.vertices){
      const [x,y]=pos(v),done=s.processed.includes(v),queued=s.queue.includes(v);
      parts.push(svgEl('circle',{cx:x,cy:y,r:18,class:done?'pv-one':'pv-cell'}));
      if(v===s.current||queued)parts.push(svgEl('circle',{cx:x,cy:y,r:21,fill:'none',stroke:'#bd8129','stroke-width':v===s.current?3:1.7,'stroke-dasharray':v===s.current?'none':'4 3'}));
      label(x,y+7,v,'pv-value');
      if(done)label(x+20,y-17,s.processed.indexOf(v)+1,'pv-axis');
    }
    label(359,18,'Queue after','pv-axis');
    label(278,43,'Front','pv-axis',{'text-anchor':'start'});
    if(s.queue.length){const size=Math.min(32,172/s.queue.length);s.queue.forEach((v,i)=>{const x=278+i*size;parts.push(svgEl('rect',{x,y:52,width:size-3,height:34,rx:3,class:'pv-cell'}));label(x+(size-3)/2,75,v,'pv-value');});}
    else label(359,75,'Empty','pv-value');
    label(278,107,'Processed','pv-axis',{'text-anchor':'start'});
    label(278,129,s.processed.length?s.processed.join(', '):'None','pv-label',{'text-anchor':'start'});
    svg.replaceChildren(...parts);
    svg.setAttribute('aria-label','Current vertex '+(s.current||'none')+'. Queue: '+display(s.queue)+'. Processed: '+display(s.processed));
    const table=h('table','pilot-results-table pilot-comparison-table');table.setAttribute('aria-label','Breadth-first traversal trace');
    const head=h('thead'),tr=h('tr');for(const v of ['Processed','Newly added','Queue after']){const th=h('th','',v);th.scope='col';tr.append(th);}head.append(tr);table.append(head);
    const body=h('tbody');
    for(let i=1;i<=stage;i++){const row=states[i],tr=h('tr',i===stage?'pilot-keep':'');[row.current,row.added.join(', ')||'—',display(row.queue)].forEach((v,j)=>{const cell=h(j===0?'th':'td','',v);if(j===0)cell.scope='row';tr.append(cell);});body.append(tr);}table.append(body);
    const explanation=!s.current?'Enqueue '+b.start+' and mark it as discovered.':(s.added.length?'Enqueue '+s.added.join(', ')+'.':'No new vertices to enqueue.')+(s.skipped.length?' '+s.skipped.join(', ')+' already in the queue — do not add again.':'');
    const content=[h('h3','',s.current?'Process '+s.current:'Initial queue'),h('p','',explanation),table];
    if(stage===states.length-1){content.push(h('div','pk-final',final.value));if(final.note)content.push(h('p','',final.note));}
    detail.replaceChildren(...content);
  };
  root.lessonStepper={canStep(direction){return (direction===1||direction===-1)&&stage+direction>=0&&stage+direction<states.length;},step(direction){if(!this.canStep(direction))return false;stage+=direction;update();return true;}};
  root.addEventListener('lesson-stepper-reset',()=>{stage=0;update();});update();return root;
}

/* Dijkstra: explicit weighted graph and shortest known distances. */
function dijkstraStates(b){
  if(!b||b.type!=='dijkstra-stepper'||typeof b.directed!=='boolean'||!Array.isArray(b.vertices)||b.vertices.length!==4||new Set(b.vertices).size!==4||!b.vertices.every(v=>typeof v==='string'&&/^[A-Z]$/.test(v))||!b.vertices.includes(b.start)||!b.vertices.includes(b.goal)||b.start===b.goal||!Array.isArray(b.edges)||!b.edges.length)return null;
  const adj=new Map(b.vertices.map(v=>[v,[]])),seenEdges=new Set();
  for(const e of b.edges){
    if(!Array.isArray(e)||e.length!==3)return null;
    const [u,v,w]=e;if(!adj.has(u)||!adj.has(v)||u===v||!Number.isSafeInteger(w)||w<0||w>99)return null;
    const key=[u,v].sort().join(':');if(seenEdges.has(key))return null;seenEdges.add(key);
    adj.get(u).push([v,w]);if(!b.directed)adj.get(v).push([u,w]);
  }
  const dist=Object.fromEntries(b.vertices.map(v=>[v,v===b.start?0:Infinity])),prev={},visited=[],states=[];
  const add=(current,checks=[])=>states.push({current,checks,dist:{...dist},prev:{...prev},visited:visited.slice()});
  add(null);
  while(visited.length<b.vertices.length){
    const u=b.vertices.filter(v=>!visited.includes(v)).sort((a,c)=>dist[a]-dist[c]||a.localeCompare(c))[0];
    if(!Number.isFinite(dist[u]))break;
    visited.push(u);const checks=[];
    if(u!==b.goal)for(const [v,w] of adj.get(u).slice().sort((a,c)=>a[0].localeCompare(c[0]))){
      if(visited.includes(v))continue;
      const before=dist[v],candidate=dist[u]+w,improved=candidate<before;
      if(improved){dist[v]=candidate;prev[v]=u;}
      checks.push({v,w,before,candidate,improved});
    }
    add(u,checks);if(u===b.goal)break;
  }
  if(!visited.includes(b.goal))return null;
  const route=[b.goal];while(route[0]!==b.start){const p=prev[route[0]];if(!p||route.includes(p))return null;route.unshift(p);}
  return {states,route,cost:dist[b.goal]};
}
function buildDijkstraStepper(b,final){
  const {states,route,cost}=dijkstraStates(b),h=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;};
  const svgEl=(tag,attrs,value)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(value!==undefined)n.textContent=String(value);return n;};
  const root=h('div','pilot-step lesson-stepper'),top=h('div','pk-top'),status=h('span','pk-status');top.append(h('h3','','Dijkstra’s algorithm'),status);
  const svg=svgEl('svg',{viewBox:'0 0 460 134',class:'pilot-visual',role:'img'}),detail=h('div','pk-detail');detail.setAttribute('aria-live','polite');root.append(top,svg,detail);
  const middle=b.vertices.filter(v=>v!==b.start&&v!==b.goal),positions={[b.start]:[30,66],[middle[0]]:[135,24],[middle[1]]:[135,108],[b.goal]:[240,66]},fmt=x=>Number.isFinite(x)?String(x):'∞';let stage=0;
  const update=()=>{
    const s=states[stage],parts=[],last=stage===states.length-1;
    status.textContent='Step '+(stage+1)+' of '+states.length;
    const label=(x,y,value,cls,extra={})=>parts.push(svgEl('text',{x,y,'text-anchor':'middle',class:cls,...extra},value));
    for(const [u,v,w] of b.edges){
      const [x1,y1]=positions[u],[x2,y2]=positions[v],dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len,active=last?route.some((a,i)=>i+1<route.length&&(a===u&&route[i+1]===v||!b.directed&&a===v&&route[i+1]===u)):s.current===u&&s.checks.some(c=>c.v===v&&c.improved)||!b.directed&&s.current===v&&s.checks.some(c=>c.v===u&&c.improved),color=active?'#bd8129':'currentColor';
      const sx=x1+17*ux,sy=y1+17*uy,ex=x2-17*ux,ey=y2-17*uy;
      parts.push(svgEl('line',{x1:sx,y1:sy,x2:ex,y2:ey,stroke:color,'stroke-width':active?3:1.8}));
      if(b.directed)parts.push(svgEl('polygon',{points:[[ex,ey],[ex-8*ux+4*uy,ey-8*uy-4*ux],[ex-8*ux-4*uy,ey-8*uy+4*ux]].map(p=>p.join(',')).join(' '),fill:color}));
      const mx=(x1+x2)/2-12*uy,my=(y1+y2)/2+12*ux;
      label(mx,my+5,w,'pv-label',{'font-weight':700});
    }
    for(const v of b.vertices){const [x,y]=positions[v];parts.push(svgEl('circle',{cx:x,cy:y,r:16,class:s.visited.includes(v)?'pv-one':'pv-cell'}));if(v===s.current)parts.push(svgEl('circle',{cx:x,cy:y,r:19,fill:'none',stroke:'#bd8129','stroke-width':2.8}));label(x,y+6,v,'pv-value');}
    label(284,18,'Vertex','pv-axis',{'text-anchor':'start'});label(361,18,'Distance','pv-axis');label(433,18,'Previous','pv-axis');
    b.vertices.forEach((v,i)=>{const y=43+i*24;label(296,y,v,'pv-label');label(361,y,fmt(s.dist[v]),'pv-value');label(433,y,s.prev[v]||'—','pv-label');});
    svg.replaceChildren(...parts);svg.setAttribute('aria-label','Visited '+s.visited.join(', ')+'. '+b.vertices.map(v=>v+': distance '+fmt(s.dist[v])+', previous '+(s.prev[v]||'none')).join('; '));
    const table=h('table','pilot-results-table pilot-comparison-table');table.setAttribute('aria-label','Dijkstra trace table');const head=h('thead'),header=h('tr'),cols=b.vertices.filter(v=>v!==b.start);
    for(const v of ['Visited',...cols]){const th=h('th','',v);th.scope='col';header.append(th);}head.append(header);table.append(head);
    const body=h('tbody');for(let i=1;i<=stage;i++){const state=states[i],tr=h('tr',i===stage?'pilot-keep':'');[state.current,...cols.map(v=>fmt(state.dist[v]))].forEach((v,j)=>{const cell=h(j===0?'th':'td','',v);if(j===0)cell.scope='row';tr.append(cell);});body.append(tr);}table.append(body);
    const content=[h('h3','',s.current?'Visit '+s.current+' (distance '+fmt(s.dist[s.current])+')':'Initial distances')];
    if(!s.current)content.push(h('p','','Set '+b.start+' to 0 and all other distances to infinity.'));
    else if(last)content.push(h('p','','Target reached. Follow previous nodes: '+route.slice().reverse().join(' ← ')+'.'));
    else{const checks=s.checks.map(c=>s.dist[s.current]+' + '+c.w+' = '+c.candidate+(c.improved?' — update '+c.v:' — keep '+c.v+' = '+fmt(c.before)));content.push(h('p','',checks.join('; ')||'No unvisited neighbours.'));}
    content.push(table);
    if(last){content.push(h('div','pk-final',route.join(' → ')+'; cost '+cost));}
    detail.replaceChildren(...content);
  };
  root.lessonStepper={canStep(direction){return (direction===1||direction===-1)&&stage+direction>=0&&stage+direction<states.length;},step(direction){if(!this.canStep(direction))return false;stage+=direction;update();return true;}};
  root.addEventListener('lesson-stepper-reset',()=>{stage=0;update();});update();return root;
}

/* Connected full adders, rightmost bit first. */
function fullAdderGateValues(a,b,cin){
  const s1=a^b,c1=a&b,sum=s1^cin,c2=s1&cin,cout=c1|c2;
  return {a,b,cin,s1,c1,c2,sum,cout,total:a+b+cin};
}
function adderChainStates(b){
  if(!b||b.type!=='adder-chain-stepper'||typeof b.a!=='string'||typeof b.b!=='string'||!(/^[01]{2}$/).test(b.a)||!(/^[01]{2}$/).test(b.b)||![0,1].includes(b.carryIn))return null;
  const cols=[];let carry=b.carryIn;
  for(let i=1;i>=0;i--){const c=fullAdderGateValues(Number(b.a[i]),Number(b.b[i]),carry);cols.push(c);carry=c.cout;}
  return {cols,result:String(carry)+cols.slice().reverse().map(c=>c.sum).join('')};
}
/* Actual gate symbols: two XOR, two AND and one OR. Signals are calculated
   from the explicit input triple, not extracted from answer text. */
function fullAdderCircuit(c,svgEl){
  const parts=[],amber='#bd8129';
  const label=(x,y,v,size=13,extra={})=>parts.push(svgEl('text',{x,y,'font-size':size,'font-weight':600,fill:'currentColor','text-anchor':'middle',...extra},v));
  const wire=(d,active=false)=>parts.push(svgEl('path',{d,fill:'none',stroke:active?amber:'currentColor','stroke-width':active?2.6:1.7,'stroke-linejoin':'round'}));
  const dot=(x,y)=>parts.push(svgEl('circle',{cx:x,cy:y,r:3,fill:'currentColor'}));
  // Input wires and explicit fan-out points. A crossing without a dot is not a junction.
  wire('M 24 33 H 100 M 54 33 V 100 H 100 M 24 63 H 100 M 76 63 V 130 H 100');
  dot(54,33);dot(76,63);
  wire('M 150 48 H 235 M 186 48 V 112 H 235',true);dot(186,48);
  wire('M 24 179 H 208 V 78 H 235 M 208 142 H 235');dot(208,142);
  wire('M 150 115 H 165 V 198 H 331 V 151 H 350',true);
  wire('M 285 127 H 350',true);
  wire('M 285 63 H 430 M 400 139 H 430',true);
  function gate(type,x,y){
    const d=type==='AND'?'M 0 -23 H 25 A 25 23 0 0 1 25 23 H 0 Z':'M 0 -23 Q 30 -23 50 0 Q 30 23 0 23 Q 15 0 0 -23 Z';
    parts.push(svgEl('path',{d,transform:'translate('+x+' '+y+')',class:'pv-cell',stroke:amber,'stroke-width':2}));
    if(type==='XOR')parts.push(svgEl('path',{d:'M -7 -23 Q 8 0 -7 23',transform:'translate('+x+' '+y+')',fill:'none',stroke:amber,'stroke-width':2}));
    label(x+25,y+4,type,11);
  }
  gate('XOR',100,48);gate('AND',100,115);gate('XOR',235,63);gate('AND',235,127);gate('OR',350,139);
  label(16,25,'A',12);label(16,42,c.a,17);
  label(16,55,'B',12);label(16,73,c.b,17);
  label(32,166,'Cin',12);label(15,184,c.cin,17);
  label(170,35,'S₁ = '+c.s1,15);
  label(175,190,'C₁ = '+c.c1,15);
  label(312,117,'C₂ = '+c.c2,15);
  label(405,46,'Sum',13);label(442,68,c.sum,20);
  label(417,122,'Cout',13);label(442,144,c.cout,20);
  return parts;
}
function buildAdderChainStepper(b,final){
  const {cols,result}=adderChainStates(b),h=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;};
  const svgEl=(tag,attrs,value)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(value!==undefined)n.textContent=String(value);return n;};
  const root=h('div','pilot-step lesson-stepper'),top=h('div','pk-top'),status=h('span','pk-status');top.append(h('h3','','Connected full adders'),status);
  const svg=svgEl('svg',{viewBox:'0 0 460 164',class:'pilot-visual',role:'img'}),detail=h('div','pk-detail');detail.setAttribute('aria-live','polite');root.append(top,svg,detail);
  let stage=0;
  const update=()=>{
    status.textContent='Step '+(stage+1)+' of 5';
    const parts=[],label=(x,y,v,cls,extra={})=>parts.push(svgEl('text',{x,y,class:cls,'text-anchor':'middle',...extra},v));
    const line=(x1,y1,x2,y2,active=false)=>parts.push(svgEl('line',{x1,y1,x2,y2,stroke:active?'#bd8129':'currentColor','stroke-width':active?3:1.8}));
    const expanded=stage===1||stage===3,known=stage===0?0:stage<3?1:2,content=[];
    if(expanded){
      const i=stage===1?0:1,c=cols[i];
      svg.setAttribute('viewBox','0 0 460 215');svg.replaceChildren(...fullAdderCircuit(c,svgEl));
      svg.setAttribute('aria-label',(i===0?'Right':'Left')+' full-adder circuit. A='+c.a+', B='+c.b+', carry-in='+c.cin+'. First XOR gives '+c.s1+', first AND gives '+c.c1+', second XOR gives sum '+c.sum+', second AND gives '+c.c2+', OR gives carry-out '+c.cout+'.');
      content.push(h('h3','',i===0?'Inside the right full adder':'Inside the left full adder'),
        h('p','','First half adder: '+c.a+' XOR '+c.b+' = '+c.s1+'; '+c.a+' AND '+c.b+' = '+c.c1+'.'),
        h('p','','Second half adder: '+c.s1+' XOR '+c.cin+' = '+c.sum+' (Sum); '+c.s1+' AND '+c.cin+' = '+c.c2+'.'),
        h('div','pk-equation',c.c1+' OR '+c.c2+' = '+c.cout+' (Carry-out)'));
    }else{
      svg.setAttribute('viewBox','0 0 460 164');
      for(const [i,c] of cols.entries()){
        const x=i===0?320:140,shown=known>i,active=stage===0&&i===0||stage===2&&i===1;
        parts.push(svgEl('rect',{x:x-56,y:62,width:112,height:56,rx:5,class:shown?'pv-one':'pv-cell'}));
        if(active)parts.push(svgEl('rect',{x:x-59,y:59,width:118,height:62,rx:6,fill:'none',stroke:'#bd8129','stroke-width':2.5}));
        label(x,84,'Full adder','pv-label');label(x,105,i===0?'Right bit':'Left bit','pv-axis');
        for(const [dx,v,name] of [[-28,c.a,'A'],[28,c.b,'B']]){label(x+dx,16,name,'pv-axis');label(x+dx,36,v,'pv-value');line(x+dx,40,x+dx,62);}
        line(x,118,x,138);label(x,157,shown?'Sum '+c.sum:'Sum ?','pv-value');
      }
      line(440,90,376,90,stage===0);parts.push(svgEl('polygon',{points:'376,90 385,85 385,95',fill:stage===0?'#bd8129':'currentColor'}));label(419,70,'Cin','pv-axis');label(419,113,b.carryIn,'pv-value');
      line(264,90,196,90,stage===2);parts.push(svgEl('polygon',{points:'196,90 205,85 205,95',fill:stage===2?'#bd8129':'currentColor'}));label(230,70,'Carry','pv-axis');label(230,113,known>0?cols[0].cout:'?','pv-value');
      line(84,90,20,90,stage===4);parts.push(svgEl('polygon',{points:'20,90 29,85 29,95',fill:stage===4?'#bd8129':'currentColor'}));label(48,70,'Cout','pv-axis');label(48,113,known>1?cols[1].cout:'?','pv-value');
      svg.replaceChildren(...parts);svg.setAttribute('aria-label','Initial carry-in '+b.carryIn+(known>0?'; right sum '+cols[0].sum+', carry '+cols[0].cout:'; right outputs unknown')+(known>1?'; left sum '+cols[1].sum+', carry '+cols[1].cout:'; left outputs unknown'));
      if(stage===0)content.push(h('h3','','Start with the right column'),h('p','','A = '+cols[0].a+', B = '+cols[0].b+', Carry-in = '+cols[0].cin+'. Trace the five gates to find both outputs.'));
      if(stage===2)content.push(h('h3','','Pass the carry to the left column'),h('div','pk-equation','Right Cout = Left Cin = '+cols[0].cout),h('p','','Now trace the left full adder using this carry.'));
    }
    if(known){const rows=cols.slice(0,known).map((c,i)=>[i===0?'Right':'Left',[c.a,c.b,c.cin].join(','),String(c.sum),String(c.cout)]);content.push(buildVisual({type:'comparison-table',columns:['Column','A,B,Cin','Sum','Carry-out'],rows,emphasizeRows:[known-1]}));}
    if(stage===4)content.push(h('h3','','Combine carry-out and sum bits'),h('div','pk-final',final.value));
    detail.replaceChildren(...content);
  };
  root.lessonStepper={canStep(direction){return (direction===1||direction===-1)&&stage+direction>=0&&stage+direction<5;},step(direction){if(!this.canStep(direction))return false;stage+=direction;update();return true;}};
  root.addEventListener('lesson-stepper-reset',()=>{stage=0;update();});update();return root;
}

/* Independent full-adder input triples share the approved gate circuit. */
function adderInputStates(b){
  if(!b||b.type!=='adder-input-stepper'||!Array.isArray(b.inputs)||b.inputs.length<1||b.inputs.length>5||!b.inputs.every(t=>Array.isArray(t)&&t.length===3&&t.every(v=>v===0||v===1)))return null;
  return b.inputs.map(t=>fullAdderGateValues(...t));
}
function buildAdderInputStepper(b,final){
  const states=adderInputStates(b),h=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;};
  const svgEl=(tag,attrs,value)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(value!==undefined)n.textContent=String(value);return n;};
  const root=h('div','pilot-step lesson-stepper'),top=h('div','pk-top'),status=h('span','pk-status');top.append(h('h3','','Trace a full adder'),status);
  const svg=svgEl('svg',{viewBox:'0 0 460 215',class:'pilot-visual',role:'img'}),detail=h('div','pk-detail');detail.setAttribute('aria-live','polite');root.append(top,svg,detail);
  let stage=0;
  const update=()=>{
    const c=states[stage],last=stage===states.length-1;status.textContent='Step '+(stage+1)+' of '+states.length;
    svg.replaceChildren(...fullAdderCircuit(c,svgEl));
    svg.setAttribute('aria-label','A='+c.a+', B='+c.b+', carry-in='+c.cin+'. First XOR='+c.s1+', first AND='+c.c1+', second XOR (sum)='+c.sum+', second AND='+c.c2+', OR (carry-out)='+c.cout+'.');
    const rows=states.slice(0,stage+1).map(v=>[[v.a,v.b,v.cin].join(', '),v.total.toString(2).padStart(2,'0'),String(v.sum),String(v.cout)]);
    const content=[h('h3','','Inputs: '+[c.a,c.b,c.cin].join(', ')),h('div','pk-equation',c.a+' + '+c.b+' + '+c.cin+' = '+c.total.toString(2).padStart(2,'0')+'₂'),h('p','','Sum = '+c.sum+'; carry-out = '+c.cout+'. Each input triple is independent.'),buildVisual({type:'comparison-table',columns:['Inputs','Binary total','Sum','Carry-out'],rows,emphasizeRows:[stage]})];
    if(last)content.push(h('div','pk-final',final.value));
    detail.replaceChildren(...content);
  };
  root.lessonStepper={canStep(direction){return (direction===1||direction===-1)&&stage+direction>=0&&stage+direction<states.length;},step(direction){if(!this.canStep(direction))return false;stage+=direction;update();return true;}};
  root.addEventListener('lesson-stepper-reset',()=>{stage=0;update();});update();return root;
}

/* Rising-edge D-type flip-flop. Unlabelled transitions complete a
   schematic waveform but never add extra rows to the requested trace. */
function flipflopStates(b){
  if(!b||b.type!=='flipflop-stepper'||![0,1].includes(b.initialQ)||![0,1].includes(b.initialD)||!Array.isArray(b.events)||b.events.length<1||b.events.length>12)return null;
  let clk=0,d=b.initialD,q=b.initialQ;
  const samples=[{clk,d,q}],marked=[];
  for(const e of b.events){
    if(!e||!['rise','fall','data'].includes(e.kind)||e.label!==undefined&&(typeof e.label!=='string'||!e.label.trim()))return null;
    const oldQ=q;
    if(e.kind==='rise'){if(clk!==0||e.d!==undefined)return null;clk=1;q=d;}
    else if(e.kind==='fall'){if(clk!==1||e.d!==undefined)return null;clk=0;}
    else{if(![0,1].includes(e.d)||e.d===d)return null;d=e.d;}
    const sample={clk,d,q,oldQ,kind:e.kind,label:e.label};
    samples.push(sample);if(e.label!==undefined)marked.push({index:samples.length-1,...sample});
  }
  if(!marked.length||marked.length>6||marked.at(-1).index!==samples.length-1)return null;
  return {samples,marked};
}
function buildFlipflopStepper(b,final){
  const {samples,marked}=flipflopStates(b),h=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;};
  const svgEl=(tag,attrs,value)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(value!==undefined)n.textContent=String(value);return n;};
  const root=h('div','pilot-step lesson-stepper'),top=h('div','pk-top'),status=h('span','pk-status');top.append(h('h3','','D-type flip-flop'),status);
  const svg=svgEl('svg',{viewBox:'0 0 460 192',class:'pilot-visual',role:'img'}),detail=h('div','pk-detail');detail.setAttribute('aria-live','polite');root.append(top,svg,detail);
  let stage=0;
  const x=i=>60+i*386/samples.length,level=(row,v)=>37+row*56-v*22;
  const update=()=>{
    const event=stage?marked[stage-1]:null,index=event?event.index:0,last=stage===marked.length,parts=[];
    status.textContent='Step '+(stage+1)+' of '+(marked.length+1);
    const label=(x,y,v,extra={})=>parts.push(svgEl('text',{x,y,fill:'currentColor','font-size':13,'text-anchor':'middle',...extra},v));
    const line=(x1,y1,x2,y2,extra={})=>parts.push(svgEl('line',{x1,y1,x2,y2,stroke:'currentColor','stroke-width':1,...extra}));
    for(const [i,s] of samples.entries()){
      if(i===0)continue;
      const active=i===index;
      if(s.kind==='rise'||active)line(x(i),6,x(i),155,{stroke:active?'#bd8129':'currentColor','stroke-width':active?2.3:1,'stroke-dasharray':active?'4 3':'3 5',opacity:active?1:.35});
      if(s.kind==='rise')label(x(i),12,'↑',{'font-size':15,'font-weight':700,fill:active?'#bd8129':'currentColor'});
    }
    for(const [row,key,name] of [[0,'clk','CLK'],[1,'d','D'],[2,'q','Q']]){
      const end=key==='q'?index:samples.length-1;
      label(18,level(row,0)-8,name,{'font-size':16,'font-weight':700});label(45,level(row,1)+4,'1');label(45,level(row,0)+4,'0');
      line(58,level(row,0),446,level(row,0),{opacity:.12});line(58,level(row,1),446,level(row,1),{opacity:.12});
      let path='M '+x(0)+' '+level(row,samples[0][key]);
      for(let i=1;i<=end;i++){path+=' H '+x(i)+' V '+level(row,samples[i][key]);}
      path+=' H '+x(end+1);
      parts.push(svgEl('path',{d:path,fill:'none',stroke:'currentColor','stroke-width':key==='q'?3:2.3,'stroke-linejoin':'round'}));
      if(key==='q'&&!last)line(x(end+1),level(row,samples[end][key]),446,level(row,samples[end][key]),{opacity:.12,'stroke-dasharray':'2 5'});
    }
    for(const [i,s] of marked.entries()){const xx=x(s.index);label(xx,176,String(i+1),{'font-weight':700,fill:s.index===index?'#bd8129':'currentColor'});}
    label(60,190,'Events →',{'text-anchor':'start','font-size':11});
    svg.replaceChildren(...parts);svg.setAttribute('aria-label','Schematic clock and data waveform, not to scale. Q initially '+b.initialQ+'. '+(event?'Event '+stage+': '+event.label+', D='+event.d+', Q='+event.q:'No events processed yet.'));
    const content=[h('h3','',event?event.label:'Initial stored bit')];
    if(!event)content.push(h('p','','Q starts at '+b.initialQ+'. Copy D only on a rising clock edge.'));
    else{
      const text=event.kind==='rise'?'CLK rises: copy D = '+event.d+'. Q '+(event.q===event.oldQ?'stays at ':'changes to ')+event.q+'.':event.kind==='fall'?'CLK falls: hold Q = '+event.q+'.':'D changes to '+event.d+' without a rising edge: hold Q = '+event.q+'.';
      content.push(h('p','',text));
    }
    if(stage){const rows=marked.slice(0,stage).map(e=>[e.label,String(e.d),String(e.q),e.kind==='rise'?'Copy D':'Hold']);content.push(buildVisual({type:'comparison-table',columns:['Event','D','Q','Action'],rows,emphasizeRows:[stage-1]}));}
    if(last){content.push(h('div','pk-final',final.value));if(final.note)content.push(h('p','',final.note));}
    detail.replaceChildren(...content);
  };
  root.lessonStepper={canStep(direction){return (direction===1||direction===-1)&&stage+direction>=0&&stage+direction<=marked.length;},step(direction){if(!this.canStep(direction))return false;stage+=direction;update();return true;}};
  root.addEventListener('lesson-stepper-reset',()=>{stage=0;update();});update();return root;
}

/* Straight-line LMC traces: only the reviewed instructions and one
   explicitly declared data mailbox. No inferred opcodes or addresses. */
function lmcStates(b){
  if(!b||b.type!=='lmc-stepper'||!Array.isArray(b.program)||b.program.length<3||b.program.length>8||!b.program.every(x=>typeof x==='string')||!Array.isArray(b.inputs)||!b.inputs.every(v=>Number.isInteger(v)&&v>=0&&v<=999))return null;
  const dat=b.program.at(-1).match(/^([A-Z][A-Z0-9]*) DAT (\d{1,3})$/);
  if(!dat||b.program.at(-2)!=='HLT')return null;
  const mailbox=dat[1],initial=Number(dat[2]),states=[];let acc=0,mem=initial,inputIndex=0;
  for(const [pc,line] of b.program.slice(0,-1).entries()){
    const [op,arg]=line.split(' ');let output=null,explanation='';
    if(op==='INP'&&!arg&&line==='INP'){
      if(inputIndex>=b.inputs.length)return null;
      acc=b.inputs[inputIndex++];explanation='Read the next input into ACC.';
    }else if(op==='OUT'&&!arg&&line==='OUT'){output=acc;explanation='Copy ACC to the output.';}
    else if(op==='HLT'&&line==='HLT'&&pc===b.program.length-2){explanation='Stop. ACC and the data mailbox are unchanged.';}
    else if(['STA','LDA','ADD'].includes(op)&&arg===mailbox&&line===op+' '+mailbox){
      if(op==='STA'){mem=acc;explanation='Copy ACC into mailbox '+mailbox+'.';}
      if(op==='LDA'){acc=mem;explanation='Load the contents of '+mailbox+' into ACC.';}
      if(op==='ADD'){const before=acc;acc+=mem;explanation=before+' + '+mem+' = '+acc+'. Store the result in ACC.';}
    }else return null;
    if(acc>999)return null;
    states.push({pc,line,acc,mem,output,inputIndex,explanation});
  }
  if(inputIndex!==b.inputs.length)return null;
  return {mailbox,initial,states};
}
function buildLmcStepper(b,final){
  const {mailbox,initial,states}=lmcStates(b),h=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;};
  const svgEl=(tag,attrs,value)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(value!==undefined)n.textContent=String(value);return n;};
  const root=h('div','pilot-step lesson-stepper'),top=h('div','pk-top'),status=h('span','pk-status');top.append(h('h3','','Little Man Computer'),status);
  const svg=svgEl('svg',{viewBox:'0 0 460 176',class:'pilot-visual',role:'img'}),detail=h('div','pk-detail');detail.setAttribute('aria-live','polite');root.append(top,svg,detail);
  let stage=0;
  const update=()=>{
    const s=states[stage],last=stage===states.length-1,parts=[];
    status.textContent='Step '+(stage+1)+' of '+states.length;
    const label=(x,y,v,extra={})=>parts.push(svgEl('text',{x,y,fill:'currentColor','font-size':15,'text-anchor':'middle',...extra},v));
    const rect=(x,y,w,ht,cls)=>parts.push(svgEl('rect',{x,y,width:w,height:ht,rx:4,class:cls}));
    label(108,15,'Program',{'font-weight':700});
    b.program.forEach((line,i)=>{const y=33+i*20;if(i===s.pc){rect(17,y-14,180,19,'pv-one');parts.push(svgEl('rect',{x:17,y:y-14,width:180,height:19,rx:4,fill:'none',stroke:'#bd8129','stroke-width':1.8}));}label(27,y,i,{'text-anchor':'start','font-size':12});label(57,y,line,{'text-anchor':'start','font-family':'monospace','font-weight':i===s.pc?700:400});});
    const card=(x,y,title,value,active)=>{label(x+50,y,title,{'font-size':13,'font-weight':600});rect(x,y+5,100,35,active?'pv-one':'pv-cell');label(x+50,y+30,value,{'font-size':21,'font-weight':700});};
    const op=s.line.split(' ')[0];
    card(226,18,'ACC',s.acc,['INP','LDA','ADD'].includes(op));card(342,18,'Mailbox '+mailbox,s.mem,op==='STA');
    card(226,88,'Input left',b.inputs.slice(s.inputIndex).join(', ')||'—',op==='INP');
    const output=states.slice(0,stage+1).filter(v=>v.output!==null).map(v=>v.output).join(', ');
    card(342,88,'Output',output||'—',op==='OUT');
    label(334,153,op==='HLT'?'HALTED':s.line,{'font-family':'monospace','font-weight':700,'font-size':17});
    svg.replaceChildren(...parts);svg.setAttribute('aria-label','Instruction '+s.line+'. ACC '+s.acc+'. Mailbox '+mailbox+' '+s.mem+'. Remaining input '+(b.inputs.slice(s.inputIndex).join(', ')||'none')+'. Output '+(output||'none'));
    const rows=states.slice(0,stage+1).map(v=>[v.line,String(v.acc),String(v.mem),v.output===null?'—':String(v.output)]);
    const content=[h('p','',s.explanation),buildVisual({type:'comparison-table',columns:['Instruction','ACC',mailbox,'Output'],rows,emphasizeRows:[stage]})];
    if(last){content.push(h('div','pk-final',final.value));if(final.note)content.push(h('p','',final.note));}
    detail.replaceChildren(...content);
  };
  root.lessonStepper={canStep(direction){return (direction===1||direction===-1)&&stage+direction>=0&&stage+direction<states.length;},step(direction){if(!this.canStep(direction))return false;stage+=direction;update();return true;}};
  root.addEventListener('lesson-stepper-reset',()=>{stage=0;update();});update();return root;
}

/* Conceptual immediate-operand ADD trace, following L090/L092.
   Unrequested register contents remain unknown; PC increment is not modelled. */
function cpuFetchStates(b){
  if(!b||b.type!=='cpu-fetch-stepper'||![b.pc,b.acc,b.operand].every(v=>Number.isSafeInteger(v)&&v>=0)||!Number.isSafeInteger(b.acc+b.operand))return null;
  const instruction='ADD '+b.operand,result=b.acc+b.operand;
  return {instruction,result,states:[
    {title:'Copy the instruction address',mar:b.pc,mdr:null,cir:null,acc:b.acc,rows:1,explanation:'Copy PC into MAR. MAR holds the address, not the instruction.'},
    {title:'Read the instruction from memory',mar:b.pc,mdr:instruction,cir:null,acc:b.acc,rows:2,explanation:'Address bus carries '+b.pc+'; control bus signals READ. The data bus returns '+instruction+' to MDR.'},
    {title:'Copy MDR into CIR',mar:b.pc,mdr:instruction,cir:instruction,acc:b.acc,rows:3,explanation:'CIR holds the current instruction.'},
    {title:'Decode the instruction',mar:b.pc,mdr:instruction,cir:instruction,acc:b.acc,rows:3,explanation:'The CU interprets ADD '+b.operand+' and directs the ALU to add '+b.operand+' to ACC.'},
    {title:'Execute the instruction',mar:b.pc,mdr:instruction,cir:instruction,acc:result,rows:4,explanation:'The ALU calculates '+b.acc+' + '+b.operand+' = '+result+'. Store the result in ACC.'}
  ]};
}
function buildCpuFetchStepper(b,final){
  const {instruction,result,states}=cpuFetchStates(b),h=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;};
  const svgEl=(tag,attrs,value)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(value!==undefined)n.textContent=String(value);return n;};
  const root=h('div','pilot-step lesson-stepper'),top=h('div','pk-top'),status=h('span','pk-status');top.append(h('h3','','Fetch–decode–execute'),status);
  const svg=svgEl('svg',{viewBox:'0 0 460 220',class:'pilot-visual',role:'img'}),detail=h('div','pk-detail');detail.setAttribute('aria-live','polite');root.append(top,svg,detail);
  let stage=0;
  const update=()=>{
    const s=states[stage],parts=[],amber='#bd8129';status.textContent='Step '+(stage+1)+' of '+states.length;
    const label=(x,y,v,size=13,extra={})=>parts.push(svgEl('text',{x,y,fill:'currentColor','font-size':size,'text-anchor':'middle',...extra},v));
    const rect=(x,y,w,ht,cls)=>parts.push(svgEl('rect',{x,y,width:w,height:ht,rx:5,class:cls}));
    const arrow=(d,x,y,dir,active)=>{const color=active?amber:'currentColor';parts.push(svgEl('path',{d,fill:'none',stroke:color,'stroke-width':active?2.8:1.4,opacity:active?1:.45,'stroke-linejoin':'round'}));const points=dir==='right'?[[x,y],[x-7,y-4],[x-7,y+4]]:dir==='left'?[[x,y],[x+7,y-4],[x+7,y+4]]:dir==='down'?[[x,y],[x-4,y-7],[x+4,y-7]]:[[x,y],[x-4,y+7],[x+4,y+7]];parts.push(svgEl('polygon',{points:points.map(p=>p.join(',')).join(' '),fill:color,opacity:active?1:.45}));};
    parts.push(svgEl('path',{d:'M 5 12 H 235 V 160 H 352 V 213 H 5 Z',fill:'none',stroke:'currentColor','stroke-width':1,opacity:.45,'stroke-linejoin':'round'}));label(23,26,'CPU',12,{'text-anchor':'start','font-weight':700});
    const reg=(x,y,name,value,active)=>{rect(x,y,94,42,value===null?'pv-cell':'pv-one');if(active)parts.push(svgEl('rect',{x,y,width:94,height:42,rx:5,fill:'none',stroke:amber,'stroke-width':2.2}));label(x+47,y+14,name,12,{'font-weight':700});label(x+47,y+32,value===null?'—':value,17,{'font-weight':700});};
    reg(16,34,'PC (start)',b.pc,stage===0);reg(126,34,'MAR',s.mar,stage<=1);
    reg(126,101,'MDR',s.mdr,stage===1||stage===2);reg(16,101,'CIR',s.cir,stage===2||stage===3);
    reg(16,166,'CU',stage>=3?'ADD':'—',stage===3);reg(126,166,'ACC',s.acc,stage===4);
    arrow('M110 55 H126',126,55,'right',stage===0);
    arrow('M126 122 H110',110,122,'left',stage===2);
    arrow('M63 143 V166',63,166,'down',stage===3);
    rect(357,37,98,119,'pv-cell');label(406,52,'Memory',13,{'font-weight':700});label(406,70,'Address '+b.pc,12);label(406,93,instruction,17,{'font-weight':700});
    arrow('M220 55 H357',357,55,'right',stage===1);label(289,47,'Address bus',12);if(stage===1)label(289,69,b.pc,14,{'font-weight':700});
    arrow('M235 89 H357',357,89,'right',stage===1);label(292,82,'Control bus',12);if(stage===1)label(292,103,'READ',13,{'font-weight':700});
    arrow('M357 122 H220',220,122,'left',stage===1);label(290,117,'Data bus',12);if(stage===1)label(291,139,instruction,14,{'font-weight':700});
    rect(270,166,76,42,stage===4?'pv-one':'pv-cell');label(308,180,'ALU',12,{'font-weight':700});label(308,198,stage===4?b.acc+' + '+b.operand:'—',15);
    arrow('M270 187 H220',220,187,'left',stage===4);
    svg.replaceChildren(...parts);svg.setAttribute('aria-label',s.title+'. '+s.explanation+' MAR '+s.mar+', MDR '+(s.mdr??'unknown')+', CIR '+(s.cir??'unknown')+', ACC '+s.acc+'.');
    const rows=[['MAR',String(b.pc),'Address to read'],['MDR',instruction,'Contents read'],['CIR',instruction,'Current instruction'],['ACC',String(result),b.acc+' + '+b.operand]].slice(0,s.rows);
    const content=[h('h3','',s.title),h('p','',s.explanation),buildVisual({type:'comparison-table',columns:['Register','Value','Reason'],rows,emphasizeRows:[rows.length-1]})];
    if(stage===states.length-1){content.push(h('div','pk-final',final.value));if(final.note)content.push(h('p','',final.note));}
    detail.replaceChildren(...content);
  };
  root.lessonStepper={canStep(direction){return (direction===1||direction===-1)&&stage+direction>=0&&stage+direction<states.length;},step(direction){if(!this.canStep(direction))return false;stage+=direction;update();return true;}};
  root.addEventListener('lesson-stepper-reset',()=>{stage=0;update();});update();return root;
}

/* Focused CPU bus and accumulator traces using explicit question inputs. */
function cpuFocusStates(b){
  if(!b||b.type!=='cpu-focus-stepper')return null;
  const valid=v=>Number.isSafeInteger(v)&&v>=0;
  if(b.mode==='read'&&valid(b.address)&&valid(b.value))return {columns:['Bus','Value / signal','Direction'],rows:[['Address',String(b.address),'CPU → memory'],['Control','Read','CPU → memory'],['Data',String(b.value),'Memory → CPU']],explanations:['The address bus identifies memory location '+b.address+'.','The control bus carries the READ signal.','Memory returns '+b.value+' to the CPU on the data bus.']};
  if(b.mode==='acc'&&valid(b.acc)&&Array.isArray(b.operands)&&b.operands.length>=1&&b.operands.length<=4&&b.operands.every(valid)){
    let acc=b.acc;const rows=[['Initial','—',String(acc)]],explanations=['ACC initially holds '+acc+'.'];
    for(const operand of b.operands){const before=acc;acc+=operand;if(!valid(acc))return null;rows.push(['ADD '+operand,before+' + '+operand,String(acc)]);explanations.push('The ALU calculates '+before+' + '+operand+' = '+acc+'. The result is stored in ACC.');}
    return {columns:['Instruction','Calculation','ACC'],rows,explanations};
  }
  return null;
}
function buildCpuFocusStepper(b,final){
  const {columns,rows,explanations}=cpuFocusStates(b),h=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;};
  const svgEl=(tag,attrs,value)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(value!==undefined)n.textContent=String(value);return n;};
  const root=h('div','pilot-step lesson-stepper'),top=h('div','pk-top'),status=h('span','pk-status');top.append(h('h3','',b.mode==='read'?'Memory read':'Accumulator and ALU'),status);
  const svg=svgEl('svg',{viewBox:'0 0 460 164',class:'pilot-visual',role:'img'}),detail=h('div','pk-detail');detail.setAttribute('aria-live','polite');root.append(top,svg,detail);
  let stage=0;
  const update=()=>{
    const parts=[],amber='#bd8129';status.textContent='Step '+(stage+1)+' of '+rows.length;
    const label=(x,y,v,size=15,extra={})=>parts.push(svgEl('text',{x,y,fill:'currentColor','font-size':size,'text-anchor':'middle',...extra},v));
    const rect=(x,y,w,ht,cls)=>parts.push(svgEl('rect',{x,y,width:w,height:ht,rx:5,class:cls}));
    const arrow=(x1,y1,x2,y2,active)=>{const color=active?amber:'currentColor',dir=x2>x1?1:-1;parts.push(svgEl('line',{x1,y1,x2,y2,stroke:color,'stroke-width':active?3:1.5,opacity:active?1:.45}),svgEl('polygon',{points:x2+','+y2+' '+(x2-dir*8)+','+(y2-5)+' '+(x2-dir*8)+','+(y2+5),fill:color,opacity:active?1:.45}));};
    if(b.mode==='read'){
      rect(8,16,99,139,'pv-cell');rect(353,16,99,139,'pv-cell');
      label(57,36,'CPU',16,{'font-weight':700});label(402,36,'Memory',16,{'font-weight':700});
      label(57,78,'MAR',13);label(57,98,b.address,19,{'font-weight':700});label(57,123,'MDR',13);label(57,143,stage===2?b.value:'—',19,{'font-weight':700});
      label(402,78,'Address',13);label(402,98,b.address,19,{'font-weight':700});label(402,123,'Contents',13);label(402,143,b.value,19,{'font-weight':700});
      rows.forEach((r,i)=>{const y=44+i*47,rev=i===2;label(230,y-7,r[0]+' bus',14,{'font-weight':i===stage?700:400});arrow(rev?353:107,y,rev?107:353,y,i===stage);if(i<=stage)label(230,y+18,r[1],16,{'font-weight':700});});
    }else{
      parts.push(svgEl('rect',{x:6,y:8,width:448,height:148,rx:6,fill:'none',stroke:'currentColor',opacity:.4}));label(25,25,'CPU',12,{'text-anchor':'start','font-weight':700});
      const before=stage?rows[stage-1][2]:rows[0][2],after=rows[stage][2];
      rect(20,48,120,70,'pv-cell');label(80,70,'ACC before',13);label(80,100,before,24,{'font-weight':700});
      rect(170,48,120,70,stage?'pv-one':'pv-cell');label(230,70,'ALU',14,{'font-weight':700});label(230,100,stage?rows[stage][1]:'—',19);
      rect(320,48,120,70,stage?'pv-one':'pv-cell');label(380,70,'ACC after',13);label(380,100,after,24,{'font-weight':700});
      arrow(140,84,170,84,stage>0);arrow(290,84,320,84,stage>0);
      label(230,143,stage?rows[stage][0]:'Initial value',15,{'font-weight':700});
    }
    svg.replaceChildren(...parts);svg.setAttribute('aria-label',explanations[stage]);
    const content=[h('p','',explanations[stage]),buildVisual({type:'comparison-table',columns,rows:rows.slice(0,stage+1),emphasizeRows:[stage]})];
    if(stage===rows.length-1){content.push(h('div','pk-final',final.value));if(final.note)content.push(h('p','',final.note));}
    detail.replaceChildren(...content);
  };
  root.lessonStepper={canStep(direction){return (direction===1||direction===-1)&&stage+direction>=0&&stage+direction<rows.length;},step(direction){if(!this.canStep(direction))return false;stage+=direction;update();return true;}};
  root.addEventListener('lesson-stepper-reset',()=>{stage=0;update();});update();return root;
}

/* Scheduling with integer arrival/burst times and zero switch overhead.
   SRT keeps the current process on ties. RR supports the simultaneous arrivals
   used by the reviewed question; other arrival conventions are not assumed. */
function schedulingStates(b){
  if(!b||b.type!=='scheduling-stepper'||!Array.isArray(b.jobs)||b.jobs.length<1||b.jobs.length>5||!Array.isArray(b.algorithms)||b.algorithms.length<1||b.algorithms.length>2)return null;
  const jobs=b.jobs;
  if(!jobs.every(j=>j&&typeof j.id==='string'&&/^[A-Z][A-Z0-9]?$/.test(j.id)&&Number.isInteger(j.arrival)&&j.arrival>=0&&j.arrival<=50&&Number.isInteger(j.burst)&&j.burst>0&&j.burst<=50)||new Set(jobs.map(j=>j.id)).size!==jobs.length||!b.algorithms.every(a=>['FCFS','SJF','SRT','RR'].includes(a)))return null;
  if(b.algorithms.includes('RR')&&(!Number.isInteger(b.quantum)||b.quantum<1||jobs.some(j=>j.arrival!==0)))return null;
  const schedules=[];
  for(const algorithm of b.algorithms){
    const remaining=jobs.map(j=>j.burst),intervals=[],completion={};let t=0,running=-1,queue=jobs.map((_,i)=>i),guard=0;
    const ready=()=>jobs.map((j,i)=>i).filter(i=>jobs[i].arrival<=t&&remaining[i]>0);
    while(remaining.some(v=>v>0)){
      if(++guard>500)return null;
      const candidates=ready();
      if(!candidates.length){const end=Math.min(...jobs.filter((j,i)=>remaining[i]>0).map(j=>j.arrival));intervals.push({id:'Idle',start:t,end,ready:[],remaining:[...remaining],reason:'No process is ready.'});t=end;running=-1;continue;}
      let i;
      if(algorithm==='RR')i=queue.shift();
      else{
        const order=[...candidates].sort((a,z)=>(algorithm==='FCFS'?0:remaining[a]-remaining[z])||jobs[a].arrival-jobs[z].arrival||a-z);
        i=algorithm==='SRT'&&candidates.includes(running)&&remaining[running]===remaining[order[0]]?running:order[0];
      }
      if(i===undefined||!candidates.includes(i))return null;
      const start=t,before=remaining[i],others=candidates.filter(v=>v!==i);
      let duration=algorithm==='RR'?Math.min(b.quantum,before):algorithm==='SRT'?1:before;
      remaining[i]-=duration;t+=duration;
      let reason=algorithm==='RR'?'Run for '+duration+' of the '+b.quantum+'-unit time slice.':others.length===0?'Only ready process.':algorithm==='FCFS'?'Earliest arrival among ready processes.':algorithm==='SJF'?'Shortest burst among ready processes.':'Shortest remaining time; keep running process on a tie.';
      if(remaining[i]===0){completion[jobs[i].id]=t;running=-1;reason+=' '+jobs[i].id+' finishes.';}
      else {running=i;if(algorithm==='RR'){queue.push(i);reason+=' '+jobs[i].id+' returns to the queue.';}}
      const next=(algorithm==='RR'?queue:ready()).map(k=>jobs[k].id);
      const prev=intervals.at(-1);
      if(algorithm==='SRT'&&prev&&prev.id===jobs[i].id&&prev.end===start){prev.end=t;prev.ready=next;prev.remaining=[...remaining];if(remaining[i]===0&&!prev.reason.includes(' finishes.'))prev.reason+=' '+jobs[i].id+' finishes.';}
      else intervals.push({id:jobs[i].id,start,end:t,ready:next,remaining:[...remaining],reason});
    }
    schedules.push({algorithm,intervals,completion,end:t});
  }
  return schedules;
}
function buildSchedulingStepper(b,final){
  const schedules=schedulingStates(b),h=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;};
  const svgEl=(tag,attrs,value)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(value!==undefined)n.textContent=String(value);return n;};
  const root=h('div','pilot-step lesson-stepper'),top=h('div','pk-top'),status=h('span','pk-status');top.append(h('h3','','CPU scheduling'),status);
  const svg=svgEl('svg',{viewBox:'0 0 460 132',class:'pilot-visual',role:'img'}),detail=h('div','pk-detail');detail.setAttribute('aria-live','polite');root.append(top,svg,detail);
  const flat=schedules.flatMap((s,si)=>s.intervals.map((interval,ii)=>({si,ii,interval}))),end=Math.max(...schedules.map(s=>s.end));let stage=0;
  const update=()=>{
    const last=stage===flat.length,current=flat[Math.min(stage,flat.length-1)],parts=[],x=t=>65+380*t/end,amber='#bd8129';
    status.textContent='Step '+(stage+1)+' of '+(flat.length+1);
    svg.style.display=last?'none':'';
    if(last){
      const rows=flat.map(({si,interval:r})=>schedules.length===1?[r.start+'–'+r.end,r.id,r.ready.join(', ')||'Empty']:[schedules[si].algorithm,r.start+'–'+r.end,r.id]);
      const columns=schedules.length===1?['Interval','Running',schedules[0].algorithm==='RR'?'Ready queue after':'Ready after']:['Algorithm','Interval','Running'];
      svg.replaceChildren();svg.setAttribute('aria-label','Complete schedule shown in the trace table.');
      const content=[h('h3','','Completed trace table'),buildVisual({type:'comparison-table',columns,rows,emphasizeRows:[rows.length-1]}),h('div','pk-final',final.value)];if(final.note)content.push(h('p','',final.note));detail.replaceChildren(...content);return;
    }
    const label=(x,y,v,extra={})=>parts.push(svgEl('text',{x,y,fill:'currentColor','font-size':13,'text-anchor':'middle',...extra},v));
    schedules.forEach((s,si)=>{
      const y=15+si*61;label(5,y+20,s.algorithm,{'text-anchor':'start','font-weight':700});
      parts.push(svgEl('rect',{x:x(0),y,width:380,height:30,rx:3,class:'pv-cell'}));
      s.intervals.forEach((v,ii)=>{
        if(si>current.si||(si===current.si&&ii>current.ii))return;
        const active=si===current.si&&ii===current.ii,w=x(v.end)-x(v.start);
        parts.push(svgEl('rect',{x:x(v.start),y,width:w,height:30,rx:2,class:'pv-one',stroke:active?amber:'currentColor','stroke-width':active?2.3:1}));
        label(x(v.start)+w/2,y+20,v.id,{'font-size':w<26?10:15,'font-weight':700});
        label(x(v.start),y+45,v.start,{'font-size':11});
        if(ii===s.intervals.length-1||si===current.si&&ii===current.ii)label(x(v.end),y+45,v.end,{'font-size':11});
      });
    });
    svg.setAttribute('viewBox','0 0 460 '+(schedules.length===1?73:132));svg.replaceChildren(...parts);
    const v=current.interval,s=schedules[current.si];svg.setAttribute('aria-label',s.algorithm+' '+v.id+' runs '+v.start+' to '+v.end+'. Ready after: '+(v.ready.join(', ')||'empty')+'.');
    const content=[h('h3','',s.algorithm+': '+v.id+' '+v.start+'–'+v.end),h('p','',v.reason)];
    if(s.algorithm==='SRT'&&v.id!=='Idle'){
      const arrivals=b.jobs.filter(j=>j.arrival>v.start&&j.arrival<v.end);
      if(arrivals.length)content.push(h('p','','During this interval: '+arrivals.map(j=>j.id+' arrives at '+j.arrival+' (burst '+j.burst+'). Running '+v.id+' has '+(v.remaining[b.jobs.findIndex(k=>k.id===v.id)]+v.end-j.arrival)+' units remaining.').join(' ')+' A tie does not cause preemption.'));
    }
    const rem=b.jobs.map((j,i)=>j.id+': '+v.remaining[i]).join(' · ');
    content.push(h('p','','Remaining CPU time: '+rem),h('p','',(s.algorithm==='RR'?'Ready queue after: ':'Ready after: ')+(v.ready.join(', ')||'Empty')));
    // The Gantt chart already shows the completed execution intervals.
    // Do not duplicate them in a growing trace table on working stages.
    detail.replaceChildren(...content);
  };
  root.lessonStepper={canStep(direction){return (direction===1||direction===-1)&&stage+direction>=0&&stage+direction<=flat.length;},step(direction){if(!this.canStep(direction))return false;stage+=direction;update();return true;}};
  root.addEventListener('lesson-stepper-reset',()=>{stage=0;update();});update();return root;
}

/* OCR H446 memory-management concepts, without numerical address translation.
   Explicit page locations and transfers are the only modelled information. */
function memoryConceptStates(b){
  if(!b||b.type!=='memory-concept-stepper'||!['allocate','lookup','swap'].includes(b.mode)||!Array.isArray(b.ram)||b.ram.length<2||b.ram.length>6||!b.ram.every(v=>v===null||v==='Other'||/^P[0-9]$/.test(v)))return null;
  const ram=[...b.ram],secondary=Array.isArray(b.secondary)?[...b.secondary]:[];
  if(!secondary.every(v=>/^P[0-9]$/.test(v)))return null;
  const occupied=[...ram.filter(v=>v!==null&&v!=='Other'),...secondary];if(new Set(occupied).size!==occupied.length)return null;
  const states=[],add=(title,explanation,highlight=-1,page=null)=>states.push({title,explanation,highlight,page,ram:[...ram],secondary:[...secondary]});
  if(b.mode==='allocate'){
    if(!Array.isArray(b.pages)||!b.pages.length||b.pages.length>4||new Set(b.pages).size!==b.pages.length||!b.pages.every(p=>/^P[0-9]$/.test(p)&&!occupied.includes(p))||ram.filter(v=>v===null).length<b.pages.length)return null;
    add('Identify available space','The program is split into equal-sized pages. Each page fits into one free RAM block.');
    for(const page of b.pages){const i=ram.indexOf(null);ram[i]=page;add('Allocate '+page,page+' fits in RAM location '+i+'. The page table records its location.',i,page);}
    add('Explain the benefit','The pages do not have to be next to each other, so separate free blocks can be used.');
  }else if(b.mode==='lookup'){
    if(!Array.isArray(b.pages)||!b.pages.length||b.pages.length>4||!b.pages.every(p=>ram.includes(p)))return null;
    add('Read the page table','The operating system records where each page is stored.');
    for(const page of b.pages){const i=ram.indexOf(page);add('Locate '+page,'The page table points to RAM location '+i+'.',i,page);}
  }else{
    if(!secondary.includes(b.incoming)||!ram.includes(b.outgoing)||ram.includes(null))return null;
    const i=ram.indexOf(b.outgoing);
    add('Identify the required page',b.incoming+' is on secondary storage. RAM is full.',-1,b.incoming);
    ram[i]=null;secondary.push(b.outgoing);add('Free space in RAM','Move '+b.outgoing+' to secondary storage to free RAM location '+i+'.',i,b.outgoing);
    secondary.splice(secondary.indexOf(b.incoming),1);ram[i]=b.incoming;add('Load the required page','Load '+b.incoming+' into the free RAM location.',i,b.incoming);
    add('Update the page table','Record the new locations. Access is slower because secondary storage is slower than RAM.',i,b.incoming);
  }
  return states;
}
function buildMemoryConceptStepper(b,final){
  const states=memoryConceptStates(b),h=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;};
  const svgEl=(tag,attrs,value)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(value!==undefined)n.textContent=String(value);return n;};
  const root=h('div','pilot-step lesson-stepper'),top=h('div','pk-top'),status=h('span','pk-status');top.append(h('h3','','Memory management'),status);
  const svg=svgEl('svg',{viewBox:'0 0 460 188',class:'pilot-visual',role:'img'}),detail=h('div','pk-detail');detail.setAttribute('aria-live','polite');root.append(top,svg,detail);
  let stage=0;
  const update=()=>{
    const s=states[stage],last=stage===states.length-1,parts=[],amber='#bd8129';status.textContent='Step '+(stage+1)+' of '+states.length;
    const label=(x,y,v,size=15,extra={})=>parts.push(svgEl('text',{x,y,fill:'currentColor','font-size':size,'text-anchor':'middle',...extra},v));
    const box=(x,y,w,ht,v,active=false)=>{parts.push(svgEl('rect',{x,y,width:w,height:ht,rx:4,class:active?'pv-one':'pv-cell'}));if(active)parts.push(svgEl('rect',{x,y,width:w,height:ht,rx:4,fill:'none',stroke:amber,'stroke-width':2}));label(x+w/2,y+ht/2+5,v,15,{'font-weight':active?700:400});};
    label(115,17,'RAM locations',15,{'font-weight':700});
    const rowH=Math.min(27,154/s.ram.length);s.ram.forEach((v,i)=>{const y=25+i*rowH;label(25,y+rowH/2+4,i,13);box(45,y,140,rowH-3,v===null?'Free':v,s.highlight===i);});
    if(b.mode==='swap'){
      label(344,17,'Secondary storage',15,{'font-weight':700});
      if(!s.secondary.length)box(255,25,178,32,'Empty');else s.secondary.forEach((v,i)=>box(255,25+i*32,178,29,v,s.page===v));
      if(stage===1||stage===2){const right=stage===1,x1=right?185:255,x2=right?255:185,y=112,dir=right?1:-1;parts.push(svgEl('line',{x1,y1:y,x2,y2:y,stroke:amber,'stroke-width':3}),svgEl('polygon',{points:x2+','+y+' '+(x2-dir*8)+','+(y-5)+' '+(x2-dir*8)+','+(y+5),fill:amber}));label(220,103,stage===1?'Out':'In',12);}
      if(last){label(344,126,'Page table updated',13,{'font-weight':700});label(344,146,b.incoming+' → RAM '+s.ram.indexOf(b.incoming),13);label(344,166,b.outgoing+' → storage',13);}
    }else{
      label(344,17,'Page table',15,{'font-weight':700});
      const pages=(b.pages||[]);pages.forEach((p,i)=>{const pos=s.ram.indexOf(p);box(250,25+i*rowH,196,rowH-3,p+' → '+(pos<0?'Not loaded':'RAM '+pos),s.page===p);});
      if(s.highlight>=0){const y=25+s.highlight*rowH+(rowH-3)/2,py=25+pages.indexOf(s.page)*rowH+(rowH-3)/2;parts.push(svgEl('path',{d:'M250 '+py+' H218 V'+y+' H185',fill:'none',stroke:amber,'stroke-width':2.4}),svgEl('polygon',{points:'185,'+y+' 193,'+(y-4)+' 193,'+(y+4),fill:amber}));}
    }
    svg.replaceChildren(...parts);svg.setAttribute('aria-label',s.title+'. '+s.explanation);
    const content=[h('h3','',s.title),h('p','',s.explanation)];if(last){content.push(h('div','pk-final',final.value));if(final.note)content.push(h('p','',final.note));}detail.replaceChildren(...content);
  };
  root.lessonStepper={canStep(direction){return (direction===1||direction===-1)&&stage+direction>=0&&stage+direction<states.length;},step(direction){if(!this.canStep(direction))return false;stage+=direction;update();return true;}};
  root.addEventListener('lesson-stepper-reset',()=>{stage=0;update();});update();return root;
}

/* List-based quicksort: first item is the pivot, equal values go right. */
function quicksortStates(b){
  if(!b||b.type!=='quicksort-stepper'||!Array.isArray(b.values)||b.values.length<2||b.values.length>7||!b.values.every(v=>Number.isInteger(v)&&Math.abs(v)<=999)||!['all','two-levels','left-once'].includes(b.scope))return null;
  const states=[];
  const sort=(input,depth=0,branch='Whole list')=>{
    if(input.length<2)return input.slice();
    const pivot=input[0],left=input.slice(1).filter(v=>v<pivot),right=input.slice(1).filter(v=>v>=pivot);
    if(b.scope==='all'||depth===0||(depth===1&&(b.scope==='two-levels'||branch==='Smaller sublist')))states.push({kind:'partition',input:input.slice(),pivot,left,right,depth,branch});
    const sortedLeft=sort(left,depth+1,'Smaller sublist'),sortedRight=sort(right,depth+1,'Greater-or-equal sublist');
    if(depth===0){states.push({kind:'sorted',pivot,left:sortedLeft,right:sortedRight});states.push({kind:'join',pivot,left:sortedLeft,right:sortedRight,output:[...sortedLeft,pivot,...sortedRight]});}
    return [...sortedLeft,pivot,...sortedRight];
  };
  sort(b.values);
  return states;
}
function buildQuicksortStepper(b,final){
  const states=quicksortStates(b);
  const h=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;};
  const svgEl=(tag,attrs,value)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(value!==undefined)n.textContent=String(value);return n;};
  const root=h('div','pilot-step lesson-stepper'),top=h('div','pk-top'),status=h('span','pk-status');
  top.append(h('h3','','List-based quicksort'),status);
  const svg=svgEl('svg',{viewBox:'0 0 440 165',class:'pilot-visual',role:'img'});
  const detail=h('div','pk-detail');detail.setAttribute('aria-live','polite');root.append(top,svg,detail);
  let stage=0;
  const update=()=>{
    const s=states[stage],parts=[],isPartition=s.kind==='partition',isJoin=s.kind==='join';
    status.textContent='Step '+(stage+1)+' of '+states.length;
    const label=(x,y,value,cls,extra={})=>parts.push(svgEl('text',{x,y,'text-anchor':'middle',class:cls,...extra},value));
    const cell=(x,y,v,pivot=false,sorted=false)=>{
      parts.push(svgEl('rect',{x,y,width:44,height:35,rx:4,class:sorted?'pv-one':'pv-cell'}));
      if(pivot)parts.push(svgEl('rect',{x:x+2,y:y+2,width:40,height:31,rx:3,fill:'none',stroke:'#bd8129','stroke-width':2.5}));
      label(x+22,y+24,v,'pv-value');
    };
    const drawList=(values,cx,y,pivotIndex=-1,sorted=false)=>{
      if(!values.length){label(cx,y+24,'Empty','pv-axis');return;}
      const x0=cx-(values.length*48-4)/2;
      values.forEach((v,i)=>cell(x0+48*i,y,v,i===pivotIndex,sorted));
    };
    if(isPartition){
      label(220,13,s.depth===0?'Input list':s.branch,'pv-axis');
      drawList(s.input,220,21,0);
    }
    // Lay out groups by their widths so even highly unbalanced partitions fit.
    const widths=[Math.max(56,s.left.length*48-4),44,Math.max(56,s.right.length*48-4)];
    const gap=18,total=widths.reduce((a,v)=>a+v,0)+2*gap,start=(440-total)/2;
    const centers=[start+widths[0]/2,start+widths[0]+gap+22,start+widths[0]+gap+44+gap+widths[2]/2];
    const y=isPartition?112:36,labY=y-9;
    if(isPartition){
      for(const cx of centers)parts.push(svgEl('path',{d:'M220 59 V69 H'+cx+' V88',fill:'none',stroke:'#bd8129','stroke-width':1.5}));
    }
    label(centers[0],labY,isPartition?'Smaller':'Sorted left','pv-axis');
    label(centers[1],labY,'Pivot','pv-axis');
    label(centers[2],labY,isPartition?'Greater/equal':'Sorted right','pv-axis');
    drawList(s.left,centers[0],y,-1,!isPartition);drawList([s.pivot],centers[1],y,0,!isPartition);drawList(s.right,centers[2],y,-1,!isPartition);
    if(isJoin){
      label(220,100,'Combined sorted list','pv-axis');
      drawList(s.output,220,112,-1,true);
    }
    svg.replaceChildren(...parts);
    const content=[];
    if(isPartition){
      content.push(h('h3','','Partition around '+s.pivot),h('div','pk-equation','pivot = '+s.pivot),h('p','','Put values less than the pivot in the left list; all other values go right. The sublists are not necessarily sorted.'));
    }else if(s.kind==='sorted'){
      content.push(h('h3','','Sort the sublists recursively'),h('p','','Lists with zero or one item are already sorted. Continue partitioning larger sublists until they are sorted.'));
    }else{
      content.push(h('h3','','Join left, pivot and right'),h('div','pk-final',final.value));if(final.note)content.push(h('p','',final.note));
    }
    detail.replaceChildren(...content);
    svg.setAttribute('aria-label',(isPartition?'Input '+s.input.join(', ')+'. ':'')+'Left '+(s.left.join(', ')||'empty')+'. Pivot '+s.pivot+'. Right '+(s.right.join(', ')||'empty')+(isJoin?'. Combined '+s.output.join(', '):'')+'.');
  };
  root.lessonStepper={canStep(direction){return (direction===1||direction===-1)&&stage+direction>=0&&stage+direction<states.length;},step(direction){if(!this.canStep(direction))return false;stage+=direction;update();return true;}};
  root.addEventListener('lesson-stepper-reset',()=>{stage=0;update();});update();return root;
}

/* Merge sorted runs by comparing only their front items.
   A four-item split exercise additionally models the two singleton merges. */
function mergeStates(b){
  const valid=a=>Array.isArray(a)&&a.length>0&&a.length<=4&&a.every(v=>Number.isInteger(v)&&Math.abs(v)<=999);
  if(!b||b.type!=='merge-stepper')return null;
  const states=[];
  let left,right;
  if(b.values!==undefined){
    if(!valid(b.values)||b.values.length!==4||b.left!==undefined||b.right!==undefined)return null;
    const [a,c,d,e]=b.values;
    states.push({kind:'split',values:b.values.slice()});
    left=[a,c].sort((x,y)=>x-y);right=[d,e].sort((x,y)=>x-y);
    states.push({kind:'pair',left:[a],right:[c],output:left.slice(),take:a<=c?'left':'right',pair:1});
    states.push({kind:'pair',left:[d],right:[e],output:right.slice(),take:d<=e?'left':'right',pair:2});
  }else{
    if(!valid(b.left)||!valid(b.right)||b.left.length+b.right.length>8||[b.left,b.right].some(a=>a.some((v,i)=>i>0&&v<a[i-1])))return null;
    left=b.left.slice();right=b.right.slice();
  }
  const output=[];
  while(left.length||right.length){
    const l=left.slice(),r=right.slice(),take=!right.length||(left.length&&left[0]<=right[0])?'left':'right';
    const chosen=(take==='left'?left:right).shift();output.push(chosen);
    states.push({kind:l.length&&r.length?'compare':'append',left:l,right:r,output:output.slice(),take,chosen});
  }
  return states;
}
function buildMergeStepper(b,final){
  const states=mergeStates(b),h=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;};
  const svgEl=(tag,attrs,value)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(value!==undefined)n.textContent=String(value);return n;};
  const root=h('div','pilot-step lesson-stepper'),top=h('div','pk-top'),status=h('span','pk-status');
  top.append(h('h3','','Merge sorted lists'),status);
  const svg=svgEl('svg',{viewBox:'0 0 440 155',class:'pilot-visual',role:'img'});
  const detail=h('div','pk-detail');detail.setAttribute('aria-live','polite');root.append(top,svg,detail);
  let stage=0;
  const update=()=>{
    const s=states[stage],parts=[];
    status.textContent='Step '+(stage+1)+' of '+states.length;
    const label=(x,y,value,cls,extra={})=>parts.push(svgEl('text',{x,y,'text-anchor':'middle',class:cls,...extra},value));
    const cell=(x,y,v,selected,chosen)=>{
      parts.push(svgEl('rect',{x,y,width:47,height:37,rx:4,class:chosen?'pv-one':'pv-cell'}));
      if(selected)parts.push(svgEl('rect',{x:x+2,y:y+2,width:43,height:33,rx:3,fill:'none',stroke:'#bd8129','stroke-width':2}));
      label(x+23.5,y+25,v,'pv-value');
    };
    const content=[];
    if(s.kind==='split'){
      label(220,17,'Split into single-item lists','pv-axis');
      s.values.forEach((v,i)=>cell(95+i*67,37,v,false,false));
      for(const x of [85,219])parts.push(svgEl('path',{d:'M'+x+' 82 V91 H'+(x+124)+' V82',fill:'none',stroke:'currentColor','stroke-width':1.5}));
      label(147,112,'First pair','pv-axis');label(281,112,'Second pair','pv-axis');
      content.push(h('h3','','Divide the list'),h('p','','Each single-item list is already sorted. Merge the two pairs first.'));
      svg.setAttribute('aria-label','Split '+s.values.join(', ')+' into four single-item lists.');
    }else{
      label(110,17,'Left list','pv-axis');label(330,17,'Right list','pv-axis');
      for(const [side,values,x0] of [['left',s.left,6],['right',s.right,226]]){
        if(!values.length)label(x0+100,51,'Empty','pv-axis');
        values.forEach((v,i)=>cell(x0+i*51,26,v,i===0,i===0&&side===s.take));
      }
      label(220,96,'Merged output','pv-axis');
      const x0=(440-(s.output.length*51-4))/2;
      s.output.forEach((v,i)=>cell(x0+i*51,105,v,false,s.kind==='pair'||i===s.output.length-1));
      if(s.kind==='pair'){
        content.push(h('h3','','Merge pair '+s.pair),h('div','pk-equation',s.left[0]+' vs '+s.right[0]),h('p','','Take the smaller value first, then copy the remaining value.'),h('div','pk-final',s.output.join(', ')));
      }else if(s.kind==='compare'){
        content.push(h('h3','','Compare the front items'),h('div','pk-equation',s.left[0]+(s.left[0]===s.right[0]?' = ':s.left[0]<s.right[0]?' < ':' > ')+s.right[0]),h('p','',(s.left[0]===s.right[0]?'Equal values: take from the left. ':'Take '+s.chosen+' from the '+s.take+'. ')+'Append it to the output.'));
      }else{
        content.push(h('h3','','Copy the remaining item'),h('p','','The '+(s.take==='left'?'right':'left')+' list is empty. Copy '+s.chosen+' without another comparison.'));
      }
      if(stage===states.length-1){content.push(h('div','pk-final',final.value));if(final.note)content.push(h('p','',final.note));}
      svg.setAttribute('aria-label','Left list '+(s.left.join(', ')||'empty')+'. Right list '+(s.right.join(', ')||'empty')+'. Take from '+s.take+'. Merged output '+s.output.join(', ')+'.');
    }
    svg.replaceChildren(...parts);detail.replaceChildren(...content);
  };
  root.lessonStepper={canStep(direction){return (direction===1||direction===-1)&&stage+direction>=0&&stage+direction<states.length;},step(direction){if(!this.canStep(direction))return false;stage+=direction;update();return true;}};
  root.addEventListener('lesson-stepper-reset',()=>{stage=0;update();});update();return root;
}

/* One insertion into an already sorted prefix. Keep the saved key separate;
   the array contains duplicate values while larger elements are shifted. */
function insertionStates(b){
  if(!b||b.type!=='insertion-stepper'||!Array.isArray(b.values)||b.values.length<2||b.values.length>8||!b.values.every(v=>Number.isInteger(v)&&Math.abs(v)<=999)||b.values.slice(0,-1).some((v,i)=>i>0&&v<b.values[i-1]))return null;
  const cells=b.values.slice(),key=cells[cells.length-1],states=[];
  let j=cells.length-2;
  states.push({kind:'save',before:cells.slice(),after:cells.slice(),from:j+1,to:j+1,key});
  while(j>=0&&cells[j]>key){
    const before=cells.slice();cells[j+1]=cells[j];
    states.push({kind:'shift',before,after:cells.slice(),from:j,to:j+1,key});j--;
  }
  const before=cells.slice();cells[j+1]=key;
  states.push({kind:'insert',before,after:cells.slice(),to:j+1,key});
  return states;
}
function buildInsertionStepper(b,final){
  const states=insertionStates(b);
  const h=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;};
  const svgEl=(tag,attrs,value)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(value!==undefined)n.textContent=String(value);return n;};
  const root=h('div','pilot-step lesson-stepper'),top=h('div','pk-top'),status=h('span','pk-status');
  top.append(h('h3','','Insert into the sorted section'),status);
  const width=Math.max(270,24+b.values.length*60);
  const svg=svgEl('svg',{viewBox:'0 0 '+width+' 177',class:'pilot-visual',role:'img'});
  const detail=h('div','pk-detail');detail.setAttribute('aria-live','polite');root.append(top,svg,detail);
  let stage=0;
  const update=()=>{
    const {kind,before,after,from,to,key}=states[stage],parts=[];
    status.textContent='Step '+(stage+1)+' of '+states.length;
    const label=(x,y,value,cls,extra={})=>parts.push(svgEl('text',{x,y,'text-anchor':'middle',class:cls,...extra},value));
    const center=i=>12+i*60+27;
    parts.push(svgEl('rect',{x:width-116,y:3,width:104,height:25,rx:4,fill:'none',stroke:'#bd8129','stroke-width':1.7}));
    label(width-64,20,'key = '+key,'',{'font-size':15,'font-weight':700,fill:'currentColor'});
    for(let i=0;i<before.length;i++){
      const x=12+i*60,cx=center(i),selected=kind==='insert'?i===to:i===from;
      label(cx,44,i,'pv-axis');
      parts.push(svgEl('rect',{x,y:51,width:54,height:38,rx:5,class:'pv-cell'}));
      if(selected)parts.push(svgEl('rect',{x:x+2,y:53,width:50,height:34,rx:4,fill:'none',stroke:'#bd8129','stroke-width':2.5}));
      label(cx,77,before[i],'pv-value');
      parts.push(svgEl('rect',{x,y:131,width:54,height:38,rx:5,class:kind==='insert'||(kind==='shift'&&i===to)?'pv-one':'pv-cell'}));
      label(cx,157,after[i],'pv-value');
    }
    if(kind==='shift'){
      const x1=center(from),x2=center(to);
      parts.push(svgEl('path',{d:'M'+x1+' 92 L'+x2+' 127 M'+(x2-10)+' 126 L'+x2+' 127 L'+(x2-5)+' 118',stroke:'#bd8129','stroke-width':2.5,fill:'none'}));
    }else if(kind==='insert'){
      const x=center(to);
      parts.push(svgEl('path',{d:'M'+x+' 96 V127 M'+(x-5)+' 120 L'+x+' 127 L'+(x+5)+' 120',stroke:'#bd8129','stroke-width':2.5,fill:'none'}));
      label(Math.min(width-40,x+45),116,'key','',{'font-size':13,fill:'currentColor'});
    }
    svg.replaceChildren(...parts);
    const content=[];
    if(kind==='save')content.push(h('h3','','Save the key'),h('div','pk-equation','key = '+key),h('p','','Keep the key separately before its original array position is overwritten.'));
    if(kind==='shift')content.push(h('h3','','Shift '+before[from]+' right'),h('div','pk-equation',before[from]+' > '+key),h('p','','Copy the value at index '+from+' to index '+to+'. The saved key does not change.'));
    if(kind==='insert')content.push(h('h3','','Insert the saved key'),h('div','pk-equation','array['+to+'] = '+key),h('div','pk-final',final.value));
    detail.replaceChildren(...content);
    svg.setAttribute('aria-label',kind+'. Saved key '+key+'. Before: '+before.join(', ')+'. After: '+after.join(', ')+'.');
  };
  root.lessonStepper={canStep(direction){return (direction===1||direction===-1)&&stage+direction>=0&&stage+direction<states.length;},step(direction){if(!this.canStep(direction))return false;stage+=direction;update();return true;}};
  root.addEventListener('lesson-stepper-reset',()=>{stage=0;update();});update();return root;
}

/* Adjacent comparison visualisation for one ascending bubble-sort pass. */
function bubblePassStates(b){
  if(!b||b.type!=='bubble-pass-stepper'||!Array.isArray(b.values)||b.values.length<2||b.values.length>8||!b.values.every(v=>Number.isInteger(v)&&Math.abs(v)<=999))return null;
  if(b.earlyExit!==undefined&&typeof b.earlyExit!=='boolean')return null;
  const cells=b.values.slice(),states=[];
  for(let pass=1;pass<=(b.earlyExit?cells.length-1:1);pass++){
    let changed=false;
    const end=cells.length-pass;
    for(let i=0;i<end;i++){
      const before=cells.slice(),swap=cells[i]>cells[i+1];
      if(swap){[cells[i],cells[i+1]]=[cells[i+1],cells[i]];changed=true;}
      states.push({i,before,after:cells.slice(),swap,pass,passEnd:i===end-1,passSwapped:changed,comparisons:i+1,fixedFrom:i===end-1?end:end+1});
    }
    if(!b.earlyExit||!changed)break;
  }
  return states;
}
function buildBubblePassStepper(b,final){
  const states=bubblePassStates(b);
  const h=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;};
  const svgEl=(tag,attrs,value)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(value!==undefined)n.textContent=value;return n;};
  const root=h('div','pilot-step lesson-stepper'),top=h('div','pk-top'),status=h('span','pk-status');
  top.append(h('h3','',b.earlyExit?'Bubble sort with early exit':'One ascending bubble sort pass'),status);
  const width=24+b.values.length*60;
  const svg=svgEl('svg',{viewBox:'0 0 '+width+' 154',class:'pilot-visual',role:'img'});
  const detail=h('div','pk-detail');detail.setAttribute('aria-live','polite');root.append(top,svg,detail);
  let stage=0;
  const update=()=>{
    const {i,before,after,swap,pass,passEnd,passSwapped,comparisons,fixedFrom}=states[stage],parts=[],last=stage===states.length-1;
    status.textContent='Step '+(stage+1)+' of '+states.length+(b.earlyExit?' · Pass '+pass:'');
    const label=(x,y,value,cls,extra={})=>parts.push(svgEl('text',{x,y,'text-anchor':'middle',class:cls,...extra},value));
    for(let j=0;j<before.length;j++){
      const x=12+j*60,cx=x+27,selected=j===i||j===i+1;
      label(cx,15,j,'pv-axis');
      parts.push(svgEl('rect',{x,y:24,width:54,height:42,rx:5,class:'pv-cell'}));
      if(selected)parts.push(svgEl('rect',{x:x+2,y:26,width:50,height:38,rx:4,fill:'none',stroke:'#bd8129','stroke-width':2.5}));
      label(cx,51,before[j],'pv-value');
      parts.push(svgEl('rect',{x,y:104,width:54,height:42,rx:5,class:j>=fixedFrom||(selected&&swap)?'pv-one':'pv-cell'}));
      if(selected&&!swap)parts.push(svgEl('rect',{x:x+2,y:106,width:50,height:38,rx:4,fill:'none',stroke:'#bd8129','stroke-width':2}));
      label(cx,131,after[j],'pv-value');
    }
    const cx=12+i*60+27;
    if(swap){
      parts.push(svgEl('path',{d:'M'+cx+' 69 L'+(cx+60)+' 100 M'+(cx+60)+' 69 L'+cx+' 100',fill:'none',stroke:'#bd8129','stroke-width':2.5}));
      for(const x of [cx,cx+60])parts.push(svgEl('path',{d:'M'+(x-5)+' 94 L'+x+' 100 L'+(x+5)+' 94',fill:'none',stroke:'#bd8129','stroke-width':2}));
    }else{
      for(const x of [cx,cx+60])parts.push(svgEl('path',{d:'M'+x+' 70 V99 M'+(x-5)+' 93 L'+x+' 99 L'+(x+5)+' 93',fill:'none',stroke:'#bd8129','stroke-width':2}));
    }
    svg.replaceChildren(...parts);
    const content=[h('h3','','Compare indexes '+i+' and '+(i+1)),h('div','pk-equation',before[i]+(swap?' > ':' ≤ ')+before[i+1]+' — '+(swap?'swap':'no swap')),h('p','',swap?'Move the larger value to the right.':'The pair is already in ascending order.')];
    if(b.earlyExit&&passEnd){
      content.push(h('div','pk-final','Pass '+pass+': '+after.join(', ')),h('p','',comparisons+' comparisons; '+(passSwapped?'at least one swap.':'no swaps — stop.')));
    }
    if(last){content.push(h('div','pk-final',final.value));if(final.note&&!b.earlyExit)content.push(h('p','',final.note));}
    detail.replaceChildren(...content);
    svg.setAttribute('aria-label','Before: '+before.join(', ')+'. Compare indexes '+i+' and '+(i+1)+'. '+(swap?'Swap.':'No swap.')+' After: '+after.join(', ')+'.');
  };
  root.lessonStepper={canStep(direction){return (direction===1||direction===-1)&&stage+direction>=0&&stage+direction<states.length;},step(direction){if(!this.canStep(direction))return false;stage+=direction;update();return true;}};
  root.addEventListener('lesson-stepper-reset',()=>{stage=0;update();});update();return root;
}

/* Hash-table insertion: derive explicit probe states from authored keys. */
function hashInsertStates(b){
  if(!b||b.type!=='hash-insert-stepper'||!Number.isInteger(b.capacity)||b.capacity<3||b.capacity>7||!Array.isArray(b.keys)||b.keys.length<2||b.keys.length>b.capacity||!b.keys.every(k=>Number.isInteger(k)&&k>=0&&k<=999)||new Set(b.keys).size!==b.keys.length)return null;
  const cells=Array(b.capacity).fill(null),states=[];
  for(const key of b.keys){
    const start=key%b.capacity,checks=[start];let index=start;
    while(cells[index]!==null){if(checks.length>=b.capacity)return null;index=(index+1)%b.capacity;checks.push(index);}
    const before=cells.slice();cells[index]=key;
    states.push({key,start,index,checks,before,after:cells.slice()});
  }
  return states;
}
function buildHashInsertStepper(b,final){
  const states=hashInsertStates(b),h=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;};
  const svgEl=(tag,attrs,value)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(value!==undefined)n.textContent=value;return n;};
  const root=h('div','pilot-step lesson-stepper'),top=h('div','pk-top'),status=h('span','pk-status');
  top.append(h('h3','','Insert using linear probing'),status);
  const cell=59,left=12,width=left*2+b.capacity*cell;
  const s=svgEl('svg',{viewBox:'0 0 '+width+' 120',class:'pilot-visual',role:'img'});
  const detail=h('div','pk-detail');detail.setAttribute('aria-live','polite');root.append(top,s,detail);
  let stage=0;
  const update=()=>{
    const state=states[stage],{key,start,index,checks,before,after}=state;
    status.textContent='Step '+(stage+1)+' of '+states.length;
    const parts=[];
    const label=(x,y,value,cls,extra={})=>parts.push(svgEl('text',{x,y,'text-anchor':'middle',class:cls,...extra},value));
    for(let i=0;i<b.capacity;i++){
      const x=left+i*cell,cx=x+(cell-5)/2,probe=checks.indexOf(i);
      label(cx,20,i,'pv-axis');
      parts.push(svgEl('rect',{x,y:32,width:cell-5,height:47,rx:5,class:i===index?'pv-one':'pv-cell'}));
      if(after[i]!==null)label(cx,62,after[i],'pv-value');
      else label(cx,61,'—','pv-axis');
      if(probe>=0&&i!==index)parts.push(svgEl('rect',{x:x+2,y:34,width:cell-9,height:43,rx:4,fill:'none',stroke:'#bd8129','stroke-width':2.5}));
      if(probe>=0){parts.push(svgEl('circle',{cx,cy:99,r:10,fill:i===index?'#234b3a':'#bd8129'}));label(cx,103,probe+1,'',{'font-size':13,'font-weight':700,fill:'white'});}
    }
    s.replaceChildren(...parts);
    const collisions=checks.slice(0,-1),wrapped=checks.some((v,i)=>i>0&&v===0&&checks[i-1]===b.capacity-1);
    const content=[h('h3','','Insert '+key),h('div','pk-equation',key+' MOD '+b.capacity+' = '+start),h('p','',collisions.length?'Occupied: '+collisions.map(i=>'index '+i+' ('+before[i]+')').join(', ')+'.'+(wrapped?' Wrap to index 0.':''):'Index '+start+' is empty.'),h('div','pk-final','Store '+key+' at index '+index)];
    if(stage===states.length-1){content.push(h('h3','','Final indexes'));content.push(h('div','pk-final',final.value));}
    detail.replaceChildren(...content);
    s.setAttribute('aria-label','After inserting '+key+': '+after.map((v,i)=>'index '+i+' '+(v===null?'empty':v)).join('; ')+'. Checked indexes '+checks.join(', ')+'.');
  };
  root.lessonStepper={canStep(direction){return (direction===1||direction===-1)&&stage+direction>=0&&stage+direction<states.length;},step(direction){if(!this.canStep(direction))return false;stage+=direction;update();return true;}};
  root.addEventListener('lesson-stepper-reset',()=>{stage=0;update();});update();return root;
}


function hashLookupStates(b){
  const valid=k=>Number.isInteger(k)&&k>=0&&k<=999;
  if(!b||b.type!=='hash-lookup-stepper'||!Array.isArray(b.cells)||b.cells.length<3||b.cells.length>7||!b.cells.every(k=>k===null||valid(k))||!Array.isArray(b.keys)||b.keys.length<1||b.keys.length>4||!b.keys.every(valid))return null;
  const capacity=b.cells.length,states=[];
  for(const key of b.keys){
    const start=key%capacity,checks=[];let index=start,found=false;
    for(let i=0;i<capacity;i++){checks.push(index);if(b.cells[index]===key){found=true;break;}if(b.cells[index]===null)break;index=(index+1)%capacity;}
    states.push({key,start,checks,index:checks[checks.length-1],found});
  }
  return states;
}
function hashBucketStates(b){
  const valid=k=>Number.isInteger(k)&&k>=0&&k<=999;
  if(!b||b.type!=='hash-bucket-stepper'||!Number.isInteger(b.rows)||b.rows<2||b.rows>6||!Number.isInteger(b.slots)||b.slots<2||b.slots>3||!Array.isArray(b.keys)||b.keys.length<2||b.keys.length>5||!b.keys.every(valid)||new Set(b.keys).size!==b.keys.length)return null;
  const cells=Array.from({length:b.rows},()=>Array(b.slots).fill(null)),states=[];
  for(const key of b.keys){const row=key%b.rows,slot=cells[row].indexOf(null);if(slot===-1)return null;cells[row][slot]=key;states.push({key,row,slot,cells:cells.map(r=>r.slice())});}
  return states;
}
function buildHashOtherStepper(b,final){
  const lookup=b.type==='hash-lookup-stepper',states=lookup?hashLookupStates(b):hashBucketStates(b);
  const h=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;};
  const svgEl=(tag,attrs,value)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(value!==undefined)n.textContent=value;return n;};
  const root=h('div','pilot-step lesson-stepper'),top=h('div','pk-top'),status=h('span','pk-status');
  top.append(h('h3','',lookup?'Search using linear probing':'Insert into fixed buckets'),status);
  const width=lookup?24+b.cells.length*59:300,height=lookup?120:32+b.rows*35;
  const svg=svgEl('svg',{viewBox:'0 0 '+width+' '+height,class:'pilot-visual',role:'img'});
  const detail=h('div','pk-detail');detail.setAttribute('aria-live','polite');root.append(top,svg,detail);
  let stage=0;
  const update=()=>{
    const state=states[stage],parts=[],label=(x,y,value,cls,extra={})=>parts.push(svgEl('text',{x,y,'text-anchor':'middle',class:cls,...extra},value));
    status.textContent='Step '+(stage+1)+' of '+states.length;
    const content=[h('h3','',(lookup?'Find ':'Insert ')+state.key)];
    if(lookup){
      const {key,start,index,checks,found}=state;
      for(let i=0;i<b.cells.length;i++){
        const x=12+i*59,cx=x+27,probe=checks.indexOf(i),end=i===index;
        label(cx,20,i,'pv-axis');
        parts.push(svgEl('rect',{x,y:32,width:54,height:47,rx:5,class:end&&found?'pv-one':'pv-cell'}));
        label(cx,62,b.cells[i]===null?'—':b.cells[i],b.cells[i]===null?'pv-axis':'pv-value');
        if(probe>=0&&!(end&&found))parts.push(svgEl('rect',{x:x+2,y:34,width:50,height:43,rx:4,fill:'none',stroke:'#bd8129','stroke-width':2.5,'stroke-dasharray':end?'5 3':'none'}));
        if(probe>=0){parts.push(svgEl('circle',{cx,cy:99,r:10,fill:end&&found?'#234b3a':'#bd8129'}));label(cx,103,probe+1,'',{'font-size':13,'font-weight':700,fill:'white'});}
      }
      content.push(h('div','pk-equation',key+' MOD '+b.cells.length+' = '+start),h('p','','Check indexes '+checks.join(' → ')+'. '+(found?'Matching key.':b.cells[index]===null?'Empty location: stop.':'All locations checked.')),h('div','pk-final',found?'Found at index '+index:'Not found'));
      svg.setAttribute('aria-label','Search for '+key+'. Checked '+checks.join(', ')+'. '+(found?'Found at '+index:'Not found')+'. Table unchanged.');
    }else{
      const {key,row,slot,cells}=state;
      for(let j=0;j<b.slots;j++)label(107+j*65,20,'Slot '+j,'pv-axis');
      for(let i=0;i<b.rows;i++){
        const y=30+i*35;label(37,y+22,'Row '+i,'pv-axis');
        for(let j=0;j<b.slots;j++){
          const x=78+j*65,hit=i===row&&j===slot,occupied=i===row&&j<slot;
          parts.push(svgEl('rect',{x,y,width:59,height:32,rx:4,class:hit?'pv-one':'pv-cell'}));
          if(occupied)parts.push(svgEl('rect',{x:x+2,y:y+2,width:55,height:28,rx:3,fill:'none',stroke:'#bd8129','stroke-width':2}));
          label(x+29.5,y+23,cells[i][j]===null?'—':cells[i][j],cells[i][j]===null?'pv-axis':'pv-value');
        }
      }
      content.push(h('div','pk-equation',key+' MOD '+b.rows+' = '+row),h('p','',slot===0?'Slot 0 in this row is free.':'Earlier slots in this row are occupied. Use the next free slot in the same row.'),h('div','pk-final','Row '+row+', slot '+slot));
      svg.setAttribute('aria-label','After inserting '+key+' into row '+row+', slot '+slot+'. '+cells.map((r,i)=>'row '+i+': '+r.map(v=>v===null?'empty':v).join(', ')).join('; '));
    }
    if(stage===states.length-1){content.push(h('h3','','Final answer'),h('div','pk-final',final.value));}
    svg.replaceChildren(...parts);detail.replaceChildren(...content);
  };
  root.lessonStepper={canStep(direction){return (direction===1||direction===-1)&&stage+direction>=0&&stage+direction<states.length;},step(direction){if(!this.canStep(direction))return false;stage+=direction;update();return true;}};
  root.addEventListener('lesson-stepper-reset',()=>{stage=0;update();});update();return root;
}

/* Small, explicit depth-two binary trees: leaf deletion and traversal.
   The traversal sequence is derived from authored child links, not prose. */
function treeOperationData(b){
  if(!b||b.type!=='tree-operation-stepper'||!['delete-leaf','traversals'].includes(b.operation)||!Array.isArray(b.nodes)||b.nodes.length<2||b.nodes.length>7)return null;
  const nodes=new Map(),slots=new Set();
  for(const [i,n] of b.nodes.entries()){
    if(!n||typeof n.value!=='string'||!n.value.trim()||n.value.length>3||nodes.has(n.value))return null;
    if(i===0){if(n.parent!==null||n.side!=='root')return null;nodes.set(n.value,{...n,x:200,y:32,depth:0,left:null,right:null});continue;}
    const p=nodes.get(n.parent);
    if(!p||p.depth>=2||!['left','right'].includes(n.side)||slots.has(n.parent+':'+n.side))return null;
    const offset=p.depth===0?100:50;
    nodes.set(n.value,{...n,x:p.x+(n.side==='left'?-offset:offset),y:p.y+76,depth:p.depth+1,left:null,right:null});
    p[n.side]=n.value;slots.add(n.parent+':'+n.side);
  }
  const root=b.nodes[0].value,target=nodes.get(b.target);
  if(b.operation==='delete-leaf'&&(!target||target.parent===null||target.left!==null||target.right!==null))return null;
  const post=v=>v===null?[]:[...post(nodes.get(v).left),...post(nodes.get(v).right),v];
  const breadth=[],queue=[root];
  while(queue.length){const v=queue.shift(),n=nodes.get(v);breadth.push(v);for(const child of [n.left,n.right])if(child!==null)queue.push(child);}
  return {nodes,root,target,post:post(root),breadth,postLeft:post(nodes.get(root).left)};
}
function validTreeOperationStepper(b){return treeOperationData(b)!==null;}
function buildTreeOperationStepper(b,final){
  const data=treeOperationData(b),{nodes,root:rootValue,target,post,breadth,postLeft}=data,del=b.operation==='delete-leaf';
  const h=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;};
  const svgEl=(tag,attrs,value)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(value!==undefined)n.textContent=String(value);return n;};
  const root=h('div','pilot-step lesson-stepper'),top=h('div','pk-top'),status=h('span','pk-status');
  top.append(h('h3','',del?'Delete a leaf':'Trace the binary tree'),status);
  const s=svgEl('svg',{viewBox:'0 0 400 218',class:'pilot-visual',role:'img'});
  const detail=h('div','pk-detail');detail.setAttribute('aria-live','polite');root.append(top,s,detail);
  const stages=del?3:4;let stage=0;
  const path=[];if(del){let n=target;while(n){path.unshift(n.value);n=nodes.get(n.parent);}}
  const upper=breadth.filter(v=>nodes.get(v).depth<2);
  const update=()=>{
    status.textContent='Step '+(stage+1)+' of '+stages;
    const visited=del?[]:[postLeft,post,upper,breadth][stage];
    const visible=[...nodes.values()].filter(n=>!(del&&stage===2&&n.value===target.value));
    const edges=[],labels=[];
    for(const n of visible){
      const highlighted=del?(stage===0?n.value===rootValue:stage===1?path.includes(n.value):n.value===target.parent):visited.includes(n.value);
      if(n.parent!==null){const p=nodes.get(n.parent),dx=n.x-p.x,dy=n.y-p.y,len=Math.hypot(dx,dy),ox=24*dx/len,oy=24*dy/len;const selected=del&&stage===1&&path.includes(n.value);
        edges.push(svgEl('line',{x1:p.x+ox,y1:p.y+oy,x2:n.x-ox,y2:n.y-oy,stroke:selected?'#bd8129':'currentColor','stroke-width':selected?3:2,opacity:selected?1:.65}));}
      labels.push(svgEl('circle',{cx:n.x,cy:n.y,r:24,class:highlighted?'pv-one':'pv-cell'}),svgEl('text',{x:n.x,y:n.y+8,'text-anchor':'middle',class:'pv-value'},n.value));
      if(!del&&highlighted){labels.push(svgEl('circle',{cx:n.x+29,cy:n.y-20,r:11,fill:'#bd8129'}),svgEl('text',{x:n.x+29,y:n.y-16,'text-anchor':'middle',fill:'white','font-size':13,'font-weight':700},visited.indexOf(n.value)+1));}
      if(del&&stage===1&&n.value===target.value)labels.push(svgEl('circle',{cx:n.x,cy:n.y,r:27,fill:'none',stroke:'#bd8129','stroke-width':2.5}));
    }
    if(del&&stage===2){const p=nodes.get(target.parent);edges.push(svgEl('line',{x1:p.x+(target.side==='left'?-13:13),y1:p.y+20,x2:target.x,y2:target.y-24,stroke:'#bd8129','stroke-width':2,'stroke-dasharray':'5 4'}));labels.push(svgEl('text',{x:target.x,y:target.y+5,'text-anchor':'middle',fill:'currentColor','font-size':17,'font-weight':700},'−1'));}
    s.replaceChildren(...edges,...labels);
    const titles=del?['Original tree','Locate the leaf','Clear the parent pointer']:['Post-order: left subtree','Post-order: complete the tree','Breadth-first: first two levels','Breadth-first: complete the tree'];
    const explanation=del?['Start at the root.','Follow '+path.join(' → ')+'. Node '+target.value+' has no children.', 'Set the '+target.side+' child pointer of '+target.parent+' to −1. The other links stay unchanged.']:['Visit the left subtree: left, right, then root.','Complete the right subtree, then visit the root of the whole tree.','Visit the root, then its children from left to right.','Visit the remaining level from left to right.'];
    const content=[h('h3','',titles[stage]),h('p','',explanation[stage])];
    if(!del&&stage!==stages-1)content.push(h('div','pk-final',visited.join(', ')));
    if(stage===stages-1){for(const line of final.value.split('\n'))content.push(h('div','pk-final',line));if(final.note)content.push(h('p','',final.note));}
    detail.replaceChildren(...content);
    s.setAttribute('aria-label',visible.map(n=>n.parent===null?n.value+' is root':n.value+' is '+n.side+' child of '+n.parent).join('; ')+(del?(stage===2?'; '+target.parent+' '+target.side+' pointer is −1':''): '; Visit order: '+visited.join(', ')));
  };
  root.lessonStepper={canStep(direction){return (direction===1||direction===-1)&&stage+direction>=0&&stage+direction<stages;},step(direction){if(!this.canStep(direction))return false;stage+=direction;update();return true;}};
  root.addEventListener('lesson-stepper-reset',()=>{stage=0;update();});update();return root;
}

/* Explicit linked-list front/middle insertion or removal after an existing node.
   Array indices are node labels, not the values held in those nodes. */
function validLinkedListStepper(b){
  if(!b||b.type!=='linked-list-stepper'||!['head','start'].includes(b.pointer)||!Array.isArray(b.nodes)||b.nodes.length<2||b.nodes.length>4)return false;
  const valid=n=>Number.isInteger(n)&&n>=0&&n<=99;
  if(!b.nodes.every(valid)||new Set(b.nodes).size!==b.nodes.length)return false;
  if(b.remove!==undefined){const at=b.nodes.indexOf(b.after);return b.insert===undefined&&valid(b.remove)&&at>=0&&at+2<b.nodes.length&&b.nodes[at+1]===b.remove;}
  return valid(b.insert)&&!b.nodes.includes(b.insert)&&(b.after===null||(b.nodes.indexOf(b.after)>=0&&b.nodes.indexOf(b.after)<b.nodes.length-1));
}
function buildLinkedListStepper(b,final){
  const h=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;};
  const svgEl=(tag,attrs,value)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(value!==undefined)n.textContent=String(value);return n;};
  const root=h('div','pilot-step lesson-stepper'),top=h('div','pk-top'),status=h('span','pk-status');
  const removing=b.remove!==undefined,front=b.after===null,stageCount=removing?2:3;
  top.append(h('h3','',removing?'Remove node '+b.remove:front?'Insert at the front':'Insert after node '+b.after),status);
  const order=b.nodes.slice(),at=order.indexOf(b.after),successor=order[at+(removing?2:1)];
  if(removing)order.splice(at+1,1);else order.splice(at+1,0,b.insert);
  const layout=removing?b.nodes:order;
  const x=new Map(layout.map((v,i)=>[v,86+80*i])),nullX=86+80*layout.length,width=nullX+30;
  const svg=svgEl('svg',{viewBox:'0 0 '+width+' 152',class:'pilot-visual',role:'img'});
  const detail=h('div','pk-detail');detail.setAttribute('aria-live','polite');root.append(top,svg,detail);
  let stage=0;
  const update=()=>{
    status.textContent='Step '+(stage+1)+' of '+stageCount;
    const finished=stage===stageCount-1,active=finished?order:b.nodes;
    const edge=(points,highlight)=>{
      const color=highlight?'#bd8129':'currentColor',sw=highlight?3:1.8;
      const last=points[points.length-1],prev=points[points.length-2],dx=last[0]-prev[0],dy=last[1]-prev[1],len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len;
      const left=[last[0]-8*ux+4*uy,last[1]-8*uy-4*ux],right=[last[0]-8*ux-4*uy,last[1]-8*uy+4*ux];
      svg.append(svgEl('polyline',{points:points.map(p=>p.join(',')).join(' '),fill:'none',stroke:color,'stroke-width':sw,'stroke-linecap':'round','stroke-linejoin':'round'}),svgEl('polygon',{points:[last,left,right].map(p=>p.join(',')).join(' '),fill:color}));
    };
    const label=(cx,cy,value,size=14)=>svg.append(svgEl('text',{x:cx,y:cy,'text-anchor':'middle',fill:'currentColor','font-size':size,'font-family':'Arial, sans-serif'},value));
    const node=(v,y)=>{
      const cx=x.get(v),fresh=v===(removing?b.remove:b.insert);
      svg.append(svgEl('rect',{x:cx-20,y:y-18,width:40,height:36,rx:5,class:fresh?'pv-one':'pv-cell'}),svgEl('text',{x:cx,y:y+8,'text-anchor':'middle',class:'pv-value'},v));
      if(fresh)svg.append(svgEl('rect',{x:cx-20,y:y-18,width:40,height:36,rx:5,fill:'none',stroke:'#bd8129','stroke-width':2}));
    };
    svg.replaceChildren();
    label(22,20,b.pointer,15);edge([[22,26],[22,46],[x.get(active[0])-20,46]],finished&&front);
    active.forEach((v,i)=>{
      const target=active[i+1],end=target===undefined?nullX-18:x.get(target)-20;
      edge([[x.get(v)+20,46],[end,46]],finished&&v===b.after);
    });
    if(!removing&&stage===1)edge([[x.get(b.insert)+20,111],[x.get(successor),111],[x.get(successor),64]],true);
    active.forEach(v=>node(v,46));label(nullX,51,'null',15);
    if(!removing&&!finished){node(b.insert,111);label(x.get(b.insert),145,'New node',13);}
    if(removing&&finished){node(b.remove,111);label(x.get(b.remove),145,'Bypassed node',13);}
    const titles=removing?['Original linked list','Bypass the removed node']:['Original linked list','Preserve the old link','Connect the new node'];
    const explanations=removing?[
      'Node '+b.after+' currently points to node '+b.remove+'. The following node is '+successor+'.',
      'Node '+b.after+' now points to '+successor+'. Node '+b.remove+' is no longer reachable from '+b.pointer+'. Its stored pointer need not be cleared.'
    ]:[
      'The new node is prepared but is not yet in the list.',
      front?'Copy the current '+b.pointer+' pointer ('+successor+') into the new node first.':'Copy the old next pointer ('+successor+') into the new node before changing node '+b.after+'.',
      front?'Move '+b.pointer+' to the new node. The old first node is still reachable.':'Update the previous node to point to the new node. The old successor is still reachable.'
    ];
    const content=[h('h3','',titles[stage])];
    if(stage>0)content.push(h('p','pk-equation',removing?'next['+b.after+'] = next['+b.remove+']':stage===1?'next['+b.insert+'] = '+(front?b.pointer:'next['+b.after+']'):front?b.pointer+' = '+b.insert:'next['+b.after+'] = '+b.insert));
    content.push(h('p','',explanations[stage]));
    if(finished){content.push(h('p','pk-final',final.value));if(final.note)content.push(h('p','',final.note));}
    detail.replaceChildren(...content);
    svg.setAttribute('aria-label',b.pointer+' points to '+active.join(' then ')+' then null.'+(removing?(finished?' Node '+b.remove+' is bypassed.':' Node '+b.remove+' is to be removed.'):stage===0?' New node '+b.insert+' is not connected.':stage===1?' New node '+b.insert+' points to '+successor+'.':' New node is now in the list.'));
  };
  root.lessonStepper={canStep(direction){return (direction===1||direction===-1)&&stage+direction>=0&&stage+direction<stageCount;},step(direction){if(!this.canStep(direction))return false;stage+=direction;update();return true;}};
  root.addEventListener('lesson-stepper-reset',()=>{stage=0;update();});
  update();return root;
}

function validQuestionResources(r){
  if(!r)return false;
  if(r.type==='completed-kmap')return /^[A-Z]$/.test(r.rowAxis)&&/^[A-Z]{1,2}$/.test(r.columnAxis)&&new Set(r.rowAxis+r.columnAxis).size===1+r.columnAxis.length&&JSON.stringify(r.rowLabels)==='["0","1"]'&&JSON.stringify(r.columnLabels)===JSON.stringify(r.columnAxis.length===2?['00','01','11','10']:['0','1'])&&Object.keys(r).every(k=>['type','rowAxis','columnAxis','rowLabels','columnLabels','values'].includes(k))&&validVisual({...r,type:'matrix'});
  if(r.type==='blank-kmap')return /^[A-Z]$/.test(r.rowAxis)&&/^[A-Z]{2}$/.test(r.columnAxis)&&new Set(r.rowAxis+r.columnAxis).size===3&&JSON.stringify(r.rowLabels)==='["0","1"]'&&JSON.stringify(r.columnLabels)==='["00","01","11","10"]'&&Object.keys(r).every(k=>['type','rowAxis','columnAxis','rowLabels','columnLabels'].includes(k));
  if(r.type!=='truth-table-kmap')return false;
  const bit=x=>x==='0'||x==='1',unique=a=>new Set(a).size===a.length;
  return typeof r.rowAxis==='string'&&/^[A-Z]$/.test(r.rowAxis)&&typeof r.columnAxis==='string'&&/^[A-Z]$/.test(r.columnAxis)&&r.rowAxis!==r.columnAxis&&
    Array.isArray(r.columns)&&r.columns.length===3&&r.columns[0]===r.rowAxis&&r.columns[1]===r.columnAxis&&/^[A-Z]$/.test(r.columns[2])&&unique(r.columns)&&
    Array.isArray(r.rows)&&r.rows.length===4&&r.rows.every(row=>Array.isArray(row)&&row.length===3&&row.every(bit))&&unique(r.rows.map(row=>row[0]+row[1]))&&
    JSON.stringify(r.rowLabels)==='["0","1"]'&&JSON.stringify(r.columnLabels)==='["0","1"]';
}
function buildQuestionResources(r){
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
  const table=(title,columns,rows)=>{
    const figure=el('div','donow-resource-panel'),caption=el('h3','donow-resource-title',title),t=el('table','donow-resource-table');
    t.setAttribute('aria-label',title);
    const head=el('thead'),tr=el('tr');for(const value of columns){const th=el('th','',value);th.scope='col';tr.append(th);}head.append(tr);t.append(head);
    const body=el('tbody');for(const row of rows){const tr=el('tr');for(const value of row)tr.append(el('td','',value));body.append(tr);}t.append(body);figure.append(caption,t);return figure;
  };
  const group=el('div','donow-question-resources');
  const completed=r.type==='completed-kmap',mapOnly=completed||r.type==='blank-kmap';
  if(!mapOnly)group.append(table('Truth table',r.columns,r.rows));
  const panel=el('div','donow-resource-panel'),caption=el('h3','donow-resource-title','Karnaugh map');
  const ns='http://www.w3.org/2000/svg',svgEl=(tag,attrs,text)=>{const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(text!==undefined)n.textContent=text;return n;};
  const s=svgEl('svg',{viewBox:r.columnLabels.length===4?'0 0 268 132':'0 0 168 132',class:'donow-blank-kmap',role:'img','aria-label':`${completed?'Completed':'Blank'} Karnaugh map. ${r.rowAxis} rows: ${r.rowLabels.join(', ')}; ${r.columnAxis} columns: ${r.columnLabels.join(', ')}.${completed?' Outputs by row: '+r.values.map(row=>row.join(' ')).join('; '):''}`});
  const text=(x,y,value)=>svgEl('text',{x,y,'text-anchor':'middle',class:'donow-resource-axis'},value);
  s.append(text(60+r.columnLabels.length*25+1,15,r.columnAxis),text(12,83,r.rowAxis));
  r.columnLabels.forEach((v,j)=>s.append(text(85+j*50,35,v)));
  r.rowLabels.forEach((v,i)=>s.append(text(44,70+i*44,v)));
  for(let i=0;i<2;i++)for(let j=0;j<r.columnLabels.length;j++){
    s.append(svgEl('rect',{x:60+j*50,y:40+i*44,width:50,height:44,class:'donow-resource-cell'}));
    if(completed)s.append(text(85+j*50,70+i*44,String(r.values[i][j])));
  }
  panel.append(caption,s);
  if(mapOnly)return panel;
  group.append(panel);return group;
}
/* Reusable combined logic: draw, then evaluate each row gate by gate. */
function logicCircuitStates(b){
  if(!b||b.type!=='logic-circuit-stepper'||!['AND','OR'].includes(b.first)||!['AND','OR'].includes(b.second))return null;
  const op=(a,c,g)=>g==='AND'?a&c:a|c;
  const rows=Array.from({length:8},(_,i)=>{
    const a=i>>2,c=i&1,bv=(i>>1)&1,x=op(a,bv,b.first),q=op(x,c,b.second);
    return [a,bv,c,x,q];
  });
  return Array.from({length:5},(_,phase)=>({phase,rows}));
}
function buildLogicCircuitStepper(b){
  const states=logicCircuitStates(b);
  const h=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;};
  const svgEl=(tag,attrs,value)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(value!==undefined)n.textContent=String(value);return n;};
  const root=h('div','pilot-step lesson-stepper'),top=h('div','pk-top'),status=h('span','pk-status');
  top.append(h('h3','','Worked example'),status);
  const s=svgEl('svg',{viewBox:'0 0 520 326',class:'pilot-visual',role:'img'});
  const detail=h('div','pk-detail');detail.setAttribute('aria-live','polite');root.append(top,s,detail);
  let stage=0;
  const update=()=>{
    const {phase,rows}=states[stage],parts=[];
    status.textContent='Step '+(stage+1)+' of '+states.length;
    const ink='#183d2f',green='#16754c',muted='#64748b',amber='#b45309',edge='#90b2a1';
    const t=(x,y,v,extra={})=>parts.push(svgEl('text',{x,y,'text-anchor':'middle','font-family':'Arial,sans-serif','font-size':17,'font-weight':600,fill:ink,...extra},v));
    const line=(x1,y1,x2,y2,color=green)=>parts.push(svgEl('line',{x1,y1,x2,y2,stroke:color,'stroke-width':2.5}));
    const gate=(x,y,kind,active)=>{
      const and=kind==='AND',path=and?'M0 -32 H42 A32 32 0 0 1 42 32 H0 Z':'M0 -32 Q51 -40 74 0 Q51 40 0 32 Q21 0 0 -32 Z';
      parts.push(svgEl('path',{d:path,transform:'translate('+x+' '+y+')',fill:active?'#fef3c7':'#e3f2e8',stroke:active?amber:ink,'stroke-width':active?3:2}));
      t(x+37,y+5,kind,{'font-size':15});
      return and?x:x+9;
    };
    const first=gate(97,43,b.first,phase===0||phase===3);
    line(52,27,first,27);line(52,59,first,59);t(26,32,'A');t(26,64,'B');
    line(171,43,265,43);t(218,30,'X',{fill:phase===3?amber:green});
    if(phase>=1){
      const second=gate(310,59,b.second,phase===1||phase===4);
      line(265,43,second,43);line(265,75,second,75);t(241,80,'C');
      line(384,59,465,59);t(491,64,'Q',{fill:phase===4?amber:green});
    }
    const headings=['A','B','C','X','Q'],w=88,rh=24,x0=40,y0=104;
    const visible=(i,j)=>j<3?phase>=2:j===3?phase>=3:phase>=4;
    const cell=(i,j,val,header=false)=>{
      const x=x0+j*w,y=y0+(i+1)*rh,active=phase===2&&j<3,revealed=val!==null;
      const output=j>=3,focus=(phase===3&&j===3)||(phase===4&&j===4);
      parts.push(svgEl('rect',{x,y,width:w,height:rh,fill:focus?'#fef3c7':header?'#e3f2e8':active?'#e3f2e8':output&&revealed?'#eef6f0':'#f8faf9',stroke:focus?amber:edge,'stroke-width':focus?2:1}));
      t(x+w/2,y+17,revealed?val:'—',{'font-size':16,'font-weight':header||active||output&&revealed?700:500,fill:focus?amber:revealed?ink:muted});
    };
    headings.forEach((name,j)=>cell(-1,j,name,true));
    rows.forEach((values,i)=>values.forEach((val,j)=>cell(i,j,visible(i,j)?val:null)));
    s.replaceChildren(...parts);
    const title=['Draw the first gate','Connect the second gate','List the eight input combinations','Calculate column X','Calculate column Q'][phase];
    const rule=g=>g==='AND'?'both inputs are 1':'at least one input is 1';
    const explanation=phase===0?'X = A '+b.first+' B':phase===1?'Q = X '+b.second+' C':phase===2?'List 000 to 111 in binary order.':phase===3?'X = A '+b.first+' B. Write 1 when '+rule(b.first)+'.':'Q = X '+b.second+' C. Write 1 when '+rule(b.second)+'.';
    detail.replaceChildren(h('h3','',title),h('p','',explanation+(stage===states.length-1?' · Truth table complete.':'')));
    s.setAttribute('aria-label',title+'. '+explanation+'. '+rows.map((values,i)=>values.map((val,j)=>visible(i,j)?val:'not revealed').join(', ')).join('; '));
  };
  root.lessonStepper={canStep(direction){return (direction===1||direction===-1)&&stage+direction>=0&&stage+direction<states.length;},step(direction){if(!this.canStep(direction))return false;stage+=direction;update();return true;}};
  root.addEventListener('lesson-stepper-reset',()=>{stage=0;update();});update();return root;
}

export function validWorked(replacement) {
  const nonBlank=value=>typeof value==='string'&&value.trim().length>0;
  const blockValid=block=>block&&(
    (['text','code'].includes(block.type)&&nonBlank(block.text))||
    validVisual(block)||logicCircuitStates(block)!==null||validKmapStepper(block)||validTreeStepper(block)||validTreeOperationStepper(block)||validLinkedListStepper(block)||hashInsertStates(block)!==null||hashLookupStates(block)!==null||hashBucketStates(block)!==null||bubblePassStates(block)!==null||insertionStates(block)!==null||mergeStates(block)!==null||quicksortStates(block)!==null||adjacencyStates(block)!==null||bfsStates(block)!==null||dijkstraStates(block)!==null||adderChainStates(block)!==null||adderInputStates(block)!==null||flipflopStates(block)!==null||lmcStates(block)!==null||cpuFetchStates(block)!==null||cpuFocusStates(block)!==null||schedulingStates(block)!==null||memoryConceptStates(block)!==null||
    (block.type==='normalise'&&['beforeMantissa','beforeExponent','afterMantissa','afterExponent'].every(k=>nonBlank(block[k]))&&
      ['mantissaAction','exponentAction'].every(k=>nonBlank(block[k])))
  );
  const w=replacement?.worked;
  const steppers=Array.isArray(w?.steps)?w.steps.flatMap(s=>Array.isArray(s?.blocks)?s.blocks:[]).filter(b=>['logic-circuit-stepper','kmap-stepper','bst-stepper','linked-list-stepper','tree-operation-stepper','hash-insert-stepper','hash-lookup-stepper','hash-bucket-stepper','bubble-pass-stepper','insertion-stepper','merge-stepper','quicksort-stepper','adjacency-stepper','bfs-stepper','dijkstra-stepper','adder-chain-stepper','adder-input-stepper','flipflop-stepper','lmc-stepper','cpu-fetch-stepper','cpu-focus-stepper','scheduling-stepper','memory-concept-stepper'].includes(b?.type)):[];
  if(steppers.length&&(steppers.length!==1||w.steps.length!==1||w.steps[0].blocks.length!==1||!nonBlank(w.final?.value)||w.final.tests!==undefined))return false;
  if(w?.presentation!==undefined&&(w.presentation!=='stepper'||steppers.length||!Array.isArray(w.steps)||w.steps.length<2||!nonBlank(w.final?.value)||w.final.tests!==undefined))return false;
  return Boolean(replacement&&nonBlank(replacement.question)&&w&&Array.isArray(w.steps)&&w.steps.length>=1&&w.steps.length<=5&&
    w.steps.every(step=>step&&nonBlank(step.title)&&Array.isArray(step.blocks)&&step.blocks.length>=1&&step.blocks.length<=4&&step.blocks.every(blockValid))&&
    w.final&&nonBlank(w.final.label)&&
    (nonBlank(w.final.value)||nonBlank(w.final.note)||validExpectedResults(w.final.tests))&&
    (w.final.tests===undefined||validExpectedResults(w.final.tests))&&
    (w.final.value===undefined||typeof w.final.value==='string')&&
    (w.final.note===undefined||typeof w.final.note==='string')&&
    (replacement.questionCode===undefined||nonBlank(replacement.questionCode))&&
    (replacement.questionResources===undefined||validQuestionResources(replacement.questionResources)));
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
    if(['matrix','comparison-table','structure-trace','erd','network-route','network-process','binary-place-grid','numerical-calculation','selection-flowchart','linear-search-grid','array-index-grid','star-topology-grid','simple-diagram','logic-truth-table'].includes(block.type))return buildVisual(block);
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
  const firstBlock=replacement.worked.steps[0].blocks[0];
  if(firstBlock.type==='logic-circuit-stepper'){
    answer.append(buildLogicCircuitStepper(firstBlock));
    return answer;
  }
  if(['hash-lookup-stepper','hash-bucket-stepper'].includes(firstBlock.type)){
    answer.append(buildHashOtherStepper(firstBlock,replacement.worked.final));
    return answer;
  }
  if(firstBlock.type==='memory-concept-stepper'){
    answer.append(buildMemoryConceptStepper(firstBlock,replacement.worked.final));
    return answer;
  }
  if(firstBlock.type==='scheduling-stepper'){
    answer.append(buildSchedulingStepper(firstBlock,replacement.worked.final));
    return answer;
  }
  if(firstBlock.type==='cpu-focus-stepper'){
    answer.append(buildCpuFocusStepper(firstBlock,replacement.worked.final));
    return answer;
  }
  if(firstBlock.type==='cpu-fetch-stepper'){
    answer.append(buildCpuFetchStepper(firstBlock,replacement.worked.final));
    return answer;
  }
  if(firstBlock.type==='lmc-stepper'){
    answer.append(buildLmcStepper(firstBlock,replacement.worked.final));
    return answer;
  }
  if(firstBlock.type==='flipflop-stepper'){
    answer.append(buildFlipflopStepper(firstBlock,replacement.worked.final));
    return answer;
  }
  if(firstBlock.type==='adder-input-stepper'){
    answer.append(buildAdderInputStepper(firstBlock,replacement.worked.final));
    return answer;
  }
  if(firstBlock.type==='adder-chain-stepper'){
    answer.append(buildAdderChainStepper(firstBlock,replacement.worked.final));
    return answer;
  }
  if(firstBlock.type==='dijkstra-stepper'){
    answer.append(buildDijkstraStepper(firstBlock,replacement.worked.final));
    return answer;
  }
  if(firstBlock.type==='bfs-stepper'){
    answer.append(buildBfsStepper(firstBlock,replacement.worked.final));
    return answer;
  }
  if(firstBlock.type==='adjacency-stepper'){
    answer.append(buildAdjacencyStepper(firstBlock,replacement.worked.final));
    return answer;
  }
  if(firstBlock.type==='quicksort-stepper'){
    answer.append(buildQuicksortStepper(firstBlock,replacement.worked.final));
    return answer;
  }
  if(firstBlock.type==='merge-stepper'){
    answer.append(buildMergeStepper(firstBlock,replacement.worked.final));
    return answer;
  }
  if(firstBlock.type==='insertion-stepper'){
    answer.append(buildInsertionStepper(firstBlock,replacement.worked.final));
    return answer;
  }
  if(firstBlock.type==='bubble-pass-stepper'){
    answer.append(buildBubblePassStepper(firstBlock,replacement.worked.final));
    return answer;
  }
  if(firstBlock.type==='hash-insert-stepper'){
    answer.append(buildHashInsertStepper(firstBlock,replacement.worked.final));
    return answer;
  }
  if(firstBlock.type==='tree-operation-stepper'){
    answer.append(buildTreeOperationStepper(firstBlock,replacement.worked.final));
    return answer;
  }
  if(firstBlock.type==='linked-list-stepper'){
    answer.append(buildLinkedListStepper(firstBlock,replacement.worked.final));
    return answer;
  }
  if(firstBlock.type==='bst-stepper'){
    answer.append(buildTreeStepper(firstBlock,replacement.worked.final));
    return answer;
  }
  if(firstBlock.type==='kmap-stepper'){
    answer.append(buildKmapStepper(firstBlock,replacement.worked.final));
    return answer;
  }
  const parts=replacement.worked.steps.map(step=>{
    const part=el('div','pilot-step');
    part.append(el('h3','',step.title),...step.blocks.map(blockNode));
    return part;
  });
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
  if(replacement.worked.presentation==='stepper'){
    // Opt-in only. Reuse existing styles, block rendering and main lesson arrows.
    const root=el('div','pilot-kmap-stepper lesson-stepper'),top=el('div','pk-top');
    const status=el('span','pk-status'),detail=el('div','pk-detail');
    top.append(el('h3','',replacement.worked.steps.some(s=>s.blocks.some(b=>['erd','network-route','network-process'].includes(b.type)))?'Worked answer':'Worked calculation'),status);
    detail.setAttribute('aria-live','polite');
    root.append(top,detail);answer.append(root);
    let index=0;
    const update=()=>{
      status.textContent=`Step ${index+1} of ${parts.length}`;
      detail.replaceChildren(parts[index],...(index===parts.length-1?[final]:[]));
    };
    root.lessonStepper={
      canStep(direction){return (direction===1||direction===-1)&&index+direction>=0&&index+direction<parts.length;},
      step(direction){if(!this.canStep(direction))return false;index+=direction;update();return true;}
    };
    root.addEventListener('lesson-stepper-reset',()=>{index=0;update();});
    update();return answer;
  }
  answer.append(...parts,final);
  return answer;
}
export function replaceWorkedDoNow(card,review,answerPanel,replacement,headingText) {
  const answer=buildWorked(replacement);
  const label=answerPanel.querySelector('.review-label');
  const heading=card.querySelector(':scope > strong');
  const reviewPrompt=review.querySelector('.review-question');
  const title=review.querySelector(':scope > h2');
  // Legacy Year 12 review cards have no separate h2; the heading is optional.
  if(!answer||!heading||!reviewPrompt)return false;
  const promptNodes=()=>{
    const nodes=replacement.question.split(/\n+/).filter(Boolean).map(line=>{
      const p=document.createElement('p');
      const match=line.match(/^([a-z]\) )?(Write|Complete|Simplify)(?= )/);
      if(match){
        if(match[1])p.append(document.createTextNode(match[1]));
        const command=document.createElement('strong');command.textContent=match[2];
        p.append(command,document.createTextNode(line.slice(match[0].length)));
      }else p.textContent=line;
      return p;
    });
    if(replacement.questionResources){
      nodes.splice(1,0,buildQuestionResources(replacement.questionResources));
    }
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
  if(title)title.textContent=headingText==='RETRIEVAL'?'Retrieval':'Challenge';
  answerPanel.classList.remove('donow-has-trace');
  answerPanel.replaceChildren(...(label?[label]:[]),answer);
  return true;
}
