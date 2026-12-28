// Run: node --test tests/code-wars-bank.test.mjs
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {pilotGroups,buildPilotPool,selectBattle} from '../demos/code-wars/bank.mjs';
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
const base='../data/database/coding_lab/';
const source=JSON.parse(read(base+'challenges.json'));
const versions=['001-018','019-038','039-076'].flatMap(part=>JSON.parse(read(base+'implementations/'+part+'.json')));
const pool=buildPilotPool(source,versions);
const html=read('../demos/code-wars/index.html');
const start=html.indexOf('function execute('),end=html.indexOf('const $=id',start);
assert.ok(start>=0&&end>start);
const execute=new Function(html.slice(start,end)+'\nreturn execute;')();
for(const c of pool.values())test(c.id+' canonical model and structured source tests',()=>{
  const model=versions.find(v=>v.id===c.sourceImplementation).source_fields.code;
  for(const [input,want] of c.tests)assert.equal(execute(model,input),want,JSON.stringify(input));
});
const ids=[...pool.keys()],benchmark=['j277-28','j277-31','j277-34','j277-37','j277-01'];
test('15 candidates; canonical title and story unchanged',()=>{assert.equal(pool.size,15);for(const c of pool.values()){const record=source.find(x=>x.id===c.id);assert.equal(c.title,record.title);assert.equal(c.story,record.story)}});
test('only approved IDs selectable',()=>assert.deepEqual(selectBattle(pool,{eligibleIds:ids,approvedIds:benchmark,random:()=>.99}).challenges.map(x=>x.id),benchmark));
test('missing eligibility or approval fails closed',()=>{assert.equal(selectBattle(pool,{eligibleIds:[],approvedIds:ids}).ok,false);assert.equal(selectBattle(pool,{eligibleIds:ids,approvedIds:[]}).ok,false);assert.throws(()=>selectBattle(pool),/explicit eligible/);assert.equal(selectBattle(pool,{eligibleIds:ids.filter(x=>!pilotGroups[3].ids.includes(x)),approvedIds:ids}).ok,false)});
test('all 243 potential combinations',()=>{const seen=new Set();for(let i=0;i<3**5;i++){let n=i;const values=pilotGroups.map(()=>{let v=(n%3+.5)/3;n=Math.floor(n/3);return v});const b=selectBattle(pool,{eligibleIds:ids,approvedIds:ids,random:()=>values.shift()});assert.ok(b.ok);assert.equal(b.challenges.length,5);assert.equal(b.challenges.reduce((a,c)=>a+c.points,0),750);seen.add(b.challenges.map(x=>x.id).join(','))}assert.equal(seen.size,243)});
