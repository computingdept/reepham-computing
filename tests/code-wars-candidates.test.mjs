// Run: node --test tests/code-wars-candidates.test.mjs
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {buildPilotPool} from '../demos/code-wars/bank.mjs';
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
const base='../data/database/coding_lab/';
const versions=['001-018','019-038','039-076'].flatMap(part=>JSON.parse(read(base+'implementations/'+part+'.json')));
const pool=buildPilotPool(JSON.parse(read(base+'challenges.json')),versions);
const html=read('../demos/code-wars/index.html');
const start=html.indexOf('function execute('),end=html.indexOf('const $=id',start);
const {execute,markChallenge,gradingProfiles}=new Function(html.slice(start,end)+'\nreturn {execute,markChallenge,gradingProfiles};')();

function seeded(seed){let s=seed>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}
function fixture(c,p){
 const [kind,a,b,d]=p,rows=[],valid=[],wrong=[],random=seeded(0x2770c),pick=(lo,hi)=>lo+Math.floor(random()*(hi-lo+1));
 if(kind==='price'){
   for(let i=0;i<=500;i++)rows.push([[String(i)],String(i*a)]);
   valid.push(['direct','print(int(input("Quantity"))*'+a+')'],['addition','x=int(input("Quantity"))\nprint('+Array(a).fill('x').join('+')+')'],['function','function cost(q)\nreturn q*'+a+'\nendfunction\nprint(cost(int(input("Quantity"))))']);
   wrong.push(['wrong price','print(int(input("Quantity"))*'+(a+1)+')'],['constant','x=input("Quantity")\nprint(0)']);
 }else if(kind==='threshold'){
   for(let i=0;i<=250;i++)rows.push([[String(i)],i>=a?b:d]);
   const tail='if ok then\nprint("'+b+'")\nelse\nprint("'+d+'")\nendif';
   valid.push(['reverse','x=int(input("Score"))\nif x<'+a+' then\nprint("'+d+'")\nelse\nprint("'+b+'")\nendif'],['Boolean','x=int(input("Score"))\nok=x>='+a+'\n'+tail],['override','x=int(input("Score"))\nresult="'+d+'"\nif x>='+a+' then\nresult="'+b+'"\nendif\nprint(result)']);
   wrong.push(['off by one','x=int(input("Score"))\nok=x>'+a+'\n'+tail],['always passes','x=input("Score")\nprint("'+b+'")']);
 }else if(kind==='sum'){
   for(let i=0;i<600;i++){let v=Array.from({length:a},()=>pick(b,100));rows.push([v.map(String),String(v.reduce((x,y)=>x+y,0))])}
   const sum='total=total+int(input("Value"))\n';
   valid.push(['FOR','total=0\nfor i=0 to '+(a-1)+'\n'+sum+'next i\nprint(total)'],['Boolean WHILE','total=0\ni=0\ndone=false\nwhile done==false\n'+sum+'i=i+1\nif i=='+a+' then\ndone=true\nendif\nendwhile\nprint(total)'],['DO UNTIL','total=0\ni=0\ndo\n'+sum+'i=i+1\nuntil i=='+a+'\nprint(total)']);
   wrong.push(['unrolled','total=0\n'+sum.repeat(a)+'print(total)'],['missing input','total=0\nfor i=1 to '+(a-1)+'\n'+sum+'next i\nprint(total)'],['overwrite','for i=1 to '+a+'\ntotal=int(input("Value"))\nnext i\nprint(total)']);
 }else if(kind==='array'){
   let v=c.tests[0][1].split('\n').map(Number),init='array a=['+v.join(',')+']\n';rows.push([[],v.join('\n')]);
   valid.push(['FOR',init+'for i=0 to '+(a-1)+'\nprint(a[i])\nnext i'],['WHILE',init+'i=0\nwhile i<'+a+'\nx=a[i]\nprint(x)\ni=i+1\nendwhile'],['DO UNTIL',init+'i=0\ndo\nprint(a[i])\ni=i+1\nuntil i=='+a]);
   wrong.push(['literal',v.map(x=>'print('+x+')').join('\n')],['ignored reads',init+'for i=0 to '+(a-1)+'\nx=a[i]\n'+v.map((x,i)=>(i?'elseif ':'if ')+'i=='+i+' then\nprint('+x+')').join('\n')+'\nendif\nnext i'],['reverse',init+'for i='+ (a-1)+' to 0 step -1\nprint(a[i])\nnext i']);
 }else if(kind==='validation'){
   const chars='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 ,.-_!@#';
   for(let i=0;i<900;i++){let n=i%3===0?pick(0,b+4):b,v=Array.from({length:n},()=>chars[pick(0,chars.length-1)]).join('');if(i%2===0&&n)v=a+v.slice(1);if(i%5===0&&n>=3)v=a+String(pick(0,9))+String(pick(0,9))+v.slice(3);rows.push([[v],v.length===b&&v.startsWith(a)&&/[0-9].*[0-9]/.test(v)?'Valid':'Invalid'])}
   const h='s=input("Code")\nn=0\n',digit='c=s.substring(i,1)\nif c>="0" AND c<="9" then\nn=n+1\nendif\n',tail='if s.length=='+b+' AND s.left(1)=="'+a+'" AND n>=2 then\nprint("Valid")\nelse\nprint("Invalid")\nendif';
   valid.push(['FOR',h+'for i=0 to s.length-1\n'+digit+'next i\n'+tail],['WHILE',h+'i=0\nwhile i<s.length\n'+digit+'i=i+1\nendwhile\n'+tail],['DO UNTIL',h+'if s.length>0 then\ni=0\ndo\n'+digit+'i=i+1\nuntil i==s.length\nendif\n'+tail]);
   wrong.push(['constant','s=input("Code")\nprint("Invalid")'],['exactly two',h+'for i=0 to s.length-1\n'+digit+'next i\n'+tail.replace('n>=2','n==2')],['dummy loop',h+'for i=1 to 1\nx=0\nnext i\nif s.length=='+b+' then\n'+Array.from({length:b-1},(_,i)=>digit.replace('substring(i,','substring('+(i+1)+',')).join('')+'endif\n'+tail]);
 }
 return {rows,valid,wrong};
}
const benchmark=['j277-28','j277-31','j277-34','j277-37','j277-01'];
function battleRow(c){return [c.id,c.title,c.story,c.requirements,c.tests,c.points]}

for(const c of pool.values()){
 if(benchmark.includes(c.id))continue;
 const f=fixture(c,gradingProfiles[c.id]),model=versions.find(v=>v.id===c.sourceImplementation).source_fields.code;
 for(const [name,program] of [['canonical',model],...f.valid]){
  test(c.id+' '+name+' '+f.rows.length+' generated cases',()=>{for(const [input,want] of f.rows)assert.equal(execute(program,input.slice()).trim(),want,JSON.stringify(input))});
  test(c.id+' accepts '+name+' eight seeds',()=>{for(let seed=1;seed<=8;seed++){const res=markChallenge(program,battleRow(c),{random:seeded(seed)});assert.ok(res.passed,JSON.stringify(res))}});
 }
 for(const [name,program] of f.wrong)test(c.id+' rejects '+name+' eight seeds',()=>{for(let seed=1;seed<=8;seed++)assert.equal(markChallenge(program,battleRow(c),{random:seeded(seed)}).passed,false)});
}
test('unknown challenge rejected',()=>assert.equal(markChallenge('print(1)',['unknown','','',[],[[[],'1']],50]).passed,false));
