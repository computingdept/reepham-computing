"use strict";
const OPS=new Set(["INP","OUT","LDA","STA","ADD","SUB","BRA","BRZ","BRP","HLT","DAT"]);
function execute(source,input,limit=10000){
 const labels=new Map(),program=[];
 for(const line of source.split(/\r?\n/)){
  const clean=line.split("//")[0].trim();if(!clean)continue;
  const words=clean.toUpperCase().split(/\s+/);
  if(!OPS.has(words[0])){const label=words.shift();if(!/^[A-Z][A-Z0-9]*$/.test(label)||labels.has(label))throw Error("Bad label "+label);labels.set(label,program.length);}
  const [op,arg,...rest]=words;if(!OPS.has(op)||rest.length)throw Error("Bad instruction "+clean);
  const address=["LDA","STA","ADD","SUB","BRA","BRZ","BRP"].includes(op);
  if(address&&!arg||!address&&op!=="DAT"&&arg)throw Error("Bad operand "+clean);
  if(op==="DAT"&&arg!==undefined&&(!/^\d+$/.test(arg)||Number(arg)>999))throw Error("Bad DAT "+clean);
  program.push({op,arg});
 }
 if(program.length>100)throw Error("Memory exceeds 100 mailboxes");
 const mem=Array(100).fill(0);program.forEach((p,i)=>{if(p.op==="DAT")mem[i]=Number(p.arg||0);});
 const addr=arg=>{const a=labels.has(arg)?labels.get(arg):/^\d{1,2}$/.test(arg)?Number(arg):NaN;if(!Number.isInteger(a)||a<0||a>=program.length)throw Error("Bad address "+arg);return a;};
 for(const p of program)if(["LDA","STA","ADD","SUB","BRA","BRZ","BRP"].includes(p.op))addr(p.arg);
 let acc=0,pc=0,ip=0;const output=[];
 for(let i=0;i<limit;i++){
  const p=program[pc++];if(!p||p.op==="DAT")throw Error("Invalid execution");
  switch(p.op){
   case "INP":if(ip>=input.length)throw Error("Missing input");acc=input[ip++];break;
   case "OUT":if(acc<0)throw Error("Negative output outside pilot domain");output.push(acc);break;
   case "LDA":acc=mem[addr(p.arg)];break;
   case "STA":if(acc<0||program[addr(p.arg)].op!=="DAT")throw Error("Unsupported write");mem[addr(p.arg)]=acc;break;
   case "ADD":acc+=mem[addr(p.arg)];break;
   case "SUB":acc-=mem[addr(p.arg)];break;
   case "BRA":pc=addr(p.arg);break;
   case "BRZ":if(acc===0)pc=addr(p.arg);break;
   case "BRP":if(acc>=0)pc=addr(p.arg);break;
   case "HLT":if(ip!==input.length)throw Error("Unused input");return output;
  }
  if(!Number.isInteger(acc)||acc<-999||acc>999)throw Error("Accumulator outside pilot domain");
 }
 throw Error("Instruction limit exceeded");
}
module.exports={execute};
