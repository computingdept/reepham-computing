/* Isolated J277 L155 browser PDF proof. Existing booklet phase/header/footer
 * convention, not a replacement for approved PDFs. No classroom CSS/JS edits.
 * Every physical A4 page is measured before download; 4 first, then 8.
 * Original diagrams are retained at readable size; animation stages become
 * complete text steps plus representative original artwork, not duplicates.
 */
import {chooseBookletLayout} from "./j277-print-pilot-source.mjs";
const ink="#1a3d45",muted="#506267",rule="#b8c9ca",blue="#e6f1f7",green="#21613f";
const left=42,width=511,top=83,bottom=754;
class Overflow extends Error {}
function clean(v){
 const s=String(v??"").replace(/\r/g,"").replace(/\t/g,"    ").replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[–—−]/g,"-").replace(/…/g,"...").replace(/\u00a0/g," ").replace(/→/g," -> ").replace(/✓/g,"[tick]").replace(/•/g,"-");
 if(/[^\x0a\x20-\x7e\u00a0-\u00ff]/.test(s))throw Error("Unsupported printable glyph; review required");
 return s;
}
function geometry(svg){
 const m=/\bviewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg);
 if(!m||+m[1]<=0||+m[2]<=0)throw Error("Invalid source artwork dimensions");
 const fonts=[...svg.matchAll(/\bfont-size="([\d.]+)"/g)].map(x=>+x[1]);
 if(!fonts.length)throw Error("Unmeasured artwork font size");
 return {w:+m[1],h:+m[2],font:Math.min(...fonts)};
}
async function raster(svg){
 const {w,h}=geometry(svg);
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
  return canvas.toDataURL("image/jpeg",0.96);
 }finally{URL.revokeObjectURL(url);}
}
function writer(doc,pages,data,images,measureOnly){
 let y=top,page=0,phase="",measured=[];
 const font=(size=12,bold=false,mono=false)=>{doc.setFont(mono?"courier":"helvetica",bold?"bold":"normal");doc.setFontSize(size);doc.setTextColor(ink);};
 const room=(height,label)=>{if(y+height>bottom+.01)throw new Overflow("Page "+page+" ("+phase+"): "+label+" needs "+Math.ceil(y+height-bottom)+" more points");};
 const text=(value,{size=12,bold=false,mono=false,indent=0,after=3}={})=>{
  const s=clean(value),w=width-indent;
  font(size,bold,mono);
  const lines=s.split("\n").flatMap(line=>{
   if(mono){if(doc.getTextWidth(line)>w+.01)throw new Overflow("Code line too wide");return [line];}
   return line?doc.splitTextToSize(line,w):[""];
  });
  const leading=size*1.22;room(leading*lines.length+after,"text");
  for(const line of lines){if(line)doc.text(line,left+indent,y+size);y+=leading;}
  y+=after;
 };
 const heading=(s)=>{room(24,"section heading");doc.setFillColor("#4c92ba");doc.rect(left,y+2,2.5,16,"F");text(s,{size:13,bold:true,indent:9,after:5});};
 const gap=n=>{room(n,"spacing");y+=n;};
 const lines=n=>{room(n*17+3,"writing space");doc.setDrawColor(rule);doc.setLineWidth(.45);for(let i=0;i<n;i++){y+=17;doc.line(left,y,left+width,y);}y+=3;};
 const picture=(v,w=width)=>{
  if(!v)throw Error("Missing artwork");
  const g=geometry(v.svg),h=w*g.h/g.w;
  if(g.font*w/g.w<11.5)throw new Overflow("Artwork text would be too small");
  room(h+5,"diagram");
  if(measureOnly){doc.setDrawColor(rule);doc.rect(left+(width-w)/2,y,w,h);}
  else{const image=images.get(v.id);if(!image)throw Error("Missing rendered artwork "+v.id);doc.addImage(image,"JPEG",left+(width-w)/2,y,w,h,v.id,"FAST");}
  y+=h+5;
 };
 const pageStart=(role,active)=>{
  if(page){measured.push({page,phase,used:Math.ceil(y-top),remaining:Math.floor(bottom-y)});doc.addPage("a4","portrait");}
  page++;phase=role;y=top;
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
 const finish=()=>{measured.push({page,phase,used:Math.ceil(y-top),remaining:Math.floor(bottom-y)});if(page!==pages||doc.getNumberOfPages()!==pages)throw Error("Physical PDF page count mismatch");return measured;};
 return {pageStart,text,heading,gap,lines,picture,finish};
}
function render(doc,pages,d,images,measureOnly){
 const w=writer(doc,pages,d,images,measureOnly),{pageStart,text,heading,gap,lines,picture}=w;
 const img=(phase,stage)=>d.visual.artwork.find(v=>v.phase===phase&&v.stage===stage);
 const recall=()=>{
  text(d.title,{size:17,bold:true,after:10});
  text("Name ____________________   Class __________   Date __________",{size:11,after:8});
  heading("Do Now - Recall");
  for(const [i,q] of d.retrieval.entries()){
   text((i+1)+". "+q.question);
   if(q.format==="mcq"){const options=JSON.parse(q.options_json);if(options.length!==4)throw Error("Missing MCQ options");text(options.map((o,j)=>"ABCD"[j]+") "+o).join("     "),{size:11,after:2});lines(1);}
   else if(q.format==="true_false"){text("Circle: True / False",{size:11,after:1});}
   else lines(i===3?3:1);
   gap(3);
  }
  heading("Learning objectives");for(const o of d.objectives)text("- "+o,{after:2});
  heading("Key vocabulary");for(const [term,definition] of d.vocabulary)text(term+": "+definition,{after:3});
 };
 const learn=(start,end)=>{for(let i=start;i<end;i++){const [title,body]=d.knowledge[i];heading(title);text(body);picture(img("new-learning",i+1));gap(6);}};
 const model=()=>{
  const i=d.examples.i_do,g=d.examples.we_do;
  heading("I Do - worked example");text(i.prompt,{bold:true});
  i.steps.forEach((step,n)=>text((n+1)+". "+step.text,{after:2}));
  picture(img("i-do",4),420);
  heading("We Do - guided practice");text(g.prompt,{bold:true});text("Start here: "+g.steps[0].text,{after:2});
  picture(img("we-do",1),420);lines(3);
 };
 const coding=()=>{heading("You Do - Code First");text(d.assessment.code.task,{bold:true});text(d.assessment.code.starter,{mono:true,size:11,after:6});lines(4);};
 const questions=(start,end)=>{for(let i=start;i<end;i++){const q=d.assessment.questions[i];heading("Exam question "+(i+1)+" - "+q.marks+" marks");text(q.prompt);lines(q.marks===8?15:q.marks===4?6:4);gap(4);}};
 const summary=()=>{heading(d.exit.learnedHeading);for(const s of d.exit.learned)text("- "+s,{after:2});if(d.exit.next){heading(d.exit.nextHeading);text(d.exit.next.title,{bold:true});if(d.exit.next.detail)text(d.exit.next.detail);}};
 const recallAnswers=()=>{
  heading("Do Now - check your answers");
  for(const [i,q] of d.retrieval.entries()){
   if(q.format==="worked_answer"){const m=d.visual.runtime.worked;text((i+1)+". "+m.steps[0].blocks[0].text);text(m.steps[1].blocks[0].text,{mono:true,size:11,after:2});text(m.final.note);}
   else{text((i+1)+". "+q.answer+(q.explanation&&q.explanation!==q.answer?" - "+q.explanation:""));}
  }
  heading("We Do - check your answer");d.examples.we_do.steps.forEach((s,i)=>text((i+1)+". "+s.text,{after:1}));picture(img("we-do",4),420);
  heading("Code First - model");text(d.assessment.code.model,{mono:true,size:11});text("Output: "+d.assessment.code.expected,{after:2});
 };
 const examAnswers=()=>{
  for(const [i,q] of d.assessment.questions.entries()){heading("Exam question "+(i+1)+" - model answer");text(q.model,{after:4});text("Mark scheme: "+q.rule,{size:11,after:5});
    const tip=d.tips?.[q.id];if(tip){for(const t of tip.text)text("Exam tip: "+t,{size:11,after:2});if(tip.mistake)text("Watch out: "+tip.mistake,{size:11,after:3});}
  }
  heading("Try the question again");text("Choose a question you got wrong (or the hardest). Copy the full question, then write a fresh answer in green pen.",{size:11,after:2});text("Question:",{size:11,bold:true,after:0});lines(2);text("New answer:",{size:11,bold:true,after:0});lines(4);
 };
 if(pages===4){
  pageStart("Recall",[0]);recall();
  pageStart("Learn and guided practice",[1,2]);learn(0,d.knowledge.length);model();
  pageStart("Independent practice",[3]);coding();questions(0,d.assessment.questions.length);summary();
  pageStart("Review & Improve",[4]);recallAnswers();examAnswers();
 }else if(pages===8){
  pageStart("Recall",[0]);recall();
  pageStart("New Learning - part 1",[1]);learn(0,2);
  pageStart("New Learning - part 2",[1]);learn(2,d.knowledge.length);
  pageStart("Learn and guided practice",[1,2]);model();
  pageStart("Independent practice - part 1",[3]);coding();questions(0,2);
  pageStart("Independent practice - part 2",[3]);questions(2,3);summary();
  pageStart("Review & Improve - recall and code",[4]);recallAnswers();
  pageStart("Review & Improve - exam practice",[4]);examAnswers();
 }else throw Error("Unsupported booklet size");
 return w.finish();
}
export function measureBooklet(jsPDF,data){
 if(data.course!=="J277"||data.lesson!=="155"||data.status!=="review_only"||data.retrieval.length!==4||data.knowledge.length!==4||data.assessment.questions.length!==3||data.visual.artwork.length!==12||!data.exit.fullyCentral)throw Error("Unreconciled pilot content");
 const attempts=[];
 for(const requestedPages of [4,8]){
  try{const doc=new jsPDF({orientation:"portrait",unit:"pt",format:"a4"});const measured=render(doc,requestedPages,data,new Map(),true);attempts.push({requestedPages,actualPages:doc.getNumberOfPages(),complete:true,legible:true,writingSpace:true,issues:[],measured});break;}
  catch(e){if(!(e instanceof Overflow))throw e;attempts.push({requestedPages,actualPages:0,complete:false,legible:false,writingSpace:false,issues:[e.message]});}
 }
 const layout=chooseBookletLayout(attempts);return {layout,attempts};
}
export async function generateBooklet(jsPDF,data){
 const {layout,attempts}=measureBooklet(jsPDF,data);
 const selected=data.visual.artwork.filter(v=>v.phase==="new-learning"||v.phase==="i-do"&&v.stage===4||v.phase==="we-do"&&[1,4].includes(v.stage));
 if(selected.length!==7)throw Error("Unreconciled static print artwork");
 const images=new Map(await Promise.all(selected.map(async v=>[v.id,await raster(v.svg)])));
 const doc=new jsPDF({orientation:"portrait",unit:"pt",format:"a4",compress:true});
 const measured=render(doc,layout.actualPages,data,images,false);
 if(JSON.stringify(measured)!==JSON.stringify(layout.measured))throw Error("Rendered layout differs from measured layout");
 doc.setProperties({title:"J277 Lesson 155 - "+data.title,subject:"Teacher review - generated from current central records",author:"RHS Computing"});
 const pdf=doc.output("blob");if(!pdf||pdf.size<1000||doc.getNumberOfPages()!==layout.actualPages)throw Error("Invalid PDF output");
 return {pdf,pages:doc.getNumberOfPages(),attempts,measured};
}
