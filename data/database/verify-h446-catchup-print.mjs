import assert from "node:assert/strict";
import {readFileSync,existsSync,mkdirSync,writeFileSync,readdirSync} from "node:fs";
import {createHash} from "node:crypto";
const read=p=>JSON.parse(readFileSync(p,"utf8"));
const sha=p=>createHash("sha256").update(readFileSync(p)).digest("hex");
const cat=read("offline/booklets/catalogue.json").lessons.h446;
const manifest=read("build/h446-central-print-source/manifest.json");
assert.deepEqual(manifest.counts,{checked:300,exported:298,protected:2});
const records=[];
for(const r of manifest.records){
 const id=r.id.slice(-3),entry=cat[Number(id)]||null;
 const draft="offline/booklets/h446/H446_Lesson_"+id+"_8PAGE_REDESIGN_BW_A4.pdf";
 const links=Object.fromEntries(["print_bw","learn_colour","booklet_bw","booklet_colour"].filter(k=>entry?.[k]).map(k=>{
  assert.ok(existsSync(entry[k]),id+" existing print link");
  return [k,{path:entry[k],sha256:sha(entry[k])}];
 }));
 const record={id,status:!entry?"no_catalogue_entry":!entry.print_bw?"superseded_existing_entry":"existing_print_retained",current_page_count:entry?.a4_pages??null,teacher_approved:entry?.teacher_approved??null,links,has_eight_page_draft:existsSync(draft),shared_source:r.status};
 if(r.file){
  const payload=read("build/h446-central-print-source/"+r.file);
  assert.equal(payload.id,r.id);
  assert.equal(payload.shared_selection.status,"source_export_only");
  assert.deepEqual(payload.objectives,payload.shared_selection.objectives);
  assert.equal(payload.stages.length,5);
  assert.ok(payload.stages[0].questions.every(q=>!Object.hasOwn(q,"answer")));
  assert.ok(payload.stages.every(stage=>stage.questions.length===stage.answers.length));
 }
 records.push(record);
}
const counts={};
for(const r of records)counts[r.status]=(counts[r.status]||0)+1;
assert.deepEqual(counts,{existing_print_retained:279,no_catalogue_entry:12,superseded_existing_entry:9});
const drafts=readdirSync("offline/booklets/h446").filter(n=>/^H446_Lesson_\d{3}_8PAGE_REDESIGN_BW_A4\.pdf$/.test(n));
assert.equal(drafts.length,288);
mkdirSync("qa-output/h446-catchup-print",{recursive:true});
writeFileSync("qa-output/h446-catchup-print/catalogue-audit.json",JSON.stringify({sourceExport:manifest.counts,counts,eightPageDrafts:drafts.length,records},null,2)+"\n");
console.log("H446_PRINT_INVENTORY "+JSON.stringify({sourceExport:manifest.counts,counts,eightPageDrafts:drafts.length}));
console.log("PASS: H446 shared Learn/Print source exports and existing catalogue link identities; no PDF publication or rendering.");
