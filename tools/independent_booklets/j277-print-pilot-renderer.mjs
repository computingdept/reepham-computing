/* Isolated J277 L155 browser PDF proof. Existing booklet phase/header/footer
 * convention, not a replacement for approved PDFs. No classroom CSS/JS edits.
 * Every physical A4 page is measured before download; 4 first, then 8.
 * Original diagrams are retained at readable size; animation stages become
 * complete text steps plus representative original artwork, not duplicates.
 */
import {representWorkedBlock} from "./print-worked-representations.mjs";
import {chooseBookletLayout} from "./j277-print-pilot-source.mjs";
import {groupModel} from "../../assets/rhs-youdo/exam-feedback-preview.mjs";
import {unannotatedModelMarkup} from "../../assets/rhs-youdo/unannotated-model-answer.mjs";
import {selectBandedResponse,teachingAnnotationMarkup} from "../../assets/rhs-youdo/banded-response-preview.mjs";
export function preparePrintAnnotations(data,rows){
 const annotations={};
 for(const q of data.assessment.questions){
  if(data.paperSnapshot&&q.scheme==="classroom"){annotations[q.id]={kind:"plain",format:"prose",codeLines:0,markers:[]};continue;}
  const r=rows.find(r=>r.rhs_question_id===q.id);
  if(!r||r.model_student_answer!==q.model||Number(r.marks)!==q.marks||r.rhs_verified_marking_rule!==q.rule)throw Error("Assessment identity changed: "+q.id);
  if(q.scheme==="point"){
   const m=groupModel(r,q.annotation);
   annotations[q.id]={kind:"point",format:m.format,codeLines:m.format==="code"?q.model.split("\n").length:m.format==="mixed"?q.annotation.code_lines:0,markers:m.groups.filter(g=>g.credited).map(g=>({pos:g.tickPos,kind:"tick"}))};
  }else if(q.scheme==="banded"){
   selectBandedResponse(r,q.annotation);
   const scaffold=teachingAnnotationMarkup(r,q.annotation);
   const labels={P:"P",Example:"Ex",Explain:"E"};
   if(scaffold.active&&q.annotation.teaching_annotations.kind!=="PEE")throw Error("Unreconciled teaching scaffold");
   annotations[q.id]={kind:"banded",markers:scaffold.active?q.annotation.teaching_annotations.labels.map(([key,anchor])=>({pos:q.model.indexOf(anchor),kind:"label",label:labels[key]})):[]};
   if(annotations[q.id].markers.some(m=>m.pos<0||!m.label))throw Error("Unreconciled print teaching anchor");
  }else if(q.scheme==="plain"){
   const markup=unannotatedModelMarkup(r);
   annotations[q.id]={kind:"plain",format:markup.includes("<pre")?"code":"prose",codeLines:markup.includes("<pre")?q.model.split("\n").length:0,markers:[]};
  }else throw Error("Unreconciled assessment scheme");
 }
 return annotations;
}
export function studentPrintTip(tip){
 if(!tip)return null;
 const wording=new Map([
  ["Responses sometimes focused on customers instead of developers.","Focus on the developers' benefits, not the customers' benefits."],
  ["Customisation was commonly understood.","Explain how the customer can customise the software to meet their needs."],
  ["Some compared licences but left out a definite recommendation.","Finish with a clear recommendation and explain why it suits the developer."],
  ["Some named a keylogger (already covered by spyware) or described prevention instead of the threat.","Choose a threat not already listed. Describe how it works, not how to prevent it."]
 ]);
 return {...tip,text:tip.text.map(t=>wording.get(t)||t)};
}
const ink="#1a3d45",muted="#506267",rule="#b8c9ca",blue="#e6f1f7",green="#21613f";
const left=34,width=527,top=78,bottom=792;
const artworkMin=(exam,batch)=>batch?9:exam?9.5:11.5;
class Overflow extends Error {}
function clean(v){
 const s=String(v??"").replace(/\r/g,"").replace(/\t/g,"    ").replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[–—−]/g,"-").replace(/…/g,"...").replace(/\u00a0/g," ").replace(/→/g," -> ").replace(/↔/g," <-> ").replace(/ⁿ/g,"^n").replace(/⁰/g,"^0").replace(/¹/g,"^1").replace(/⁴/g,"^4").replace(/⁵/g,"^5").replace(/⁶/g,"^6").replace(/⁷/g,"^7").replace(/⁸/g,"^8").replace(/⁹/g,"^9").replace(/([₀₁₂₃₄₅₆₇₈₉]+)/g,m=>"_"+[...m].map(x=>"0123456789"["₀₁₂₃₄₅₆₇₈₉".indexOf(x)]).join("")).replace(/≥/g,">=").replace(/≤/g,"<=").replace(/≠/g,"!=").replace(/♪\s*/g,"").replace(/✓/g,"[tick]").replace(/•/g,"-");
 if(/[^\x0a\x20-\x7e\u00a0-\u00ff]/.test(s))throw Error("Unsupported printable glyph; review required: "+[...new Set([...s].filter(c=>/[^\x0a\x20-\x7e\u00a0-\u00ff]/.test(c)))].map(c=>"U+"+c.codePointAt(0).toString(16)).join(","));
 return s;
}
function geometry(svg,exam=false){
 const m=/\bviewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg);
 if(!m||+m[1]<=0||+m[2]<=0)throw Error("Invalid source artwork dimensions");
 const fonts=exam?[...svg.matchAll(/<text\b([^>]*)>([\s\S]*?)<\/text>/g)].filter(x=>!/^RHS J277\s*[·|]/.test(x[2].replace(/<[^>]+>/g,"").trim())).map(x=>Number(x[1].match(/\bfont-size\s*=\s*"([\d.]+)"/)?.[1]||0)):[...svg.matchAll(/\bfont-size="([\d.]+)"/g)].map(x=>+x[1]);
 if(fonts.some(x=>!x)||(!exam&&!fonts.length))throw Error("Unmeasured artwork font size");
 return {w:+m[1],h:+m[2],font:fonts.length?Math.min(...fonts):Infinity};
}

