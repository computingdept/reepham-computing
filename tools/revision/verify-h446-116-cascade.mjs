/* Isolated cascade check for the approved revision guides; no source writes. */
import {mkdtempSync,mkdirSync,readFileSync,writeFileSync,readdirSync,symlinkSync,rmSync} from "node:fs";
import {join,resolve} from "node:path";
import {tmpdir} from "node:os";
import {spawnSync} from "node:child_process";
import assert from "node:assert/strict";
import {parseCurriculumCsv} from "../../data/database/curriculum-csv.mjs";

const root=resolve("."), temp=mkdtempSync(join(tmpdir(),"rhsc-revision-cascade-"));
const dbPath="data/database/new_learning.csv";
const original=readFileSync(join(root,dbPath),"utf8");
const read=(p)=>readFileSync(join(root,p),"utf8");
const courses=["j277","h446"];
const units=courses.flatMap(course=>{
 const html=read("docs/audits/"+course+"-spec-led-full-preview.html");
 return [...html.matchAll(/<iframe\b[^>]*\bsrc="([^"]+)"/g)].map(m=>{
  const file=m[1],id=file.match(new RegExp("^"+course+"-spec-led-([12]\\.\\d+(?:\\.\\d+)?)\\.html$"))?.[1];
  assert.ok(id,"Unexpected full-preview target "+file);
  return {course,id,file,manifest:JSON.parse(read("tools/revision/"+course+"-spec-led-"+id+".json"))};
 });
});
assert.equal(units.filter(u=>u.course==="j277").length,11);
assert.equal(units.filter(u=>u.course==="h446").length,24);
assert.equal(new Set(units.map(u=>u.file)).size,35);
const fields=Object.keys(parseCurriculumCsv(original,["course","lesson_id","stage_order","teaching_text"])[0]);
const rows=parseCurriculumCsv(original,fields);
const csvCell=s=>'"'+String(s).replaceAll('"','""')+'"';
function serialize(records){
 const csv=fields.map(csvCell).join(",")+"\n"+records.map(r=>fields.map(k=>csvCell(r[k])).join(",")).join("\n")+"\n";
 assert.deepEqual(parseCurriculumCsv(csv,fields),records,"CSV round-trip");
 return csv;
}
function link(p){symlinkSync(join(root,p),join(temp,p),"dir");}
function build(){
 const p=spawnSync(process.execPath,["tools/revision/build-spec-led.mjs","all"],{cwd:temp,encoding:"utf8",maxBuffer:8*1024*1024});
 if(p.error||p.status!==0)throw Error("Isolated build failed:\n"+p.stdout+"\n"+p.stderr,{cause:p.error});
 return new Map(units.map(u=>[u.file,readFileSync(join(temp,"docs/audits",u.file),"utf8")]));
}
function references(u,lesson,stage){
 const same=r=>Array.isArray(r)&&r[0]===lesson&&r[1]===stage;
 return u.course==="j277"
  ?u.manifest.topics.some(t=>(t.focusRecords||[]).some(same)||t.knowledge.some(g=>(g.records||[]).some(same)))
  :u.manifest.groups.some(g=>(g.records||[]).some(same));
}
try{
 // Only generated output and a copy of the changed table are writable in this workspace.
 for(const p of ["tools","assets","lessons"])link(p);
 mkdirSync(join(temp,"data/database"),{recursive:true});
 for(const name of readdirSync(join(root,"data/database"))){
  if(name==="new_learning.csv")continue;
  symlinkSync(join(root,"data/database",name),join(temp,"data/database",name));
 }
 link("data/exam-questions");
 mkdirSync(join(temp,"docs/audits"),{recursive:true});
 for(const c of courses){
  const p="docs/audits/"+c+"-spec-led-full-preview.html";
  writeFileSync(join(temp,p),read(p));
 }
 const table=join(temp,dbPath);
 writeFileSync(table,original);
 const baseline=build();
 for(const test of [{course:"j277",lesson:"010",stage:"1"},{course:"h446",lesson:"116",stage:"4"}]){
  const match=r=>r.course===test.course.toUpperCase()&&r.lesson_id===test.lesson&&r.stage_order===test.stage;
  assert.equal(rows.filter(match).length,1,"Unique teaching record");
  const expected=units.filter(u=>u.course===test.course&&references(u,test.lesson,test.stage)).map(u=>u.file);
  assert.ok(expected.length,"At least one selected dependency");
  const marker=" ZXREVISIONCASCADE"+test.course.toUpperCase()+"ZX";
  assert.ok([...baseline.values()].every(h=>!h.includes(marker)));
  const candidate=rows.map(r=>match(r)?{...r,teaching_text:r.teaching_text+marker}:r);
  writeFileSync(table,serialize(candidate));
  const actual=build();
  const changed=units.filter(u=>baseline.get(u.file)!==actual.get(u.file)).map(u=>u.file);
  assert.deepEqual(changed,expected,"Only manifest-dependent sections may change");
  for(const u of changed){
   const html=actual.get(u);
   assert.ok(html.includes(marker),"Changed record projected in "+u);
   assert.equal(html.replaceAll(marker,""),baseline.get(u),"No incidental output changes: "+u);
  }
  writeFileSync(table,original);
  assert.deepEqual(build(),baseline,"Restoration must regenerate byte-identical guides");
  console.log(test.course.toUpperCase()+" "+test.lesson+"/"+test.stage+": "+changed.length+" dependent section(s) updated; "+(35-changed.length)+" unchanged; restoration passed. "+changed.join(", "));
 }
 assert.equal(read(dbPath),original,"Repository teaching table unchanged");
 console.log("PASS: 35 sections, two independent teaching-record mutations, no cross-course drift, byte-identical restoration.");
}finally{rmSync(temp,{recursive:true,force:true});}
