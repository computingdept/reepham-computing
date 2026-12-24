/* Generic PDF renderer. Input contains only printable primitives and ordered
 * groups. No curriculum tables, lesson adapters, DOM lesson state or subject
 * logic. The same renderer can consume a later H446 prepared record. */
const need=(x,m)=>{if(!x)throw Error(m)};
const ink="#000000",rule="#555555",left=32,width=531,top=64,bottom=798,capacity=bottom-top;
export const answerPitch=72*10/25.4;
const firstPageExtra=27;
function clean(value){
 const s=String(value??"").replace(/\r/g,"").replace(/\t/g,"    ").replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[–—−]/g,"-").replace(/…/g,"...").replace(/\u00a0/g," ").replace(/→/g," -> ").replace(/≥/g,">=").replace(/≤/g,"<=").replace(/≠/g,"!=").replace(/•/g,"-");
 need(!/[^\x0a\x20-\x7e\u00a0-\u00ff]/.test(s),"Unsupported printable glyph: "+[...new Set([...s].filter(c=>/[^\x0a\x20-\x7e\u00a0-\u00ff]/.test(c)))].join(""));return s;
}
function font(doc,size,bold=false,mono=false){doc.setFont(mono?"courier":"helvetica",bold?"bold":"normal");doc.setFontSize(size);doc.setTextColor(ink);}
const typography={body:[11,false],label:[11,true],caption:[10.5,false],heading:[13,true],subheading:[11,true]};
function makeAtoms(doc,block){
 if(block.type==="text"||block.type==="code"){
  const mono=block.type==="code",[size,bold]=mono?[10.5,false]:(typography[block.style]||typography.body),leading=size*1.24;
  font(doc,size,bold,mono);
  const rows=clean(block.text).split("\n").flatMap(s=>mono?(need(doc.getTextWidth(s)<=width,"Code line exceeds A4 width"),[s]):s?doc.splitTextToSize(s,width):[""]);
  return rows.map((line,i)=>({height:leading+(i===rows.length-1?2:0),draw:(d,y)=>{font(d,size,bold,mono);if(line)d.text(line,left,y+size);}}));
 }
 if(block.type==="lines"){need(Number.isInteger(block.count)&&block.count>=0&&block.count<=30,"Invalid response space");return [{height:block.count*answerPitch+3,draw:(d,y)=>{d.setDrawColor(ink);d.setLineWidth(.45);d.setLineCap(1);d.setLineDashPattern([0.5,2.6],0);for(let i=1;i<=block.count;i++)d.line(left,y+i*answerPitch,left+width,y+i*answerPitch);d.setLineDashPattern([],0);d.setLineCap(0);}}];}
 if(block.type==="drawing"){need(block.height>=60&&block.height<=400,"Invalid drawing space");return [{height:block.height+4,draw:(d,y)=>{d.setDrawColor(rule);d.rect(left,y,width,block.height);}}];}
 if(block.type==="image"){
  const w=Math.min(width,Math.max(block.preferredWidth||300,block.minWidth||0));need(w+0.01>=(block.minWidth||0),"Original artwork cannot be read on A4: "+block.sourceId);const h=w*block.height/block.width;
  need(h<=capacity-30,"Diagram exceeds page height");
  return [{height:h+5,draw:(d,y,images)=>d.addImage(images.get(block.svg),"PNG",left+(width-w)/2,y,w,h)}];
 }
 if(block.type==="table"){
  const n=block.columns.length;need(n>=2&&n<=10&&block.rows.every(r=>r.length===n),"Invalid table");
  const widths=n===2?[width*.55,width*.45]:n===9?[width*.28,...Array(8).fill(width*.09)]:Array(n).fill(width/n);
  const rows=[block.columns,...block.rows].map((r,index)=>{
   font(doc,10.5,index===0);
   const cells=r.map((v,i)=>{const blank=/^_{3,}$/.test(String(v))||v==="?"||v==="";return {blank,lines:blank?[""]:doc.splitTextToSize(clean(v),widths[i]-10)};});
   const h=Math.max(index===0?20:cells.some(c=>c.blank)?answerPitch:20,...cells.map(c=>c.lines.length*12.8+8));
   return {height:h,draw:(d,y)=>{let x=left;cells.forEach((c,i)=>{d.setDrawColor(rule);if(index===0){d.setFillColor("#f4f4f4");d.rect(x,y,widths[i],h,"FD");}else d.rect(x,y,widths[i],h);font(d,10.5,index===0);c.lines.forEach((line,j)=>{if(line)d.text(line,x+5,y+13+j*12.8);});if(c.blank&&index!==0)d.line(x+5,y+h-5,x+widths[i]-5,y+h-5);x+=widths[i];});}};
  });
  // Entire short table is atomic; large tables can split only at row boundaries
  // with a repeated header. Current trial tables all fit as complete tables.
  const total=rows.reduce((n,r)=>n+r.height,0);need(total<=capacity-30,"Table needs a separate multi-page representation");
  return [{height:total+4,draw:(d,y)=>{for(const row of rows){row.draw(d,y);y+=row.height;}}}];
 }
 throw Error("Unknown printable component "+block.type);
}
// Candidate page ends occur between activities or complete content blocks.
// Keep headings with the first block, and keep a question and its response
// space together. A long explanatory activity may continue at a block
// boundary with a small repeated heading. Never split code, diagram, table,
// or a student's writing area across a page.
function makeGroup(doc,group,role){
 const style=role==="Review & Improve"?"subheading":"heading";
 const header=makeAtoms(doc,{type:"text",style,text:group.title});
 const continuation=makeAtoms(doc,{type:"text",style,text:group.title+" (continued)"});
 const blocks=group.blocks.map(b=>({kind:b.type,atoms:makeAtoms(doc,b)})).filter(b=>b.atoms.length);
 const units=[];
 for(const [i,b] of blocks.entries()){
  // An answer area belongs to its prompt; attach it to the previous unit.
  if(i>0&&["lines","drawing"].includes(b.kind)){units.at(-1).atoms.push(...b.atoms);continue;}
  units.push({role,title:group.title,atoms:b.atoms.slice(),first:i===0,header,continuation});
 }
 if(!units.length)units.push({role,title:group.title,atoms:[],first:true,header,continuation});
 for(const u of units){u.height=u.atoms.reduce((n,a)=>n+a.height,0)+(u.first?header.reduce((n,a)=>n+a.height,0)+3:0);need(u.height<=capacity,"Atomic content too tall: "+group.title);}
 return units;
}
const heightOf=a=>a.reduce((n,x)=>n+x.height,0);
function allocate(units,pages){
 const memo=new Map();
 const solve=(i,p)=>{
  if(!p)return i===units.length?{cost:0,ends:[]}:null;
  const key=i+":"+p;if(memo.has(key))return memo.get(key);
  let best=null,total=0;
  const cap=capacity-(p===pages?firstPageExtra:0);
  for(let j=i;j<units.length;j++){
   if(j>i&&((units[j].role==="Review & Improve")!==(units[i].role==="Review & Improve")))break;
   total+=units[j].height+(j===i&&!units[j].first?heightOf(units[j].continuation):0);
   if(total>cap+.01)break;
   if(units.length-j-1<p-1)break;
   const tail=solve(j+1,p-1);if(!tail)continue;
   // Favor natural boundaries and dense pages. Four pages always attempted
   // first. Never shrink the answer pitch or any content to fit.
   const continuationPenalty=j+1<units.length&&!units[j+1].first?1800:0;
   const cost=(cap-total)**2+continuationPenalty+tail.cost;
   if(!best||cost<best.cost)best={cost,ends:[j+1,...tail.ends]};
  }
  memo.set(key,best);return best;
 };
 return solve(0,pages);
}
async function raster(svg){
 const parsed=new DOMParser().parseFromString(svg,"image/svg+xml"),el=parsed.documentElement;
 need(!parsed.querySelector("parsererror,script,foreignObject,iframe,object,embed"),"Unsafe print image");
 for(const n of parsed.querySelectorAll("*"))for(const a of n.attributes)need(!/^on/i.test(a.name)&&(!/(?:^|:)href$/i.test(a.name)||a.value.startsWith("#")),"External artwork reference");
 const box=el.getAttribute("viewBox").split(/\s+/).map(Number);el.setAttribute("width",box[2]);el.setAttribute("height",box[3]);
 const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(parsed)],{type:"image/svg+xml"}));
 try{const im=new Image();await new Promise((res,rej)=>{im.onload=res;im.onerror=()=>rej(Error("Artwork cannot be decoded"));im.src=url;});const c=document.createElement("canvas");c.width=Math.ceil(box[2]*2.5);c.height=Math.ceil(box[3]*2.5);const ctx=c.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(im,0,0,c.width,c.height);
 // Convert the print-only copy to neutral grayscale; the source artwork and
 // classroom colours are untouched. Keep luminance differences rather than
 // turning all fills into identical black shapes.
 const pixels=ctx.getImageData(0,0,c.width,c.height),p=pixels.data;
 for(let i=0;i<p.length;i+=4){const gray=Math.round(.2126*p[i]+.7152*p[i+1]+.0722*p[i+2]);p[i]=p[i+1]=p[i+2]=gray;}
 ctx.putImageData(pixels,0,0);
 return c.toDataURL("image/png");}finally{URL.revokeObjectURL(url);}
}
export async function renderPrintLesson(jsPDF,record){
 need(record?.schema==="rhs-print-ready-v2"&&record.policy==="four-or-eight-a4-v1"&&record.status==="teacher_review_pending","Invalid prepared lesson");
 const doc=new jsPDF({unit:"pt",format:"a4",orientation:"portrait",compress:true});
 const units=[];
 for(const section of record.sections)for(const group of section.groups)units.push(...makeGroup(doc,group,section.role));
 let pages=4,plan=allocate(units,4);if(!plan){pages=8;plan=allocate(units,8);}
 need(plan,"Cannot fit complete prepared lesson in 4/8 pages; content height "+Math.ceil(units.reduce((n,u)=>n+u.height,0))+"pt");
 const svg=[...new Set(record.sections.flatMap(s=>s.groups.flatMap(g=>g.blocks.filter(b=>b.type==="image").map(b=>b.svg))))],images=new Map(await Promise.all(svg.map(async s=>[s,await raster(s)])));
 let start=0;const measured=[];
 for(const [i,end] of plan.ends.entries()){
  if(i)doc.addPage("a4","portrait");const pageUnits=units.slice(start,end),roles=[...new Set(pageUnits.map(u=>u.role))].join(" / ");
  font(doc,10,true);doc.text(clean("COMPUTER SCIENCE  |  OCR "+record.course+"  |  YEAR "+record.yearGroup),left,23);
  doc.text("LESSON "+record.lesson,left+width,23,{align:"right"});
  font(doc,9);doc.text(clean(record.title+"  |  "+record.spec),left,37);
  doc.setDrawColor(rule);doc.line(left,43,left+width,43);
  if(i===0){
   font(doc,11,true);doc.text("Student name:",left,58);
   doc.setDrawColor(ink);doc.setLineWidth(.45);doc.setLineDashPattern([.5,2.6],0);doc.setLineCap(1);doc.line(left+80,59,left+width,59);doc.setLineDashPattern([],0);doc.setLineCap(0);
   font(doc,9);doc.text("Answer in black pen. Review and correct your work in green pen.",left,78);
  }else{
   font(doc,9);doc.text(roles.includes("Review & Improve")?"Review & Improve - check and correct your work.":"Continue working through the lesson.",left,55);
  }
  let y=top+(i===0?firstPageExtra:0);
  for(const [j,unit] of pageUnits.entries()){
   const prefix=unit.first?unit.header:j===0?unit.continuation:[];
   for(const atom of [...prefix,...unit.atoms]){atom.draw(doc,y,images);y+=atom.height;}
   if(unit.first)y+=3;
  }
  need(y<=bottom+.05,"Page overflow");
  doc.setDrawColor(rule);doc.line(left,809,left+width,809);
  font(doc,8);doc.text("RHS Computing  |  Teacher review",left,822);doc.text((i+1)+" / "+pages,left+width,822,{align:"right"});measured.push({page:i+1,role:roles,used:Math.ceil(y-top)});start=end;
 }
 need(doc.getNumberOfPages()===pages&&[4,8].includes(pages),"Wrong PDF page count");
 doc.setProperties({title:record.course+" Lesson "+record.lesson+" - "+record.title,author:"RHS Computing",subject:"Prepared lesson - teacher review"});
 return {pdf:doc.output("blob"),pages,measured};
}
