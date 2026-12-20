/* Cross-reference identical vocabulary definitions without changing source records. */
function consolidateH446(result){
 const groups=new Map(),rows=[];
 const sectionPattern=/<section id="S([^"]+)">[\s\S]*?<\/section>/g;
 const tablePattern=/<h3>Key Vocabulary<\/h3><table>[\s\S]*?<\/table>/;
 const rowPattern=/<tr><td><mark>([\s\S]*?)<\/mark><\/td><td>([\s\S]*?)<\/td><\/tr>/g;
 const refPattern=/<small class="ref">vocabulary#H446:(\d+:\d+)<\/small>/g;
 for(const section of result.html.matchAll(sectionPattern)){
  const table=section[0].match(tablePattern);if(!table)throw Error("Missing vocabulary table "+section[1]);
  for(const row of table[0].matchAll(rowPattern)){
   const refs=[...row[2].matchAll(refPattern)].map(m=>m[1]);
   if(!refs.length)throw Error("Missing vocabulary sources");
   const definition=row[2].replace(refPattern,"").trim();
   const key=JSON.stringify([row[1],definition]);
   const item={section:section[1],term:row[1],refs,definition};
   rows.push(item);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(item);
  }
 }
 if(rows.length!==result.meta.sections.reduce((s,x)=>s+x.vocabulary.length,0))throw Error("Vocabulary inventory mismatch");
 const decisions=new Map(),audit=[];
 for(const items of groups.values()){
  if(items.length<2)continue;
  const first=items[0],id="vocab-"+first.refs[0].replace(":","-");
  for(const item of items)decisions.set(item.section+":"+item.refs[0],{id,primary:item===first,section:first.section});
  audit.push({term:first.term,primary_section:first.section,primary_refs:first.refs,cross_references:items.slice(1).map(x=>({section:x.section,refs:x.refs}))});
 }
 let count=0,primaryCount=0;
 result.html=result.html.replace(sectionPattern,(block,section)=>block.replace(tablePattern,table=>table.replace(rowPattern,(row,term,cell)=>{
  const refs=[...cell.matchAll(refPattern)].map(m=>m[1]),d=decisions.get(section+":"+refs[0]);
  if(!d)return row;
  if(d.primary){primaryCount++;return row.replace("<tr>",'<tr id="'+d.id+'">');}
  const sourceRefs=[...cell.matchAll(refPattern)].map(m=>m[0]).join(" ");
  count++;
  return '<tr><td><mark>'+term+'</mark></td><td><a href="#'+d.id+'">See '+d.section+' for definition</a> '+sourceRefs+'</td></tr>';
 })));
 if(count!==audit.reduce((sum,x)=>sum+x.cross_references.length,0)||primaryCount!==audit.length)throw Error("Vocabulary cross-reference placement mismatch");
 const expectedRefs=rows.flatMap(x=>x.refs).sort();
 const actualRefs=[...result.html.matchAll(refPattern)].map(x=>x[1]).sort();
 if(JSON.stringify(actualRefs)!==JSON.stringify(expectedRefs))throw Error("Vocabulary source refs lost");
 result.meta.consolidation={vocabulary:{full_definitions:rows.length-count,cross_references:count,records:audit},knowledge:{retained:result.meta.sections.reduce((s,x)=>s+x.knowledge.length,0),reason:"Distinct stages retained; no exact duplicate stage groups beyond base deduplication. Recap overlap requires subject and visual review."}};
 return result;
}

