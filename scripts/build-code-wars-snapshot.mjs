// Rebuild or verify the standalone offline Code Wars practice snapshot.
// Usage: node scripts/build-code-wars-snapshot.mjs [--check]
import {readFileSync,writeFileSync} from 'node:fs';
import {pilotGroups,buildPilotPool,selectBattle} from '../demos/code-wars/bank.mjs';
const url=path=>new URL(path,import.meta.url),read=path=>readFileSync(url(path),'utf8');
const base='../data/database/coding_lab/';
const pool=buildPilotPool(JSON.parse(read(base+'challenges.json')),['001-018','019-038','039-076'].flatMap(part=>JSON.parse(read(base+'implementations/'+part+'.json'))));
const path='../demos/code-wars/index.html',html=read(path);
const begin='// BEGIN GENERATED CODE WARS PRACTICE SNAPSHOT',end='// END GENERATED CODE WARS PRACTICE SNAPSHOT';
const first=html.indexOf(begin),last=html.indexOf(end,first);
if(first<0||last<first)throw Error('Missing snapshot anchors');
const generated=begin+'\nconst pilotGroups='+JSON.stringify(pilotGroups)+';\nconst practicePool=new Map('+JSON.stringify([...pool])+');\nfunction requireThat(ok,message){if(!ok)throw Error(\'Code Wars bank: \'+message)}\n'+selectBattle.toString()+'\n'+end;
const current=html.slice(first,last+end.length);
// Compare generated content byte-for-byte, including canonical content.
if(process.argv.includes('--check')){if(current!==generated)throw Error('Code Wars snapshot stale; rebuild and retest');console.log('Code Wars snapshot current: '+pool.size+' candidates')}
else{writeFileSync(url(path),html.slice(0,first)+generated+html.slice(last+end.length));console.log('Rebuilt '+pool.size+' candidate snapshot; rerun grading and browser tests')}
