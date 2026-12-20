/* Use central marking configurations and the existing shared presentation. */
function applyH446Marking(result,read,parse,snapshot,sharedMarking,render){
 const bank=parse(read("data/exam-questions/h446-rhs-practice-drafts.csv"),["rhs_question_id","marks","model_student_answer","rhs_verified_marking_rule"]);
 const points=JSON.parse(read("data/exam-questions/exam-feedback-pilot.json")),bands=JSON.parse(read("data/exam-questions/banded-response-preview.json")),visuals=JSON.parse(read("data/exam-questions/visual-marking-config.json"));
 const ids=result.meta.sections.flatMap(s=>s.questions),records=ids.map(id=>{
  if(Number(!!points[id])+Number(!!bands[id])+Number(!!visuals[id])>1||visuals[id])throw Error("Unresolved visual or conflicting marking "+id);
  return {id,mode:points[id]?"point":bands[id]?"banded":"unannotated"};
 });
 const manifest={course:"H446",status:"teacher_review_only",teaching_source_commit:snapshot,records};
 const styles=["assets/rhs-youdo/exam-feedback-preview.css","assets/rhs-youdo/banded-response-preview.css","assets/rhs-youdo/unannotated-model-answer.css"].map(read);
 const marked=sharedMarking(result.html,bank,manifest,points,bands,render,styles,snapshot,visuals,undefined,{course:"H446",questionIdPattern:/^RHS-H446-\d{3}$/,fontPath:"/assets/h446-lesson/fonts/Kalam-Regular.ttf"});
 result.html=marked.html;
 result.meta.marking_presentation=marked.audit;
 result.meta.marking_source_commit=snapshot;
 result.meta.h446_projection.marking="Shared point, banded and unannotated model presentation using existing central configurations only; no new mark awards";
 return result;
}

