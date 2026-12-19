/* Offline Learn/Print source parity and retained edition inventory. No rendering or publishing. */
import {readFileSync,mkdirSync,writeFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
import assert from "node:assert/strict";
import {parseCurriculumCsv} from "./curriculum-csv.mjs";
const read=p=>readFileSync(new URL("../../"+p,import.meta.url),"utf8");
const register=parseCurriculumCsv(read("data/database/catchup.csv"),["course","lesson_id","stage_order","stage","protected","legacy_source","review_status"]);
const lessons=parseCurriculumCsv(read("data/database/lessons.csv"),["course","lesson_id","route_status"]);
const groups=new Map(),tracked=new Set(execFileSync("git",["ls-files","-z"],{encoding:"utf8",maxBuffer:32*1024*1024}).split("\0").filter(Boolean));
for(const row of register){const id=row.course.toLowerCase()+"-"+row.lesson_id;if(!groups.has(id))groups.set(id,[]);groups.get(id).push(row);}
const exportRoot="build/database-only-print-source/";
const manifest=JSON.parse(read(exportRoot+"manifest.json"));
const catalogue=JSON.parse(read("offline/booklets/catalogue.json"));
assert.deepEqual(manifest.counts,{checked:464,exported:453,protected:11});
assert.equal(groups.size,464);
const records=[],exceptions=[];
const printFields=["print_bw","learn_colour","booklet_bw","booklet_colour"];
for(const m of manifest.records){
 const [course,id]=m.id.split("-"),rows=groups.get(m.id);
 assert.ok(rows&&rows.length===5,"Missing five-stage register "+m.id);
 const protectedRoute=m.status==="protected_existing_print_unchanged";
 assert.equal(protectedRoute,rows.every(r=>r.protected==="yes"),"Protection mismatch "+m.id);
 const entry=catalogue.lessons?.[course]?.[String(Number(id))]??catalogue.lessons?.[course]?.[id]??null;
 const editions=entry?Object.fromEntries(printFields.filter(k=>typeof entry[k]==="string"&&entry[k]).map(k=>[k,{path:entry[k],tracked:tracked.has(entry[k])}])):{};
 for(const [k,p] of Object.entries(editions))if(!p.tracked)exceptions.push({id:m.id,kind:"catalogue_path_not_tracked",field:k,path:p.path});
 if(!entry)exceptions.push({id:m.id,kind:"no_catalogue_edition_retain_existing_route"});
 const paths=[...new Set(rows.map(r=>r.legacy_source))].map(p=>({path:p,tracked:tracked.has(p)}));
 for(const p of paths)if(!p.tracked)exceptions.push({id:m.id,kind:"legacy_source_path_not_tracked",path:p.path});
 const lesson=lessons.find(l=>l.course===course.toUpperCase()&&l.lesson_id===id);
 assert.ok(lesson,"Orphan Learn route "+m.id);
 const record={id:m.id,protected:protectedRoute,register_keys:rows.map(r=>[r.course,r.lesson_id,r.stage_order]),learn_sources:paths,print_catalogue:entry?{status:entry.status,teacher_approved:entry.teacher_approved,editions}:null,print_status:"retained_existing_edition_not_verified_against_preview"};
 if(!protectedRoute){
  const cfg=JSON.parse(read(exportRoot+m.file));
  assert.equal(cfg.id,m.id);assert.equal(cfg.stages.length,5);assert.equal(cfg.mastery.percent,80);
  assert.equal(cfg.provenance.reference_register,"data/database/catchup.csv");
  const selected=rows.find(r=>r.stage==="do_now").preview_question_refs.split(";").filter(Boolean);
  const actual=cfg.stages[0].questions.map(q=>q.source_question_id).filter(Boolean);
  // Legacy question slots may already carry source IDs without being selected
  // by the central register. Check all explicit selections, retain other IDs
  // as existing legacy provenance, not as proof of central consumption.
  assert.deepEqual(actual.filter(q=>selected.includes(q)),selected,"Print export registered retrieval selection mismatch "+m.id);
  assert.equal(new Set(actual).size,actual.length,"Duplicate retrieval source IDs "+m.id);
  assert.ok(actual.every(q=>new RegExp("^"+course.toUpperCase()+"-L"+id+"-Q[1-4]$").test(q)),"Unexpected cross-lesson retrieval ID "+m.id);
  const legacyRefs=actual.filter(q=>!selected.includes(q));
  assert.equal(cfg.mastery.total,cfg.stages.slice(1).reduce((n,s)=>n+s.questions.length,0));
  for(const s of cfg.stages){assert.equal(s.questions.length,s.answers.length);assert.deepEqual(s.questions.map(q=>q.id),s.answers.map(a=>a.id));}
  record.review_export={source_file:m.file,retrieval_refs:selected,retained_legacy_retrieval_refs:legacyRefs,question_count:m.questions,mastery_questions:cfg.mastery.total,source_paths:Object.keys(cfg.sources)};
 }
 records.push(record);
}
const counts={routes:records.length,protected:records.filter(r=>r.protected).length,reviewExport:records.filter(r=>r.review_export).length,catalogueEntries:records.filter(r=>r.print_catalogue).length,catalogueWithoutEntry:records.filter(r=>!r.print_catalogue).length,registeredRetrievalRefs:records.reduce((n,r)=>n+(r.review_export?.retrieval_refs.length||0),0),retainedLegacyRetrievalRefs:records.reduce((n,r)=>n+(r.review_export?.retained_legacy_retrieval_refs.length||0),0),trackedEditionPaths:records.flatMap(r=>Object.values(r.print_catalogue?.editions||{})).filter(p=>p.tracked).length,untrackedEditionPaths:records.flatMap(r=>Object.values(r.print_catalogue?.editions||{})).filter(p=>!p.tracked).length,exceptions:exceptions.reduce((a,r)=>(a[r.kind]=(a[r.kind]||0)+1,a),{}),publishedPdfParityVerified:false,releaseChanged:false};
mkdirSync("qa-output/central-database-only",{recursive:true});
writeFileSync("qa-output/central-database-only/learn-print-source-report.json",JSON.stringify({counts,records,exceptions},null,2)+"\n");
console.log("DATABASE_ONLY_LEARN_PRINT "+JSON.stringify(counts));
