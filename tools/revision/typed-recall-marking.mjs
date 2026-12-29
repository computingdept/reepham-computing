// Revision-only marking rules. Answers and explanations are read from the
// existing central records. A changed prompt or answer invalidates its reviewed rule.
function fingerprint(r){
 let h=2166136261;const text=r.question+"\u001f"+r.answer;
 for(let i=0;i<text.length;i++){h=Math.imul(h^text.charCodeAt(i),16777619)>>>0;}
 return text.length+":"+h.toString(16);
}
function extract(answer,mode){
 const s=answer.trim().replace(/\u2212/g,"-");
 const m=mode==="first"?s.match(/^[+-]?\d+(?:,\d{3})*(?:\.\d+)?|^[A-Fa-f][0-9A-Fa-f]*/):
 mode==="last"?s.match(/=\s*([+-]?\d+(?:\.\d+)?)\s*\.?$/):
 mode==="assigned"?s.match(/=\s*([+-]?\d+(?:\.\d+)?)/):
 mode==="qremains"?s.match(/^Q remains\s+([01])/i):
 mode==="bucket"?s.match(/^Bucket\s+(\d+)/i):
 mode==="index"?s.match(/^Index\s+([+-]?\d+)/i):
 mode==="bigO"?s.match(/^(O\([^)]+\))/i):null;
 return mode==="whole"?s:mode==="first"?(m?.[0]||""):(m?.[1]||"");
}
function normalize(value,kind){
 let s=String(value??"").trim().replace(/\u2212/g,"-");
 if(!s)return null;
 if(kind==="binary"||kind==="hex"){
  s=s.replace(/\s+/g,"").replace(kind==="binary"?/₂$|^0b/i:/₁₆$|^0x/i,"");
  // Preserve required bit/digit width, including leading zeros.
  if(kind==="binary")return /^[01]+$/.test(s)?s:null;
  return /^[0-9a-f]+$/i.test(s)?s.toUpperCase():null;
 }
 if(kind==="complexity"){
  s=s.toLowerCase().replace(/\s+/g,"").replace(/\.$/,"");
  return /^o\((?:1|n|logn|nlogn)\)$/.test(s)?s:null;
 }
 if(kind==="codeword")return s.replace(/\.$/,"");
 if(kind==="term")return s.toLowerCase().replace(/\.$/,"").replace(/^(?:a|an|the)\s+/,"").replace(/\s+/g," ").trim();
 if(kind==="index")s=s.replace(/^(?:index|top)\s*=?\s*/i,"");
 if(kind==="bucket")s=s.replace(/^bucket\s*/i,"");
 const units={bytes:"(?:bytes?|B)",bits:"bits?",elements:"(?:elements?|items?)",times:"(?:times?|iterations?)",cells:"cells?"};
 if(units[kind])s=s.replace(new RegExp("\\s*"+units[kind]+"$","i"),"");
 s=s.replace(/\.$/,"").trim();
 if(kind==="bits"&&s.toLowerCase()==="eight")s="8";
 if(kind==="elements"&&s.toLowerCase()==="n")return "n";
 if(!/^[+-]?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(s))return null;
 const n=Number(s.replace(/,/g,""));return Number.isFinite(n)?String(n):null;
}