/* Original H446 lesson figures and worked examples; central occurrence and example references retained. */
function integrateH446Examples(result,read,parse,snapshot){
 const plan=[["1.1","091"],["1.2","109"],["1.3","136"],["1.4","001"],["1.5","157"],["2.1","060"],["2.2","181"],["2.3","188"]];
 const models=[["1.1","091"],["1.3","136"],["2.2","181"],["2.3","188"]];
 const inventory=parse(read("data/database/visual_assets.csv"),["course","asset_id","lesson_id","phase","label","fingerprint"]).filter(r=>r.course==="H446");
 const bank=parse(read("data/database/i_do.csv"),["course","lesson_id","example_order","stage_order","prompt","stage_text"]).filter(r=>r.course==="H446");
 const e=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
 const decode=s=>s.replace(/&(amp|lt|gt|quot|apos|#39|nbsp);/g,(_,x)=>({amp:"&",lt:"<",gt:">",quot:'"',apos:"'","#39":"'","nbsp":" "}[x]));
 const norm=s=>decode(s).trim().replace(/\s+/g," ").replace(/^Enlarge\s+/i,"");
 const plain=s=>decode(s.replace(/<[^>]*>/g,"")).replace(/\s+/g,"");
 const svgList=s=>[...s.matchAll(/<svg\b[^>]*>[\s\S]*?<\/svg>/g)].map(x=>x[0]);
 const label=s=>norm(s.match(/aria-label="([^"]*)"/)?.[1]||"");
 const path=id=>"lessons/h446/lesson-"+id+"/index.html";
 const phase=(id,name)=>{const h=read(path(id)),p=h.match(new RegExp('<section\\b[^>]*\\bid="'+name+'"[\\s\\S]*?<\\/section>'))?.[0];if(!p)throw Error("Missing phase "+id+":"+name);return p;};
 const figure=(svg,alt,ref)=>{
  if(/<script\b|<foreignObject\b|\son[a-z]+\s*=|(?:href|src)\s*=\s*["'](?:https?:|javascript:|\/\/)/i.test(svg))throw Error("Unsupported SVG "+ref);
  if(!/\bxmlns=/.test(svg.split(">")[0]))svg=svg.replace("<svg ","<svg xmlns=\"http://www.w3.org/2000/svg\" ");
  return '<figure class="revision-visual"><img src="data:image/svg+xml,'+encodeURIComponent(svg)+'" alt="'+e(alt)+'"><figcaption>'+e(alt)+' <small class="ref">'+e(ref)+'</small></figcaption></figure>';
 };
 const visuals=[],worked=[];
 const addToSection=(section,fn)=>{let count=0;result.html=result.html.replace(/<section id="S([^"]+)">[\s\S]*?<\/section>/g,(block,id)=>{if(id!==section)return block;count++;return fn(block)});if(count!==1)throw Error("Section placement mismatch "+section)};
 for(const [section,id] of plan){
  const meta=result.meta.sections.find(x=>x.section===section);
  if(!meta?.selected_lessons.includes(id))throw Error("Unmapped visual source "+id);
  const svgs=svgList(phase(id,"new-learning")),rows=inventory.filter(r=>r.lesson_id===id&&r.phase==="new-learning"&&["staged_svg","static_svg"].includes(r.asset_type));
  if(!svgs.length)throw Error("No authored SVG "+id);
  const used=new Set(),figures=[];
  for(const svg of svgs){
   const name=label(svg),matches=rows.filter(r=>norm(r.label)===name&&!used.has(r.asset_id));
   if(!name||matches.length!==1)throw Error("Ambiguous registered SVG "+id+": "+name);
   const r=matches[0];used.add(r.asset_id);
   figures.push(figure(svg,name,"visual_assets#"+r.asset_id));
   visuals.push({section,lesson_id:id,asset_id:r.asset_id,label:r.label,source_path:r.source_path,registered_capture_commit:r.source_commit,registered_fingerprint:r.fingerprint,authoring_source_commit:snapshot,relationship:"unique original phase SVG label matched registered occurrence; rendered fingerprint not re-captured",status:"teacher_review_only"});
  }
  if(used.size!==rows.length)throw Error("Incomplete selected SVG sequence "+id);
  addToSection(section,block=>{const marker="<h3>Worked Examples</h3>";if(block.split(marker).length!==2)throw Error("Visual anchor changed");return block.replace(marker,'<div class="revision-visual-series"><h4>Visual recap · <a href="https://rhsccs.org/'+path(id)+'">Lesson '+id+'</a></h4><div class="revision-visuals">'+figures.join("")+'</div></div>'+marker)});
 }
 for(const [section,id] of models){
  const meta=result.meta.sections.find(x=>x.section===section),rows=bank.filter(r=>r.lesson_id===id&&r.example_order==="1").sort((a,b)=>Number(a.stage_order)-Number(b.stage_order));
  if(!meta?.selected_lessons.includes(id)||!rows.length||rows.some((r,i)=>r.prompt!==rows[0].prompt||Number(r.stage_order)!==i+1||!r.stage_text.trim()))throw Error("Incomplete worked model "+id);
  const original=phase(id,"i-do"),svgs=svgList(original),tables=[...original.matchAll(/<table\b[^>]*>[\s\S]*?<\/table>/g)].map(x=>x[0]);
  const projection=(text,descriptors,ref)=>{
   const fragments=[];
   for(const d of JSON.parse(descriptors||"[]")){
    if(d.animation)throw Error("Animated worked asset needs review "+ref);
    if(d.type==="table"){
     const matches=tables.filter(t=>plain(t)===plain(d.text));
     if(!matches.length)throw Error("Table source mismatch "+ref);
     const t=matches[0];
     if(/<script\b|<iframe\b|\son[a-z]+\s*=/i.test(t))throw Error("Unsupported table "+ref);
     fragments.push(t.replace(/<(\/?)(table|thead|tbody|tfoot|tr|th|td)\b[^>]*>/gi,(tag,slash,name)=>"<"+slash+name+">"));
     text=text.replace(d.text,"");
    }else if(d.type==="svg"){
     const matches=svgs.filter(s=>label(s)===norm(d.label));
     if(matches.length!==1)throw Error("SVG model source mismatch "+ref);
     fragments.push(figure(matches[0],norm(d.label),ref));
    }else throw Error("Unsupported worked asset "+d.type);
   }
   return {text,markup:fragments.join("")};
  };
  const code=s=>JSON.parse(s||"[]").map(t=>"<pre>"+e(t)+"</pre>").join("");
  const ref=r=>"i_do#H446:"+id+":"+r.example_order+":"+r.stage_order;
  const intro=projection(rows[0].prompt,rows[0].reference_visuals,ref(rows[0]));
  const article='<article class="worked"><p class="note">I Do · <a href="https://rhsccs.org/'+path(id)+'">Lesson '+id+'</a></p><b>'+e(intro.text)+'</b>'+code(rows[0].reference_code)+intro.markup+'<ol>'+rows.map(r=>{const p=projection(r.stage_text,r.stage_visuals,ref(r));return "<li>"+e(p.text)+code(r.stage_code)+p.markup+' <small class="ref">'+e(ref(r))+'</small></li>'}).join("")+"</ol></article>";
  addToSection(section,block=>{const marker="<h3>Worked Examples</h3>";if(block.split(marker).length!==2)throw Error("Worked placement changed");return block.replace(marker,marker+article).replace(article+'<p class="hold">No eligible record in this first-pass selection. Review required.</p>',article)});
  const records=rows.map(r=>id+":"+r.example_order+":"+r.stage_order);
  meta.examples.push({table:"i_do",disposition:"original_source_visual_model_teacher_review",records});
  worked.push({section,lesson_id:id,records,source_path:path(id),source_commit:snapshot,status:"teacher_review_only"});
 }
 result.html=result.html.replace("</style>",".revision-visuals{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:8px}.revision-visual{margin:4px 0;padding:6px;border:1px solid #dce2e5;break-inside:avoid}.revision-visual img{display:block;width:100%;height:auto;max-height:300px;object-fit:contain}.revision-visual figcaption{font-size:12px;color:#444}.worked table{margin:6px 0}.worked th{border:1px solid #c9cdd0;padding:5px 8px;text-align:left}@media print{.revision-visuals{display:block}.revision-visual{max-width:155mm;margin:2mm auto}.revision-visual img{max-height:65mm}}</style>");
 result.meta.visual_inventory.revision_embedded=visuals.length;
 result.meta.h446_projection.visuals="Representative original diagram sequences in all eight sections; remaining registered assets held for relevance and visual review";
 result.meta.h446_original_examples={visuals,worked,source_commit:snapshot,review_status:"teacher_review_only"};
 result.meta.holds=result.meta.holds.map(t=>t.startsWith("All artwork withheld")?"Selected original diagram sequences and worked models included for teacher review; remaining artwork held.":t);
 return result;
}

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
 integrateH446Examples(result,read,parse,snapshot);
 applyH446Marking(result,read,parse,snapshot,sharedMarking,{feedbackMarkup,selectBandedResponse,teachingAnnotationMarkup,bandedResponseMarkup,unannotatedModelMarkup});
 const nav=read("assets/revision/revision-navigation.js");
 if(nav.includes("</script>")||result.html.split("</html>").length!==2)throw Error("Invalid navigation");
 result.html=result.html.replace("</html>",()=>'<script data-revision-navigation="true">'+nav+'</script></html>');
 return result;
}

import {applyRevisionMarking as sharedMarking} from "./shared/revision-assessment.mjs";
import {feedbackMarkup} from "../../assets/rhs-youdo/exam-feedback-preview.mjs";
import {selectBandedResponse,teachingAnnotationMarkup,bandedResponseMarkup} from "../../assets/rhs-youdo/banded-response-preview.mjs";
import {unannotatedModelMarkup} from "../../assets/rhs-youdo/unannotated-model-answer.mjs";
import {readFileSync,writeFileSync} from "node:fs";
import {resolve} from "node:path";
import {parseCurriculumCsv} from "../../data/database/curriculum-csv.mjs";
import {buildRevisionBase} from "./shared/revision-base.mjs";
const [root,html,audit,sha]=process.argv.slice(2);
if(!root||!html||!audit||!sha)throw Error("Usage: source-root html-path audit-path source-commit");
const result=buildH446Draft(p=>readFileSync(resolve(root,p),"utf8"),parseCurriculumCsv,buildRevisionBase,sha);
writeFileSync(html,result.html,{flag:"wx"});
writeFileSync(audit,JSON.stringify(result.meta,null,2)+"\n",{flag:"wx"});