// Reflow existing SVG text at the actual paper width. Retain its graphic
// geometry and all original wording; teaching-only callouts may relocate
// long labels to a readable key. Assessment figures never use callouts.
// Complex, overlapping or unmeasurable artwork is held, not shrunk blindly.
const paperVariants=new WeakMap();
function paperFigure(asset,target,exam){
 if(typeof document==="undefined"||typeof DOMParser==="undefined")return null;
 let variants=paperVariants.get(asset);
 if(!variants){variants=new Map();paperVariants.set(asset,variants);}
 const key=Math.floor(target*10)/10;
 if(variants.has(key))return variants.get(key);
 let root,result=null;
 try{
  const xml=new DOMParser().parseFromString(asset.svg,"image/svg+xml");
  if(xml.querySelector("parsererror,script,foreignObject,iframe,object,embed,style,image"))return null;
  for(const e of xml.querySelectorAll("*"))for(const at of e.attributes){
   if(/^on/i.test(at.name)||(/(?:^|:)href$/i.test(at.name)&&!at.value.startsWith("#"))||(at.value.includes("url(")&&!/^url\(#[-\w]+\)$/.test(at.value)))return null;
  }
  const vb=xml.documentElement.getAttribute("viewBox")?.trim().split(/[ ,]+/).map(Number);
  if(vb?.length!==4||vb[0]!==0||vb[1]!==0||vb[2]<=0||vb[3]<=0)return null;
  const [,,sw,sh]=vb,min=9;
  root=document.importNode(xml.documentElement,true);
  root.setAttribute("width",sw);root.setAttribute("height",sh);
  const priorStyle=root.getAttribute("style");
  root.style.position="fixed";root.style.left="-100000px";root.style.top="0";root.style.visibility="hidden";
  document.body.appendChild(root);
  const nodes=[...root.querySelectorAll("text")].filter(t=>t.textContent.trim());
  if(!nodes.length||nodes.some(t=>t.children.length||!t.hasAttribute("x")||!t.hasAttribute("y")))return null;
  const bounds=e=>{
   const b=e.getBBox(),m=e.getCTM();
   if(!m)throw Error("Missing artwork transform");
   const points=[[b.x,b.y],[b.x+b.width,b.y],[b.x,b.y+b.height],[b.x+b.width,b.y+b.height]].map(([x,y])=>[m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f]);
   return {x1:Math.min(...points.map(p=>p[0])),y1:Math.min(...points.map(p=>p[1])),x2:Math.max(...points.map(p=>p[0])),y2:Math.max(...points.map(p=>p[1]))};
  };
  const contains=(a,b,pad=0)=>a.x1-pad<=b.x1&&a.y1-pad<=b.y1&&a.x2+pad>=b.x2&&a.y2+pad>=b.y2;
  const intersects=(a,b)=>Math.max(0,Math.min(a.x2,b.x2)-Math.max(a.x1,b.x1))*Math.max(0,Math.min(a.y2,b.y2)-Math.max(a.y1,b.y1));
  const boxes=[...root.querySelectorAll("rect")].filter(e=>!e.closest("defs")).map(bounds);
  const records=nodes.map(node=>{
   const m=node.getCTM(),font=parseFloat(getComputedStyle(node).fontSize),scale=Math.min(Math.hypot(m.a,m.b),Math.hypot(m.c,m.d));
   if(!font||!scale)throw Error("Unmeasured text");
   const b=bounds(node),box=boxes.filter(r=>contains(r,b)).sort((a,b)=>(a.x2-a.x1)*(a.y2-a.y1)-(b.x2-b.x1)*(b.y2-b.y1))[0];
   return {node,original:node.textContent,font,scale,b,box,small:font*scale*key/sw<min};
  });
  const legend=[];
  for(const item of records){
   const {node,original,font,scale,b,box,small}=item;
   if(!small)continue;
   const adjusted=Math.max(font,(min+.15)*sw/(key*scale));
   node.setAttribute("font-size",String(adjusted));node.style.fontSize=adjusted+"px";
   let now=bounds(node);
   const fits=bb=>contains({x1:0,y1:0,x2:sw,y2:sh},bb,.5)&&(!box||contains(box,bb,1))&&(bb.x2-bb.x1<=b.x2-b.x1+8);
   if(!fits(now)&&!exam&&/[A-Za-z]{3}/.test(original)&&!/\b(?:0|1|[A-F])\b/.test(original)&&original.trim().length>5&&legend.length<12){
    const label="["+String.fromCharCode(65+legend.length)+"]";
    node.textContent=label;now=bounds(node);
    if(fits(now))legend.push(label+" "+original.trim());
    else return null;
   }else if(!fits(now))return null;
  }
  const after=records.map(x=>bounds(x.node));
  for(let i=0;i<after.length;i++)for(let j=i+1;j<after.length;j++){
   if(intersects(after[i],after[j])>intersects(records[i].b,records[j].b)+2)return null;
  }
  // Explicit effective size after layout, including transforms.
  const measured=Math.min(...records.map(({node,scale})=>parseFloat(getComputedStyle(node).fontSize)*scale));
  if(measured*key/sw<min-.001)return null;
  if(priorStyle===null)root.removeAttribute("style");else root.setAttribute("style",priorStyle);
  const svg=new XMLSerializer().serializeToString(root);
  result={...asset,id:asset.id+"-paper-"+key,svg,paperGeometry:{w:sw,h:sh,font:measured},paperWidth:key,legend};
  return result;
 }catch{return null;}finally{root?.remove();variants.set(key,result);}
}

async function raster(svg,exam=false,monochrome=false,verifiedGeometry=null){
 const {w,h}=verifiedGeometry||geometry(svg,exam);
 const xml=new DOMParser().parseFromString(svg,"image/svg+xml");
 if(xml.querySelector("parsererror,script,foreignObject,iframe,object,embed"))throw Error("Unsafe or invalid SVG artwork");
 for(const e of xml.querySelectorAll("*"))for(const attr of e.attributes){
  if(/^on/i.test(attr.name)||(/(?:^|:)href$/i.test(attr.name)&&!attr.value.startsWith("#"))||/url\(\s*['"]?(?!#)/i.test(attr.value)&&attr.value.includes("url(")&&!/^url\(#[-\w]+\)$/.test(attr.value))throw Error("External artwork resource is not permitted");
 }
 xml.documentElement.setAttribute("width",String(w));xml.documentElement.setAttribute("height",String(h));
 const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(xml)],{type:"image/svg+xml;charset=utf-8"}));
 try{
  const image=new Image();await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=()=>reject(Error("Source artwork could not be decoded"));image.src=url;});
  const canvas=document.createElement("canvas");canvas.width=Math.ceil(w*3);canvas.height=Math.ceil(h*3);
  const ctx=canvas.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0,canvas.width,canvas.height);
  if(monochrome){const pixels=ctx.getImageData(0,0,canvas.width,canvas.height);for(let i=0;i<pixels.data.length;i+=4){const v=Math.round(.2126*pixels.data[i]+.7152*pixels.data[i+1]+.0722*pixels.data[i+2]);pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=v;}ctx.putImageData(pixels,0,0);}
  return canvas.toDataURL("image/jpeg",0.96);
 }finally{URL.revokeObjectURL(url);}
}
function writer(doc,pages,data,images,measureOnly,diagnostic=null,dense=false){
 let y=top,page=0,phase="",measured=[],left=34,width=527;const usedImages=new Map();
 const connected=data.lesson==="137"&&!!data.connected137,standard=connected||!!data.batch;
 // Handouts contain the teaching and questions; all student work goes on separate paper.
 const handout=standard;
 const fittedSize=s=>dense&&s>=10?Math.max(10,s-1):s;
 const compactException=data.batch&&dense&&["107","115","118","139","145"].includes(data.lesson);
 const ink=standard?"#000000":"#1a3d45",muted=standard?"#000000":"#506267",rule=standard?"#444444":"#b8c9ca",blue=standard?"#ffffff":"#e6f1f7",green=standard?"#000000":"#21613f";
 const font=(size=12,bold=false,mono=false)=>{doc.setFont(mono?"courier":"helvetica",bold?"bold":"normal");doc.setFontSize(size);doc.setTextColor(connected?"#000000":ink);};
 const pageBottom=standard?bottom:762;
 let allowOverflow=false;
 const room=(height,label)=>{if(!allowOverflow&&y+height>pageBottom+.01)throw new Overflow("Page "+page+" ("+phase+"): "+label+" needs "+Math.ceil(y+height-pageBottom)+" more points");};
 const boxCheck=at=>{doc.setDrawColor(green);doc.setLineWidth(.75);doc.rect(left+width-10,at+2,10,10);};
 const text=(value,{size=data.batch&&(pages===4||compactException)?10.5:12,bold=false,mono=false,indent=0,after=3,check=false}={})=>{
  check=check&&!handout;
  size=fittedSize(size);if(dense)after=Math.min(after,2);
  const s=clean(value),w=width-indent-(check?17:0);
  font(size,bold,mono);
  const lines=s.split("\n").flatMap(line=>{
   if(mono){if(doc.getTextWidth(line)>w+.01)throw new Overflow("Code line too wide");return [line];}
   return line?doc.splitTextToSize(line,w):[""];
  });
  const leading=size*1.22;room(leading*lines.length+after,"text");
  if(check)boxCheck(y);
  for(const line of lines){if(line)doc.text(line,left+indent,y+size);y+=leading;}
  y+=after;
 };
 // Inline markers retain the verified anchor position and reserve their own
 // width. Wrap with the same font metrics for measurement and PDF rendering.
 const rich=(value,{markers=[],boldUntil=0,check=false,after=3,size=data.batch&&(pages===4||compactException)?10.5:12}={})=>{
  check=check&&!handout;
  size=fittedSize(size);if(dense)after=Math.min(after,2);
  const raw=String(value),tokens=[],ordered=markers.slice().sort((a,b)=>a.pos-b.pos);
  const boundaries=[...new Set([0,raw.length,...ordered.map(m=>m.pos),...(boldUntil?[boldUntil]:[])])].sort((a,b)=>a-b);
  for(let j=0;j<boundaries.length-1;j++){
   const start=boundaries[j],end=boundaries[j+1];
   for(const m of ordered.filter(m=>m.pos===start)){font(9,true);tokens.push({...m,w:m.kind==="tick"?12:doc.getTextWidth("["+m.label+"]")+4});}
   const bold=start<boldUntil;
   font(size,bold);
   for(const part of clean(raw.slice(start,end)).match(/\n|[^\S\n]+|[^\s]+/g)||[]){
    tokens.push({kind:part==="\n"?"break":/^\s+$/.test(part)?"space":"word",text:part,bold,w:part==="\n"?0:doc.getTextWidth(part)});
   }
  }
  const max=width-(check?17:0),leading=size*1.22;
  let rows=[[]],used=0;
  for(let i=0;i<tokens.length;i++){
   const t=tokens[i];
   if(t.kind==="break"){rows.push([]);used=0;continue;}
   if(t.kind==="space"&&!used)continue;
   const attached=t.kind==="tick"||t.kind==="label"?tokens[i+1]?.w||0:0;
   if(t.w+attached>max+.01)throw new Overflow("Annotation or word too wide");
   if(used+t.w+attached>max+.01){rows.push([]);used=0;if(t.kind==="space")continue;}
   rows[rows.length-1].push({...t,x:used});used+=t.w;
  }
  room(rows.length*leading+after,"annotated text");
  if(check)boxCheck(y);
  for(const row of rows){
   let run=null;
   const flush=()=>{if(run&&run.text.trim()){font(size,run.bold);doc.text(run.text,left+run.x,y+size);}run=null;};
   for(const t of row){
    const x=left+t.x;
    if(t.kind==="tick"){flush();doc.setDrawColor(green);doc.setLineWidth(1.25);doc.line(x+1,y+7,x+4,y+10);doc.line(x+4,y+10,x+10,y+3);}
    else if(t.kind==="label"){flush();font(9,true);doc.setTextColor(green);doc.text("["+t.label+"]",x,y+size);}
    else if(t.kind==="word"||t.kind==="space"){if(!run||run.bold!==t.bold){flush();run={x:t.x,bold:t.bold,text:""};}run.text+=t.text;}
   }
   flush();y+=leading;
  }
  y+=after;
 };
 const codeLine=(line,ticks=0,check=false)=>{
  check=check&&!handout;
  font(11,false,true);const value=clean(line),reserve=ticks*13+(check?17:0);
  if(doc.getTextWidth(value)>width-reserve-(handout&&ticks?5:0)+.01)throw new Overflow("Code line too wide for verified marks");
  room(13.42,"code line");doc.text(value,left,y+11);
  if(check)boxCheck(y);
  doc.setDrawColor(green);doc.setLineWidth(1.25);
  for(let i=0;i<ticks;i++){const x=handout?left+doc.getTextWidth(value)+5+13*i:left+width-(check?17:0)-13*(i+1);doc.line(x+1,y+7,x+4,y+10);doc.line(x+4,y+10,x+10,y+3);}
  y+=13.42;
 };
 const measureUnit=fn=>{const old=y;y=top;try{fn();return y-top;}finally{y=old;}};
 const nativeTable=(table)=>{
  if(table.title)text(table.title,{size:12,bold:true,after:2});
  if(table.note)text(table.note,{size:11,after:3});
  // Size columns from actual cell content, rather than stretching small
  // tables across the available page. Wrap long prose at normal font size.
  const contentWidths=()=>{
   const rows=[table.columns,...table.rows],n=table.columns.length;
   const pad=12;
   const preferred=Array(n).fill(0),minimum=Array(n).fill(0);
   for(const [ri,cells] of rows.entries()){
    if(cells.length!==n)throw Error("Inconsistent worksheet table columns");
    font(11,ri===0);
    cells.forEach((cell,i)=>{
     const s=/^_{5,}$/.test(cell)?"":clean(cell);
     preferred[i]=Math.max(preferred[i],...s.split("\n").map(t=>doc.getTextWidth(t)+pad),pad+14);
     minimum[i]=Math.max(minimum[i],...s.split(/\s+/).map(t=>doc.getTextWidth(t)+pad),pad+10);
    });
   }
   const sum=a=>a.reduce((x,y)=>x+y,0);
   if(sum(preferred)<=width)return preferred;
   if(sum(minimum)>width+.01)throw new Overflow("Table requires wider readable columns");
   const excess=sum(preferred)-sum(minimum),remaining=width-sum(minimum);
   return minimum.map((v,i)=>v+(preferred[i]-v)*remaining/excess);
  };
  const fitted=handout?contentWidths():null;
  const row=(cells,header=false)=>{
   const widths=fitted||(table.traceWidths?.length===cells.length?table.traceWidths.map(f=>width*f):table.compactTrace&&cells.length===4?[width*.14,width*.17,width*.36,width*.33]:cells.length===2?[width*.55,width*.45]:cells.length===9?[width*.28,...Array(8).fill(width*.09)]:cells.map(()=>width/cells.length));font(11,header);
   const wrapped=cells.map((cell,i)=>doc.splitTextToSize(/^_{5,}$/.test(cell)?"":clean(cell),widths[i]-12));
   const blank=cells.some(cell=>/^_{5,}$/.test(cell));
   const h=Math.max(blank&&!handout?72*10/25.4:(handout||table.compactTrace)?18:22,Math.max(...wrapped.map(v=>v.length))*13.42+((handout||table.compactTrace)?4:10));
   room(h,"worksheet table row");
   let x=left;
   for(let i=0;i<cells.length;i++){
    doc.setDrawColor(rule);if(header){doc.setFillColor(blue);doc.rect(x,y,widths[i],h,"FD");}else doc.rect(x,y,widths[i],h);
    font(11,header);
    wrapped[i].forEach((line,j)=>{if(line)doc.text(line,x+6,y+((handout||table.compactTrace)?11:13)+j*13.42);});
    if(!handout&&/^_{5,}$/.test(cells[i])){if(standard)doc.setLineDashPattern([1,2.4],0);doc.line(x+6,y+h-6,x+widths[i]-6,y+h-6);doc.setLineDashPattern([],0);}
    x+=widths[i];
   }
   y+=h;
  };
  row(table.columns,true);table.rows.forEach(cells=>row(cells));gap(4);
 };
 const workedDiagram=b=>{
  if(width<511)throw new Overflow("Worked diagram requires full-width layout");
  const h=b.type==="hierarchy"?118:b.type==="star"?146:112;
  room(h+4,"worked diagram");
  doc.setDrawColor(ink);doc.setLineWidth(0.9);font(11);
  const label=(s,x,yy)=>doc.text(clean(s),x,yy,{align:"center"});
  const node=(s,x,yy,w=94)=>{doc.setFillColor("#ffffff");doc.roundedRect(x-w/2,yy,w,22,3,3,"FD");label(s,x,yy+15);};
  const mid=left+width/2;
  if(b.type==="hierarchy"){
   node(b.root,mid,y);
   const xs=b.children.map((_,i)=>left+width*(i+1)/(b.children.length+1));
   xs.forEach(x=>{doc.line(mid,y+22,mid,y+34);doc.line(mid,y+34,x,y+34);doc.line(x,y+34,x,y+44);});
   b.children.forEach((v,i)=>node(v,xs[i],y+44));
   if(b.branch){const x=xs[b.branch.parent],children=b.branch.children.map((_,i)=>x+(i-(b.branch.children.length-1)/2)*103);children.forEach(xx=>{doc.line(x,y+66,x,y+78);doc.line(x,y+78,xx,y+78);doc.line(xx,y+78,xx,y+88);});b.branch.children.forEach((v,i)=>node(v,children[i],y+88));}
  }else if(b.type==="star"){
   const positions=[[mid,y+4],[left+width*.15,y+62],[left+width*.85,y+62],[mid,y+120]],center=[mid,y+62];
   if(b.connected)positions.forEach(([x,yy],i)=>{doc.setDrawColor(ink);if(b.failedCable===i+1)doc.setLineDashPattern([3,3],0);doc.line(center[0],center[1]+11,x,yy+11);doc.setLineDashPattern([],0);if(b.failedCable===i+1){const cx=(center[0]+x)/2,cy=(center[1]+yy)/2+11;doc.setDrawColor(standard?"#000000":"#9b1c1c");doc.line(cx-5,cy-5,cx+5,cy+5);doc.line(cx+5,cy-5,cx-5,cy+5);}});
   doc.setDrawColor(ink);node(b.switchFailed?"Switch failed":"Switch",...center);positions.forEach(([x,yy],i)=>node("PC "+(i+1),x,yy,64));
  }else if(b.type==="circuit"){
   // Named logic blocks retain input/output connections and intermediate X.
   // These are schematic functional blocks, not substitute exam gate symbols.
   const x1=left+155,x2=left+350,yy=y+25;
   label("A",left+25,yy-9);label("B",left+25,yy+20);label("C",left+25,yy+62);
   doc.line(left+40,yy-12,x1-47,yy-12);doc.line(x1-47,yy-12,x1-47,yy+5);doc.line(left+40,yy+17,x1-47,yy+17);
   node(b.first,x1,yy);doc.line(x1+47,yy+11,x2-47,yy+11);label("X",(x1+x2)/2,yy+3);
   doc.line(left+40,yy+59,x2-60,yy+59);doc.line(x2-60,yy+59,x2-60,yy+17);doc.line(x2-60,yy+17,x2-47,yy+17);node(b.second,x2,yy);doc.line(x2+47,yy+11,left+width-40,yy+11);label("Q",left+width-23,yy+15);
  }
  y+=h+4;
 };
 const drawingSpace=h=>{if(handout)return;room(h+4,"drawing space");doc.setDrawColor(rule);doc.setLineWidth(.5);doc.rect(left,y,width,h);y+=h+4;};
 const heading=(s)=>{if(standard){room(dense?22:27,"section heading");gap(dense?1:3);text(s,{size:dense?13:14,bold:true,after:2});doc.setDrawColor("#000000");doc.setLineWidth(.5);doc.line(left,y,left+width,y);gap(dense?2:4);return;}room(24,"section heading");doc.setFillColor("#4c92ba");doc.rect(left,y+2,2.5,16,"F");text(s,{size:13,bold:true,indent:9,after:5});};
 const gap=n=>{room(n,"spacing");y+=n;};
 const lines=n=>{if(handout)return;if(standard){const step=72*10/25.4;room(n*step+3,"writing space");doc.setDrawColor("#000000");doc.setLineWidth(.45);doc.setLineDashPattern([1,2.4],0);for(let i=0;i<n;i++){y+=step;doc.line(left,y,left+width,y);}doc.setLineDashPattern([],0);y+=3;return;}room(n*17+3,"writing space");doc.setDrawColor(rule);doc.setLineWidth(.45);for(let i=0;i<n;i++){y+=17;doc.line(left,y,left+width,y);}y+=3;};

 // These four compact vector drawings are the paper equivalents of the
 // approved L127 teaching figures, keyed to their exact source identities.
 // The original labels, values and direction of information flow are retained.
 const cpuPaper=v=>{
  const kind={
   "0410a86250a2f1080c31a58f":["Two versus three complete clock cycles in the same illustrative time interval.","clock",["2 GHz","3 GHz","2 cycles","3 cycles"]],
   "e28e308d7c1779815f6f23a3":["Two cores can execute two independent tasks concurrently; four cores can execute four, where software allows.","cores",["Task A","Task B","Task C","Task D"]],
   "d6b910d3134b4bc93210e7a7":["Fast CPU cache stores frequently used information. A cache hit avoids slower RAM access.","cache",["Core","Cache","RAM"]],
   "5703465a9b159cfc7b826e88":["A washing machine includes a dedicated controller that reads sensors and controls the motor and heater.","washer",["Controller","Motor","Heater"]]
  }[v?.id];
  if(data.lesson!=="127"||!kind||v.label!==kind[0]||!kind[2].every(s=>v.svg.toLowerCase().includes(s.toLowerCase())))return false;
  const start=y,x=left,w=width;
  const put=(s,xx,yy,align="left",bold=false)=>{font(10.5,bold);doc.text(s,xx,yy,{align});};
  const line=(a,b,c,d)=>doc.line(a,b,c,d);
  const arrow=(x1,yy,x2)=>{line(x1,yy,x2,yy);line(x2-4,yy-3,x2,yy);line(x2-4,yy+3,x2,yy);};
  const node=(s,xx,yy,ww,hh=21)=>{doc.rect(xx,yy,ww,hh);put(s,xx+ww/2,yy+14,"center",true);};
  doc.setDrawColor("#000000");doc.setLineWidth(.7);
  if(kind[1]==="clock"){
   room(68,"clock-cycle diagram");
   const sx=x+50,ex=x+w-8,span=ex-sx;
   [2,3].forEach((n,i)=>{const yy=start+20+i*23;put(n+" GHz",x,yy-3,"left",true);for(let k=0;k<n;k++){const a=sx+span*k/n,b=sx+span*(k+.5)/n,c=sx+span*(k+1)/n;line(a,yy,a,yy-12);line(a,yy-12,b,yy-12);line(b,yy-12,b,yy);line(b,yy,c,yy);}});
   line(sx,start+48,ex,start+48);line(sx,start+45,sx,start+51);line(ex,start+45,ex,start+51);put("Same time interval",sx+span/2,start+62,"center");y+=68;
  }else if(kind[1]==="cores"){
   room(72,"core comparison diagram");
   const sx=x+52,cw=Math.min(38,(w-64)/4);
   [2,4].forEach((n,i)=>{const yy=start+3+i*25;put(n+" cores",x,yy+14,"left",true);for(let k=0;k<n;k++)node("Task "+String.fromCharCode(65+k),sx+k*(cw+2),yy,cw,20);});
   put("Concurrent tasks, where software allows",x,start+68);y+=74;
  }else if(kind[1]==="cache"){
   room(55,"cache diagram");
   const nw=(w-36)/3;["Core","Cache","RAM"].forEach((s,i)=>node(s,x+i*(nw+18),start+3,nw));
   for(let i=0;i<2;i++){const a=x+nw+i*(nw+18),b=a+18;arrow(a+2,start+13,b-2);line(a+6,start+10,a+2,start+13);line(a+6,start+16,a+2,start+13);}
   put("Fast cache hit: avoids slower RAM access",x,start+41);y+=55;
  }else{
   room(55,"embedded-system diagram");
   const nw=(w-36)/3;["Sensors","Controller","Motor / heater"].forEach((s,i)=>node(s,x+i*(nw+18),start+3,nw));
   for(let i=0;i<2;i++){const a=x+nw+i*(nw+18);arrow(a+2,start+13,a+16);}
   put("Dedicated controller inside washing machine",x,start+41);y+=55;
  }
  return true;
 };

 const picture=(v,w=width)=>{
  if(!v)throw Error("Missing artwork");
  const exam=v.phase?.startsWith("exam-")||false,g=v.paperGeometry||geometry(v.svg,exam),h=w*g.h/g.w;
  // Worksheet labels use at least 9.5pt; teaching diagrams retain 11.5pt.
  // The decorative source-identification footer is not question data.
  if(g.font*w/g.w<(dense?9.5:artworkMin(exam,data.batch))-.001)throw new Overflow("Artwork text would be too small: "+v.id);
  room(h+5,"diagram");usedImages.set(v.id,v);
  if(measureOnly){doc.setDrawColor(rule);doc.rect(left+(width-w)/2,y,w,h);}
  else{const image=images.get(v.id);if(!image)throw Error("Missing rendered artwork "+v.id);doc.addImage(image,"JPEG",left+(width-w)/2,y,w,h,v.id,"FAST");}
  y+=h+5;
 };
 const pageStart=(role,active)=>{
  left=34;width=527;
  if(page){measured.push({page,phase,used:Math.ceil(y-top),remaining:Math.floor(bottom-y)});if(diagnostic&&page+1===diagnostic.page)doc.addPage([595.28,diagnostic.height||2000],"portrait");else doc.addPage("a4","portrait");}
  page++;phase=role;y=top;
  if(standard){
   font(9,true);doc.text("COMPUTER SCIENCE / YEAR "+(data.yearGroup||"11")+" / OCR J277",left,18);doc.text(clean(data.spec),left+width,18,{align:"right"});
   font(14,true);const title=doc.splitTextToSize(clean(data.lesson+" "+data.title),width);
   if(title.length>2)throw new Overflow("Lesson title exceeds compact header");
   title.forEach((line,i)=>doc.text(line,left,34+i*15));
   let penY=62;
   doc.setDrawColor("#000000");doc.setLineWidth(.5);
   if(page===1){
    const instructionY=34+(title.length-1)*15+17;
    font(10,true);doc.text("Use separate lined paper for all answers.",left,instructionY);
    font(9.5);doc.text("Write your name, subject (Computer Science), lesson number/title and date. Number your answers.",left,instructionY+12);
    penY=instructionY+25;
    y=Math.max(top,penY+16);
   }
   font(9,true);doc.text("BLACK PEN",left,penY);font(9);doc.text("Complete sections 1-8 first.",left+59,penY);
   font(9,true);doc.text("GREEN PEN",left+190,penY);font(9);doc.text("Then check, correct and improve on your paper.",left+250,penY);
   doc.line(left,penY+6,left+width,penY+6);
   font(8);if(!diagnostic||page!==diagnostic.page){doc.text("Reepham High School & College | Computing | Teacher review",left,821);doc.text(page+" / "+pages,left+width,821,{align:"right"});}return;
  }
  font(9,true);doc.text(clean("RHS COMPUTING / OCR J277 / "+data.spec),left,25);doc.text("LESSON "+data.lesson,left+width,25,{align:"right"});
  doc.setDrawColor(rule);doc.setLineWidth(.6);doc.line(left,31,left+width,31);
  font(9,true);doc.text("BLACK PEN",left,44);font(9);doc.text("Answer all questions first.",left+59,44);
  font(9,true);doc.setTextColor(green);doc.text("GREEN PEN",left+240,44);font(9);doc.text("Then: tick correct answers; rewrite mistakes.",left+303,44);
  doc.line(left,51,left+width,51);
  font(8,true);doc.setTextColor(muted);doc.text("TEACHER REVIEW  |  "+role.toUpperCase(),left,65);
  const names=["Do Now","I Do","We Do","You Do","Review & Improve"],purpose=["Recall previous learning","Read new knowledge","Practise with guidance","Work independently","Check my understanding"];
  const cw=width/5;for(let i=0;i<5;i++){const x=left+cw*i;doc.setFillColor(active.includes(i)?"#cbe2ef":blue);doc.roundedRect(x,777,cw-3,16,3,3,"F");font(8,true);doc.text(names[i],x+(cw-3)/2,788,{align:"center"});font(6.7);doc.text(purpose[i],x+(cw-3)/2,804,{align:"center"});}
  font(8);doc.text(page+" / "+pages,left+width,821,{align:"right"});
 };
 const columns=(a,b,ratio=.5)=>{
  const x=left,w=width,ys=y,gutter=14,lw=(w-gutter)*ratio;let endA=ys,endB=ys;
  try{left=x;width=lw;a();endA=y;left=x+lw+gutter;width=w-lw-gutter;y=ys;b();endB=y;}
  finally{left=x;width=w;y=Math.max(endA,endB);}
 };
 // Candidate layouts are measured only on the throwaway measurement PDF.
 // Restore the cursor and used artwork after every candidate.
 const probe=(fn,overflow=false)=>{
  if(!measureOnly)throw Error("Layout probes must not draw on the final PDF");
  const old={y,left,width,artwork:[...usedImages],allowOverflow};
  allowOverflow=overflow;
  try{fn();return y-old.y;}
  catch(e){if(e instanceof Overflow)return {issue:e.message};throw e;}
  finally{y=old.y;left=old.left;width=old.width;allowOverflow=old.allowOverflow;usedImages.clear();for(const [k,v] of old.artwork)usedImages.set(k,v);}
 };
 const diagnosticFinish=()=>{
  measured.push({page,phase,used:Math.ceil(y-top),remaining:Math.floor(bottom-y)});
  measured.artwork=[...usedImages.values()];
  if(!measureOnly){
   for(const m of measured){
    doc.setPage(m.page);
    doc.setDrawColor("#b00020");doc.setTextColor("#b00020");doc.setLineWidth(.65);
    doc.setLineDashPattern([4,3],0);doc.line(20,bottom,575,bottom);doc.setLineDashPattern([],0);
    doc.setFont("helvetica","bold");doc.setFontSize(9);
    const msg=m.remaining<0?"A4 content limit - overflow "+(-m.remaining)+" pt ("+((-m.remaining)*25.4/72).toFixed(1)+" mm)":"A4 content limit - "+m.remaining+" pt unused";
    // The marker sits in the side margin so it never covers lesson text.
    doc.text("DIAGNOSTIC ONLY - NOT FOR STUDENTS",34,10);
    doc.text(msg,20,bottom-5,{angle:90});
   }
  }
  return measured;
 };
 const setOverflow=v=>{allowOverflow=!!v;};
 const finish=()=>{measured.artwork=[...usedImages.values()];measured.push({page,phase,used:Math.ceil(y-top),remaining:Math.floor(bottom-y)});if(page!==pages||doc.getNumberOfPages()!==pages)throw Error("Physical PDF page count mismatch");return measured;};
 return {pageStart,text,rich,heading,gap,lines,picture,finish,codeLine,measureUnit,drawingSpace,nativeTable,workedDiagram,cpuPaper,columns,probe,setOverflow,diagnosticFinish,columnWidth:()=>width,remaining:()=>bottom-y,fillLines:()=>{if(handout)return;const n=Math.max(0,Math.floor((bottom-y-3)/(72*10/25.4)));if(n>0)lines(n);}};
}
function render(doc,pages,d,images,measureOnly,plan=null){
 if(d.lesson==="137"&&d.connected137)return pages===4?renderCompact137(doc,d,measureOnly):renderConnected137(doc,pages,d,measureOnly);
 const w=writer(doc,pages,d,images,measureOnly,plan?.diagnostic||null,!!plan?.dense),{pageStart,text,rich,heading,gap,lines,picture,codeLine,measureUnit,drawingSpace,nativeTable,workedDiagram}=w;
 const img=(phase,stage)=>d.visual.artwork.find(v=>v.phase===phase&&v.stage===stage);
 const originalPicture=(v,preferred=width)=>{
  if(!d.batch)return picture(v,preferred);
  if(!v&&d.paperSnapshot)return;
  if(!v)throw Error("Missing representative teaching artwork");
  if(v.table){nativeTable(v.table);return;}
  if(pages===4&&plan?.grouped&&w.cpuPaper(v))return;
  const exam=v.phase?.startsWith("exam-")||false,available=w.columnWidth();
  let g=null;try{g=geometry(v.svg,exam);}catch(e){if(!(e.message||"").includes("Unmeasured"))throw e;}
  const size=g?Math.max(Math.min(preferred*(plan?.dense?.85:1),available),Math.ceil((plan?.dense?9.5:artworkMin(exam,d.batch))*g.w/g.font)):Infinity;
  if(size<=available){picture(v,size);return;}
  const adapted=paperFigure(v,available,exam);
  if(!adapted)throw new Overflow("Paper diagram requires a different representation: "+v.id);
  picture(adapted,adapted.paperWidth);
  if(adapted.legend.length)text("Diagram key: "+adapted.legend.join("  |  "),{size:11,after:3});
 };
 const workedStep=(step)=>{
   if(step.title)text(step.title,{bold:true,size:11,after:2});
   for(const block of d.batch?(step.printBlocks||step.blocks.flatMap(representWorkedBlock)):step.blocks){
    if(block.type==="text")text(block.text,{after:2});
    else if(block.type==="code")text(block.text,{mono:true,size:11,after:2});
    else if(block.type==="comparison-table"){
     text(block.columns.join(" | "),{bold:true,size:11,after:2});
     for(const row of block.rows)text(row.join(" | "),{size:11,after:1});
    }else if(block.type==="table")nativeTable(block);
    else if(["hierarchy","star","circuit"].includes(block.type))workedDiagram(block);
    else throw Error("Unsupported worked-answer block");
   }
 };
 const workedFinal=m=>{
  if(m.final.value)text("Answer: "+m.final.value,{after:2});
  if(m.final.tests)nativeTable({title:m.final.label||"Expected results",...m.final.tests});
  if(m.canonicalAnswer&&m.canonicalAnswer!==m.final.value)text(m.canonicalAnswer,{after:2});
  if(m.final.note)text(m.final.note,{after:2});
 };
 const workedFrame=frame=>{
    if(!frame.values||typeof frame.values!=="object")throw Error("Unsupported execution frame");
    text((frame.description||"Step")+": "+Object.entries(frame.values).map(([k,v])=>k+"="+v).join(", "),{size:11,after:1});
 };
 // Collapse input/check/output frames only for a recognized validation
 // loop. Preserve all distinct inputs, run boundaries, outcomes and output.
 // Other trace formats fall back to the original full execution.
 const validationTrace=m=>{
  const frames=m.execution||[],rows=[];
  if(!frames.length||frames.length>60||frames.some(f=>!Number.isInteger(f.run)||!f.values||Object.keys(f.values).length!==2||!("rating" in f.values)||!("output" in f.values)))return null;
  const groups=[];
  for(const f of frames){if(groups.at(-1)?.[0].run===f.run)groups.at(-1).push(f);else groups.push([f]);}
  if(new Set(groups.map(g=>g[0].run)).size!==groups.length)return null;
  for(const group of groups){
   let i=0;
   while(i<group.length){
    const input=group[i++],check=group[i++];
    if(!check||input.description!==(i===2?"Read the first rating.":"Read the next rating.")||input.values.rating!==check.values.rating||input.values.output!==""||check.values.output!=="")return null;
    const valid=check.description==="Rating is within the range.";
    if(!valid&&check.description!=="Rating is outside the range.")return null;
    let output="";
    if(valid){
     const end=group[i++];
     if(!end||end.description!=="Display Accepted."||end.values.rating!==input.values.rating||end.values.output!=="Accepted"||i!==group.length)return null;
     output=end.values.output;
    }else if(i===group.length)return null;
    rows.push([String(input.run),String(input.values.rating),valid?"Valid":"Invalid",output]);
   }
  }
  return {columns:["Run","Input","Validation","Output"],rows,compactTrace:true};
 };
 const workedAnswer=m=>{m.steps.forEach(workedStep);workedFinal(m);const trace=d.batch&&pages===4?validationTrace(m):null;if(trace)nativeTable(trace);else (m.execution||[]).forEach(workedFrame);};
 // Compact test-data worksheets are derived from the actual worked-answer
 // tables. Only the input column is shown to students; the remaining cells
 // are blank. Restrict this to known test classification questions.
 const testTable=(q)=>{
  if(!d.batch||q.format!=="worked_answer"||!/classify|test data|test input/i.test(q.question))return null;
  const m=d.worked[q.question_id],blocks=m.steps.flatMap(s=>s.blocks);
  if(!blocks.length||!blocks.every(b=>b.type==="comparison-table"&&b.columns.length===3&&/^input$/i.test(b.columns[0])&&/^test type$/i.test(b.columns[1])&&/^(outcome|expected outcome|expected result)$/i.test(b.columns[2])))return null;
  const rows=blocks.flatMap(b=>b.rows);
  if(!rows.length||!rows.every(row=>row.length===3))return null;
  return {columns:blocks[0].columns,rows,model:m};
 };
 const recallHeader=()=>{
  if(!d.batch){text(d.title,{size:17,bold:true,after:10});text("Name ____________________   Class __________   Date __________",{size:11,after:2});text("Time __________   Teacher __________________________",{size:11,after:8});}
  heading(d.batch?"1  Do Now":"Do Now - Recall");
 };
 const recallQuestion=(i)=>{const q=d.retrieval[i];
   text((i+1)+". "+q.question);
   if(d.batch&&q.question_code)text(q.question_code,{mono:true,size:11,after:3});
   if(q.format==="mcq"){const options=JSON.parse(q.options_json);if(options.length!==4)throw Error("Missing MCQ options");text((d.batch&&pages===4?"Choose: ":"")+options.map((o,j)=>"ABCD"[j]+") "+o).join("     "),{size:11,after:2});if(!(d.batch&&pages===4))lines(1);}
   else if(q.format==="true_false"){text(d.batch?"Choose: True / False":"Circle: True / False",{size:11,after:1});}
   else if(d.batch&&q.format==="worked_answer"){const m=d.worked[q.question_id],blocks=m.steps.flatMap(s=>s.blocks);
    const table=pages===4?testTable(q):null;
    if(table){nativeTable({columns:table.columns,rows:table.rows.map(row=>[row[0],"_____","_____"])});gap(3);return;}
    if(/\bdraw\b/i.test(q.question)&&blocks.some(b=>["simple-diagram","star-topology-grid","logic-circuit-stepper"].includes(b.type)))drawingSpace(126);
    if(blocks.some(b=>b.type==="logic-circuit-stepper"))nativeTable({columns:["A","B","C","X","Q"],rows:Array.from({length:8},(_,i)=>[(i>>2)&1,(i>>1)&1,i&1,"_____","_____"])});
    else{const needed=blocks.reduce((n,b)=>n+(b.type==="code"?b.text.split("\n").length:b.type==="comparison-table"?b.rows.length+1:1),0);lines(Math.max(3,Math.min(16,needed)));}
   }
   else lines(compactFour?(i===3?4:2):(i===3?3:1));
   gap(3);
 };
 const gridRows=items=>{
  // A grid is measured as an indivisible full-width activity. Wide code or
  // diagrams get their own row; no reduction in font or label size.
  if(w.columnWidth()<510)throw new Overflow("Recall grid needs full page width");
  for(let i=0;i<items.length;i+=2){
   if(i+1===items.length){items[i]();continue;}
   // The measurement pass chooses which rows can safely use two columns.
   const key=items[i].gridKey;
   const choices=plan.gridRows||(plan.gridRows={});
   if(measureOnly){const probe=w.probe(()=>w.columns(items[i],items[i+1],.5),true);choices[key]=typeof probe==="number";}
   if(choices[key])w.columns(items[i],items[i+1],.5);else {items[i]();items[i+1]();}
   gap(3);
  }
 };
 const recallGrid=()=>{recallHeader();gridRows(d.retrieval.slice(0,plan?.recallCount||4).flatMap((q,i)=>q.printOmit?[]:[Object.assign(()=>recallQuestion(i),{gridKey:"q"+i})]));};
 const recallObjectives=()=>{heading(d.batch?"2  Learning objectives":"Learning objectives");for(const o of d.objectives)text("- "+o,{after:2});};
 const recallVocabulary=()=>{heading(d.batch?"3  Key Vocabulary":"Key vocabulary");for(const [term,definition] of d.vocabulary)rich(term+": "+definition,{boldUntil:term.length+1,after:3});};
 const recall=()=>{recallHeader();d.retrieval.forEach((_,i)=>recallQuestion(i));recallObjectives();recallVocabulary();};
 const compact=d.lesson==="137",compactFour=compact&&pages===4;
 const compactLearn=()=>{
  heading("New Learning");
  for(let i=0;i<d.knowledge.length;i++){
   const [title,body]=d.knowledge[i],v=d.visual.flows[i];
   rich(title+": "+body,{boldUntil:title.length+1,after:2});
   if(i===1)picture(img("new-learning",i+1),360);
   else text(v.parts.join(" -> "),{size:11,bold:true,after:3});
   if(i===3)text(v.detail,{size:11,after:3});
  }
 };
 const learn=(start,end)=>{for(let i=start;i<end;i++){const [title,body]=d.knowledge[i];if(d.batch){text(title,{bold:true,size:12,after:2});}else heading(title);text(body);const v=img("new-learning",i+1);if(plan?.lean&&i>0&&v?.label&&!/logic|gate|topology|circuit/i.test(title)){if(!/^NEW LEARNING\s*[·|]/i.test(v.label))text(v.label,{size:11,after:2});}else originalPicture(v,d.batch?(pages===4&&plan?.grouped?0:300):width);gap(plan?.lean?2:6);}};
 const model=(compactMode=false)=>{
  const i=d.examples.i_do,g=d.examples.we_do;
  heading("I Do - worked example");text(i.prompt,{bold:true});
  i.steps.forEach((step,n)=>text((n+1)+". "+step.text,{after:2}));
  if(!compactMode)originalPicture(img("i-do",d.batch?i.steps.length:4),420);
  heading("We Do - guided practice");text(g.prompt,{bold:true});text("Start here: "+g.steps[0].text,{after:2});
  if(!compactMode)originalPicture(img("we-do",1),420);lines(compactFour?4:3);
  
 };
 const coding=()=>{heading(d.batch?"7  You Do - Code First":"You Do - Code First");const tasks=d.batch&&d.assessment.code.paired_tasks?.length?d.assessment.code.paired_tasks:[d.assessment.code];for(const t of tasks){if(t.label)text(t.label,{bold:true,size:11});text(t.task,{bold:true});text(t.starter,{mono:true,size:11,after:6});const replacementOnly=pages===4&&plan?.grouped&&t.starter.split("\n").length===t.model.split("\n").length&&t.starter.split("\n").filter((s,i)=>s!==t.model.split("\n")[i]).length===1&&t.starter.includes("...");const prediction=d.batch&&pages===4&&t.starter===t.model&&/^Predict (?:the )?(?:final value|output)/i.test(t.task)&&!t.expected.includes("\n");lines(prediction?1:replacementOnly?2:compactFour?6:Math.max(4,t.model.split("\n").length));}};
 // Reviewed CPU worksheets: the central prompt/model already includes
 // every assessed entry. Never duplicate them as screenshots in paper.
 const redundantCPUFigure=(q,kind)=>{
  if(!d.batch||pages!==4||!plan?.grouped)return false;
  const rules={
   "RHS-J277-007":{prompt:"Complete four missing entries in this table: (a) ___ stores the address of the next instruction; (b) the role of the Control Unit is ___; (c) ___ stores the address of a location in main memory; (d) ___ performs arithmetic and logical operations. [4]",model:"(a) Program Counter (PC)\n(b) Controls the CPU's operations and decodes instructions.\n(c) Memory Address Register (MAR)\n(d) Arithmetic Logic Unit (ALU)",question:["(a) Address of the next instruction","(b) Role of the Control Unit","(c) Address of a main-memory location","(d) Arithmetic and logic operations"],answer:["PC","Coordinates or decodes instructions","MAR","ALU"]},
   "RHS-J277-138":{prompt:"Name two registers used in the fetch-execute cycle and describe the purpose of each. [4]",model:"Program Counter (PC): stores the address of the next instruction to fetch.\nMemory Address Register (MAR): stores the address of the memory location being accessed.",question:["Register 1 and purpose","Register 2 and purpose"],answer:["PC — stores the next instruction address","MAR — stores the memory address"]},
   "RHS-J277-196":{prompt:"Name two different registers and state what each does. [2]",model:"Program Counter (PC): stores the address of the next instruction to fetch.\nMemory Data Register (MDR): stores data being transferred to or from memory.",question:["Register 1 + role","Register 2 + role"],answer:["PC — next instruction address","MDR — data being transferred"]}
  };
  const rule=rules[q.id],asset=q[kind+"Figure"];
  if(!rule||!asset||!q.prompt.trim().endsWith(rule.prompt)||q.model.trim()!==rule.model)return false;
  const labels=[...new DOMParser().parseFromString(asset.svg,"image/svg+xml").querySelectorAll("text")].map(n=>[...n.childNodes].map(x=>x.textContent).join(" ").replace(/\s+/g," ").trim());
  if(!rule.question.every(x=>labels.includes(x)))return false;
  if(kind==="answer")return rule.answer.every(x=>labels.includes(x));
  return labels.every(x=>!rule.answer.includes(x));
 };
 const questions=(start,end)=>{for(let i=start;i<end;i++){const q=d.assessment.questions[i];if(d.batch)text("Exam question "+(i+1)+(q.marks?" - "+q.marks+" marks":""),{bold:true,size:12});else heading("Exam question "+(i+1)+" - "+q.marks+" marks");text(q.prompt);
  if(q.questionFigure&&!redundantCPUFigure(q,"question"))originalPicture(q.questionFigure,400);
  if(d.batch&&q.answerFigure&&!q.questionFigure&&/\bdraw\b/i.test(q.prompt))drawingSpace(150);
  else lines(compactFour?8:q.marks===8?15:d.batch?(pages===4&&plan?.grouped?Math.max(2,q.marks):q.questionFigure?.answerSpace?Math.max(2,q.marks):Math.max(3,q.marks+2)):q.marks===4?6:4);
  gap(4);}};
 const summary=()=>{if(d.batch){heading("8  Exit Ticket");text(d.exitCheck.statement+" (True / False)");text("Explain your answer.",{size:11});lines(2);return;}heading(d.exit.learnedHeading);for(const s of d.exit.learned)text("- "+s,{after:2});if(d.exit.next){heading(d.exit.nextHeading);text(d.exit.next.title,{bold:true});if(d.exit.next.detail)text(d.exit.next.detail);}};
 const recallAnswers=()=>{
  heading("Do Now - check your answers");text(d.batch?"Tick correct answers on your paper.":"Tick each box when your answer is correct.",{size:11,after:4});
  for(const [i,q] of d.retrieval.entries()){
   if(q.format==="worked_answer"){
    if(d.batch){text((i+1)+". Worked answer",{bold:true,check:true});workedAnswer(d.worked[q.question_id]);continue;}
    const m=d.visual.runtime.worked;
    if(compact){
     text((i+1)+". "+m.steps[0].blocks[1].text,{check:true});
     text(m.steps[1].blocks[1].text);text(m.final.note);
    }else{text((i+1)+". "+m.steps[0].blocks[0].text,{check:true});text(m.steps[1].blocks[0].text,{mono:true,size:11,after:2});text(m.final.note);}
   }
   else{text((i+1)+". "+q.answer+(q.explanation&&q.explanation!==q.answer?" - "+q.explanation:""),{check:true});}
  }
  heading("We Do - check your answer");d.examples.we_do.steps.forEach((s,i)=>text((i+1)+". "+s.text,{after:1,check:i===0}));if(!d.batch&&(!compact||pages===8))picture(img("we-do",4),404);
  heading("Code First - model");text(d.assessment.code.model,{mono:true,size:11});text("Output: "+d.assessment.code.expected,{after:2,check:true});
 };
 const examAnswers=(start,end)=>{
  for(let i=start;i<end;i++){
   const q=d.assessment.questions[i],a=d.annotations?.[q.id];
   if(!a)throw Error("Missing verified print annotation: "+q.id);
   if(d.batch&&pages===4&&plan?.grouped)text("Exam question "+(i+1)+" - model answer",{bold:true,size:11.5,after:2});else heading("Exam question "+(i+1)+" - model answer");
   if(a.kind==="banded"&&a.markers.length)text("Writing scaffold: [P] Point   [Ex] Example   [E] Explain (not marks)",{size:10,after:4});
   if(a.codeLines){
    let offset=0;
    for(const [index,line] of q.model.split("\n").entries()){
     const markers=a.markers.filter(m=>m.pos>=offset&&m.pos<offset+line.length).map(m=>({...m,pos:m.pos-offset}));
     if(index<a.codeLines)codeLine(line,markers.length,index===0);
     else rich(line,{markers,after:1});
     offset+=line.length+1;
    }
    gap(4);
   }else rich(q.model,{markers:a.markers,check:true,after:4});
   if(q.answerFigure&&!redundantCPUFigure(q,"answer"))originalPicture(q.answerFigure,400);
   // Retain verified marking rules; omit only exact duplicate model text.
   if(!plan?.exceptionAnswers&&q.rule.trim()&&q.rule.trim()!==q.model.trim())rich("Mark scheme: "+q.rule,{boldUntil:"Mark scheme:".length,size:11,after:5});
   const tip=plan?.omitTips?null:studentPrintTip(d.tips?.[q.id]);
   if(tip){for(const t of tip.text)rich("Exam tip: "+t,{boldUntil:"Exam tip:".length,size:11,after:2});if(tip.mistake)rich("Watch out: "+tip.mistake,{boldUntil:"Watch out:".length,size:11,after:3});}
   if(plan?.continuous&&!plan?.dense)gap(3);
  }
 };
 let paperReview=false;
 const reattempt=(extended)=>{
  if(d.batch){heading("10  Review & Improve - GREEN PEN");text("Choose one answer to improve, even if it is already correct. Write its question number and improve it on your paper. Add detail, specialist vocabulary, reasoning or an example.",{size:11,after:2});return;}
  heading("Try the question again");text("Choose a question you got wrong (or the hardest). Copy the full question, then write a fresh answer in green pen.",{size:11,after:2});text("Question:",{size:11,bold:true,after:0});lines(extended?3:2);text("New answer:",{size:11,bold:true,after:0});lines(extended?7:compactFour?6:4);
 };
 if(d.batch){
  // Atomic content units preserve all questions, answers and essential source
  // artwork. Find a complete partition of exactly 4 or 8 pages, without
  // mixing the independent-question and answer sections.
  const compact=!!plan?.compact;
  const teachingExample=v=>{
   if(d.paperSnapshot&&!v)return;
   if(pages===4&&plan?.grouped&&d.lesson==="127"&&v?.id==="32642f2662a7839dd2c4e0d0"&&v.svg.includes("2 GHz")&&v.svg.includes("3 GHz")&&v.svg.includes("2 cores")&&v.svg.includes("4 cores")){nativeTable({columns:["","CPU A","CPU B"],rows:[["Clock","2 GHz","3 GHz"],["Cores","2","4"]]});return;}
   if(pages===4&&plan?.grouped&&d.lesson==="127"&&v?.id==="843145b23d2a55c95eae24e9"&&v.label==="Washing machine with a dedicated controller"){text("Use the washing-machine diagram on page 2. Think about the built-in controller, sensors and motor/heater.",{size:11.5,after:3});return;}
   if(!compact){originalPicture(v,300);return;}
   // Only non-assessment representative staged illustrations. Preserve the
   // actual authored accessible label and all visible source text; classroom
   // diagrams themselves remain unchanged. New Learning retains its SVGs.
   const labels=[...v.svg.matchAll(/<text\b[^>]*>([\s\S]*?)<\/text>/g)].map(m=>m[1].replace(/<[^>]*>/g,"").replace(/&(?:amp|lt|gt|quot|#39);/g,x=>({"&amp;":"&","&lt;":"<","&gt;":">","&quot;":'"',"&#39;":"'"}[x])).trim()).filter(Boolean);
   if(!v.label||!labels.length)throw Error("Representative visual lacks source text");
   text(v.label,{size:11,bold:true,after:2});
   text([...new Set(labels)].join(" | "),{size:11,after:4});
  };
  const codeSnapshots=example=>{
   const normalized=s=>s.split("\n").map(l=>l.trimEnd()).join("\n").trim();
   const codes=[...new Set(example.steps.map(stage=>stage.code))];
   return codes.filter((code,i)=>!codes.slice(i+1).some(later=>normalized(later).startsWith(normalized(code)))).map(code=>({code,stage:example.steps.findIndex(s=>s.code===code)+1}));
  };
  // A persistent-code animation may append a different execution comment
  // to identical code at every step. Recognize and reconcile the trace
  // against the actual authored arithmetic, without altering source code.
  const accumulatorTrace=example=>{
   const steps=example.steps,trace=[],other=[];
   const normalize=s=>s.split("\n").map(line=>line.trimEnd()).join("\n").trim();
   const final=normalize(steps.at(-1).code);
   const finalCode=final.replace(/\n\/\/ Output: -?\d+$/,"");
   let base=null,previous=null,started=false,ended=false;
   for(const step of steps){
    const code=normalize(step.code);
    const note=/\n\/\/ i = (-?\d+), total = (-?\d+)$/.exec(code);
    if(!note){
     if(started)ended=true;
     if(!finalCode.startsWith(code)&&code!==final)return null;
     other.push({step,after:started});
     continue;
    }
    if(ended||step.output||step.outputSvg)return null;
    started=true;
    const calc=/^Iteration \d+: values\[(-?\d+)\] is (-?\d+)\. (-?\d+) \+ (-?\d+) = (-?\d+)\.$/.exec(step.text.trim());
    if(!calc)return null;
    const [,i,value,before,added,after]=calc.map((s,j)=>j?Number(s):s);
    const source=code.slice(0,note.index);
    if(i!==Number(note[1])||after!==Number(note[2])||value!==added||before+value!==after||(previous&&(i!==previous[0]+1||before!==previous[3]))||(base!==null&&base!==source)||!finalCode.startsWith(source+"\n"))return null;
    base=source;previous=[i,value,before,after];trace.push(previous.map(String));
   }
   if(trace.length<2||!other.some(x=>x.after)||!/^\/\/ Output: -?\d+$/.test(final.split("\n").at(-1))||Number(final.split("\n").at(-1).split(": ")[1])!==previous[3])return null;
   return {code:finalCode,rows:trace,before:other.filter(x=>!x.after).map(x=>x.step),after:other.filter(x=>x.after).map(x=>x.step)};
  };
  const printCodeModel=(example,showStarter)=>{
   if(plan?.lean){
    example.steps.forEach((step,i)=>text((i+1)+". "+step.text,{after:1}));
    const final=example.steps.at(-1);if(final?.code){text("Completed code",{bold:true,size:11,after:1});text(final.code,{mono:true,size:11,after:2});}
    const outputs=[...new Set(example.steps.map(s=>s.output?.label).filter(Boolean))];if(outputs.length)text(outputs.at(-1),{size:11,after:2});
    return;
   }
   const trace=pages===4&&plan?.grouped?accumulatorTrace(example):null;
   if(trace){
    for(const step of trace.before)text(step.text,{after:2});
    text("Completed code",{bold:true,size:11,after:2});
    text(trace.code,{mono:true,size:11,after:4});
    nativeTable({columns:["Index","Value","Total before","Total after"],rows:trace.rows,compactTrace:true,traceWidths:[.17,.18,.325,.325]});
    for(const step of trace.after)text(step.text,{after:2});
    for(const step of example.steps)if(step.output)text(step.output.label,{size:11,after:2});
    return;
   }
   if(showStarter&&example.showStarter&&example.starter)text(example.starter,{mono:true,size:11,after:4});
   example.steps.forEach((step,i)=>text((i+1)+". "+step.text,{after:2}));
   for(const snapshot of codeSnapshots(example)){
    text("Code at step "+snapshot.stage,{bold:true,size:11,after:2});
    text(snapshot.code,{mono:true,size:11,after:4});
   }
   for(const step of example.steps)if(step.output)text(step.output.label,{size:11,after:2});
  };
  const examIndices=d.assessment.questions.map((_,i)=>i).filter(i=>!plan?.examIndices||plan.examIndices.includes(i));
  const groups=[
   {role:"Recall",active:[0],units:plan?.continuous?[recallGrid,recallObjectives,recallVocabulary]:pages===4?[recall]:[()=>{recallHeader();recallQuestion(0);},...d.retrieval.slice(1).map((_,i)=>()=>{heading("Do Now - question "+(i+2));recallQuestion(i+1);}),recallObjectives,recallVocabulary]},
   {role:"Learn and guided practice",active:[1,2],units:[
    ...d.knowledge.flatMap((_,i)=>{
     const m=d.learningCode?.[i+1];
     // Only split at a selected page boundary, not arbitrarily inside a
     // teaching stage. Preserve the source explanation and entire diagram.
     const learning=plan?.splitStage===i+1?[
      ()=>{if(i===0)heading("4  New Learning");const [title,body]=d.knowledge[i];text(title,{bold:true,size:12,after:2});text(body);},
      ()=>{text(d.knowledge[i][0]+" - diagram (continued)",{bold:true,size:11,after:2});originalPicture(img("new-learning",i+1),0);gap(6);}
     ]:[()=>{if(i===0)heading("4  New Learning");learn(i,i+1);}];
     if(!m)return learning;
     return [...learning,()=>{
      heading(d.knowledge[i][0]+" - code");
      text(m.code,{mono:true,size:11,after:4});
      for(const frame of m.execution)text(frame.description+": "+Object.entries(frame.values).map(([k,v])=>k+"="+v).join(", "),{size:11,after:1});
     }];
    }),
    ()=>{
     const i=d.examples.i_do;heading("5  I Do - worked example");text(i.prompt,{bold:true});
     if(i.coding){printCodeModel(i,true);return;}
     i.steps.forEach((step,n)=>text((n+1)+". "+step.text,{after:2}));
     const visual=img("i-do",i.steps.length);
     // The completed model method remains written in full. Its representative
     // diagram stays when it fits; compact mode includes the original labels
     // rather than shrinking an otherwise illegible teaching illustration.
     teachingExample(visual);
    },
    ()=>{
     const g=d.examples.we_do;heading("6  We Do - guided practice");text(g.prompt,{bold:true});
     if(g.coding){
      if(g.context)originalPicture(g.context,300);
      if(g.initialPrompt)text(g.initialPrompt.title+": "+g.initialPrompt.explanation,{after:2});
      if(g.showStarter&&g.starter)text(g.starter,{mono:true,size:11,after:3});
      lines(Math.max(4,g.steps.at(-1).code.split("\n").length));
     }else{text("Start here: "+g.steps[0].text,{after:2});teachingExample(img("we-do",1));lines(4);}
     
    }
   ]},
   {role:"Independent practice",active:[3],units:[coding,...examIndices.map(i=>()=>questions(i,i+1)),summary]},
   {role:"Review & Improve",active:[4],units:[
    ...(plan?.continuous?[()=>{
     heading("9  Model Answers - GREEN PEN");
     text("Do Now - check your answers",{bold:true,size:12});
     text("Tick correct answers on your paper.",{size:11,after:4});
     gridRows(d.retrieval.slice(0,plan?.recallCount||4).flatMap((q,i)=>q.printOmit?[]:[Object.assign(()=>{
      if(q.format!=="worked_answer"){text((i+1)+". "+q.answer+(q.explanation&&q.explanation!==q.answer?" - "+q.explanation:""));return;}
      text((i+1)+". Worked answer",{bold:true,after:2});
      const m=d.worked[q.question_id],table=testTable(q);
      if(table){nativeTable({columns:table.columns,rows:table.rows});if(m.final.note)text(m.final.note,{size:11,after:2});}
      else workedAnswer(m);
     },{gridKey:"a"+i})]));
    }]:[
    ...d.retrieval.flatMap((q,i)=>{
     const lead=()=>{if(i===0){if(plan?.continuous||!(pages===4&&plan?.grouped))heading("9  Model Answers - GREEN PEN");text("Do Now - check your answers",{bold:true,size:12});text(d.batch?"Tick correct answers on your paper.":"Tick each box when your answer is correct.",{size:11,after:4});}else if(!(pages===4&&plan?.grouped))heading("Do Now - answer "+(i+1));};
     if(q.format!=="worked_answer")return [()=>{lead();text((i+1)+". "+q.answer+(q.explanation&&q.explanation!==q.answer?" - "+q.explanation:""),{check:true});}];
     const m=d.worked[q.question_id];
     if(pages===4&&(!plan?.continuous||testTable(q)||validationTrace(m)))return [()=>{lead();text((i+1)+". Worked answer",{bold:true,check:true});const table=plan?.grouped?testTable(q):null;if(table){nativeTable({columns:table.columns,rows:table.rows});if(m.final.note)text(m.final.note,{size:11,after:2});}else workedAnswer(m);}];
     const units=m.steps.map((step,j)=>()=>{if(j===0){lead();text((i+1)+". Worked answer",{bold:true,check:true});}else text("Do Now "+(i+1)+" - continued",{bold:true,size:10,after:2});workedStep(step);if(j===m.steps.length-1)workedFinal(m);});
     const frames=m.execution||[];
     for(let j=0;j<frames.length;j+=5){const start=j;units.push(()=>{heading("Do Now "+(i+1)+" - execution trace");frames.slice(start,start+5).forEach(workedFrame);});}
     return units;
    })
    ]),
    ()=>{heading("We Do - check your answer");if(d.examples.we_do.coding)printCodeModel(d.examples.we_do,false);else if(plan?.exceptionAnswers)text(d.examples.we_do.steps.at(-1).text,{after:1});else d.examples.we_do.steps.forEach((s,i)=>text((i+1)+". "+s.text,{after:1,check:i===0}));},
    ()=>{heading("Code First - model");for(const t of d.assessment.code.paired_tasks?.length?d.assessment.code.paired_tasks:[d.assessment.code]){if(t.label)text(t.label,{bold:true,size:11});const starter=t.starter.split("\n"),model=t.model.split("\n");const changes=model.flatMap((line,i)=>line!==starter[i]?[{line,i}]:[]);if(plan?.exceptionAnswers&&starter.length===model.length&&changes.length===1)text("Line "+(changes[0].i+1)+": "+changes[0].line,{mono:true,size:11});else text(t.model,{mono:true,size:11});text("Output: "+t.expected,{after:2,check:true});}},
    ...examIndices.map(i=>()=>examAnswers(i,i+1)),
    ()=>{text("Exit Ticket: "+(d.exitCheck.answer?"True":"False")+". Check your explanation against the learning and model answers.",{bold:true,size:11});},
    ()=>reattempt(pages===8)
   ]}
  ];
  if((pages===4||plan?.exceptionEight)&&plan?.continuous){
   // Handout flow: no fixed phase-to-page mapping. Compute the best ordered
   // partition of the complete activity stream into exactly four pages.
   // Measure each unit once per width; a band is either full-width or two
   // consecutive columns. Never put questions and answers in the same band.
   const units=groups.flatMap((g,gi)=>g.units.map(fn=>({gi,fn})));
   const n=units.length,run=(start,end)=>()=>{for(let i=start;i<end;i++)units[i].fn();};
   const drawBand=([start,mid,end,ratio])=>mid===end?run(start,end)():w.columns(run(start,mid),run(mid,end),ratio);
   const ratios=[.35,.4,.45,.5,.55,.6,.65];
   const role=(start,end)=>[...new Set(units.slice(start,end).map(u=>groups[u.gi].role))].join(" / ");
   const active=(start,end)=>[...new Set(units.slice(start,end).flatMap(u=>groups[u.gi].active))];
   let layout=plan.flowPages;
   if(measureOnly){
    pageStart("Independent Learning Handout",[0]);
    const capacities=[w.remaining(),...Array(pages-1).fill(bottom-top)];
    const full=units.map(u=>w.probe(u.fn,true));
    const side=Object.fromEntries(ratios.map(r=>[r,units.map(u=>w.probe(()=>w.columns(u.fn,()=>{},r),true))]));
    const sum=(values,start,end)=>{let h=0;for(let i=start;i<end;i++){if(typeof values[i]!=="number")return Infinity;h+=values[i];}return h;};
    // The last unit is Review & Improve: always full-width.
    // Try full-width throughout, then equal columns, then flexible widths.
    // Within each tier prefer fewer column bands and fewer columned units.
    const pairable=(start,end)=>end<n&&(units[start].gi===3)===(units[end-1].gi===3);
    let result=null,shortest=Infinity;
    for(const allowed of [[],[.5],ratios]){
     const paired=Array.from({length:n},()=>Array(n+1).fill(null));
     for(let start=0;start<n;start++)for(let end=start+2;end<=n;end++){
      if(!pairable(start,end))continue;
      for(let mid=start+1;mid<end;mid++)for(const r of allowed){
       const height=Math.max(sum(side[r],start,mid),sum(side[Number((1-r).toFixed(2))],mid,end));
       if(!Number.isFinite(height))continue;
       const entry={height,band:[start,mid,end,r],penalty:25+(end-start)*4+(r===.5?0:15)};
       const previous=paired[start][end];
       if(!previous||height<previous.height)paired[start][end]=entry;
      }
     }
     // Compact fallback, only used if simpler full-width or one-band pages
     // cannot fit. Every band retains complete ordered activity units.
     const ranges=Array.from({length:n},()=>Array(n+1).fill(null));
     for(let start=0;start<n;start++){
      ranges[start][start]={height:0,bands:[],penalty:0};
      for(let end=start+1;end<=n;end++)for(let mid=start;mid<end;mid++){
       const a=ranges[start][mid];if(!a)continue;
       const options=[{height:sum(full,mid,end),band:[mid,end,end,1],penalty:0},paired[mid][end]].filter(Boolean);
       for(const b of options){
        const height=a.height+b.height,penalty=a.penalty+b.penalty;
        if(!Number.isFinite(height))continue;
        const old=ranges[start][end];
        if(!old||height<old.height-.001||(Math.abs(height-old.height)<.001&&penalty<old.penalty))ranges[start][end]={height,bands:[...a.bands,b.band],penalty};
       }
      }
     }
     shortest=Math.min(shortest,ranges[0][n]?.height??Infinity);
     const pageChoice=(start,end,capacity)=>{
      let best=null;
      const consider=entry=>{
       if(!entry||entry.height>capacity+.001||!Number.isFinite(entry.height))return;
       // Readability cost dominates small differences in white space.
       const cost=entry.penalty*10000+(capacity-entry.height)**2/10000;
       if(!best||cost<best.cost)best={...entry,cost};
      };
      consider({height:sum(full,start,end),bands:[[start,end,end,1]],penalty:0});
      if(best)return best;
      for(let lo=start;lo<end;lo++)for(let hi=lo+2;hi<=end;hi++){
       const p=paired[lo][hi];if(!p)continue;
       const before=sum(full,start,lo),after=sum(full,hi,end);
       consider({height:before+p.height+after,penalty:p.penalty,bands:[...(lo>start?[[start,lo,lo,1]]:[]),p.band,...(hi<end?[[hi,end,end,1]]:[])]});
      }
      const compactRange=ranges[start][end];
      if(compactRange)consider({...compactRange,penalty:compactRange.penalty+20});
      return best;
     };
     const memo=new Map();
     const solve=(start,p)=>{
      if(p===pages)return start===n?{cost:0,layout:[]}:null;
      const key=start+":"+p;if(memo.has(key))return memo.get(key);
      let best=null;
      for(let end=start+1;end<=n-(pages-p-1);end++){
       if(plan.exceptionEight||plan.exceptionAnswers){const answerStart=units.findIndex(u=>u.gi===3);if(p===pages-1?start!==answerStart:end>answerStart)continue;}
       const range=pageChoice(start,end,capacities[p]);if(!range)continue;
       const tail=solve(end,p+1);if(!tail)continue;
       const cost=range.cost+tail.cost;
       if(!best||cost<best.cost)best={cost,layout:[{start,end,bands:range.bands},...tail.layout]};
      }
      memo.set(key,best);return best;
     };
     result=solve(0,0);
     if(result)break;
    }
    if(!result)throw new Overflow("Continuous handout cannot fit all "+n+" units; shortest measured content "+Math.ceil(shortest)+" points");
    layout=result.layout;
   }
   if(!layout||layout.length!==pages)throw Error("Missing continuous handout allocation");
   let end=0;
   for(let p=0;p<pages;p++){
    const page=layout[p];
    if(page.start!==end||page.end<=end||page.end>n)throw Error("Invalid continuous handout allocation");
    if(p!==0||!measureOnly)pageStart(p===0?"Independent Learning Handout":role(page.start,page.end),active(page.start,page.end));
    for(const b of page.bands)drawBand(b);
    end=page.end;
   }
   if(end!==n)throw Error("Unallocated handout content");
   const result=w.finish();result.plan={...plan,flowPages:layout};return result;
  }
  if(pages===4&&plan?.grouped){
   const allLearnUnits=groups[1].units.slice(0,-2),[iDo,weDo]=groups[1].units.slice(-2);
   const spill=plan.spillLearning||0,learnUnits=allLearnUnits.slice(spill),spillGuided=!!plan.spillGuided;
   const independent=groups[2].units,answers=groups[3].units;
   const examUnits=independent.slice(1,-1);
   const answerUnits=answers.slice(0,-1);
   const run=units=>()=>units.forEach(fn=>fn());
   const ratios=[.5,.55,.6,.65,.45,.4,.35];
   const selected={};
   // Measure ordered, independent full-width or two-column bands. This
   // permits a different width for each band, including wide code blocks.
   const addTeachingBands=(key,units,candidates)=>{
    const drawBand=([start,mid,end,ratio])=>mid===end?run(units.slice(start,end))():w.columns(run(units.slice(start,mid)),run(units.slice(mid,end)),ratio);
    const draw=bands=>()=>{for(const band of bands)drawBand(band);};
    if(measureOnly){
     const n=units.length,best=Array(n+1).fill(null);best[n]={height:0,bands:[]};
     for(let start=n-1;start>=0;start--)for(let end=start+1;end<=n;end++){
      if(!best[end])continue;
      const variants=[[start,end,end,1]];
      for(let mid=start+1;mid<end;mid++)for(const ratio of [.5,.6,.4,.65,.35])variants.push([start,mid,end,ratio]);
      for(const band of variants){
       const h=w.probe(()=>drawBand(band),true);
       if(typeof h!=="number")continue;
       const height=h+best[end].height;
       if(!best[start]||height<best[start].height)best[start]={height,bands:[band,...best[end].bands]};
      }
     }
     if(best[0])candidates.push({id:"bands:"+JSON.stringify(best[0].bands),draw:draw(best[0].bands)});
    }else if(plan.selected?.[key]?.startsWith("bands:")){
     candidates.push({id:plan.selected[key],draw:draw(JSON.parse(plan.selected[key].slice(6)))});
    }
   };
   const choose=(key,candidates)=>{
    let candidate;
    if(measureOnly){
     const tested=candidates.map(x=>({x,h:w.probe(x.draw)}));
     const valid=tested.filter(x=>typeof x.h==="number").sort((a,b)=>a.h-b.h);
     if(!valid.length){
      if(!plan.diagnostic||key!=="page"+plan.diagnostic.page)throw new Overflow("No fitting "+key+" layout: "+[...new Set(tested.map(t=>t.h.issue))].slice(0,8).join(" | "));
      // Diagnostic only: find the shortest fully drawable rejected layout.
      const extended=candidates.map(x=>({x,h:w.probe(x.draw,true)})).filter(x=>typeof x.h==="number").sort((a,b)=>a.h-b.h);
      if(!extended.length)throw Error("No drawable diagnostic candidate for "+key);
      candidate=extended[0].x;w.setOverflow(true);
     }else candidate=valid[0].x;
     selected[key]=candidate.id;
    }else{
     candidate=candidates.find(x=>x.id===plan.selected?.[key]);
     if(!candidate)throw Error("Missing measured layout for "+key);
     if(plan.diagnostic&&key==="page"+plan.diagnostic.page)w.setOverflow(true);
    }
    candidate.draw();w.setOverflow(false);
   };
   const doNow=()=>{recallHeader();d.retrieval.forEach((_,i)=>recallQuestion(i));};
   const objectivesVocab=()=>{recallObjectives();recallVocabulary();};
   pageStart(spill?"Recall and New Learning":"Recall",spill?[0,1]:[0]);
   choose("page1",[{id:"full",draw:()=>{doNow();objectivesVocab();}},...ratios.map(r=>({id:"columns-"+r,draw:()=>w.columns(doNow,objectivesVocab,r)})),...ratios.map(r=>({id:"mixed-"+r,draw:()=>{doNow();w.columns(recallObjectives,recallVocabulary,r);}}))]);
   // Fill spare page-1 space with consecutive, complete New Learning
   // stages, never split a diagram or its associated code explanation.
   if(spill){
    const prefix=allLearnUnits.slice(0,spill);
    const choices=[{id:"full",draw:run(prefix)}];
    // Keep the New Learning heading above both columns.
    for(let n=1;n<prefix.length;n++)for(const r of ratios){
     choices.push({id:"columns-"+n+"-"+r,draw:()=>w.columns(run(prefix.slice(0,n)),run(prefix.slice(n)),r)});
    }
    addTeachingBands("page1Learning",prefix,choices);
    choose("page1Learning",choices);
   }
   pageStart("New Learning and I Do",[1,2]);
   if(spill&&learnUnits.length)heading("New Learning (continued)");
   const teaching=[{id:"full",draw:()=>{run(learnUnits)();iDo();}},...ratios.map(r=>({id:"columns-"+r,draw:()=>w.columns(run(learnUnits),iDo,r)}))];
   // If a diagram needs full width, teach that section first, then put
   // the remaining learning beside the worked example. Keep source order.
   for(let n=1;n<learnUnits.length;n++)for(const r of [.5,.6,.4]){
    teaching.push({id:"mixed-"+n+"-"+r,draw:()=>{run(learnUnits.slice(0,n))();w.columns(run(learnUnits.slice(n)),iDo,r);}});
   }
   // Let adjacent teaching stages share a row where both remain readable.
   // Probe complete page arrangements, rather than reserve a column for
   // I Do regardless of its actual length.
   for(let n=1;n<learnUnits.length;n++)for(const r of [.5,.6,.4]){
    teaching.push({id:"learning-pair-"+n+"-"+r,draw:()=>{w.columns(run(learnUnits.slice(0,n)),run(learnUnits.slice(n)),r);iDo();}});
   }
   if(spillGuided){for(const candidate of teaching){const draw=candidate.draw;candidate.draw=()=>{draw();weDo();};}
    // Try guided work alongside the worked example, before moving to page 3.
    for(const r of ratios){
     teaching.push({id:"learning-then-guided-pair-"+r,draw:()=>{run(learnUnits)();w.columns(iDo,weDo,r);}});
     teaching.push({id:"learning-beside-model-and-guided-"+r,draw:()=>w.columns(run(learnUnits),()=>{iDo();weDo();},r)});
     for(let n=1;n<learnUnits.length;n++){
      teaching.push({id:"mixed-with-guided-"+n+"-"+r,draw:()=>{run(learnUnits.slice(0,n))();w.columns(run(learnUnits.slice(n)),()=>{iDo();weDo();},r);}});
     }
    }
    for(let n=1;n<learnUnits.length;n++)for(const r of [.5,.6,.4]){
     teaching.push({id:"paired-learning-and-practice-"+n+"-"+r,draw:()=>{w.columns(run(learnUnits.slice(0,n)),run(learnUnits.slice(n)),r);w.columns(iDo,weDo,r);}});
    }
   }
   addTeachingBands("page2",[...learnUnits,iDo,...(spillGuided?[weDo]:[])],teaching);
   choose("page2",teaching);
   if(plan.diagnostic?.page===2){const result=w.diagnosticFinish();result.plan={...plan,selected:measureOnly?selected:plan.selected};return result;}
   pageStart("Guided and independent practice",[2,3]);
   const practice=[];
   for(const r of ratios){
    const guided=()=>spillGuided?independent[0]():w.columns(weDo,independent[0],r);
    practice.push({id:"full-exam-"+r,draw:()=>{guided();heading("Exam practice");run(examUnits)();independent.at(-1)();}});
    for(let n=1;n<examUnits.length;n++)for(const er of [.5,.6,.4]){
     practice.push({id:"column-exam-"+r+"-"+n+"-"+er,draw:()=>{guided();heading("Exam practice");w.columns(run(examUnits.slice(0,n)),run(examUnits.slice(n)),er);independent.at(-1)();}});
    }
   }
   practice.push({id:"full",draw:()=>{if(!spillGuided)weDo();independent[0]();heading("Exam practice");run(examUnits)();independent.at(-1)();}});
   // Balance consecutive complete practice units in reading order.
   // This lets unused space below a shorter activity absorb the next one
   // without separating a question from its handwriting space.
   const flowingPractice=[...(!spillGuided?[weDo]:[]),independent[0],...examUnits.map((fn,i)=>()=>{if(i===0)heading("Exam practice");fn();}),independent.at(-1)];
   for(let n=1;n<flowingPractice.length;n++)for(const r of ratios){
    practice.push({id:"flowing-practice-"+n+"-"+r,draw:()=>w.columns(run(flowingPractice.slice(0,n)),run(flowingPractice.slice(n)),r)});
   }
   addTeachingBands("page3",flowingPractice,practice);
   choose("page3",practice);
   if(plan.diagnostic?.page===3){const result=w.diagnosticFinish();result.plan={...plan,selected:measureOnly?selected:plan.selected};return result;}
   pageStart("Model Answers and Review",[4]);heading("9  Model Answers - GREEN PEN");
   const review=[{id:"full",draw:()=>{run(answerUnits)();answers.at(-1)();}}];
   for(let n=1;n<answerUnits.length;n++)for(const r of ratios){
    review.push({id:"columns-"+n+"-"+r,draw:()=>{w.columns(run(answerUnits.slice(0,n)),run(answerUnits.slice(n)),r);answers.at(-1)();}});
   }
   // Each row can independently be full width or a balanced column pair.
   // Measure whole, consecutive answer units once, then choose the shortest
   // ordered combination; keep Review & Improve intact at the bottom.
   const drawBand=([start,mid,end,ratio])=>mid===end?run(answerUnits.slice(start,end))():w.columns(run(answerUnits.slice(start,mid)),run(answerUnits.slice(mid,end)),ratio);
   const drawBands=bands=>()=>{for(const band of bands)drawBand(band);answers.at(-1)();};
   if(measureOnly){
    const n=answerUnits.length,best=Array(n+1).fill(null);best[n]={height:0,bands:[]};
    for(let start=n-1;start>=0;start--){
     for(let end=start+1;end<=n;end++){
      if(!best[end])continue;
      const variants=[[start,end,end,1]];
      for(let mid=start+1;mid<end;mid++)for(const ratio of ratios)variants.push([start,mid,end,ratio]);
      for(const band of variants){
       const h=w.probe(()=>drawBand(band),true);
       if(typeof h!=="number")continue;
       const total=h+best[end].height;
       if(!best[start]||total<best[start].height)best[start]={height:total,bands:[band,...best[end].bands]};
      }
     }
    }
    if(best[0])review.push({id:"bands:"+JSON.stringify(best[0].bands),draw:drawBands(best[0].bands)});
   }else if(plan.selected?.page4?.startsWith("bands:")){
    review.push({id:plan.selected.page4,draw:drawBands(JSON.parse(plan.selected.page4.slice(6)))});
   }
   // First retain the full in-booklet writing space whenever it fits.
   // Only the optional improvement activity may move to additional paper.
   if(measureOnly){
    paperReview=!review.some(candidate=>typeof w.probe(candidate.draw)==="number");
    selected.reviewOnPaper=paperReview;
   }else paperReview=!!plan.selected?.reviewOnPaper;
   choose("page4",review);
   // Diagnostic must finish before optional handwriting-space padding.
   // Otherwise the normal overflow guard rejects the intentionally tall page.
   if(plan.diagnostic?.page===4){const result=w.diagnosticFinish();result.plan={...plan,selected:measureOnly?selected:plan.selected};return result;}
   w.fillLines();
   const result=w.finish();result.plan={...plan,selected:measureOnly?selected:plan.selected};return result;
  }
  const units=groups.flatMap((g,gi)=>g.units.map(fn=>({gi,fn})));
  if(!plan?.ends){
   const heights=units.map(u=>measureUnit(u.fn)),capacity=bottom-top;
   const memo=new Map();
   const solve=(start,remaining)=>{
    if(!remaining)return start===units.length?{cost:0,ends:[]}:null;
    if(start>=units.length||units.length-start<remaining)return null;
    const key=start+":"+remaining;if(memo.has(key))return memo.get(key);
    let best=null,total=0;
    for(let end=start+1;end<=units.length&&(pages===4?units[end-1].gi===units[start].gi:(units[end-1].gi===3)===(units[start].gi===3));end++){
     total+=heights[end-1];if(total>capacity+.01)break;
     const tail=solve(end,remaining-1);if(!tail)continue;
     const cost=(capacity-total)**2+tail.cost;
     if(!best||cost<best.cost)best={cost,ends:[end,...tail.ends]};
    }
    memo.set(key,best);return best;
   };
   const found=solve(0,pages);
   if(!found)throw new Overflow("No "+pages+"-page partition; required content heights: "+groups.map((g,gi)=>g.role+" "+Math.ceil(heights.reduce((n,h,i)=>n+(units[i].gi===gi?h:0),0))+"pt").join(", "));
   plan={compact,ends:found.ends};
  }
  let start=0;
  for(const end of plan.ends){
   if(end<=start||end>units.length||units.slice(start,end).some(u=>pages===4?u.gi!==units[start].gi:(u.gi===3)!==(units[start].gi===3)))throw Error("Invalid page allocation");
   const included=[...new Set(units.slice(start,end).map(u=>u.gi))].map(i=>groups[i]);pageStart(included.map(g=>g.role).join(" / "),[...new Set(included.flatMap(g=>g.active))]);
   for(const u of units.slice(start,end))u.fn();
   if(end===units.length)w.fillLines();
   start=end;
  }
  if(start!==units.length)throw Error("Unallocated content");
  const result=w.finish();result.plan=plan;return result;
 }
 if(pages===4){
  pageStart("Recall",[0]);recall();
  pageStart("Learn and guided practice",[1,2]);if(compact){compactLearn();model(true);}else{learn(0,d.knowledge.length);model();}
  pageStart("Independent practice",[3]);coding();questions(0,d.assessment.questions.length);summary();
  pageStart("Review & Improve",[4]);recallAnswers();examAnswers(0,d.assessment.questions.length);reattempt(false);
 }else if(pages===8&&d.batch){
  if(!plan)throw Error("Missing batch page allocation");
  pageStart("Recall",[0]);recall();
  pageStart("New Learning - part 1",[1]);learn(0,plan.learningSplit);
  pageStart("New Learning - part 2",[1]);learn(plan.learningSplit,d.knowledge.length);
  pageStart("Learn and guided practice",[1,2]);model();
  pageStart("Independent practice - part 1",[3]);coding();questions(0,plan.questionSplit);
  pageStart("Independent practice - part 2",[3]);questions(plan.questionSplit,d.assessment.questions.length);summary();
  pageStart("Review & Improve - recall, code and exam practice",[4]);recallAnswers();examAnswers(0,plan.answerSplit);
  pageStart("Review & Improve - exam practice",[4]);examAnswers(plan.answerSplit,d.assessment.questions.length);reattempt(true);
 }else if(pages===8){
  pageStart("Recall",[0]);recall();
  pageStart("New Learning - part 1",[1]);learn(0,2);
  pageStart("New Learning - part 2",[1]);learn(2,d.knowledge.length);heading("Notes and key facts");lines(5);
  pageStart("Learn and guided practice",[1,2]);model();
  pageStart("Independent practice - part 1",[3]);coding();questions(0,compact?0:2);
  pageStart("Independent practice - part 2",[3]);questions(compact?0:2,d.assessment.questions.length);summary();
  pageStart("Review & Improve - recall, code and exam practice",[4]);recallAnswers();if(!compact)examAnswers(0,1);
  pageStart("Review & Improve - exam practice",[4]);examAnswers(compact?0:1,d.assessment.questions.length);reattempt(true);
 }else throw Error("Unsupported booklet size");
 return w.finish();
}

// Lesson-specific approved content recipe, using the existing measured PDF writer.
// No classroom Code First or assessment placement is replaced.

// Four-page reference: same source-linked teaching, compact grouping and
// explicit Print adaptations; the full-width eight-page version is fallback.
function renderCompact137(doc,d,measureOnly){
 const w=writer(doc,4,d,new Map(),measureOnly),{pageStart,text,heading,lines,columns,rich,finish,fillLines}=w;
 const k=d.connected137,n=k.knowledge;
 const p=(s,o={})=>text(s,{size:11.5,after:3,...o});
 const sub=s=>p(s,{bold:true});
 const label=(t,s)=>rich(t+": "+s,{boldUntil:t.length+1,size:11.5,after:5});
 const code=s=>p(s,{mono:true,size:11,after:4});
 const q=(s,count)=>{p(s);lines(count);};
 const recall=()=>{heading("1  Do Now");d.retrieval.forEach((r,i)=>{p((i+1)+". "+r.question);if(i===0)p("True / False");else if(i===1)p(JSON.parse(r.options_json).join(" / "));else lines(i===2?2:3);});heading("2  Learning objectives");d.objectives.forEach(o=>p("- "+o));heading("3  Key Vocabulary");d.vocabulary.forEach(([t,s])=>label(t,s));};
 const learning=()=>{heading("4  New Learning");label("Malware","Malicious software such as viruses, spyware and ransomware. "+n.ransomware.text+" Spyware secretly collects information.");[["Social engineering","phishing"],["Brute-force attack","bruteForce"],["Denial of service","dos"],["Data interception and theft","interception"],["SQL injection","sql"]].forEach(([t,key])=>label(t,n[key].text));p("Identify the attack, explain how it works, and link it to its effect.",{bold:true});};
 pageStart("Recall and learning",[]);columns(recall,learning);
 pageStart("Worked and guided practice",[]);columns(()=>{
  heading("5  I Do - Worked examples");
  sub("A. Phishing");p(d.examples.i_do.prompt);p(k.phishing.steps[0]+" "+k.phishing.steps[2]);p(d.examples.i_do.steps.slice(2).map(x=>x.text).join(" "));p(n.mfa.text);
  sub("B. Ransomware");p("Library [3]: ransomware encrypts files [1]; staff cannot access borrowing records [1]; lending and returns are disrupted [1].");
  sub("C. Denial of service");p(k.dos.steps.slice(1).join(" "));
  sub("D. OCR ERL comparisons");p(n.assignment.text);p(n.selection.text);code('errors = 5\nif errors > 4 then\n    print("Warning")\nendif');p("5 > 4 is true: Warning prints. 4 > 4 is false. Use >= to include equality.");p(n.comparison.text);p(n.lockout.text);
 },()=>{
  heading("6  We Do - Guided practice");sub("A. Display Stop when failures reach 2.");code('failures = 2\nif failures ____ 2 then\n    print("Stop")\nendif');q("Complete the condition. What if failures is 1?",2);
  sub("B. "+d.examples.we_do.prompt);q("a. Attack: ______ (service unavailable)",1);q("b. Server overwhelmed because ...",1);q("c. Genuine players ...",1);
  q("C. Hospital ransomware: explain the effect on records and care. Start: encrypts ... staff cannot ... as a result ...",3);
  q("D. Fake bank message asks for login details. Identify the threat and a safe response. Think: what does the sender want?",2);
 });
 pageStart("Independent practice",[]);heading("7  You Do - Independent practice");columns(()=>{
  sub("Code First - OCR ERL");code(k.code);q("a. Predict the output and explain why.",3);q("b. Change attempts to 3. What is the output?",2);q("c. Rewrite the condition so the alert appears after three failed attempts, rather than four.",2);
 },()=>{
  sub("Exam practice");q("1. "+k.originalQuestions[0],2);q("2. "+k.originalQuestions[1],3);q("3. Name one precaution against social engineering and explain how it helps. [2 marks]",2);q("4. Explain one possible effect of data interception and one possible effect of SQL injection.",3);
 });
 heading("8  Exit Ticket");p("1. "+k.exitStatement+" (T / F)");p("2. A DoS attack can prevent genuine users connecting. (T / F)");p("3. Brute-force attacks rely on guessing just one password. (T / F)");q("Explain one answer.",1);
 pageStart("Model Answers and Review",[]);heading("9  Model Answers - GREEN PEN");columns(()=>{
  sub("1  Do Now");d.retrieval.forEach((r,i)=>p((i+1)+". "+r.answer+(r.explanation?" "+r.explanation:"")));
  sub("6  We Do");p("A. failures >= 2. At 2, Stop prints; at 1, no output.");p("B. "+d.examples.we_do.steps.slice(1).map(x=>x.text).join(" "));p("C. Ransomware encrypts patient records, making them inaccessible and potentially delaying patient care.");p("D. Phishing attempts to obtain login details. Do not follow the link; verify through the bank's official channels.");
 },()=>{
  sub("7  Code First");p("a. Alert prints: 4 > 3 is true. b. No output: 3 > 3 is false.");code("c. if attempts >= 3 then");
  sub("7  Exam practice");p("1. Deceptive communication [1] intended to trick someone into revealing information or acting unsafely [1].");p("2. Encrypts school files [1], making them inaccessible [1], disrupting lessons or services [1].");p("3. Staff training [1] helps users recognise phishing and avoid sharing credentials [1]. Accept other valid explained precautions.");p("4. Interception can expose confidential information; SQL injection can allow unauthorised viewing or alteration of database records.");
  sub("8  Exit Ticket");p("1. True: phishing deceives people. 2. True: overload blocks genuine access. 3. False: brute force tries many passwords.");
 });
 heading("10  Review & Improve - GREEN PEN");p("Choose a question where you could improve your answer, even if it is already correct. Add detail, use specialist vocabulary, explain your reasoning or give an example.");p("Write the question number and improve your answer on your paper.");fillLines();return finish();
}

function renderConnected137(doc,pages,d,measureOnly){
 if(pages!==8)throw new Overflow("Approved complete teaching and answers require eight pages");
 const {pageStart,text,rich,heading,lines,gap,finish,fillLines}=writer(doc,pages,d,new Map(),measureOnly);
 const p=(s,opts={})=>text(s,{size:11.5,after:4,...opts});
 const sub=s=>p(s,{bold:true});
 const k=d.connected137,knowledge=k.knowledge;
 const explain=(title,key)=>rich(title+": "+knowledge[key].text,{boldUntil:title.length+1,size:11.5,after:7});
 const chain=items=>p(items.join("  ->  "),{bold:true,size:11.5,after:7});
 const code=s=>p(s,{mono:true,size:11,after:5});
 const start=title=>pageStart(title,[]);
 start("Recall");
 heading("1  Do Now");
 d.retrieval.forEach((q,i)=>{
  p((i+1)+". "+q.question);
  if(i===0)p("Circle one: True / False");
  else if(i===1)p("Circle one: "+JSON.parse(q.options_json).join(" / "));
  else lines(i===2?2:3);
 });
 heading("2  Learning objectives");d.objectives.forEach(o=>p("- "+o,{after:2}));
 heading("3  Key Vocabulary");d.vocabulary.forEach(([t,v])=>rich(t+": "+v,{boldUntil:t.length+1,size:11.5,after:2}));
 start("New Learning");
 heading("4  New Learning");
 p(d.knowledge[0][0]+": "+d.knowledge[0][1]+" "+knowledge.ransomware.text+" Spyware secretly collects information.");
 [["Social engineering and phishing","phishing"],["Brute-force attack","bruteForce"],["Denial of service","dos"],["Data interception and theft","interception"],["SQL injection","sql"]].forEach(([t,key])=>explain(t,key));
 heading("5  I Do - Learn from worked examples");
 sub("A. Phishing and precautions");p(d.examples.i_do.prompt);
 p(k.phishing.steps[0]+" Here the suspicious message may be phishing.");
 chain(["Fake message","Credentials captured","Account at risk"]);
 p(k.phishing.steps[2]+" Do not enter details; verify independently and report to IT.");
 p("Staff training helps identify suspicious messages. "+knowledge.mfa.text);
 start("Worked examples");
 heading("5  I Do - Continued");
 sub("B. Explain the impact of ransomware");
 p("Explain how ransomware could affect a library. [3 marks]");
 chain(["Files encrypted","Records inaccessible","Service disrupted"]);
 p("Model answer: Ransomware encrypts the library's files [1]. Staff cannot access borrowing records [1], so lending and returns are disrupted [1].");
 p("Link the attack to its technical effect, then to an organisational consequence.");
 gap(6);sub("C. Denial of service");p(k.dos.prompt.replace(/^Unavailable online resource/,""));
 chain(["Unwanted requests","Server overloaded","Users blocked"]);
 p("Model answer: "+k.dos.steps.slice(1).join(" "));
 gap(6);sub("D. Comparison operators in OCR ERL");
 p(knowledge.assignment.text);p(knowledge.selection.text);
 code('errors = 5\nif errors > 4 then\n    print("Warning")\nendif');
 p(knowledge.comparison.text);
 p("Trace: 5 > 4 is true, so Warning is printed. 4 > 4 is false. > means greater than; >= means greater than or equal to. To include 4, use errors >= 4.");
 p("Security link: "+knowledge.lockout.text);
 start("Supported practice");
 heading("6  We Do - Supported practice");
 sub("A. A system must display Stop when the number of failures reaches 2.");
 code('failures = 2\nif failures _____ 2 then\n    print("Stop")\nendif');
 p("Complete the condition (include 2). What happens if failures is 1?");lines(2);
 sub("B. "+d.examples.we_do.prompt);
 p("a. This is a __________ attack. Hint: Choose the attack that makes a service unavailable.");lines(1);
 p("b. The server is overwhelmed because ... Hint: What is being sent to the server?");lines(1);
 p("c. As a result, genuine players ...");lines(1);
 sub("C. A hospital is infected with ransomware. Explain the effect on its records and patient care.");
 p("Start: Ransomware can encrypt ... This means staff cannot ... As a result ...");lines(3);
 sub("D. A fake bank message asks for login details. Identify the threat and suggest a safe response.");
 p("Think: what is the message trying to make the recipient do?");lines(2);
 start("Independent practice");
 heading("7  You Do - Code First");p("Read the OCR ERL code.");code(k.code);
 p("a. Predict the output and explain why.");lines(3);
 p("b. Change attempts to 3. What is the output?");lines(2);
 p("c. Rewrite the condition so the alert appears after three failed attempts, rather than four.");lines(2);
 heading("7  You Do - Exam practice");p("1. "+k.originalQuestions[0]);lines(3);p("2. "+k.originalQuestions[1]);lines(4);
 start("Independent practice and Exit Ticket");
 heading("7  You Do - Exam practice (continued)");
 p("3. Name one precaution against social engineering and explain how it helps. [2 marks]");lines(4);
 p("4. Explain one possible effect of data interception and one possible effect of SQL injection.");lines(6);
 heading("8  Exit Ticket");p("Circle True or False for each statement.");
 [k.exitStatement,"A denial-of-service attack can prevent genuine users connecting.","Brute-force attacks rely on guessing just one password."].forEach((s,i)=>p((i+1)+". "+s+" (T / F)"));
 p("Explain one of your answers.");lines(3);
 p("Finished? Now turn the page and use your green pen to check your work.",{bold:true});
 start("Model Answers");
 heading("9  Model Answers - GREEN PEN");
 p("Use these answers only after completing sections 1-8. Tick correct answers and correct or extend others. Accept equivalent wording that communicates the same meaning.");
 sub("1  Do Now");
 d.retrieval.forEach((q,i)=>{
  let a=q.answer;
  if(q.worked_answer_json){const m=JSON.parse(q.worked_answer_json);a=m.steps.flatMap(s=>s.blocks.filter(b=>b.type==="text").map(b=>b.text)).join(" ");if(!a)throw Error("Missing worked recall answer");}
  p((i+1)+". "+a+(q.explanation?" "+q.explanation:""),{after:8});
 });
 sub("6  We Do - Supported practice");
 p("A. Use failures >= 2. At 2 the condition is true and Stop is printed. At 1 it is false, so there is no output.");
 p("B. "+d.examples.we_do.steps.map(s=>s.text).join(" "));
 p("C. Ransomware can encrypt patient records. Staff cannot access the information they need, which could delay or disrupt patient care.");
 p("D. This is phishing, a form of social engineering. It attempts to trick the recipient into revealing login details. Do not enter details or follow the link; verify through the bank's official channels.");
 p("Check your reasoning: A good explanation links the cause to its effect. Naming the attack alone is not the same as explaining its impact.");
 start("Model Answers and Review");
 heading("9  Model Answers - Continued");sub("7  You Do - Code First");
 p("a. Alert is printed because 4 is greater than 3, so the IF condition is true.");
 p("b. No output: 3 is not greater than 3.");p("c. if attempts >= 3 then",{mono:true});
 sub("7  You Do - Exam practice");
 p("1. [2 marks] A deceptive message or communication [1] designed to trick a person into revealing information or taking an unsafe action [1].");
 p("2. [3 marks] Ransomware may encrypt school files [1]. Staff cannot access resources or records [1], so lessons or school services are disrupted [1].");
 p("3. [2 marks] Staff training helps users recognise phishing and avoid sharing credentials. Award [1] for a valid precaution and [1] for explaining why it helps. Independent verification or multi-factor authentication are other valid examples.");
 p("4. Data interception can expose confidential information during transmission. SQL injection can allow unauthorised viewing or alteration of database records.");
 sub("8  Exit Ticket");
 p("1. True: phishing tricks people into unsafe actions. 2. True: overload can prevent genuine access. 3. False: brute force tries many possible passwords. Any one accurate explanation is acceptable.");
 heading("10  Review & Improve - GREEN PEN");
 p("Choose a question where you could improve your answer, even if it is already correct. Add detail, use specialist vocabulary, explain your reasoning or give an example.");
 p("Write the question number and improve your answer on your paper.");fillLines();
 return finish();
}

// Prefer complete stages, then permit a labelled diagram continuation
// at the page boundary if all complete-stage allocations fail.
function learningFlowBoundaries(data){
 const whole=[{spillLearning:0}],partial=[];let units=0;
 for(let i=0;i<data.knowledge.length;i++){
  partial.push({spillLearning:units+1,splitStage:i+1});
  units+=data.learningCode?.[i+1]?2:1;
  whole.push({spillLearning:units});
 }
 return [...whole,...partial];
}
export function measureBooklet(jsPDF,data){
 if(data.course!=="J277"||data.status!=="review_only"||data.retrieval.length!==4||!data.exit.fullyCentral||(!data.batch&&(!["137","155"].includes(data.lesson)||data.knowledge.length!==4||data.assessment.questions.length!==(data.lesson==="137"?1:3)||data.visual.artwork.length!==12)))throw Error("Unreconciled pilot content");
 const attempts=[];
 // A whole teaching stage includes its optional code and execution block.
 // Test the original allocation first, then move consecutive whole stages
 // to page 1 only when needed. Every candidate is measured end-to-end.
 const boundaries=learningFlowBoundaries(data);
 const base={grouped:true,continuous:true};
 const indexes=data.assessment.questions.map((_,i)=>i);
 // First preserve the complete source. Only then shorten supplementary
 // feedback or select fewer independent exam questions, with matched answers.
 const subsets=[];
 for(let count=indexes.length-1;count>=1;count--){
  const choices=[];
  const collect=(start,chosen)=>{if(chosen.length===count){choices.push(chosen);return;}for(let i=start;i<indexes.length;i++)collect(i+1,[...chosen,i]);};
  collect(0,[]);
  choices.sort((a,b)=>b.reduce((s,i)=>s+Number(data.assessment.questions[i].marks),0)-a.reduce((s,i)=>s+Number(data.assessment.questions[i].marks),0));
  subsets.push(...choices);
 }
 const plans=data.batch?[{...base,compact:false},{...base,compact:true,dense:true},{...base,compact:true,dense:true,omitTips:true},...boundaries.filter(b=>b.splitStage).map(b=>({...base,compact:true,dense:true,omitTips:true,splitStage:b.splitStage})),...subsets.map(examIndices=>({...base,compact:true,dense:true,omitTips:true,examIndices})),... [3,2].flatMap(recallCount=>[indexes,...subsets].map(examIndices=>({...base,compact:true,dense:true,omitTips:true,lean:true,recallCount,examIndices})))]:[null];
 const exceptional=["107","115","118","139","145"].includes(data.lesson);
 if(exceptional)for(const recallCount of [3,2])for(const examIndices of [...subsets,indexes].filter(x=>x.length===1))plans.push({...base,compact:true,dense:true,omitTips:true,lean:true,recallCount,examIndices,exceptionAnswers:true});
 for(const requestedPages of exceptional?[4,8]:[4]){
  let success=false,issues=[];
  for(const basePlan of plans){
   const plan=requestedPages===8?{...basePlan,exceptionEight:true}:basePlan;
   try{
    const doc=new jsPDF({orientation:"portrait",unit:"pt",format:"a4"});
    const measured=render(doc,requestedPages,data,new Map(),true,plan);
    attempts.push({requestedPages,actualPages:doc.getNumberOfPages(),complete:true,legible:true,writingSpace:true,issues:[],measured,artwork:measured.artwork||[],plan:measured.plan||null});success=true;break;
   }catch(e){if(!(e instanceof Overflow))throw e;issues.push((plan?.spillLearning?"Flow "+plan.spillLearning+" learning units onto page 1: ":"")+e.message);}
  }
  if(success)break;
  attempts.push({requestedPages,actualPages:0,complete:false,legible:false,writingSpace:false,issues});
 }
 let layout;
 try{layout=chooseBookletLayout(attempts);}
 catch(e){throw Error("J277 requires four A4 pages (eight for verified exceptions); teacher review required: "+attempts.flatMap(a=>a.issues.map(s=>a.requestedPages+" pages: "+s)).join("; "));}
 return {layout,attempts};
}
export async function generateBooklet(jsPDF,data){
 const {layout,attempts}=measureBooklet(jsPDF,data);
 const compactFour=data.lesson==="137"&&layout.actualPages===4;
 const connected=data.lesson==="137"&&!!data.connected137;
 const selected=connected?[]:data.batch?data.visual.artwork.filter(v=>v.phase==="new-learning"||v.phase==="i-do"&&!data.examples.i_do.coding&&v.stage===data.examples.i_do.steps.length||v.phase==="we-do"&&!data.examples.we_do.coding&&v.stage===1||v.id===data.examples.we_do.context?.id||v.phase?.startsWith("exam-")):compactFour?data.visual.artwork.filter(v=>v.phase==="new-learning"&&v.stage===2):data.visual.artwork.filter(v=>v.phase==="new-learning"||v.phase==="i-do"&&v.stage===4||v.phase==="we-do"&&[1,4].includes(v.stage));
 if(!data.paperSnapshot&&selected.length!==(connected?0:data.batch?data.knowledge.length+Number(!data.examples.i_do.coding)+Number(!data.examples.we_do.coding)+Number(!!data.examples.we_do.context)+data.assessment.questions.reduce((n,q)=>n+Number(Boolean(q.questionFigure))+Number(Boolean(q.answerFigure)),0):compactFour?1:7))throw Error("Unreconciled static print artwork");
 const rendered=layout.artwork;
 const images=new Map(await Promise.all(rendered.map(async v=>[v.id,await raster(v.svg,v.phase?.startsWith("exam-"),!!data.batch||connected,v.paperGeometry||null)])));
 const doc=new jsPDF({orientation:"portrait",unit:"pt",format:"a4",compress:true});
 const measured=render(doc,layout.actualPages,data,images,false,layout.plan);
 if(JSON.stringify(measured)!==JSON.stringify(layout.measured))throw Error("Rendered layout differs from measured layout");
 doc.setProperties({title:"J277 Lesson "+data.lesson+" - "+data.title,subject:"Teacher review - generated from current central records",author:"RHS Computing"});
 const pdf=doc.output("blob");if(!pdf||pdf.size<1000||doc.getNumberOfPages()!==layout.actualPages)throw Error("Invalid PDF output");
 return {pdf,pages:doc.getNumberOfPages(),attempts,measured};
}

// Separate teacher-only PDF. The original render still rejects overflow.
export async function generateFailurePreview(jsPDF,data,failedPage=3){
 if(!data.batch)throw Error("Only batch diagnostic previews are supported");
 const candidates=[];
 for(const boundary of learningFlowBoundaries(data))for(const compact of [true,false])for(const spillGuided of [false,true]){
  try{
   const plan={compact,grouped:true,...boundary,spillGuided,diagnostic:{page:failedPage}};
   const m=render(new jsPDF({orientation:"portrait",unit:"pt",format:"a4"}),4,data,new Map(),true,plan);
   if(m.length===failedPage&&m[failedPage-1].remaining<0)candidates.push(m);
  }catch(e){if(!(e instanceof Overflow)&&!String(e.message).startsWith("No drawable diagnostic candidate"))throw e;}
 }
 const measurement=candidates.sort((a,b)=>b[failedPage-1].remaining-a[failedPage-1].remaining)[0];
 if(!measurement)throw Error("No drawable page "+failedPage+" overflow diagnostic");
 const images=new Map(await Promise.all(measurement.artwork.map(async v=>[v.id,await raster(v.svg,v.phase?.startsWith("exam-"),true,v.paperGeometry||null)])));
 const doc=new jsPDF({orientation:"portrait",unit:"pt",format:"a4",compress:true});
 const finalPlan={...measurement.plan,diagnostic:{page:failedPage,height:Math.max(841.89,top+measurement[failedPage-1].used+45)}};
 const result=render(doc,4,data,images,false,finalPlan);
 doc.setProperties({title:"Lesson "+data.lesson+" - FAILED layout diagnostic - NOT FOR STUDENTS"});
 return {pdf:doc.output("blob"),measured:result.map(m=>({page:m.page,phase:m.phase,used:m.used,remaining:m.remaining})),plan:result.plan};
}
