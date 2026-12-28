// Run: node --test tests/code-wars-selection.test.mjs
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {pilotGroups,buildPilotPool,selectBattle} from '../demos/code-wars/bank.mjs';
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
const html=read('../demos/code-wars/index.html'),base='../data/database/coding_lab/';
const pool=buildPilotPool(JSON.parse(read(base+'challenges.json')),['001-018','019-038','039-076'].flatMap(part=>JSON.parse(read(base+'implementations/'+part+'.json'))));
const begin='// BEGIN GENERATED CODE WARS PRACTICE SNAPSHOT',end='// END GENERATED CODE WARS PRACTICE SNAPSHOT';
const actual=html.slice(html.indexOf(begin),html.indexOf(end)+end.length);
const expected=begin+'\nconst pilotGroups='+JSON.stringify(pilotGroups)+';\nconst practicePool=new Map('+JSON.stringify([...pool])+');\nfunction requireThat(ok,message){if(!ok)throw Error(\'Code Wars bank: \'+message)}\n'+selectBattle.toString()+'\n'+end;
test('offline snapshot matches current canonical source and selector',()=>assert.equal(actual,expected));
const bs=html.indexOf('const ch=')+9,be=html.indexOf(';\n',bs),benchmark=JSON.parse(html.slice(bs,be));
const selectionCode=html.slice(html.indexOf(begin),html.indexOf('const stageNames='));
const {choosePracticeBattle}=new Function('ch',selectionCode+'\nreturn {choosePracticeBattle};')(benchmark);
test('all 243 varied battle combinations use five canonical challenges and 750 points',()=>{const seen=new Set();for(let i=0;i<243;i++){let n=i;const values=pilotGroups.map(()=>{let v=(n%3+.5)/3;n=Math.floor(n/3);return v});const rows=choosePracticeBattle(()=>values.shift());assert.equal(rows.length,5);assert.equal(rows.reduce((a,c)=>a+c[5],0),750);for(const row of rows)assert.ok(pool.has(row[0]));seen.add(rows.map(c=>c[0]).join(','))}assert.equal(seen.size,243)});
test('immediate repeat prevented',()=>{const a=choosePracticeBattle(()=>0),b=choosePracticeBattle(()=>0);assert.notDeepEqual(a.map(c=>c[0]),b.map(c=>c[0]))});
