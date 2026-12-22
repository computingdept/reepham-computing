/* We Do phase presentation: remove redundant captions, preserve teaching cues. */
export function prepareWedoLabels(){
  prepareH446WedoCode();
  if(!/^\/lessons\/(?:h446|j277)\/lesson-\d{3}(?:\/|\.html|$)/i.test(location.pathname))return;
  document.querySelectorAll('#we-do .wedo-reference .wedo-example-count').forEach(label=>{
    if(/^Keep the question on the left[.!]?$/i.test(label.textContent.trim()))label.remove();
  });
  document.querySelectorAll('#we-do .wedo-reference > .phase-tag').forEach(label=>{
    if(label.children.length===0&&/^WE DO\s+\d+\s+OF\s+\d+$/i.test(label.textContent.trim())){
      label.textContent=label.textContent.trim().replace(/^WE DO/i,'EXAMPLE');
    }
  });
}

/* H446 We Do only: same code palette as New Learning and I Do. */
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

function wedoLanguage(source,explicit=""){
  if(explicit)return explicit;
  // Addressed LMC listings already have their own identifiers.
  const lines=source.trim().split(/\r?\n/).filter(l=>l.trim());
  if(lines.length>1&&lines.every(l=>/^\s*\d{2,3}\s+(?:(?:[A-Za-z_]\w*)\s+)?(?:INP|OUT|HLT|DAT|LDA|STA|ADD|SUB|BRA|BRZ|BRP)\b/i.test(l)))return "assembly";
  return idoLanguage(source);
}
function prepareH446WedoCode(){
  const route=/^\/lessons\/h446\/lesson-(\d{3})(?:\/index\.html|\/|\.html)?$/i.exec(location.pathname);
  if(!route||(+route[1]>=161&&+route[1]<=180)||document.body.classList.contains("answer-page"))return;
  const root=document.getElementById("we-do");
  if(!root||root.dataset.h446WedoCodeRollout==="true")return;
  root.dataset.h446WedoCodeRollout="true";
  const blocked="a,button,[data-no-zoom],[data-interactive],[data-flowchart-code],[contenteditable='true'],.monaco-editor,.ace_editor,.CodeMirror";
  root.querySelectorAll("pre").forEach(pre=>{
    if(pre.closest(blocked)||pre.querySelector("textarea,input,select,button,a,iframe,[contenteditable='true'],.monaco-editor,.ace_editor,.CodeMirror"))return;
    const code=pre.querySelector(":scope > code");
    // Preserve authored interactive rows, line highlights and nested markup.
    if((code&&pre.children.length!==1)||(!code&&pre.children.length)||(code&&code.children.length))return;
    const source=(code||pre).textContent;
    const tagged=/(?:language-|lang-)(csharp|cs|sql|python|py|html|css|javascript|js|pseudocode|erl|lmc|assembly)\b/i.exec(pre.className+" "+(code?.className||""))?.[1]?.toLowerCase();
    const map={cs:"csharp",py:"python",html:"web",css:"web",javascript:"web",js:"web",pseudocode:"erl",lmc:"assembly"};
    const lines=source.trim().split(/\r?\n/).filter(l=>l.trim());
    const addressed=pre.dataset.addressedCode==="true"||(lines.length>1&&lines.every(l=>/^\s*\d{2,3}\s+(?:(?:[A-Za-z_]\w*)\s+)?(?:INP|OUT|HLT|DAT|LDA|STA|ADD|SUB|BRA|BRZ|BRP)\b/i.test(l)));
    const lang=addressed?"assembly":wedoLanguage(source,tagged?(map[tagged]||tagged):"");
    if(!lang)return;
    const target=code||document.createElement("code");
    const rows=source.split("\n").map((_,i)=>{const row=document.createElement("span");row.className="h446-code-line";row.dataset.line=addressed?"":String(i+1);return row});
    let index=0;
    for(const token of addressed?[{value:source,kind:""}]:tokenise(source,lang))token.value.split("\n").forEach((part,i)=>{if(i)index++;if(!part)return;const span=document.createElement("span");if(token.kind)span.className="h446-cs-"+token.kind;span.textContent=part;rows[index].append(span)});
    if(rows.map(row=>row.textContent).join("\n")!==source)return;
    target.replaceChildren(...rows.flatMap((row,i)=>i?[document.createTextNode("\n"),row]:[row]));
    if(!code)pre.replaceChildren(target);
    pre.dataset.h446WedoListing=lang;
    pre.dataset.h446WedoCodeSize=h446WedoCodeSize([source]);
    if(addressed)pre.dataset.addressedCode="true";
    if(pre.closest("[data-classroom-code-zoom]")&&!pre.hasAttribute("data-classroom-code-zoom"))return;
    pre.setAttribute("data-classroom-code-zoom","");
    pre.setAttribute("data-classroom-zoom","");
    pre.setAttribute("tabindex","0");
    pre.setAttribute("role","button");
    pre.setAttribute("aria-label","Enlarge programming code");
  });
}

/* Same established line-count and longest-line thresholds as H446 I Do.
   Keep this pure helper local to We Do; importing I Do has layout side effects. */
function h446WedoCodeSize(sources){
  const lines=sources.map(source=>String(source).split('\n'));
  const rows=Math.max(0,...lines.map(program=>program.length));
  const width=Math.max(0,...lines.flatMap(program=>program.map(line=>line.replace(/\t/g,'    ').length)));
  return rows<=8&&width<=44?'large':rows<=12&&width<=56?'medium':'standard';
}

// Pure existing helpers for database-backed listing updates.
export {tokenise as h446ListingTokens,h446WedoCodeSize as h446ListingSize};
