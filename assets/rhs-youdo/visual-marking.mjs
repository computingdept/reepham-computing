/* Shared visual model-answer annotation. Never changes the original SVG or grades a response. */
import {fingerprint} from "./exam-feedback-preview.mjs";
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export function visualMarkingSvg(record,config,asset){
 if(!record||!config||fingerprint(record)!==config.fingerprint||record.rhs_visual_answer_svg!=="/"+config.asset_path||asset?.blob!==config.asset_blob||typeof asset.svg!=="string")throw Error("Visual marking source changed");
 const svg=asset.svg,view=svg.match(/\bviewBox="0 0 (\d+) (\d+)"/),max=Number(record.marks);
 if(!view||!svg.trim().startsWith("<svg ")||!svg.trim().endsWith("</svg>")||/<script\b|<foreignObject\b|\son[a-z]+\s*=|(?:href|src)\s*=\s*["'](?:https?:|javascript:|\/\/)/i.test(svg)||svg.includes('data-rhs-visual-award')||!Number.isInteger(max)||!Array.isArray(config.marks)||config.marks.length!==max)throw Error("Invalid visual marking source or allocation");
 const w=Number(view[1]),h=Number(view[2]),valid=(n,min,max)=>Number.isFinite(n)&&n>=min&&n<=max;
 const labels=new Set(),positions=new Set();
 const marks=config.marks.map(({label,x,y,span})=>{
   if(typeof label!=="string"||!label.trim()||labels.has(label)||positions.has(x+":"+y)||!valid(x,25,w-25)||!valid(y,25,h-25))throw Error("Invalid visual mark position");
   labels.add(label);positions.add(x+":"+y);
   let bracket="";
   if(span!==undefined){
     if(!Array.isArray(span)||span.length!==2||!valid(span[0],5,y-5)||!valid(span[1],y+5,h-5)||x<55)throw Error("Invalid paired-row bracket");
     bracket='<path d="M '+(x-44)+' '+span[0]+' h 9 V '+span[1]+' h -9" fill="none" stroke="#16803d" stroke-width="3" stroke-linecap="round"/>';
   }
   return '<g data-rhs-visual-award="1" role="img" aria-label="'+esc(label)+', one mark"><title>'+esc(label)+', one mark</title>'+bracket+'<path d="M '+(x-10)+' '+y+' l 8 8 l 16 -19" fill="none" stroke="#16803d" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>';
 }).join("");
 return svg.replace(/<\/svg>\s*$/,()=>marks+"</svg>");
}
