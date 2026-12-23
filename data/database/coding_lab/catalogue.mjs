import {createCodingLabReader,loadRegisteredCodingLab} from "./loader.mjs";

/** Derived cross-course references; not a second question bank. */
export async function loadCodingLabCatalogue(readJSON=createCodingLabReader(new URL("./",import.meta.url))){
  const cache=new Map();
  const read=path=>{if(!cache.has(path))cache.set(path,Promise.resolve().then(()=>readJSON(path)));return cache.get(path);};
  const manifest=await read("manifest.json");
  const check=(ok,message)=>{if(!ok)throw Error("Coding Lab catalogue: "+message);};
  check(manifest?.schema_version===1&&manifest.core_banks&&manifest.specialist_banks,"missing bank registry");
  const rows=[],byChallenge=new Map(),byImplementation=new Map(),byBank=new Map();
  const register=row=>{
    check(typeof row.challenge_id==="string"&&row.challenge_id&&!byChallenge.has(row.challenge_id),"duplicate or invalid challenge ID "+row.challenge_id);
    check(typeof row.title==="string"&&Number.isInteger(row.level)&&row.level>=1&&row.level<=4&&row.variants.length,"invalid challenge metadata "+row.challenge_id);
    for(const v of row.variants)if(v.implementation_id){
      check(!byImplementation.has(v.implementation_id),"duplicate implementation ID "+v.implementation_id);
      byImplementation.set(v.implementation_id,{challenge:row,variant:v});
    }
    rows.push(row);byChallenge.set(row.challenge_id,row);
  };
  for(const [bankId,record] of Object.entries(manifest.core_banks)){
    const bank=await loadRegisteredCodingLab(bankId,read),group=new Map(),bankRows=[];
    for(const v of bank.implementations.values()){
      if(!group.has(v.challenge_id))group.set(v.challenge_id,[]);
      group.get(v.challenge_id).push(v);
    }
    for(const c of bank.challenges.values()){
      const implementations=group.get(c.id)||[];
      check(implementations.length>0,"challenge has no implementation "+c.id);
      const variants=implementations.map(v=>({implementation_id:v.id,language_ids:[v.language_id],runtime:v.runtime,level:v.source_fields.level,paradigm:v.paradigm}));
      const row={challenge_id:c.id,bank_id:bankId,curriculum_id:record.curriculum_id,title:c.title,level:implementations[0].source_fields.level,variants};
      register(row);bankRows.push(row);
    }
    byBank.set(bankId,bankRows);
  }
  const python=manifest.optional_implementations?.python,gcse=byBank.get("j277-programming");
  check(python?.record_format==="python-pilot-v1"&&Array.isArray(gcse)&&Array.isArray(python.files)&&python.by_challenge&&Object.keys(python.by_challenge).length===python.count&&python.count===gcse.length,"invalid Python mapping");
  const files=new Set(python.files);
  // Validate the actual variant rows as well as the manifest mapping.
  const pythonRows=new Map();
  for(const path of files){
    check(typeof path==="string"&&/^implementations\/python\/python-pilot-(?:implementations|batch-\d+)\.json$/.test(path),"invalid Python source path");
    const records=await read(path);
    check(Array.isArray(records),"invalid Python source "+path);
    for(const v of records){
      check(v.language_id==="python"&&typeof v.code==="string"&&byChallenge.get(v.challenge_id)?.bank_id==="j277-programming"&&python.by_challenge[v.challenge_id]===path&&!pythonRows.has(v.challenge_id),"invalid Python variant "+v.challenge_id);
      pythonRows.set(v.challenge_id,path);
    }
  }
  check(pythonRows.size===python.count,"Python record count mismatch");
  for(const row of gcse){
    const path=pythonRows.get(row.challenge_id);
    check(typeof path==="string","missing Python variant "+row.challenge_id);
    row.variants.push({language_ids:["python"],runtime:"python",level:row.level,source_path:path,optional:true});
  }
  for(const [bankId,record] of Object.entries(manifest.specialist_banks)){
    check(!byBank.has(bankId),"duplicate bank ID "+bankId);
    const bank=await loadRegisteredCodingLab(bankId,read),bankRows=[];
    for(const t of bank.tasks){
      const row=projectSpecialistChallenge(bankId,record,t);
      register(row);bankRows.push(row);
    }
    byBank.set(bankId,bankRows);
  }
  return {rows,byChallenge,byImplementation,byBank};
}

/** Project a task from a validated specialist bank without copying answer data. */
export function projectSpecialistChallenge(bankId,record,t){
  const language_ids=record.format==="web"?[...new Set(t.parts.map(p=>p.language))]:[...record.language_ids];
  return {challenge_id:t.id,bank_id:bankId,curriculum_id:record.curriculum_id,title:t.title,level:t.level,variants:[{language_ids,runtime:record.runtime,level:t.level}],...(record.format==="web"?{part_ids:t.parts.map(p=>p.id)}:{})};
}

/** Locate a reference without inventing implementation IDs. */
export function getCodingLabReference(catalogue,challengeId,languageId){
  const challenge=catalogue.byChallenge.get(challengeId);
  if(!challenge)throw Error("Coding Lab catalogue: unknown challenge "+challengeId);
  const variants=challenge.variants.filter(v=>v.language_ids.includes(languageId));
  if(variants.length!==1)throw Error("Coding Lab catalogue: unknown or ambiguous language "+languageId+" for "+challengeId);
  return {bank_id:challenge.bank_id,curriculum_id:challenge.curriculum_id,challenge_id:challengeId,language_id:languageId,...(variants[0].implementation_id?{implementation_id:variants[0].implementation_id}:{})};
}
