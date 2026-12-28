// Run: node --test tests/code-wars-eligibility.test.mjs
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {pilotGroups,buildPilotPool} from '../demos/code-wars/bank.mjs';
import {getEligibility,selectTaughtBattle,prerequisiteLessons} from '../demos/code-wars/eligibility.mjs';
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
const base='../data/database/';
const lessonRows=read(base+'lessons.csv').split('\n'),objectiveRows=read(base+'objectives.csv').split('\n');
const required=[...new Set(Object.values(prerequisiteLessons).flat())].sort();
const pool=buildPilotPool(JSON.parse(read(base+'coding_lab/challenges.json')),['001-018','019-038','039-076'].flatMap(part=>JSON.parse(read(base+'coding_lab/implementations/'+part+'.json'))));
const all=[...pool.keys()],benchmark=['j277-28','j277-31','j277-34','j277-37','j277-01'];
test('every prerequisite has canonical lesson and objective evidence',()=>{for(const id of required){assert.ok(lessonRows.some(x=>x.startsWith('"J277","'+id+'"')));assert.equal(objectiveRows.filter(x=>x.startsWith('"J277","'+id+'"')).length,3)}});
test('all 2048 taught prerequisite subsets',()=>{for(let mask=0;mask<2**required.length;mask++){const taughtLessonIds=required.filter((_,i)=>mask&(1<<i)),r=getEligibility({course:'J277',taughtLessonIds});for(const g of pilotGroups){const want=prerequisiteLessons[g.name].every(id=>taughtLessonIds.includes(id));assert.equal(r.categories.find(c=>c.category===g.name).eligibleIds.length,want?3:0)}assert.equal(r.readyForFiveStages,taughtLessonIds.length===required.length)}});
test('only approved challenge IDs selectable',()=>{const b=selectTaughtBattle(pool,{course:'J277',taughtLessonIds:required,approvedIds:benchmark,random:()=>.9});assert.deepEqual(b.challenges.map(x=>x.id),benchmark);assert.equal(selectTaughtBattle(pool,{course:'J277',taughtLessonIds:required,approvedIds:[]}).ok,false)});
test('no inference from later lesson numbers or incomplete prerequisites',()=>{assert.equal(selectTaughtBattle(pool,{course:'J277',taughtLessonIds:['128','130','160'],approvedIds:all}).ok,false);assert.equal(selectTaughtBattle(pool,{course:'J277',taughtLessonIds:required.filter(id=>id!=='057'),approvedIds:all}).ok,false)});
test('unsupported course and malformed evidence rejected',()=>{assert.throws(()=>getEligibility({course:'H446',taughtLessonIds:required}));assert.throws(()=>getEligibility({course:'J277'}));assert.throws(()=>getEligibility({course:'J277',taughtLessonIds:[66]}))});
