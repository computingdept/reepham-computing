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

// Specialist banks share the central registry and loader but keep their signed-off
// native content and runtime contracts. No copy, fallback or conversion of answers.
export async function loadSpecialistCodingLab(bankId,readJSON=createCodingLabReader(new URL("./",import.meta.url),url=>fetch(url,{cache:"no-cache"}))){
  const check=(ok,message)=>{if(!ok)throw Error("Coding Lab specialist: "+message);};
  const manifest=await readJSON("manifest.json");
  const record=manifest?.specialist_banks?.[bankId];
  check(manifest?.schema_version===1&&record&&Object.prototype.hasOwnProperty.call(manifest.specialist_banks,bankId),"unknown bank "+bankId);
  check(typeof record.path==="string"&&/^(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.json$/.test(record.path)&&record.path!=="manifest.json","invalid bank path");
  const [bank,languages,curricula]=await Promise.all([readJSON(record.path),readJSON("languages.json"),readJSON("curricula.json")]);
  check(Array.isArray(languages)&&Array.isArray(curricula),"missing registries");
  check(curricula.some(c=>c.id===record.curriculum_id),"unknown curriculum");
  check(Array.isArray(record.language_ids)&&record.language_ids.length&&new Set(record.language_ids).size===record.language_ids.length&&record.language_ids.every(id=>languages.some(l=>l.id===id)),"unknown language");
  check(bank?.version===record.version&&bank.language===record.format&&typeof bank.curriculum==="string"&&bank.curriculum.toLowerCase()===record.curriculum_id,"bank identity mismatch");
  check(Array.isArray(bank.tasks)&&bank.tasks.length===record.counts?.challenges,"challenge count mismatch");
  const ids=new Set(),partIds=new Set(),levels=[0,0,0,0];
  let parts=0,checks=0,fixtures=0;
  for(const task of bank.tasks){
    check(typeof task.id==="string"&&task.id.length>0&&!ids.has(task.id),"invalid or duplicate challenge ID "+task.id);
    ids.add(task.id);
    check(Number.isInteger(task.level)&&task.level>=1&&task.level<=4&&typeof task.title==="string"&&task.title.trim(),"invalid challenge "+task.id);
    levels[task.level-1]++;
    if(record.format==="sql"){
      check(bank.datasets&&Object.prototype.hasOwnProperty.call(bank.datasets,task.dataset),"unknown dataset "+task.id);
      check(typeof task.prompt==="string"&&typeof task.answer==="string","invalid SQL record "+task.id);
      if(record.curriculum_id==="j277")check(task.scaffold&&typeof task.scaffold==="object"&&!Array.isArray(task.scaffold)&&Array.isArray(task.matchingVisitIds),"invalid GCSE SQL record "+task.id);
      else check(Array.isArray(task.scaffold)&&typeof task.operation==="string","invalid SQL record "+task.id);
    }else if(record.format==="lmc"){
      check(bank.workedExamples&&Object.prototype.hasOwnProperty.call(bank.workedExamples,task.workedExampleId),"unknown worked example "+task.id);
      check(Array.isArray(task.exam?.parts)&&task.exam.parts.length&&Array.isArray(task.tests)&&task.tests.length,"invalid LMC record "+task.id);
      parts+=task.exam.parts.length;fixtures+=task.tests.length;
    }else if(record.format==="web"){
      check(Array.isArray(task.parts)&&task.parts.length,"missing parts "+task.id);
      for(const p of task.parts){
        check(typeof p.id==="string"&&p.id.startsWith(task.id+"-")&&!partIds.has(p.id),"invalid or duplicate part ID "+p.id);partIds.add(p.id);
        check(record.language_ids.includes(p.language)&&typeof p.prompt==="string"&&typeof p.model==="string"&&typeof p.starter==="string"&&Array.isArray(p.checks)&&p.checks.length,"invalid web record "+p.id);
        check(Array.isArray(p.teaching?.iDo?.steps)&&p.teaching.iDo.steps.length&&typeof p.teaching.iDo.example==="string"&&Array.isArray(p.teaching?.weDo?.prompts)&&p.teaching.weDo.prompts.length,"missing teaching support "+p.id);
        parts++;checks+=p.checks.length;
      }
    }else check(false,"unsupported bank format");
  }
  const same=(name,actual)=>check(record.counts?.[name]===actual,"count mismatch for "+name);
  check(JSON.stringify(levels)===JSON.stringify(record.counts.levels),"level count mismatch");
  if(record.format==="sql")same("datasets",Object.keys(bank.datasets).length);
  if(record.format==="lmc"){same("exam_parts",parts);same("execution_fixtures",fixtures);same("worked_examples",Object.keys(bank.workedExamples).length);}
  if(record.format==="web"){same("exam_parts",parts);same("practical_checks",checks);}
  return bank;
}

// Central entry point: preserve the existing native core and specialist APIs.
export async function loadRegisteredCodingLab(bankId,readJSON=createCodingLabReader(new URL("./",import.meta.url),url=>fetch(url,{cache:"no-cache"}))){
  const check=(ok,message)=>{if(!ok)throw Error("Coding Lab registry: "+message);};
  const manifest=await readJSON("manifest.json");
  check(manifest?.schema_version===1,"unsupported schema version");
  if(manifest.project_banks&&Object.hasOwn(manifest.project_banks,bankId)){
    const {loadRegisteredMazeRacer}=await import("./maze-racer/registered.mjs");
    return loadRegisteredMazeRacer(bankId,manifest,readJSON);
  }
  if(manifest.specialist_banks&&Object.hasOwn(manifest.specialist_banks,bankId))return loadSpecialistCodingLab(bankId,readJSON);
  check(manifest.core_banks&&Object.hasOwn(manifest.core_banks,bankId),"unknown bank "+bankId);
  const record=manifest.core_banks[bankId];let database;
  if(record.format==="table-manifest")database=await loadCodingLab(readJSON);
  else if(record.format==="bundle"){
    check(typeof record.path==="string"&&/^(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.json$/.test(record.path)&&record.path!=="manifest.json","invalid bank path");
    const [bundle,languages,curricula]=await Promise.all([readJSON(record.path),readJSON("languages.json"),readJSON("curricula.json")]);
    database=validateCodingLab(bundle.manifest,{challenges:bundle.challenges,implementations:bundle.implementations,languages,curricula});
  }else check(false,"unsupported bank format");
  check(database.curricula.has(record.curriculum_id),"unknown curriculum");
  check(Array.isArray(record.language_ids)&&record.language_ids.length&&record.language_ids.every(id=>database.languages.has(id)),"unknown language");
  for(const v of database.implementations.values())check(v.curriculum_ids.includes(record.curriculum_id)&&record.language_ids.includes(v.language_id),"bank membership mismatch "+v.id);
  for(const key of ["challenges","implementations","tests"])check(database.manifest.counts[key]===record.counts?.[key],"count mismatch for "+key);
  return database;
}
