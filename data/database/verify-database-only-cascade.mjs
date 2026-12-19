/* CI-only source cascade. Existing exporter, no renderer or published PDF changes. */
import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {parseCurriculumCsv} from "./curriculum-csv.mjs";
import {curriculumFields,resolveCurriculumSources} from "./shared-curriculum-read-model.mjs";
assert.equal(process.env.GITHUB_ACTIONS,"true","Run only in a disposable CI checkout");
assert.equal(process.env.GITHUB_REF,"refs/heads/central-database-only-2026-12-19");
const path="data/database/objectives.csv",original=readFileSync(path);
const read=p=>readFileSync(p,"utf8"),json=p=>JSON.parse(read(p));
const baseline="build/database-only-cascade-baseline",modified="build/database-only-cascade-changed";
const exporter=out=>execFileSync(process.execPath,["tools/independent_booklets/export_catchup_source.cjs","--out",out],{stdio:"inherit"});
const targets=[["J277","001"],["J277","155"],["H446","053"],["H446","270"]];
const fields=curriculumFields,sources=Object.fromEntries(Object.keys(fields).map(n=>[n,read("data/database/"+n+".csv")]));
const rows=parseCurriculumCsv(sources.objectives,fields.objectives);
const selections=targets.map(([course,id])=>{
 const selection=resolveCurriculumSources(sources,id,course),old=selection.objectives[0];
 const matches=rows.filter(r=>r.course===course&&r.lesson_id===id&&r.objective_text===old);
 assert.equal(matches.length,1,"Ambiguous selected objective "+course+" "+id);
 return {course,id,order:matches[0].objective_order,old,new:"TEST ONLY: "+old};
});
const encode=s=>'"'+s.replace(/"/g,'""')+'"';
let replacement=original.toString("utf8");
for(const s of selections){
 const prefix=[s.course,s.id,s.order,s.old].map(encode).join(",")+",";
 const next=[s.course,s.id,s.order,s.new].map(encode).join(",")+",";
 assert.equal(replacement.split(prefix).length,2,"Exact source record not unique "+s.course+" "+s.id);
 replacement=replacement.replace(prefix,next);
}
const changedSources={...sources,objectives:replacement};
for(const s of selections){
 const before=resolveCurriculumSources(sources,s.id,s.course),after=resolveCurriculumSources(changedSources,s.id,s.course);
 assert.equal(after.objectives[0],s.new);
 assert.deepEqual(after.objectives.slice(1),before.objectives.slice(1));
 const {objectives:a,...restA}=before,{objectives:b,...restB}=after;
 assert.deepEqual(restA,restB,"Unrelated source selection changed");
}
exporter(baseline);
try{
 writeFileSync(path,replacement);
 exporter(modified);
}finally{writeFileSync(path,original);}
assert.ok(readFileSync(path).equals(original),"Original source not restored");
const manifest=json(baseline+"/manifest.json"),nextManifest=json(modified+"/manifest.json");
assert.deepEqual(nextManifest,manifest,"Export coverage or question counts changed");
assert.deepEqual(manifest.counts,{checked:464,exported:453,protected:11});
const changes=[],untouched=[];
for(const row of manifest.records){
 if(!row.file)continue;
 const a=json(baseline+"/"+row.file),b=json(modified+"/"+row.file);
 const {sources:ah,...oldPayload}=a,{sources:bh,...newPayload}=b;
 const s=selections.find(s=>row.id===s.course.toLowerCase()+"-"+s.id);
 if(!s){assert.deepEqual(newPayload,oldPayload,"Unrelated lesson payload changed "+row.id);untouched.push(row.id);continue;}
 assert.equal(b.objectives[0],s.new);
 const expected=structuredClone(oldPayload);
 expected.objectives[0]=s.new;
 // Existing exporter also includes the Learn preview metadata from the same configuration.
 assert.equal(expected.provenance.objectives[0],s.old);
 expected.provenance.objectives[0]=s.new;
 assert.deepEqual(newPayload,expected,"Unrelated content changed in "+row.id);
 changes.push({id:row.id,record:"objectives.csv#"+s.course+":"+s.id+":"+s.order,changedFields:["objectives[0]","provenance.objectives[0]"],sourceSelectionVerified:true});
}
assert.equal(changes.length,4);assert.equal(untouched.length,449);
assert.equal(execFileSync("git",["diff","--name-only","HEAD"],{encoding:"utf8"}).trim(),"","Tracked source changed");
const report={scope:"existing Learn/Print preview source export; not live classroom or PDF parity",changes,unrelatedExportsUnchanged:untouched.length,protectedRoutes:manifest.counts.protected,sourceRestored:true,sourceSha256:createHash("sha256").update(original).digest("hex"),published:false};
mkdirSync("qa-output/central-database-only-cascade",{recursive:true});
writeFileSync("qa-output/central-database-only-cascade/report.json",JSON.stringify(report,null,2)+"\n");
console.log("DATABASE_ONLY_CASCADE "+JSON.stringify(report));
