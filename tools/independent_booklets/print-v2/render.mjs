/* Generic PDF renderer. Input contains only printable primitives and ordered
 * groups. No curriculum tables, lesson adapters, DOM lesson state or subject
 * logic. The same renderer can consume a later H446 prepared record. */
const need=(x,m)=>{if(!x)throw Error(m)};
const ink="#000000",rule="#777777",left=32,width=531,top=72,bottom=768,capacity=bottom-top;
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
 if(block.type==="lines"){need(Number.isInteger(block.count)&&block.count>=0&&block.count<=30,"Invalid response space");return [{height:block.count*16+3,draw:(d,y)=>{d.setDrawColor(rule);d.setLineWidth(.45);for(let i=1;i<=block.count;i++)d.line(left,y+i*16,left+width,y+i*16);}}];}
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
   const h=Math.max(index===0?20:cells.some(c=>c.blank)?26:20,...cells.map(c=>c.lines.length*12.8+8));
   return {height:h,draw:(d,y)=>{let x=left;cells.forEach((c,i)=>{d.setDrawColor(rule);if(index===0){d.setFillColor("#f4f4f4");d.rect(x,y,widths[i],h,"FD");}else d.rect(x,y,widths[i],h);font(d,10.5,index===0);c.lines.forEach((line,j)=>{if(line)d.text(line,x+5,y+13+j*12.8);});if(c.blank&&index!==0)d.line(x+5,y+h-5,x+widths[i]-5,y+h-5);x+=widths[i];});}};
  });
  // Entire short table is atomic; large tables can split only at row boundaries
  // with a repeated header. Current trial tables all fit as complete tables.
  const total=rows.reduce((n,r)=>n+r.height,0);need(total<=capacity-30,"Table needs a separate multi-page representation");
  return [{height:total+4,draw:(d,y)=>{for(const row of rows){row.draw(d,y);y+=row.height;}}}];
 }
 throw Error("Unknown printable component "+block.type);
}
function splitGroup(doc,group,role){
 const headingStyle=role==="Review & Improve"?"subheading":"heading";
 const header=makeAtoms(doc,{type:"text",style:headingStyle,text:group.title}),headHeight=header.reduce((n,a)=>n+a.height,0);
 const body=group.blocks.flatMap(b=>makeAtoms(doc,b));
 const full=[...header,...body];const height=full.reduce((n,a)=>n+a.height,0)+2;
 if(height<=capacity)return [{role,title:group.title,atoms:full,height}];
 // Long group: split only between measured primitives/lines. Continuations
 // explicitly carry the heading so no answers/questions lose their identity.
 const result=[];let part=[...header],used=headHeight;
 for(const atom of body){
  if(used+atom.height+2>capacity){need(part.length>header.length,"Atomic content too tall: "+group.title);result.push({role,title:group.title,atoms:part,height:used+2});part=makeAtoms(doc,{type:"text",style:headingStyle,text:group.title+" (continued)"});used=part.reduce((n,a)=>n+a.height,0);}
  need(used+atom.height+2<=capacity,"Component cannot fit: "+group.title);part.push(atom);used+=atom.height;
 }
 if(part.length)result.push({role,title:group.title,atoms:part,height:used+2});return result;
}
function allocate(units,pages){
 const memo=new Map();
 const solve=(i,p)=>{if(!p)return i===units.length?{cost:0,ends:[]}:null;const key=i+":"+p;if(memo.has(key))return memo.get(key);let best=null,total=0;
  for(let j=i;j<units.length;j++){if(j>i&&((units[j].role==="Review & Improve")!==(units[i].role==="Review & Improve")))break;total+=units[j].height;if(total>capacity+.01)break;if(units.length-j-1<p-1)break;const tail=solve(j+1,p-1);if(!tail)continue;const cost=(capacity-total)**2+tail.cost;if(!best||cost<best.cost)best={cost,ends:[j+1,...tail.ends]};}
  memo.set(key,best);return best;};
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
 const units=[{role:"Recall",title:record.title,atoms:makeAtoms(doc,{type:"text",text:record.title,style:"heading"})}];
 units[0].height=units[0].atoms.reduce((n,a)=>n+a.height,0)+3;
 for(const section of record.sections)for(const group of section.groups)units.push(...splitGroup(doc,group,section.role));
 let pages=4,plan=allocate(units,4);if(!plan){pages=8;plan=allocate(units,8);}
 need(plan,"Cannot fit complete prepared lesson in 4/8 pages; content height "+Math.ceil(units.reduce((n,u)=>n+u.height,0))+"pt");
 const svg=[...new Set(record.sections.flatMap(s=>s.groups.flatMap(g=>g.blocks.filter(b=>b.type==="image").map(b=>b.svg))))],images=new Map(await Promise.all(svg.map(async s=>[s,await raster(s)])));
 let start=0;const measured=[];
 for(const [i,end] of plan.ends.entries()){
  if(i)doc.addPage("a4","portrait");const pageUnits=units.slice(start,end),roles=[...new Set(pageUnits.map(u=>u.role))].join(" / ");
  font(doc,9,true);doc.text(clean("RHS COMPUTING / OCR "+record.course+" / "+record.spec),left,25);doc.text("LESSON "+record.lesson,left+width,25,{align:"right"});
  doc.setDrawColor(rule);doc.line(left,31,left+width,31);font(doc,9,true);doc.text("BLACK PEN",left,44);font(doc,9);doc.text("Answer all questions first.",left+59,44);font(doc,9,true);doc.setTextColor(ink);doc.text("GREEN PEN",left+240,44);font(doc,9);doc.text("Then: tick correct answers; rewrite mistakes.",left+303,44);
  doc.line(left,51,left+width,51);font(doc,8,true);doc.text("TEACHER REVIEW  |  "+roles.toUpperCase(),left,65);
  let y=top;for(const unit of pageUnits){for(const atom of unit.atoms){atom.draw(doc,y,images);y+=atom.height;}y+=unit.height-unit.atoms.reduce((n,a)=>n+a.height,0);}
  need(y<=bottom+.05,"Page overflow");
  const names=["Do Now","I Do","We Do","You Do","Review & Improve"],purpose=["Recall previous learning","Read new knowledge","Practise with guidance","Work independently","Check my understanding"],cw=width/5;
  for(let j=0;j<5;j++){const x=left+cw*j;doc.setDrawColor(rule);doc.setLineWidth(.45);doc.roundedRect(x,777,cw-3,16,3,3,"S");font(doc,8,true);doc.text(names[j],x+(cw-3)/2,788,{align:"center"});font(doc,6.7);doc.text(purpose[j],x+(cw-3)/2,804,{align:"center"});}
  font(doc,8);doc.text((i+1)+" / "+pages,left+width,821,{align:"right"});measured.push({page:i+1,role:roles,used:Math.ceil(y-top)});start=end;
 }
 need(doc.getNumberOfPages()===pages&&[4,8].includes(pages),"Wrong PDF page count");
 doc.setProperties({title:record.course+" Lesson "+record.lesson+" - "+record.title,author:"RHS Computing",subject:"Prepared lesson - teacher review"});
 return {pdf:doc.output("blob"),pages,measured};
}
