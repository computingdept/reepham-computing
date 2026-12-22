/* Shared automatic I Do layout; one controller for both courses. */
import('./ido-wide-preview.js?v=20261128-network1')
  .catch(error=>console.warn('Automatic I Do layout unavailable; original layout retained:',error));

/* I Do presentation labels: use one clear example heading and remove only
   the redundant question-visibility caption. Preserve actual example counts,
   teaching cues, specialist content and every reveal stage. */
export function prepareIdoLabels(){
  prepareH446CodeModels();
  prepareIdoLegacyCode();
  if(!/^\/lessons\/(?:h446|j277)\/lesson-\d{3}(?:\/|\.html|$)/i.test(location.pathname))return;
  document.querySelectorAll('#i-do .ido-reference > .phase-tag').forEach(label=>{
    if(label.children.length===0 && /^(?:EXAMPLE|I DO\s*·\s*(?:COMPLETE MODEL|ONE COMPLETE MODEL|MODEL EXAMPLE|WATCH THE FULL METHOD|BUILD THE ERL PROGRAM)|ONE COMPLETE WORKED EXAMPLE|ONE WORKING SOLUTION FIRST)$/i.test(label.textContent.trim())){
      label.textContent='EXAMPLE';
    }
  });
  document.querySelectorAll('#i-do .ido-reference .ido-example-count').forEach(label=>{
    if(/^(?:Question stays visible|Worked example)[.!]?$/i.test(label.textContent.trim()))label.remove();
  });
}

export function createIdoNavigation(createModelNavigator){
  return createModelNavigator({example:'.ido-example',step:'.ido-step',legacy:'.model-stage',cumulative:page=>page?.dataset.idoReveal==='cumulative',labels:{first:'Reveal Step 1 →',next:'Reveal next step →',example:'Next example →',last:'Continue → We Do',legacyNext:'Next worked example →',legacyLast:'Continue →'}});
}

