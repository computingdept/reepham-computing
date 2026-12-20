export function integrateRevisionVisuals(html,read,parse,manifest,visualSnapshot,renderDiagram,config){
 const {course,sectionPattern,coverageTable,ownerPathPattern,rendererPath}=config;
 if(!/^[A-Z][A-Z0-9]+$/.test(course)||!(sectionPattern instanceof RegExp)||sectionPattern.global||sectionPattern.sticky||!coverageTable||!(ownerPathPattern instanceof RegExp)||ownerPathPattern.global||ownerPathPattern.sticky)throw Error("Invalid revision visual configuration");
 const knowledgeRef="new_learning#"+course+":";
 const knowledgePattern=new RegExp(knowledgeRef+"(\\d+:\\d+)<\\/small>","g");
 const modelPattern=new RegExp("(?:i_do|we_do)#"+course+":\\d+:(\\d+):\\d+");
 const stagePattern=new RegExp("(?:i_do|we_do)#"+course+":\\d+:\\d+:(\\d+)<\\/small>");
 if(manifest.course!==course||manifest.source_commit!==visualSnapshot||manifest.status!=="teacher_review_only")throw Error("Visual selection must be reviewed against pinned visual source");
 const inv=parse(read("data/database/visual_assets.csv"),["course","asset_id","lesson_id","phase","example_order","stage_order","label","fingerprint"]).filter(r=>r.course===course),byId=new Map(inv.map(r=>[r.asset_id,r]));
 const e=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
 const seen=new Set(),owners=new Map(),figs=new Map(),records=[],sequences=new Map();
 for(const x of manifest.records){
  const r=byId.get(x.asset_id);
  if(r?.asset_type==="staged_svg"){
   const key=x.lesson_id+":"+x.phase+":"+x.example_order;
   if(x.sequence_id!==key)throw Error("Staged SVG requires complete sequence: "+x.asset_id);
   sequences.set(key,[...(sequences.get(key)||[]),x]);
  }else if(x.sequence_id)throw Error("Nonstaged asset in sequence "+x.asset_id);
  if(r?.asset_type==="animated_svg")throw Error("Animated asset requires dedicated animation and print handling "+x.asset_id);
 }
 for(const [key,items] of sequences){
  const expected=inv.filter(r=>r.lesson_id+":"+r.phase+":"+r.example_order===key&&r.asset_type==="staged_svg").sort((a,b)=>Number(a.stage_order)-Number(b.stage_order));
  if(expected.length!==items.length||expected.some((r,i)=>Number(r.stage_order)!==i+1||!items.some(x=>x.asset_id===r.asset_id)))throw Error("Incomplete staged sequence "+key);
 }
 for(const x of manifest.records){
  const r=byId.get(x.asset_id);
  if(seen.has(x.asset_id)||!r||x.status!=="teacher_review_only"||x.proposed_consumer!=="revision"||!["new-learning","i-do","we-do"].includes(x.phase)||!sectionPattern.test(x.section)||["lesson_id","phase","example_order","stage_order","label"].some(k=>x[k]!==r[k])||r.fingerprint!==x.rendered_fingerprint)throw Error("Visual relationship changed: "+x.asset_id);
  const {path,pointer}=x.owner_ref;if(!ownerPathPattern.test(path)||pointer[0]!==x.lesson_id)throw Error("Invalid owner reference");
  if(!owners.has(path))owners.set(path,JSON.parse(read(path)));
  const value=pointer.reduce((v,k)=>v?.[k],owners.get(path));
  if(x.renderer_ref&&(x.renderer_ref.path!==rendererPath||JSON.stringify(value)!==JSON.stringify(x.renderer_ref.component)||typeof renderDiagram!=="function"))throw Error("Renderer relationship mismatch "+x.asset_id);
  const svg=x.renderer_ref?renderDiagram(value,x.renderer_ref.upgrade?{upgrade:true,lessonId:x.lesson_id,index:pointer[2]}:undefined):value;
  const svgLabel=svg?.match(/aria-label="([^"]*)"/)?.[1]?.replace(/&(amp|lt|gt|quot|apos|#39);/g,(_,x)=>({amp:"&",lt:"<",gt:">",quot:'"',apos:"'","#39":"'"}[x]));
  if(typeof svg!=="string"||!svg.startsWith("<svg ")||!svg.endsWith("</svg>")||svgLabel!==x.label||/<script\b|<foreignObject\b|\son[a-z]+\s*=|(?:href|src)\s*=\s*["'](?:https?:|javascript:|\/\/)/i.test(svg))throw Error("Owner markup changed: "+x.asset_id);
  const f=`<figure class="revision-visual" data-asset-id="${e(x.asset_id)}">${x.sequence_id?`<img src="data:image/svg+xml,${encodeURIComponent(svg)}" alt="${e(x.label)}">`:svg}<figcaption>${e(x.label)} <small class="ref">L${e(x.lesson_id)} · ${e(x.asset_id)}</small></figcaption></figure>`;
  const key=x.section+":"+x.phase+":"+(x.phase==="new-learning"?(x.knowledge_anchor?"anchor:"+x.knowledge_anchor:"knowledge"):x.lesson_id+":"+x.example_order);
  const target=x.sequence_id?key+":stage:"+x.stage_order:key;figs.set(target,[...(figs.get(target)||[]),f]);seen.add(x.asset_id);records.push({asset_id:x.asset_id,section:x.section,lesson_id:x.lesson_id,phase:x.phase,owner_ref:x.owner_ref,status:x.status});
 }
 for(const group of manifest.knowledge_series||[]){
  if(!group.insert_after)continue;
  const cov=parse(read("data/database/"+coverageTable+".csv"),["course","specification_ref","planned_retrieval_lesson_ids"]).filter(r=>r.course===course&&r.specification_ref.startsWith(group.section+"."));
  if(!cov.some(r=>r.planned_retrieval_lesson_ids.split(";").includes(group.lesson_id)))throw Error("Unverified retrieval relationship "+group.series_id);
  const rows=parse(read("data/database/new_learning.csv"),["course","lesson_id","stage_order","stage_title","teaching_text","worked_text_example"]).filter(r=>r.course===course&&r.lesson_id===group.lesson_id).sort((a,b)=>Number(a.stage_order)-Number(b.stage_order));
  if(rows.length!==group.ordered_asset_ids.length||rows.some((r,i)=>Number(r.stage_order)!==i+1||!r.stage_title||!r.teaching_text))throw Error("Incomplete central recap "+group.series_id);
  const recap='<div class="revision-knowledge-recap"><h4>Visual recap</h4>'+rows.map(r=>'<p><b>'+e(r.stage_title)+'</b> — '+e(r.teaching_text)+(r.worked_text_example?' '+e(r.worked_text_example):'')+' <small class="ref">'+knowledgeRef+e(r.lesson_id)+':'+e(r.stage_order)+'</small></p>').join("")+'</div>';
  let count=0;
  html=html.replace(/<section id="S([^"]+)">[\s\S]*?<\/section>/g,(block,s)=>s!==group.section?block:block.replace(/<p><b>[\s\S]*?<\/p>/g,p=>{if(!p.includes(knowledgeRef+group.insert_after+"</small>"))return p;count++;return p+recap;}));
  if(count!==1)throw Error("Recap placement mismatch "+group.series_id);
 }
 for(const group of manifest.knowledge_series||[]){
  const owner=owners.get(group.owner_path)?.[group.lesson_id];
  if(!owner||!Array.isArray(owner.visuals)||owner.visuals.length!==group.ordered_asset_ids.length||new Set(group.ordered_asset_ids).size!==group.ordered_asset_ids.length)throw Error("Invalid knowledge series "+group.series_id);
  let previous=-1;
  const section=html.match(new RegExp('<section id="S'+group.section.replace(".","\\.")+'">([\\s\\S]*?)<\\/section>'))?.[1];
  if(!section)throw Error("Missing series topic "+group.series_id);
  for(const [index,id] of group.ordered_asset_ids.entries()){
   const record=manifest.records.find(x=>x.asset_id===id);
   if(!record||record.section!==group.section||record.lesson_id!==group.lesson_id||record.phase!=="new-learning"||record.knowledge_anchor!==(group.ordered_knowledge_anchors?.[index]??group.lesson_id+":"+(index+1))||record.owner_ref.path!==group.owner_path||record.owner_ref.pointer[2]!==index)throw Error("Incomplete knowledge series "+group.series_id);
   const position=section.indexOf(knowledgeRef+record.knowledge_anchor+"</small>");
   if(position<=previous)throw Error("Knowledge sequence order mismatch "+group.series_id);
   previous=position;
  }
 }
 let placed=0;
 const wrap=f=>`<div class="revision-visuals">${f.join("")}</div>`;
 html=html.replace(/<section id="S([^"]+)">[\s\S]*?<\/section>/g,(block,s)=>{
  let anchored=0;
  block=block.replace(/<p><b>[\s\S]*?<\/p>/g,paragraph=>{
   const refs=[...paragraph.matchAll(knowledgePattern)].map(x=>x[1]);
   const f=refs.flatMap(ref=>figs.get(s+":new-learning:anchor:"+ref)||[]);
   anchored+=f.length;return paragraph+(f.length?wrap(f):"");
  });placed+=anchored;
  const nl=figs.get(s+":new-learning:knowledge")||[];
  if(nl.length){const heading="<h3>Worked Examples</h3>";if(!block.includes(heading))throw Error("Missing knowledge placement");block=block.replace(heading,()=>wrap(nl)+heading);placed+=nl.length;}
  block=block.replace(/<article class="worked">[\s\S]*?<\/article>/g,(article)=>{
   const id=article.match(/Lesson (\d+)<\/a>/)?.[1],phase=article.includes(">I Do ·")?"i-do":"we-do";
   const ref=article.match(modelPattern)?.[1];
   const seq=sequences.get(id+":"+phase+":"+ref);
   if(seq){
    let count=0;
    article=article.replace(/<ol>([\s\S]*?)<\/ol>/,(whole,inner)=>{
     const steps=inner.replace(/<li>([\s\S]*?)<\/li>/g,(li,body)=>{
      const stage=body.match(stagePattern)?.[1];
      const f=figs.get(s+":"+phase+":"+id+":"+ref+":stage:"+stage)||[];
      if(f.length!==1)throw Error("Unmatched worked stage "+id+":"+stage);
      count+=f.length;return '<li class="revision-sequence-step">'+body+wrap(f)+'</li>';
     });
     return '<div class="revision-sequence"><ol>'+steps+'</ol><div class="revision-sequence-controls" hidden><button type="button" data-step="-1">Previous</button><span aria-live="polite"></span><button type="button" data-step="1">Next</button></div></div>';
    });
    if(count!==seq.length)throw Error("Sequence placement mismatch "+id);
    placed+=count;
    return article.replace("Conditional text preview only — original artwork not embedded; independent-use suitability pending.","Original staged artwork included; independent-use suitability pending.").replace("Representative original artwork included; independent-use suitability pending.","Original staged artwork included; independent-use suitability pending.");
   }
   const f=figs.get(s+":"+phase+":"+id+":"+ref)||[];if(!f.length)return article;
   placed+=f.length;
   return article.replace("Conditional text preview only — original artwork not embedded; independent-use suitability pending.","Representative original artwork included; independent-use suitability pending.").replace("</article>",()=>wrap(f)+"</article>");
  });
  if(nl.length||anchored)block=block.replace("Existing illustrations awaiting registered revision-use approval.","Selected original illustrations included for teacher review; remaining visuals awaiting review.");
  return block;
 });
 if(placed!==manifest.records.length)throw Error("Missing or duplicate visual placement: "+placed+" / "+manifest.records.length);
 html=html.replace("</style>",".revision-visuals{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:12px;margin:12px 0}.revision-visual{margin:0;padding:8px;border:1px solid #dce2e5;break-inside:avoid}.revision-visual svg{width:100%;height:auto;display:block;max-height:300px}.revision-visual figcaption{font-size:12px;line-height:1.35;color:#444;margin-top:4px}@media print{.revision-visuals{display:block}.revision-visual{max-width:155mm;margin:3mm auto}.revision-visual svg{max-height:65mm}}</style>");
 if(sequences.size){
  html=html.replace("</style>",".revision-visual img{display:block;width:100%;height:auto;max-height:300px;object-fit:contain}.revision-sequence-controls:not([hidden]){display:flex;justify-content:space-between;align-items:center;gap:8px}.revision-sequence-step[hidden]{display:none}@media print{.revision-sequence-step[hidden]{display:list-item!important}.revision-sequence-controls{display:none!important}.revision-sequence-step{break-inside:avoid}.revision-visual img{max-height:65mm}}</style>");
  html=html.replace("</body>","</body>");
  const script='<script>document.querySelectorAll(".revision-sequence").forEach(function(seq){const steps=Array.from(seq.querySelectorAll(".revision-sequence-step")),controls=seq.querySelector(".revision-sequence-controls"),prev=controls.querySelectorAll("button")[0],next=controls.querySelectorAll("button")[1],status=controls.querySelector("span");let i=0;function show(){steps.forEach((step,j)=>{step.hidden=i!==j;step.value=j+1});prev.disabled=i===0;next.disabled=i===steps.length-1;status.textContent="Stage "+(i+1)+" of "+steps.length}prev.addEventListener("click",()=>{if(i>0)i--;show()});next.addEventListener("click",()=>{if(i<steps.length-1)i++;show()});controls.hidden=false;show()});<\/script>';
  html=html.replace("</html>",()=>script+"</html>");
 }
 return {html,records,visual_source_commit:visualSnapshot};
}
