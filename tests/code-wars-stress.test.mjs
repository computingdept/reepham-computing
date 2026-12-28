// Deterministic stress and technique probes for the first five Code Wars challenges.
// Run: node --test tests/code-wars-first-five.test.mjs tests/code-wars-stress.test.mjs
// Generated inputs are a QA corpus, not the live game's additional cases.
// Known defects are explicit TODO tests until the actual game marker is fixed.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {test} from 'node:test';
const read = path=>readFileSync(new URL(path,import.meta.url),'utf8');
const html=read('../demos/code-wars/index.html');
const source=read('./code-wars-first-five.test.mjs');
const start=html.indexOf('function execute('),end=html.indexOf('const $=id',start);
const cs=html.indexOf('const ch=')+9,ce=html.indexOf(';\n',cs);
const fs=source.indexOf('const fixtures = ')+17,fe=source.indexOf(';\nconst gaps',fs);
assert.ok(start>=0&&end>start&&cs>=9&&ce>cs&&fs>=17&&fe>fs,'Test extraction anchors changed');
const {execute,markChallenge}=new Function(html.slice(start,end)+'\nreturn {execute,markChallenge};')();
const bank=JSON.parse(html.slice(cs,ce));
const fixtures=JSON.parse(source.slice(fs,fe));
const models=['001-018','019-038'].flatMap(part=>JSON.parse(read('../data/database/coding_lab/implementations/'+part+'.json')));
function generatedRows(){
 let state=0x277c0de;const pick=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return Math.floor(state/4294967296*n)};
 const rows={"j277-28":[],"j277-31":[],"j277-34":[],"j277-37":[[[],"8\n3\n6\n1\n9"]],"j277-01":[]};
 for(let n=0;n<=500;n++)rows["j277-28"].push([[String(n)],String(n*2)]);
 for(let n=0;n<=250;n++)rows["j277-31"].push([[String(n)],n>=120?"Allowed":"Too short"]);
 for(let i=0;i<600;i++){let v=Array.from({length:5},()=>pick(101));rows["j277-34"].push([v.map(String),String(v.reduce((a,b)=>a+b,0))])}
 const chars="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 ,.-_!@#";
 for(let i=0;i<900;i++){const len=i%3===0?pick(13):6;let v=Array.from({length:len},()=>chars[pick(chars.length)]).join("");if(i%2===0&&len)v="L"+v.slice(1);if(i%5===0&&len>=3)v="L"+String(pick(10))+String(pick(10))+v.slice(3);rows["j277-01"].push([[v],v.length===6&&v.startsWith("L")&&/[0-9].*[0-9]/.test(v)?"Valid":"Invalid"])}
 return rows;
}
const stress=generatedRows();
for(const f of fixtures){
 const model=models.find(x=>x.challenge_id===f.id).source_fields.code;
 for(const [name,code] of [['canonical model',model],...f.valid]){
   test(f.id+' '+name+' — '+stress[f.id].length+' generated input checks',()=>{
     for(const [input,want] of stress[f.id]){
       assert.equal(execute(code,input.slice()).trim(),want,JSON.stringify(input));
     }
   });
 }
}
const probes=[
  {
    "id": "j277-28",
    "name": "valid inline comment",
    "code": "n = int(input(\"Pens\")) // get quantity\nprint(n*2)",
    "expected": true,
    "todo": "Support inline comments outside quoted strings"
  },
  {
    "id": "j277-28",
    "name": "valid inline comment after print",
    "code": "n = int(input(\"Pens\"))\nprint(n*2) // total",
    "expected": true,
    "todo": "Support inline comments outside quoted strings"
  },
  {
    "id": "j277-37",
    "name": "array read with unrelated output",
    "code": "array a=[8,3,6,1,9]\nfor i=0 to 4\nx=a[i]\nif i==0 then\nprint(8)\nelseif i==1 then\nprint(3)\nelseif i==2 then\nprint(6)\nelseif i==3 then\nprint(1)\nelse\nprint(9)\nendif\nnext i",
    "expected": false,
    "todo": "Check that printed values actually depend on array reads"
  },
  {
    "id": "j277-01",
    "name": "unrelated loop then unrolled checks",
    "code": "s=input(\"Code\")\nfor i=1 to 1\nunused=0\nnext i\nn=0\nif s.length==6 then\nc=s.substring(1,1)\nif c>=\"0\" AND c<=\"9\" then\nn=n+1\nendif\nc=s.substring(2,1)\nif c>=\"0\" AND c<=\"9\" then\nn=n+1\nendif\nc=s.substring(3,1)\nif c>=\"0\" AND c<=\"9\" then\nn=n+1\nendif\nc=s.substring(4,1)\nif c>=\"0\" AND c<=\"9\" then\nn=n+1\nendif\nc=s.substring(5,1)\nif c>=\"0\" AND c<=\"9\" then\nn=n+1\nendif\nendif\nif s.length==6 AND s.left(1)==\"L\" AND n>=2 then\nprint(\"Valid\")\nelse\nprint(\"Invalid\")\nendif",
    "expected": false,
    "todo": "Check that iteration contributes to digit counting"
  },
  {
    "id": "j277-28",
    "name": "all current fixed cases memorised",
    "code": "n=int(input(\"Pens\"))\nif n==0 then\nprint(0)\nelseif n==1 then\nprint(2)\nelseif n==4 then\nprint(8)\nelseif n==2 then\nprint(4)\nelseif n==3 then\nprint(6)\nelseif n==12 then\nprint(24)\nelseif n==100 then\nprint(200)\nelse\nprint(0)\nendif",
    "expected": false,
    "todo": "Add generated live inputs to deter fixed lookup answers"
  },
  {
    "id": "j277-37",
    "name": "valid loop through procedure",
    "code": "procedure show(value)\nprint(value)\nendprocedure\narray a=[8,3,6,1,9]\nfor i=0 to 4\nshow(a[i])\nnext i",
    "expected": true
  },
  {
    "id": "j277-34",
    "name": "valid input through function",
    "code": "function getGoals()\nreturn int(input(\"Goals\"))\nendfunction\ntotal=0\nfor i=1 to 5\ntotal=total+getGoals()\nnext i\nprint(total)",
    "expected": true
  },
  {
    "id": "j277-31",
    "name": "valid switch on Boolean condition",
    "code": "h=int(input(\"Height\"))\nswitch h>=120:\ncase true:\nprint(\"Allowed\")\ndefault:\nprint(\"Too short\")\nendswitch",
    "expected": true
  },
  {
    "id": "j277-01",
    "name": "valid Boolean-controlled WHILE",
    "code": "s=input(\"Code\")\nn=0\ni=0\nfinished=false\nwhile NOT finished\nif i>=s.length then\nfinished=true\nelse\nc=s.substring(i,1)\nif c>=\"0\" AND c<=\"9\" then\nn=n+1\nendif\ni=i+1\nendif\nendwhile\nif s.length==6 AND s.left(1)==\"L\" AND n>=2 then\nprint(\"Valid\")\nelse\nprint(\"Invalid\")\nendif",
    "expected": true
  }
];
for(const p of probes){
 const opts=p.todo?{todo:p.todo}:{};
 test(p.id+' '+p.name,opts,()=>assert.equal(markChallenge(p.code,bank.find(c=>c[0]===p.id)).passed,p.expected));
}
