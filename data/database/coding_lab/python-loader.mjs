// Optional Python implementation table; ordinary OCR ERL loading is unchanged.
export async function loadPythonPilotRecord(challengeId, readJSON=async path=>{
 const response=await fetch(new URL(path,import.meta.url),{cache:"no-cache"});
 if(!response.ok)throw new Error("Coding Lab Python: cannot read "+path);
 return response.json();
}){
 const manifest=await readJSON("manifest.json");
 const table=manifest.optional_implementations?.python;
 if(manifest.schema_version!==1||table?.record_format!=="python-pilot-v1"||table.count!==515||table.state!=="opt_in_pilot")throw Error("Coding Lab Python: invalid optional table");
 const path=table.by_challenge?.[challengeId];
 if(!path||!table.files.includes(path)||!/^implementations\/python\/python-pilot-(?:implementations|batch-\d+)\.json$/.test(path))throw Error("Coding Lab Python: unknown implementation "+challengeId);
 const rows=await readJSON(path);
 const matches=rows.filter(v=>v.challenge_id===challengeId&&v.language_id==="python");
 if(matches.length!==1)throw Error("Coding Lab Python: missing or duplicate implementation "+challengeId);
 return matches[0];
}
