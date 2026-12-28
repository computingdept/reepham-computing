// Code Wars pilot selection adapter. Read-only canonical CodeLab content.
// A challenge is a candidate, not classroom-certified, until its live marking
// and browser regressions have passed. No automatic inference from lesson IDs.
export const pilotGroups=Object.freeze([
  Object.freeze({name:'Arithmetic',points:50,ids:Object.freeze(['j277-28','j277-29','j277-30'])}),
  Object.freeze({name:'Selection',points:75,ids:Object.freeze(['j277-31','j277-32','j277-33'])}),
  Object.freeze({name:'Iteration',points:125,ids:Object.freeze(['j277-34','j277-35','j277-36'])}),
  Object.freeze({name:'Arrays',points:200,ids:Object.freeze(['j277-37','j277-38','j277-39'])}),
  Object.freeze({name:'Validation',points:300,ids:Object.freeze(['j277-01','j277-02','j277-03'])})
]);
function requireThat(ok,message){if(!ok)throw Error('Code Wars bank: '+message)}
// Only these reviewed test formats are adapted. Unknown formats fail closed.
function testsFor(group,fields){
  if(group==='Arrays'){
    const values=fields.visual?.values;
    requireThat(Array.isArray(values)&&values.length>0&&values.every(Number.isInteger),'missing integer array fixture');
    const full=fields.tests.find(t=>t[0]==='Run program');
    requireThat(full?.[1]===values.join(', ')+' (one per line)','array fixture/test disagreement');
    requireThat(fields.tests.find(t=>t[0]==='First value')?.[1]===String(values[0])&&fields.tests.find(t=>t[0]==='Last value')?.[1]===String(values.at(-1)),'array boundary test disagreement');
    return [[[],values.join('\n')]];
  }
  return fields.tests.map(([input,output])=>{
    requireThat(typeof input==='string'&&typeof output==='string','non-text source test');
    if(group==='Iteration'){
      requireThat(/^-?\d+(?:,\s*-?\d+)*$/.test(input)&&/^-?\d+$/.test(output),'unsupported iteration test');
      return [input.split(',').map(v=>v.trim()),output];
    }
    if(group==='Validation'){
      requireThat(/^(Valid|Invalid(?: \([^()]+\))?)$/.test(output),'unsupported validation result');
      return [[input],output.startsWith('Invalid')?'Invalid':'Valid'];
    }
    requireThat(/^-?\d+$/.test(input),'unsupported single numeric input');
    return [[input],output];
  });
}
export function buildPilotPool(challenges,implementations){
  const pool=new Map();
  for(const group of pilotGroups)for(const id of group.ids){
    const records=challenges.filter(c=>c.id===id);
    const versions=implementations.filter(v=>v.challenge_id===id&&v.language_id==='ocr-erl'&&v.curriculum_ids.includes('j277'));
    requireThat(records.length===1&&versions.length===1,'missing or ambiguous canonical source '+id);
    const c=records[0],f=versions[0].source_fields;
    requireThat(typeof c.title==='string'&&typeof c.story==='string'&&typeof f.code==='string'&&Array.isArray(f.req)&&Array.isArray(f.tests)&&f.tests.length>0,'incomplete source '+id);
    // Game-specific alternative loop policy, already agreed for the original five.
    const requirements=f.req.map(v=>(group.name==='Iteration'||group.name==='Validation')?v.replace(/Use a for loop/ig,'Use a FOR, WHILE or DO UNTIL loop'):v);
    pool.set(id,{id,title:c.title,story:c.story,requirements,tests:testsFor(group.name,f),points:group.points,category:group.name,sourceImplementation:versions[0].id});
  }
  return pool;
}
// Caller must supply actual taught/eligible IDs and separately approved IDs.
// Missing evidence is not permission to assume a challenge has been taught.
export function selectBattle(pool,{eligibleIds,approvedIds,random=Math.random}={}){
  requireThat(Array.isArray(eligibleIds)&&Array.isArray(approvedIds),'explicit eligible and approved IDs required');
  const eligible=new Set(eligibleIds),approved=new Set(approvedIds);
  const selected=[];
  for(const group of pilotGroups){
    const choices=group.ids.filter(id=>eligible.has(id)&&approved.has(id)&&pool.has(id));
    if(!choices.length)return {ok:false,challenges:[],reason:'No eligible, approved '+group.name+' challenge'};
    const n=random();
    requireThat(Number.isFinite(n)&&n>=0&&n<1,'invalid random value');
    selected.push(pool.get(choices[Math.floor(n*choices.length)]));
  }
  return {ok:true,challenges:selected};
}
