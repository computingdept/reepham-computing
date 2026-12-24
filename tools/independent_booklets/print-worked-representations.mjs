// Print-only representations of typed worked-answer blocks. Exact source
// parameters are retained; deterministic tables and diagrams are generated
// from those parameters, not new curriculum authored by the PDF generator.
const validBits=s=>typeof s==="string"&&/^[01]{8}$/.test(s);
const list=a=>Array.isArray(a)&&a.length>0&&a.every(v=>["string","number"].includes(typeof v));
const gates=["AND","OR","NOT","XOR"];
const tableValid=t=>Array.isArray(t?.columns)&&list(t.columns)&&Array.isArray(t.rows)&&t.rows.length>0&&t.rows.every(r=>list(r)&&r.length===t.columns.length);
export function supportsWorkedBlock(b){
 if(!b)return false;
 switch(b.type){
 case "text":return typeof b.text==="string"&&!!b.text.trim();
 case "code":return typeof b.text==="string"&&!!b.text.trim()&&[undefined,"erl","SQL","sql"].includes(b.language);
 case "comparison-table":return tableValid(b);
 case "binary-place-grid":return b.mode==="shift"&&validBits(b.bits)&&["left","right"].includes(b.direction)||Array.isArray(b.rows)&&b.rows.length>0&&b.rows.every(r=>typeof r.label==="string"&&validBits(r.bits));
 case "linear-search-grid":return list(b.values)&&["number","string"].includes(typeof b.target)&&Number.isInteger(b.checked)&&b.checked>=1&&b.checked<=b.values.length;
 case "array-index-grid":return list(b.values)&&typeof b.name==="string"&&Number.isInteger(b.index)&&b.index>=0&&b.index<b.values.length;
 case "network-route":return b.route==="remote";
 case "network-process":return b.kind==="dns-routing"&&b.stage===0;
 case "simple-diagram":return b.kind==="hierarchy"&&typeof b.root==="string"&&list(b.children)&&[1,2,3].includes(b.reveal)&&(!b.branch||Number.isInteger(b.branch.parent)&&b.branch.parent>=0&&b.branch.parent<b.children.length&&list(b.branch.children));
 case "star-topology-grid":return b.endpoints===4&&[1,2].includes(b.reveal)&&(!b.failedCable||Number.isInteger(b.failedCable)&&b.failedCable>=1&&b.failedCable<=4)&&!(b.failedCable&&b.switchFailed);
 case "logic-truth-table":return b.mode==="gate"&&gates.includes(b.gate)&&[1,2,3].includes(b.reveal);
 case "logic-circuit-stepper":return ["AND","OR","XOR"].includes(b.first)&&["AND","OR","XOR"].includes(b.second);
 default:return false;
 }
}
export function supportsWorkedModel(m){
 return !!(m?.final&&(typeof m.final.value==="string"&&m.final.value.trim()||tableValid(m.final.tests))&&Array.isArray(m.steps)&&m.steps.length&&m.steps.every(s=>Array.isArray(s.blocks)&&s.blocks.length&&s.blocks.every(supportsWorkedBlock))&&(!m.execution||Array.isArray(m.execution)&&m.execution.every(f=>typeof f.description==="string"&&f.values&&typeof f.values==="object")));
}
const bit=(a,b,g)=>g==="AND"?Number(a&&b):g==="OR"?Number(a||b):g==="XOR"?Number(a!==b):Number(!a);
export function representWorkedBlock(b){
 if(!supportsWorkedBlock(b))throw Error("Unsupported worked-answer block: "+b?.type);
 switch(b.type){
 case "text":case "code":return [b];
 case "comparison-table":return [{type:"table",columns:b.columns,rows:b.rows}];
 case "binary-place-grid":{
  const columns=["","128","64","32","16","8","4","2","1"];
  if(b.mode==="shift"){const result=b.direction==="left"?b.bits.slice(1)+"0":"0"+b.bits.slice(0,-1);return [{type:"table",columns,rows:[["Original",...b.bits],["Result",...result]]},{type:"text",text:"Discarded bit: "+(b.direction==="left"?b.bits[0]:b.bits.at(-1))}];}
  return [{type:"table",columns,rows:b.rows.map(r=>[r.label,...r.bits])}];
 }
 case "linear-search-grid":return [{type:"table",columns:["Index","Value","Comparison"],rows:b.values.map((v,i)=>[i,v,i>=b.checked?"Not yet checked":v===b.target?"Match":"No match"])},{type:"text",text:"Target: "+b.target+"; comparisons: "+b.checked}];
 case "array-index-grid":return [{type:"table",columns:["Index","Value","Selected"],rows:b.values.map((v,i)=>[i,v,i===b.index?b.name+"["+i+"]":""])}];
 case "network-route":return [{type:"text",text:"Source network -> router -> destination network"}];
 case "network-process":return [{type:"text",text:"Domain name -> DNS lookup -> IP address"}];
 case "simple-diagram":return [{type:"hierarchy",root:b.root,children:b.reveal>=2?b.children:[],branch:b.reveal>=3?b.branch:null}];
 case "star-topology-grid":return [{type:"star",endpoints:b.endpoints,connected:b.reveal===2,failedCable:b.failedCable||0,switchFailed:!!b.switchFailed}];
 case "logic-truth-table":{
  const not=b.gate==="NOT",columns=not?["A","Q"]:["A","B","Q"],inputs=not?[[0],[1]]:[[0,0],[0,1],[1,0],[1,1]];
  return [{type:"table",columns,rows:inputs.map(([a,bv])=>not?[a,b.reveal>=3?bit(a,0,"NOT"):""]:[a,b.reveal>=2?bv:"",b.reveal>=3?bit(a,bv,b.gate):""])}];
 }
 case "logic-circuit-stepper":{
  const rows=[];for(let a=0;a<2;a++)for(let bv=0;bv<2;bv++)for(let c=0;c<2;c++){const x=bit(a,bv,b.first);rows.push([a,bv,c,x,bit(x,c,b.second)]);}
  return [{type:"circuit",first:b.first,second:b.second},{type:"table",columns:["A","B","C","X","Q"],rows}];
 }
 }
}
