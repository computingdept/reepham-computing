/* Shared strict CSV reader; no curriculum or example dependencies. */
export function parseCurriculumCsv(source,required){
    const text=source.replace(/^\uFEFF/,'');let rows=[],row=[],field='',quoted=false;
    for(let i=0;i<text.length;i++){
      const c=text[i];
      if(c==='"'){if(quoted&&text[i+1]==='"'){field+='"';i++;}else quoted=!quoted;}
      else if(!quoted&&(c===','||c==='\n')){row.push(field);field='';if(c==='\n'){rows.push(row);row=[];}}
      else if(c!=='\r'||quoted)field+=c;
    }
    if(quoted)throw Error('Unclosed curriculum CSV field');
    if(row.length||field)rows.push([...row,field]);
    const head=rows.shift();
    if(!head||new Set(head).size!==head.length||required.some(k=>!head.includes(k))||rows.some(r=>r.length!==head.length))throw Error('Invalid curriculum CSV');
    return rows.map(r=>Object.fromEntries(head.map((k,i)=>[k,r[i]])));
  }

