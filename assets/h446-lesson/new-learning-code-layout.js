/* H446 New Learning code-bottom pilot only.
   Tokeniser matches the approved I Do C# implementation; intentionally no
   import from the I Do controller because that module has layout side effects. */
function csharpTokens(source){
  const keywords=new Set("abstract as base bool break byte case catch char checked class const continue decimal default delegate do double else enum event explicit extern false finally fixed float for foreach get goto if implicit in int interface internal is lock long namespace new null object operator out override params private protected public readonly ref return sbyte sealed set short sizeof stackalloc static string struct switch this throw true try typeof uint ulong unchecked unsafe ushort using var virtual void volatile while yield async await record init".split(" "));
  const tokens=String(source).match(/\/\/[^\n]*|\/\*[\s\S]*?\*\/|@"(?:""|[^"])*"|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[A-Za-z_]\w*|\s+|./gs)||[];
  return tokens.map(value=>({value,kind:value.startsWith("//")||value.startsWith("/*")?"comment":/^(?:@"|["'])/.test(value)?"string":keywords.has(value)?"keyword":""}));
}

const panel=document.querySelector('#new-learning[data-nl-layout="code-bottom"] .nl-code-panel');
if(panel){
  let nextLine=1;
  panel.querySelectorAll('pre > code').forEach(code=>{
    if(code.dataset.nlSyntaxReady)return;
    const source=code.textContent;
    const rows=source.split('\n').map((line,index)=>{
      const row=document.createElement('span');
      row.className='h446-nl-code-line';
      row.dataset.line=String(nextLine+index);
      return row;
    });
    let rowIndex=0;
    for(const token of csharpTokens(source)){
      token.value.split('\n').forEach((part,index)=>{
        if(index)rowIndex++;
        if(!part)return;
        const span=document.createElement('span');
        if(token.kind)span.className='h446-cs-'+token.kind;
        span.textContent=part;
        rows[rowIndex].append(span);
      });
    }
    if(rows.map(row=>row.textContent).join('\n')!==source)return;
    code.replaceChildren(...rows.flatMap((row,index)=>index?[document.createTextNode('\n'),row]:[row]));
    code.dataset.nlSyntaxReady='true';
    nextLine+=rows.length+1;
  });
}
