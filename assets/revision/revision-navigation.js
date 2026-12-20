/* Screen-only navigation for the existing revision contents. No curriculum content. */
(function(){
"use strict";
const main=document.querySelector("main"),contents=main?.querySelector(":scope > nav");
if(!contents)return;
const links=[...contents.querySelectorAll('a[href^="#"]')].filter(a=>document.getElementById(a.hash.slice(1)));
if(!links.length||document.querySelector(".revision-topic-bar"))return;
const css=document.createElement("style");
css.textContent=`@media screen{
.revision-topic-bar{position:sticky;top:0;z-index:20;display:flex;align-items:center;gap:10px;background:#fff;border-bottom:1px solid #b9c8cc;padding:9px 0;margin:0 0 16px}
.revision-topic-bar a{flex:none;font-weight:600;font-size:14px;text-decoration:none}
.revision-topic-bar select{min-width:0;flex:1;font:inherit;color:inherit;background:#fff;padding:8px;border:1px solid #b9c8cc;border-radius:4px}
.revision-topic-bar :focus-visible{outline:2px solid #245868;outline-offset:2px}
main>section[id],#revision-contents{scroll-margin-top:68px}
main>section{margin-block:24px}
main>section h3{margin:15px 0 6px}
main>section p{margin-block:6px}
.revision-visuals{gap:8px!important;margin:8px 0!important;align-items:start}
.revision-visual{padding:6px!important}
.revision-visual svg,.revision-visual img{object-fit:contain;margin-inline:auto}
.revision-exam-figure{margin:6px 0!important}
@media(max-width:600px){main{padding:16px 14px;border-left-width:4px}h1{font-size:27px}h2{font-size:21px}pre{overflow-wrap:anywhere}main>nav{display:grid;gap:6px}}
}@media print{.revision-topic-bar{display:none!important}}`;
document.head.append(css);
const bar=document.createElement("div");bar.className="revision-topic-bar";bar.setAttribute("role","navigation");bar.setAttribute("aria-label","Revision topics");
const back=document.createElement("a");back.href="#revision-contents";back.textContent="Contents";
const select=document.createElement("select");select.setAttribute("aria-label","Jump to revision topic");
select.append(new Option("Choose a topic",""));
links.forEach(a=>select.append(new Option(a.textContent,a.hash)));
contents.id="revision-contents";
bar.append(back,select);main.prepend(bar);
select.addEventListener("change",()=>{if(select.value)location.hash=select.value});
function sync(){const match=links.find(a=>a.hash===location.hash);select.value=match?match.hash:"";}
window.addEventListener("hashchange",sync);sync();
})();