const RULES=Object.freeze({
 "J277-R-1.1.3-011": ["98:991aed37","term","whole",["embedded firmware"]],
 "J277-R-1.1.3-012": ["137:5347d89a","term","whole",["general purpose computer","general-purpose system","general purpose system"]],
 "J277-R-1.1.3-013": ["86:76163e64","term","whole",[]],
 "J277-R-1.1.3-014": ["122:d90f8dc2","term","whole",["embedded controller","dedicated controller"]],
 "J277-L002-Q3": [
  "60:1b936b17",
  "binary",
  "first"
 ],
 "J277-L004-Q3": [
  "78:c5fad8b2",
  "binary",
  "first"
 ],
 "J277-L005-Q3": [
  "63:c441f649",
  "number",
  "first"
 ],
 "J277-L006-Q3": [
  "48:74cdaee7",
  "hex",
  "first"
 ],
 "J277-L008-Q3": [
  "79:21be3f9f",
  "binary",
  "first"
 ],
 "J277-L009-Q4": [
  "181:b51faee5",
  "bytes",
  "first"
 ],
 "J277-L013-Q4": [
  "150:817c3881",
  "bytes",
  "first"
 ],
 "J277-L044-Q4": [
  "181:827a381f",
  "bytes",
  "first"
 ],
 "J277-L064-Q3": [
  "65:64ef58fa",
  "number",
  "first"
 ],
 "J277-L091-Q3": [
  "79:21be3f9f",
  "binary",
  "first"
 ],
 "J277-L125-Q3": [
  "102:6019a254",
  "index",
  "first"
 ],
 "H446-L006-Q4": [
  "104:2b2d3af1",
  "number",
  "first"
 ],
 "H446-L007-Q3": [
  "43:786d020e",
  "binary",
  "first"
 ],
 "H446-L009-Q3": [
  "43:786d020e",
  "binary",
  "first"
 ],
 "H446-L010-Q3": [
  "115:a0f09fc",
  "number",
  "first"
 ],
 "H446-L011-Q3": [
  "52:2e48364f",
  "number",
  "first"
 ],
 "H446-L013-Q3": [
  "93:3da2bab7",
  "codeword",
  "whole"
 ],
 "H446-L017-Q3": [
  "37:c96481ff",
  "number",
  "first"
 ],
 "H446-L018-Q3": [
  "63:e2ffdc6b",
  "term",
  "whole"
 ],
 "H446-L020-Q3": [
  "102:c0e3dba6",
  "term",
  "whole"
 ],
 "H446-L035-Q3": [
  "94:a9abf2cf",
  "number",
  "assigned"
 ],
 "H446-L038-Q3": [
  "84:d8259075",
  "number",
  "first"
 ],
 "H446-L040-Q3": [
  "85:7610e7f6",
  "number",
  "first"
 ],
 "H446-L042-Q3": [
  "141:d94a0593",
  "number",
  "qremains"
 ],
 "H446-L045-Q3": [
  "100:ffabd148",
  "number",
  "first"
 ],
 "H446-L058-Q3": [
  "100:ca9ec4ac",
  "bucket",
  "bucket"
 ],
 "H446-L059-Q3": [
  "72:a9000af1",
  "term",
  "whole"
 ],
 "H446-L067-Q3": [
  "78:aa4b05d2",
  "number",
  "first"
 ],
 "H446-L069-Q3": [
  "71:3c47019f",
  "index",
  "index"
 ],
 "H446-L073-Q3": [
  "109:db1a58ea",
  "index",
  "first"
 ],
 "H446-L079-Q3": [
  "72:dbdde276",
  "number",
  "first"
 ],
 "H446-L092-Q3": [
  "69:344ca42a",
  "term",
  "whole",
  [
   "CU"
  ]
 ],
 "H446-L092-Q4": [
  "126:42340931",
  "number",
  "last"
 ],
 "H446-L097-Q3": [
  "64:70a56281",
  "term",
  "whole",
  [
   "exclusive or",
   "exclusive-or",
   "xor gate",
   "exclusive or gate",
   "exclusive-or gate"
  ]
 ],
 "H446-L106-Q3": [
  "82:1e718c59",
  "index",
  "first"
 ],
 "H446-L113-Q3": [
  "100:db5101e",
  "complexity",
  "bigO"
 ],
 "H446-L126-Q3": [
  "37:d82e946c",
  "bits",
  "first"
 ],
 "H446-L137-Q3": [
  "91:fd1379c8",
  "number",
  "first"
 ],
 "H446-L141-Q3": [
  "62:aa8415ec",
  "term",
  "whole",
  [
   "exclusive or",
   "exclusive-or",
   "xor gate",
   "exclusive or gate",
   "exclusive-or gate"
  ]
 ],
 "H446-L142-Q3": [
  "76:6131df48",
  "index",
  "first"
 ],
 "H446-L145-Q3": [
  "66:20dce09",
  "complexity",
  "bigO"
 ],
 "H446-L148-Q3": [
  "56:961ceee2",
  "number",
  "first"
 ],
 "H446-L183-Q3": [
  "94:578a3a3e",
  "number",
  "first"
 ],
 "H446-L186-Q3": [
  "69:75b88053",
  "elements",
  "first"
 ],
 "H446-L188-Q3": [
  "99:11df07e4",
  "index",
  "first"
 ],
 "H446-L190-Q3": [
  "30:d41bf7f4",
  "term",
  "whole"
 ],
 "H446-L191-Q3": [
  "77:971cd89f",
  "number",
  "first"
 ],
 "H446-L192-Q3": [
  "36:f78c0a13",
  "number",
  "first"
 ],
 "H446-L193-Q3": [
  "46:8b412631",
  "number",
  "first"
 ],
 "H446-L195-Q3": [
  "22:4dff21f6",
  "number",
  "first"
 ],
 "H446-L197-Q3": [
  "64:4c288eb8",
  "times",
  "first"
 ],
 "H446-L202-Q3": [
  "44:fee2df3f",
  "term",
  "whole"
 ],
 "H446-L204-Q3": [
  "29:e4375176",
  "binary",
  "first"
 ],
 "H446-L205-Q3": [
  "43:2b79fe08",
  "elements",
  "first"
 ],
 "H446-L209-Q3": [
  "134:5e770c54",
  "number",
  "first"
 ],
 "H446-L215-Q3": [
  "78:68b69808",
  "index",
  "assigned"
 ],
 "H446-L217-Q3": [
  "65:be5996ee",
  "complexity",
  "bigO"
 ],
 "H446-L220-Q3": [
  "66:fe8aecc2",
  "number",
  "first"
 ],
 "H446-L239-Q3": [
  "109:bd78770b",
  "cells",
  "first"
 ],
 "H446-L249-Q3": [
  "69:6021a7e6",
  "elements",
  "whole"
 ],
 "H446-L274-Q3": [
  "140:65db2367",
  "complexity",
  "bigO"
 ],
 "H446-L283-Q3": [
  "35:fe3bd885",
  "bits",
  "whole",
  [
   "eight"
  ]
 ],
 "H446-L290-Q3": [
  "76:9ba69c59",
  "term",
  "whole"
 ]
});
export function typedRecallRule(record){
 const rule=RULES[record?.question_id];
 if(!rule||fingerprint(record)!==rule[0])return null;
 const [,kind,mode,aliases=[]]=rule;
 let expected=extract(record.answer,mode);
 if(record.question_id==="H446-L092-Q3")expected=expected.replace(/\s*\(CU\)\.?$/i,"");
 if(record.question_id==="H446-L249-Q3")expected=expected.replace(/\.$/,"");
 const key=normalize(expected,kind);
 if(key===null)return null;
 const accepted=new Set([key,...aliases.map(v=>normalize(v,kind)).filter(v=>v!==null)]);
 return {expected:expected.replace(/\.$/,""),numeric:["number","bytes","bits","index","bucket","elements","times","cells"].includes(kind),
  check:value=>{const normalized=normalize(value,kind);return normalized!==null&&accepted.has(normalized);}};
}
