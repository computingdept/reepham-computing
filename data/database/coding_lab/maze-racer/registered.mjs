import {loadMazeRacer} from './loader.mjs';
export const mazeRacerRegistryEntry = {format:'maze-racer-project-v1',path:'maze-racer/index.json',curriculum_id:'h446',language_ids:['javascript'],runtime:'phaser-three-isolated',counts:{challenges:17},state:'opt_in_pilot'};
export async function loadRegisteredMazeRacer(bankId, manifest, readJSON){
 const check=(ok,msg)=>{if(!ok)throw Error('Maze Racer registry: '+msg)};
 const entry=manifest?.project_banks?.[bankId];
 check(bankId==='h446-maze-racer'&&manifest.schema_version===1&&entry?.format===mazeRacerRegistryEntry.format&&entry.path===mazeRacerRegistryEntry.path&&entry.curriculum_id==='h446'&&JSON.stringify(entry.language_ids)==='["javascript"]'&&entry.counts?.challenges===17,'invalid project registration');
 const [languages,curricula]=await Promise.all([readJSON('languages.json'),readJSON('curricula.json')]);
 check(languages.some(x=>x.id==='javascript')&&curricula.some(x=>x.id==='h446'),'missing registered language or curriculum');
 const data=await loadMazeRacer(name=>readJSON('maze-racer/'+name));
 check(data.records.length===entry.counts.challenges,'count mismatch');
 return {...data,byChallenge:new Map(data.records.map(r=>[r.id,r]))};
}