/* H446 teacher-review guide: projections of existing central records only. */
export function buildH446Draft(read,parse,buildRevisionBase,snapshot){
 const course="H446",db="data/database/",bankPath="data/exam-questions/h446-rhs-practice-drafts.csv";
 const sections=[
 {id:"1.1",title:"Characteristics of contemporary processors, input, output and storage devices"},
 {id:"1.2",title:"Software and software development"},
 {id:"1.3",title:"Exchanging data"},
 {id:"1.4",title:"Data types, data structures and algorithms"},
 {id:"1.5",title:"Legal, moral, cultural and ethical issues"},
 {id:"2.1",title:"Elements of computational thinking"},
 {id:"2.2",title:"Problem solving and programming"},
 {id:"2.3",title:"Algorithms"}
 ];
 const csv=(n,fields)=>parse(read(db+n+".csv"),["course",...fields]).filter(r=>r.course===course);
 const lessons=csv("lessons",["lesson_id","hub_spec_ref","hub_title","route_status"]);
 const plan=JSON.parse(read(db+"h446_objectives_vocabulary_plan.json"));
 const protectedIds=new Set(plan.lessons.filter(l=>l.state.startsWith("protected")).map(l=>l.id));
 if(lessons.length!==plan.lessons.length||lessons.some(l=>!plan.lessons.some(x=>x.id===l.lesson_id)))throw Error("Lesson plan relationship mismatch");
 const exact=lessons.filter(l=>/^([12])\.\d\.\d$/.test(l.hub_spec_ref)&&!protectedIds.has(l.lesson_id));
 const refs=[...new Set(exact.map(l=>l.hub_spec_ref))].sort();
 const coverage=refs.map(ref=>({course,specification_ref:ref,requirement_group:"Mapped teaching content for "+ref,planned_teaching_lesson_ids:exact.filter(l=>l.hub_spec_ref===ref).map(l=>l.lesson_id).join(";"),planned_retrieval_lesson_ids:"",status:"derived_from_existing_hub_topic_mapping_teacher_review"}));
 const models=csv("i_do",["lesson_id","example_order","stage_order","prompt","stage_text","reference_code","stage_code"]);
 const groups=new Map();
 for(const r of models){const k=r.lesson_id+":"+r.example_order;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r)}
 const selected=coverage.map(g=>{
 const ids=g.planned_teaching_lesson_ids.split(";");
 const candidates=[...groups].filter(([k,rows])=>ids.includes(rows[0].lesson_id)&&rows.every(r=>r.prompt===rows[0].prompt&&r.prompt.trim()&&r.stage_text.trim()&&!JSON.parse(r.reference_visuals||"[]").length&&!JSON.parse(r.stage_visuals||"[]").length));
 const chosen=candidates[0];
 return chosen?{requirement:g.requirement_group,model:"i_do:"+chosen[0],reason:"Initial text-only model candidate from exact lesson mapping"}:{requirement:g.requirement_group,model:null,reason:"No complete text-only I Do candidate; review original artwork later"};
 });
 // H446 bank has visual_status rather than J277 layout field. Do not treat visual-dependent questions as approved.
 const bank=parse(read(bankPath),["rhs_question_id","visual_status","spec_point"]).map(r=>({...r,rhs_visual_layout_status:r.visual_status==="not_required"?"not_required":"held_for_visual_review"}));
 const virtualCoverage="__h446_revision_topic_projection",virtualControls="__h446_revision_protected_projection";
 const input=p=>p===db+virtualCoverage+".csv"?coverage:p===virtualControls?JSON.stringify({records:[...protectedIds].map(lesson_id=>({lesson_id,protected:true}))}):p===bankPath?bank:read(p);
 const parseInput=(data,required)=>Array.isArray(data)?data:parse(data,required);
 const config={course,sections,coverageTable:virtualCoverage,coveragePattern:/^[12]\.\d\.\d$/,protectedControlPath:virtualControls,commandStatuses:["verified_usage"],bankPath,qualificationTitle:"A Level Computer Science",previewTitle:"H446 compact revision preview",sourceSite:"https://rhsccs.org",reviewNotice:"First-pass database-generated teacher review. Topic mappings, worked example choices and marking presentation require approval. Not for student release."};
 const result=buildRevisionBase(input,parseInput,snapshot,{source_commit:snapshot,status:"teacher_review_only",records:selected},config);
 result.html=result.html.replaceAll("Specification Requirements","Mapped Specification Topics").replaceAll(virtualCoverage+".csv","lessons.csv · hub_spec_ref");
 result.meta.h446_projection={source:"data/database/lessons.csv",protected_source:"data/database/h446_objectives_vocabulary_plan.json",exact_mapped_lessons:exact.length,protected_lessons:[...protectedIds],mixed_lessons:lessons.filter(l=>!protectedIds.has(l.lesson_id)&&l.hub_spec_ref==="mixed").map(l=>({id:l.lesson_id,title:l.hub_title})),specification_points:refs,question_candidates:bank.length,visual_question_holds:bank.filter(q=>q.visual_status!=="not_required").length,exam_overview:"held until central H446 component metadata exists",marking:"stored central answers and marking rules shown; graphical marking presentation pending",visuals:"original SVG placement pending review",coverage_status:"exact existing topic associations only; not semantic specification certification"};
 result.meta.scope="H446 theory first-pass review, based on existing hub mappings; excludes NEA and protected assessment slots";
 consolidateH446(result);
 const nav=read("assets/revision/revision-navigation.js");
 if(nav.includes("</script>")||result.html.split("</html>").length!==2)throw Error("Invalid navigation");
 result.html=result.html.replace("</html>",()=>'<script data-revision-navigation="true">'+nav+'</script></html>');
 return result;
}

import {readFileSync,writeFileSync} from "node:fs";
import {resolve} from "node:path";
import {parseCurriculumCsv} from "../../data/database/curriculum-csv.mjs";
import {buildRevisionBase} from "./shared/revision-base.mjs";
const [root,html,audit,sha]=process.argv.slice(2);
if(!root||!html||!audit||!sha)throw Error("Usage: source-root html-path audit-path source-commit");
const result=buildH446Draft(p=>readFileSync(resolve(root,p),"utf8"),parseCurriculumCsv,buildRevisionBase,sha);
writeFileSync(html,result.html,{flag:"wx"});
writeFileSync(audit,JSON.stringify(result.meta,null,2)+"\n",{flag:"wx"});
