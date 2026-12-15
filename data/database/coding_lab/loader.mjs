export function validateCodingLab(manifest, tables) {
  const check=(condition,message)=>{if(!condition)throw new Error("Coding Lab: "+message);};
  check(manifest?.schema_version===1,"unsupported schema version");
  for(const name of ["challenges","implementations","languages","curricula"])check(Array.isArray(tables[name]),"missing table "+name);
  const index=(rows,name)=>{const map=new Map();for(const row of rows){check(row&&typeof row.id==="string"&&row.id.length>0,"invalid "+name+" ID");check(!map.has(row.id),"duplicate "+name+" ID "+row.id);map.set(row.id,row);}return map;};
  const challenges=index(tables.challenges,"challenge"),implementations=index(tables.implementations,"implementation"),languages=index(tables.languages,"language"),curricula=index(tables.curricula,"curriculum");
  const legacy=new Set();let tests=0;
  for(const c of challenges.values())check(typeof c.title==="string"&&typeof c.story==="string","invalid challenge "+c.id);
  for(const v of implementations.values()){
    check(challenges.has(v.challenge_id),"unknown challenge "+v.challenge_id);
    check(languages.has(v.language_id),"unknown language "+v.language_id);
    check(Array.isArray(v.curriculum_ids)&&v.curriculum_ids.every(id=>curricula.has(id)),"unknown curriculum in "+v.id);
    const fields=v.source_fields;check(fields&&typeof fields==="object"&&!Array.isArray(fields),"invalid source_fields in "+v.id);
    check(!["id","title","story"].some(k=>Object.prototype.hasOwnProperty.call(fields,k)),"reserved legacy field in "+v.id);
    if(v.language_id==="ocr-erl"&&v.curriculum_ids.includes("j277")){
      check(typeof v.legacy_id==="string"&&v.legacy_id.length>0&&!legacy.has(v.legacy_id),"invalid or duplicate J277 legacy ID "+v.legacy_id);legacy.add(v.legacy_id);
      check(typeof fields.code==="string"&&Array.isArray(fields.tests)&&Array.isArray(fields.req)&&Array.isArray(fields.topics),"invalid J277 content in "+v.id);
    }
    if(fields.tests!==undefined){check(Array.isArray(fields.tests),"invalid tests in "+v.id);tests+=fields.tests.length;}
  }
  for(const [key,count] of Object.entries({challenges:challenges.size,implementations:implementations.size,tests}))check(manifest.counts?.[key]===count,"count mismatch for "+key);
  return {manifest,tables,challenges,implementations,languages,curricula};
}

export async function loadCodingLab(readJSON){
  const manifest=await readJSON("manifest.json");
  if(manifest?.schema_version!==1)throw new Error("Coding Lab: unsupported schema version");
  const names=["challenges","implementations","languages","curricula"],paths=new Set();
  const pairs=await Promise.all(names.map(async name=>{
    const files=manifest.tables?.[name];
    if(!Array.isArray(files)||!files.length)throw new Error("Coding Lab: missing table "+name);
    for(const path of files){if(typeof path!=="string"||! /^(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.json$/.test(path)||paths.has(path)||path==="manifest.json")throw new Error("Coding Lab: invalid or duplicate table path "+path);paths.add(path);}
    const parts=await Promise.all(files.map(readJSON));
    if(!parts.every(Array.isArray))throw new Error("Coding Lab: expected array in "+name);
    return [name,parts.flat()];
  }));
  return validateCodingLab(manifest,Object.fromEntries(pairs));
}

export function toJ277LegacyBank(database){
  return database.tables.implementations.filter(v=>v.language_id==="ocr-erl"&&v.curriculum_ids.includes("j277")).map(v=>{
    const c=database.challenges.get(v.challenge_id);
    return {id:v.legacy_id,title:c.title,story:c.story,...v.source_fields};
  });
}

export function createCodingLabReader(baseURL,fetcher=fetch){
  const base=new URL(baseURL);
  if(!base.pathname.endsWith("/"))throw new Error("Coding Lab: base URL must end with /");
  return async path=>{const response=await fetcher(new URL(path,base));if(!response.ok)throw new Error("Coding Lab: cannot load "+path+" ("+response.status+")");return response.json();};
}