/* H446 code-led I Do. Explicitly marked examples only; preserve trace SVGs. */
export function csharpTokens(source){
  const keywords=new Set("abstract as base bool break byte case catch char checked class const continue decimal default delegate do double else enum event explicit extern false finally fixed float for foreach get goto if implicit in int interface internal is lock long namespace new null object operator out override params private protected public readonly ref return sbyte sealed set short sizeof stackalloc static string struct switch this throw true try typeof uint ulong unchecked unsafe ushort using var virtual void volatile while yield async await record init".split(" "));
  const tokens=String(source).match(/\/\/[^\n]*|\/\*[\s\S]*?\*\/|@"(?:""|[^"])*"|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[A-Za-z_]\w*|\s+|./gs)||[];
  return tokens.map(value=>({value,kind:value.startsWith("//")||value.startsWith("/*")?"comment":/^(?:@"|["'])/.test(value)?"string":keywords.has(value)?"keyword":""}));
}
export function h446CodeSize(sources){
  const lines=sources.map(source=>String(source).split('\n'));
  const rows=Math.max(0,...lines.map(program=>program.length));
  const width=Math.max(0,...lines.flatMap(program=>program.map(line=>line.replace(/\t/g,'    ').length)));
  return rows<=8&&width<=44?'large':rows<=12&&width<=56?'medium':'standard';
}
export function prepareH446CodeModels(){
  if(!/^\/lessons\/h446\/lesson-\d{3}(?:\/|\.html|$)/i.test(location.pathname))return;
  document.querySelectorAll('#i-do .ido-example.h446-code-model').forEach(example=>{
    const label=example.querySelector('.ido-reference > .phase-tag');
    if(label&&label.children.length===0)label.textContent='EXAMPLE';
    const sources=[...example.querySelectorAll('pre.h446-model-source > code')].map(code=>code.textContent);
    if(sources.length)example.dataset.codeSize=h446CodeSize(sources);
    // A persistent listing belongs at the top, even before the first reveal.
    const persistent=example.querySelector('.ido-method > pre.h446-model-source > code');
    if(persistent)example.classList.add('h446-persistent-code');
    if(example.dataset.codeModelReady)return;
    const code=example.querySelector('pre.h446-model-source > code');
    const stages=[...example.querySelectorAll('.ido-step')];
    if(!code||!stages.length)return;
    const source=code.textContent,lines=source.split('\n');
    const addressed=code.parentElement.dataset.addressedCode==='true';
    const rows=lines.map((line,i)=>{
      const row=document.createElement('span');
      row.className='h446-code-line';row.dataset.line=addressed?'':String(i+1);
      return row;
    });
    // Tokenise the entire program so block comments retain their colour across lines.
    let rowIndex=0;
    for(const token of addressed?[{value:source,kind:''}]:tokenise(source,idoLanguage(source)||'csharp')){
      const parts=token.value.split('\n');
      parts.forEach((part,i)=>{
        if(i)rowIndex++;
        if(!part)return;
        const span=document.createElement('span');
        if(token.kind)span.className='h446-cs-'+token.kind;
        span.textContent=part;rows[rowIndex].append(span);
      });
    }
    if(rows.map(row=>row.textContent).join('\n')!==source)return;
    code.replaceChildren(...rows.flatMap((row,i)=>i?[document.createTextNode('\n'),row]:[row]));
    function sync(){
      const stage=stages.find(s=>!s.hidden);
      const active=new Set((stage?.dataset.highlightLines||'').split(',').filter(Boolean).map(Number));
      rows.forEach((row,i)=>row.classList.toggle('h446-code-line-active',active.has(i+1)));
    }
    const observer=new MutationObserver(sync);
    stages.forEach(stage=>observer.observe(stage,{attributes:true,attributeFilter:['hidden']}));
    example.dataset.codeModelReady='1';sync();
  });
}

/* Same language-aware presentation as New Learning, isolated to I Do. */
function detect(source, explicit=""){
  if(explicit) return explicit;
  const body=source.replace(/\/\*[\s\S]*?\*\//g,"").replace(/<!--[\s\S]*?-->/g,"");
  const lines=body.split(/\r?\n/).map(l=>l.trim()).filter(l=>l&&!/^(?:\/\/|--)/.test(l));
  if(!lines.length)return "";
  const plain=lines.join("\n");
  if(/<\/?(?:html|head|body|div|p|h[1-6]|form|input|label|button|script|style|span|a|img|ul|li|main|section|title|table|link|meta)\b[^>]*>|<!doctype html>/i.test(plain))return "web";
  if(/^\s*(?:SELECT\b[\s\S]*?\bFROM\b|INSERT\s+INTO\b|UPDATE\s+\w+\s+SET\b|DELETE\s+FROM\b|(?:CREATE|DROP|ALTER)\s+TABLE\b|BEGIN\s+TRANSACTION\b|COMMIT\s*;)/im.test(plain))return "sql";
  if(lines.some(l=>/^(?:[A-Za-z_]\w*\s+)?(?:INP|OUT|HLT|DAT\s+\d+|(?:LDA|STA|ADD|SUB|BRA|BRZ|BRP)\s+[\w\d]+|MOV\s+\w+\s*,.*|(?:LOAD|STORE)\s+\w+\s*,.*)\s*(?:\/\/.*)?$/i.test(l)))return "assembly";
  if(/^\s*(?:(?:public|private|protected|internal|static|override|virtual|abstract|sealed|readonly|async)\s+)*(?:(?:int|bool|decimal|double|float|string|char|byte|long|void|var|object)(?:\[\])?\s+\w+|(?:class|struct|interface|enum)\s+\w+)|^\s*(?:Console\.(?:Write(?:Line)?|Read(?:Line)?)\s*\(|(?:for|foreach|while|if|switch)\s*\([^)]*\)\s*(?:\{|$)|return\s+[^;\n]+;)/m.test(plain)||lines.filter(l=>/;\s*(?:\/\/.*)?$/.test(l)).length>=2)return "csharp";
  if(/^\s*(?:def\s+\w+\s*\(|from\s+\w+\s+import\s+|import\s+\w+|(?:if|elif|while|for)\s+.+:\s*$)/m.test(plain))return "python";
  if(/^\s*(?:array\s+\w+\s*\[|(?:end(?:if|while|for|function|procedure)|next\s+\w+)\s*$|(?:function|procedure|subroutine)\s+\w+\s*\(|(?:print|output|input)\s*\(|(?:if|while|for)\s+.+(?:then|to\s+\d+|endOfFile\s*\(\))\s*$|\w+\s*=\s*(?:openRead|openWrite|input)\s*\(|\w+\.(?:close|readLine|writeLine)\s*\()/im.test(plain))return "erl";
  if(/^\s*(?:(?:const|let|var)\s+\w+\s*=|document\.(?:getElementById|querySelector)\s*\(|function\s+\w+\s*\(|[#.][\w-]+\s*\{[^}]*:[^}]*\})/m.test(plain))return "web";
  return "";
}
function tokenise(source,language){
  const cs="abstract as base bool break byte case catch char checked class const continue decimal default delegate do double else enum event explicit extern false finally fixed float for foreach get goto if implicit in int interface internal is lock long namespace new null object operator out override params private protected public readonly ref return sbyte sealed set short sizeof stackalloc static string struct switch this throw true try typeof uint ulong unchecked unsafe ushort using var virtual void volatile while yield async await record init";
  const terms={csharp:cs,erl:"array if then elseif else endif while endwhile for to step next endfor function endfunction procedure endprocedure subroutine endsubroutine return print input output true false not and or xor mod div openread openwrite readline writeline endoffile close",sql:"select from where join inner left right outer on as order by asc desc group having insert into values update set delete drop create alter table primary foreign key references distinct count sum avg min max and or not in like is null begin transaction commit rollback",assembly:"inp out hlt dat lda sta add sub bra brz brp mov load store",python:"def return if elif else for while in range print input import from class true false none and or not break continue pass",web:"const let var function return if else for while true false null document getElementById querySelector addEventListener textContent color font-weight background display grid flex"};
  const words=new Set((terms[language]||cs).split(" "));
  const rx=language==="sql"?/--[^\n]*|\/\*[\s\S]*?\*\/|'(?:''|[^'])*'|"(?:\\.|[^"\\])*"|[A-Za-z_][\w-]*|\s+|./gs:language==="python"?/#[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[A-Za-z_]\w*|\s+|./gs:/<!--[\s\S]*?-->|\/\/[^\n]*|\/\*[\s\S]*?\*\/|@"(?:""|[^"])*"|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|<\/?[A-Za-z][\w:-]*|[A-Za-z_][\w-]*|\s+|./gs;
  return (source.match(rx)||[]).map(value=>({value,kind:/^(?:\/\/|\/\*|<!--)/.test(value)||(language==="sql"&&value.startsWith("--"))||(language==="python"&&value.startsWith("#"))?"comment":/^(?:@"|["'])/.test(value)?"string":words.has(["sql","assembly","erl","python"].includes(language)?value.toLowerCase():value)||(language==="web"&&/^<\/?[A-Za-z]/.test(value))?"keyword":""}));
}

function idoLanguage(source,explicit=""){
  if(explicit)return explicit;
  // Detect actual ERL terminators and JS/CSS before generic C# patterns.
  if(/^\s*(?:end(?:class|procedure|function|if|while|for)\b|array\s+\w+\s*\[)/im.test(source))return "erl";
  if(/^\s*(?:let\s+\w+\s*=|const\s+\w+\s*=|document\.(?:getElementById|querySelector)\b|(?:[.#]?[A-Za-z][\w-]*)(?:\s+[.#]?[A-Za-z][\w-]*)*\s*\{\s*[\w-]+\s*:[^}\n]+\})/m.test(source))return "web";
  return detect(source);
}
function prepareIdoLegacyCode(){
  const route=/^\/lessons\/h446\/lesson-(\d{3})(?:\/|\.html|$)/i.exec(location.pathname);
  if(!route||(+route[1]>=161&&+route[1]<=180)||document.body.classList.contains("answer-page"))return;
  const root=document.getElementById("i-do");
  if(!root||root.dataset.h446IdoCodeRollout==="true")return;
  root.dataset.h446IdoCodeRollout="true";
  const blocked="a, button, [data-no-zoom], [data-interactive], [data-flowchart-code], [contenteditable='true'], .monaco-editor, .ace_editor, .CodeMirror";
  root.querySelectorAll("pre").forEach(pre=>{
    if(pre.closest(blocked)||pre.querySelector("textarea,input,select,button,a,iframe,[contenteditable='true'],.monaco-editor,.ace_editor,.CodeMirror"))return;
    const code=pre.querySelector(":scope > code");
    const existing=code?.querySelector(":scope > .h446-code-line");
    const source=(code||pre).textContent;
    const tagged=/(?:language-|lang-)(csharp|cs|sql|python|py|html|css|javascript|js|pseudocode|erl|lmc|assembly)\b/i.exec(pre.className+" "+(code?.className||""))?.[1]?.toLowerCase();
    const map={cs:"csharp",py:"python",html:"web",css:"web",javascript:"web",js:"web",pseudocode:"erl",lmc:"assembly"};
    const addressed=pre.dataset.addressedCode==="true";
    const lang=addressed?"assembly":idoLanguage(source,tagged?(map[tagged]||tagged):"");
    if(!existing&&!lang)return;
    if(!existing){
      if((code&&pre.children.length!==1)||(!code&&pre.children.length)||(code&&code.children.length))return;
      const target=code||document.createElement("code");
      const rows=source.split("\n").map((_,i)=>{const row=document.createElement("span");row.className="h446-code-line";row.dataset.line=addressed?"":String(i+1);return row});
      let index=0;
      for(const token of addressed?[{value:source,kind:""}]:tokenise(source,lang))token.value.split("\n").forEach((part,i)=>{if(i)index++;if(!part)return;const span=document.createElement("span");if(token.kind)span.className="h446-cs-"+token.kind;span.textContent=part;rows[index].append(span)});
      if(rows.map(row=>row.textContent).join("\n")!==source)return;
      target.replaceChildren(...rows.flatMap((row,i)=>i?[document.createTextNode("\n"),row]:[row]));
      if(!code)pre.replaceChildren(target);
      // Existing explicit model CSS retains its size/placement rules.
      if(!pre.matches(".h446-model-source")||!pre.closest(".h446-code-model"))pre.dataset.h446IdoLegacyListing=lang;
    }
    if(pre.closest("[data-classroom-code-zoom]")&&!pre.hasAttribute("data-classroom-code-zoom"))return;
    pre.setAttribute("data-classroom-code-zoom","");
    pre.setAttribute("data-classroom-zoom","");
    pre.setAttribute("tabindex","0");
    pre.setAttribute("role","button");
    pre.setAttribute("aria-label","Enlarge programming code");
  });
}

// Pure existing tokenizer for database-backed listing updates.
export {tokenise as h446ListingTokens};
