(function buildAutumn1Module(){
 "use strict";
 const PMT={
  qp12:"https://pmt.physicsandmathstutor.com/download/Computer-Science/GCSE/Topic-Qs/OCR/1-Computer-systems/Set-A/1.2%20Memory%20and%20Storage%20QP.pdf",
  ms12:"https://pmt.physicsandmathstutor.com/download/Computer-Science/GCSE/Topic-Qs/OCR/1-Computer-systems/Set-A/1.2%20Memory%20and%20Storage%20MS.pdf",
  qp11:"https://pmt.physicsandmathstutor.com/download/Computer-Science/GCSE/Topic-Qs/OCR/1-Computer-systems/Set-A/1.1%20Systems%20Architecture%20QP.pdf",
  ms11:"https://pmt.physicsandmathstutor.com/download/Computer-Science/GCSE/Topic-Qs/OCR/1-Computer-systems/Set-A/1.1%20Systems%20Architecture%20MS.pdf"
 };
 const escape=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
 // OCR J277: selectively emphasise exam command words and specification terms.
 // Work on plain source text, escape all spans, and never mark code or SVG labels.
 function examWords(lesson,source,limit=4){
   const value=String(source??"");
   if(Array.isArray(lesson.highlights)&&lesson.highlights.length){
     const labels=[...lesson.highlights,"explain","describe","identify","state","compare","justify","calculate","evaluate","name"].map(String).filter(Boolean).sort((a,b)=>b.length-a.length);
     const escaped=labels.map(v=>v.split("").map(ch=>".*+?^{}()|[]\\".includes(ch)?"\\"+ch:ch).join("")).join("|");
     const rx=new RegExp("\\b("+escaped+")\\b","gi");
     let html="",position=0,count=0;const seen=new Set();
     for(const m of value.matchAll(rx)){
       if(count>=limit)break;
       const w=m[0],key=w.toLowerCase();
       if(seen.has(key))continue;
       seen.add(key);
       html+=escape(value.slice(position,m.index))+'<mark class="j277-exam-word">'+escape(w)+'</mark>';
       position=m.index+w.length;count++;
     }
     return html+escape(value.slice(position));
   }
   const terms=lesson.vis==="embedded-systems"
     ? /\b(embedded systems?|dedicated (?:function|purpose)|specific (?:function|purpose)|real-time|low power|limited user interface|sensor|input|output|ROM|RAM|actuator|explain|describe|identify|state|compare|justify|calculate)\b/gi
     : lesson.vis==="cpu-performance"
     ? /\b(clock speed|cache size|number of cores|CPU cores|parallel processing|cache|cores|explain|describe|identify|state|compare|justify|calculate)\b/gi
     : null;
   if(!terms)return escape(value);
   let html="",position=0,count=0;const seen=new Set();
   for(const match of value.matchAll(terms)){
     const word=match[0], key=word.toLowerCase();
     if(seen.has(key))continue;
     if(count>=limit)break;
     seen.add(key);
     html+=escape(value.slice(position,match.index));
     html+='<mark class="j277-exam-word">'+escape(word)+'</mark>';
     position=match.index+word.length;
     count++;
   }
   return html+escape(value.slice(position));
 }
 function svgScene(label,contents){
  return `<figure class="a1-scene"><svg viewBox="0 0 560 232" role="img" aria-label="${escape(label)}" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="3" width="554" height="226" rx="14" fill="#f7fbf8" stroke="#bfd5c7" stroke-width="2"/>${contents}</svg></figure>`;
 }
 const pill=(x,y,w,h,label,color="#e6f3eb",font=17)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${color}" stroke="#92b4a0"/><text x="${x+w/2}" y="${y+h/2+font/3}" fill="#1c573e" font-size="${font}" font-weight="800" text-anchor="middle" font-family="Arial,sans-serif">${escape(label)}</text>`;
 const note=(x,y,label,size=16)=>`<text x="${x}" y="${y}" fill="#254a3a" font-size="${size}" font-weight="700" font-family="Arial,sans-serif">${escape(label)}</text>`;
 const line=(x1,y1,x2,y2)=>`<path d="M${x1} ${y1} L${x2} ${y2}" stroke="#428063" stroke-width="3" fill="none" stroke-linecap="round"/>`;

 // Topic-specific visual explanations, rather than decorative labelled boxes.
 // Only opt-in J277 networking scenes use these illustrations.

 function j277NetworkExpansion(spec){
   const kind=String(spec.layout||"");
   const supported=["star-failure","mesh-failure","copper","fibre","wireless","media-compare","address-format","address-route","web-secure","email","transport","protocol-roles","standard"];
   if(!supported.includes(kind))return null;
   const title=String(spec.title||"Computer Science Diagram");
   const labels=Array.isArray(spec.boxes)?spec.boxes.map(String):[];
   const ink="#214b3a",green="#39816a",blue="#4c83ad",red="#c04e4e";
   const text=(x,y,value,size=18,weight=750,colour=ink)=>'<text x="'+x+'" y="'+y+'" font-family="Arial,sans-serif" text-anchor="middle" font-size="'+size+'" font-weight="'+weight+'" fill="'+colour+'">'+escape(String(value))+'</text>';
   const line=(x,y,x2,y2,colour=green,w=4,dash=false)=>'<path d="M'+x+' '+y+' L'+x2+' '+y2+'" stroke="'+colour+'" stroke-width="'+w+'" fill="none" stroke-linecap="round"'+(dash?' stroke-dasharray="10 8"':'')+'/>';
   const arrow=(x,y,x2,y2,colour=green)=>{const a=Math.atan2(y2-y,x2-x),p=Math.PI/6,l=12;return line(x,y,x2,y2,colour,4)+line(x2-Math.cos(a-p)*l,y2-Math.sin(a-p)*l,x2,y2,colour,3)+line(x2-Math.cos(a+p)*l,y2-Math.sin(a+p)*l,x2,y2,colour,3);};
   const box=(x,y,w,h,fill="#e4f2e9")=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="15" fill="'+fill+'" stroke="#81b19e" stroke-width="2.5"/>';
   const wrapped=(x,y,name,max=14,size=18)=>{
      const words=String(name||"?").split(/\s+/),lines=[];let current="";
      for(const word of words){if(current&&(current+" "+word).length>max){lines.push(current);current=word;}else current+=(current?" ":"")+word;}
      if(current)lines.push(current);
      const limited=lines.slice(0,3),top=y-(limited.length-1)*12;
      return limited.map((line,i)=>text(x,top+i*24,line,size)).join("");
   };
   const card=(x,y,w,h,label,colour="#e5f2e9",font=18)=>{
      return box(x,y,w,h,colour)+wrapped(x+w/2,y+h/2+6,label,w>170?20:14,font);
   };
   const dot=(x,y,r=26,c="#e0eefb")=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+blue+'" stroke-width="3"/>';
   const foot=String(spec.foot||"").slice(0,72);
   const render=(parts)=>'<figure class="a1-scene j277-rich-scene"><svg viewBox="0 0 560 340" role="img" aria-label="'+escape(title)+': '+escape(labels.join(", "))+'" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="3" width="554" height="334" rx="15" fill="#f8fbf9" stroke="#bfd5c7" stroke-width="2"/>'+text(280,36,title.slice(0,42),title.length>33?19:22,850)+parts+(foot?text(280,325,foot,foot.length>51?14:16,700):"")+'</svg></figure>';
   let a="";
   if(kind==="star-failure"||kind==="mesh-failure"){
      const pts=[[280,164],[92,104],[468,104],[105,255],[455,255]];
      const edges=kind==="star-failure"?[[0,1],[0,2],[0,3],[0,4]]:[[0,1],[0,2],[0,3],[0,4],[1,2],[1,3],[2,4],[3,4]];
      const failure=kind==="star-failure" && /fail|stop/i.test(title+" "+foot);
      for(const e of edges){
        const p=pts[e[0]],q=pts[e[1]],failed=kind==="mesh-failure"&&e[0]===1&&e[1]===3;
        a+=line(p[0],p[1],q[0],q[1],failed?red:green,failed?5:4,failed);
        if(failed)a+=text(79,189,"X",22,900,red);
      }
      pts.forEach((p,i)=>{
        let label=labels[i]||"NODE "+i;
        a+=dot(p[0],p[1],i===0?47:37,i===0?"#daeee3":"#e2eefb");
        if(kind==="star-failure"&&i===0)label=labels[0]||"SWITCH";
        a+=wrapped(p[0],p[1]+6,label,10,i===0?16:15);
      });
      if(failure)a+='<circle cx="280" cy="164" r="47" fill="#fff1ee" fill-opacity=".8" stroke="'+red+'" stroke-width="5"/>'+text(280,175,"X",39,900,red)+text(280,227,"CENTRE FAILS",16,800,red);
      if(kind==="mesh-failure")a+=text(280,292,"Alternative routes remain",17,780);
      return render(a);
   }
   if(kind==="copper"||kind==="fibre"||kind==="wireless"){
      a+=card(22,110,127,111,labels[0]||"DEVICE A","#e1effb",17);
      a+=card(411,110,127,111,labels[2]||"DEVICE B","#e2f1e7",17);
      if(kind==="copper"){
        a+=line(149,167,411,167,"#9c6a33",14);
        a+=line(149,167,411,167,"#f4cf73",5);
        for(let x=187;x<=377;x+=47)a+='<path d="M'+(x-13)+' 167 l9 -14 l9 28 l9 -14" fill="none" stroke="#634c2b" stroke-width="3"/>';
        a+=text(280,106,"ELECTRICAL SIGNAL",18,850);
      }else if(kind==="fibre"){
        a+=line(149,168,411,168,"#468aa6",17);
        a+=line(149,168,411,168,"#d7ecfa",9);
        for(let x=174;x<=398;x+=45)a+='<circle cx="'+x+'" cy="168" r="7" fill="#f9ce4c" stroke="#e9a932" stroke-width="2"/>';
        a+=text(280,108,"LIGHT PULSES",19,850);
      }else{
        a+='<path d="M163 166 Q190 90 216 166 T269 166 T322 166 T373 166 T405 166" fill="none" stroke="#397eaf" stroke-width="6"/>';
        for(let x=203;x<=356;x+=72)a+='<path d="M'+(x-21)+' 128 q21 -22 42 0 M'+(x-11)+' 136 q11 -11 22 0" fill="none" stroke="#4187b4" stroke-width="3"/>';
        a+=text(280,92,"RADIO WAVES",19,850);
      }
      a+=text(280,264,kind==="copper"?"COPPER CABLE":kind==="fibre"?"OPTICAL FIBRE":"WIRELESS CONNECTION",18,850);
      return render(a);
   }
   if(kind==="media-compare"){
     const rows=[["COPPER","Electrical","copper"],["FIBRE","Light","fibre"],["WI-FI","Radio","wireless"]];
     rows.forEach((r,i)=>{const y=86+i*75;
       a+=card(23,y,122,53,r[0],i===0?"#f7ead7":i===1?"#e4f2fa":"#e5f3e9",18);
       a+=line(162,y+26,369,y+26,i===0?"#b58445":i===1?"#5198b7":"#4eaf91",i===2?4:8,i===2);
       a+=card(390,y,142,53,r[1],"#f1f6f2",19);
     });
     return render(a);
   }
   if(kind==="address-format"){
      a+=card(26,87,508,87,labels[0]||"192.0.2.10","#e6f0f9",20);
      a+=card(26,191,508,87,labels[1]||"AA:BB:CC:DD:EE:FF","#e1f3e7",19);
      a+=text(280,181,"COMPARE THE TWO ADDRESS FORMATS",15,850);
      return render(a);
   }
   if(kind==="address-route"){
      const entries=[labels[0]||"PC / NIC","LAN SWITCH","ROUTER","REMOTE WEB"];
      const xs=[18,159,300,441],w=101;
      for(let i=0;i<4;i++){
         a+=card(xs[i],126,w,91,entries[i],i%2?"#e1f2e6":"#e3eef9",15);
         if(i<3)a+=arrow(xs[i]+w+2,172,xs[i+1]-4,172);
      }
      a+=text(142,101,"LOCAL MAC",18,850);
      a+=text(422,101,"NETWORK IP",18,850);
      a+=text(280,265,"SWITCH INSIDE LAN · ROUTER BETWEEN LANs",16,850);
      return render(a);
   }
   if(kind==="web-secure"){
      a+=card(27,91,226,122,"HTTP · WEB TRANSFER","#e3eff9",21);
      a+=card(307,91,226,122,"HTTPS · ENCRYPTED","#e2f3e9",19);
      a+='<rect x="391" y="222" width="61" height="50" rx="9" fill="#d4eadb" stroke="#3b8160" stroke-width="4"/>'+
         '<path d="M405 221 v-12 a17 17 0 0 1 34 0 v12" fill="none" stroke="#3b8160" stroke-width="5"/>';
      a+=text(280,287,"THE SECURE CONNECTION PROTECTS DATA IN TRANSIT",15,850);
      return render(a);
   }
   if(kind==="email"){
      a+=card(18,93,148,80,labels[0]||"SENDER","#e2eef9",17);
      a+=card(209,93,143,80,labels[1]||"MAIL SERVER","#e3f2e8",18);
      a+=card(395,93,146,80,labels[2]||"RECEIVER","#e7eef8",17);
      a+=arrow(169,134,205,134);
      a+=arrow(355,134,392,134);
      a+=text(280,233,"SMTP → SEND MAIL",20,850);
      a+=text(280,275,"IMAP / POP → ACCESS MAIL",18,850);
      return render(a);
   }
   if(kind==="transport"){
      const names=[labels[0]||"WEB REQUEST",labels[1]||"TCP",labels[2]||"IP"];
      names.forEach((v,i)=>{const x=22+i*181;a+=card(x,104,155,112,v,i===0?"#e1eefc":i===1?"#def3e6":"#f6ead6",19);if(i<2)a+=arrow(x+158,160,x+178,160);});
      a+=text(101,254,"APPLICATION",15,800)+text(280,254,"RELIABLE DELIVERY",15,800)+text(459,254,"ROUTING",15,800);
      return render(a);
   }
   if(kind==="protocol-roles"){
      const names=[["WEB","HTTP(S)"],["EMAIL","SMTP / IMAP"],["FILES","FTP"],["NETWORK","TCP / IP"]];
      names.forEach((pair,i)=>{const x=i%2?293:25,y=i>=2?191:83;
        a+=box(x,y,242,92,i===0?"#e0eefb":i===1?"#e0f3e8":i===2?"#f9ead5":"#e4eaf7");
        a+=text(x+121,y+34,pair[0],19,850)+text(x+121,y+66,pair[1],19,850);
      });
      return render(a);
   }
   if(kind==="standard"){
      a+=card(25,112,145,126,labels[0]||"MAKER A","#e2eefb",18);
      a+=card(208,117,145,116,labels[1]||"SHARED RULES","#f7ecd4",18);
      a+=card(390,112,145,126,labels[2]||"MAKER B","#e0f2e7",18);
      a+=arrow(173,172,205,172)+arrow(356,172,388,172);
      a+=text(280,276,"INTEROPERABILITY THROUGH AGREED RULES",16,850);
      return render(a);
   }
   return null;
 }
 function networkScene(spec){
   const esc=escape;
   const title=String(spec.title||"Network diagram");
   const svg=(parts)=>'<figure class="a1-scene j277-network-scene"><svg viewBox="0 0 560 340" role="img" aria-label="'+esc(title)+'" xmlns="http://www.w3.org/2000/svg">'+
     '<rect x="3" y="3" width="554" height="334" rx="15" fill="#f7fbf8" stroke="#c0d8c9" stroke-width="2"/>'+
     '<text x="280" y="36" text-anchor="middle" font-family="Arial,sans-serif" font-size="22" font-weight="850" fill="#173f31">'+esc(title.slice(0,38))+'</text>'+parts+'</svg></figure>';
   const rounded=(x,y,w,h,fill="#e5f0fb")=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="13" fill="'+fill+'" stroke="#7da795" stroke-width="2.5"/>';
   const txt=(x,y,t,size=18,weight=800)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-family="Arial,sans-serif" font-size="'+size+'" font-weight="'+weight+'" fill="#1e523e">'+esc(t)+'</text>';
   const connector=(x1,y1,x2,y2,dash=false)=>'<path d="M'+x1+' '+y1+' L'+x2+' '+y2+'" stroke="#477c79" stroke-width="4" stroke-linecap="round" fill="none"'+(dash?' stroke-dasharray="9 7"':'')+'/>';
   const arrow=(x1,y1,x2,y2)=>connector(x1,y1,x2,y2)+'<path d="M'+(x2-10)+' '+(y2-8)+' L'+x2+' '+y2+' L'+(x2-10)+' '+(y2+8)+'" fill="none" stroke="#477c79" stroke-width="3" stroke-linejoin="round"/>';
   const node=(x,y,title)=>rounded(x-67,y-32,134,64,"#e1effa")+txt(x,y+7,title,16);
   const foot=(t)=>txt(280,321,t,16,750);
   const kind=String(spec.layout);
   let a="";
   if(kind==="lanwan"){
     a+=rounded(19,61,239,232,"#e8f2fb")+rounded(302,61,239,232,"#e4f3e8");
     a+=txt(138,88,"LAN · ONE SITE",20)+txt(421,88,"WAN · MANY SITES",19);
     [[69,134],[198,134],[138,240]].forEach(p=>a+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="23" fill="#d3e9fa" stroke="#4881a6" stroke-width="3"/>');
     a+=connector(69,156,138,216)+connector(198,156,138,216);
     a+=txt(69,140,"PC",15)+txt(198,140,"PC",15)+txt(138,246,"SW",14);
     a+=rounded(321,126,94,69,"#eaf8ef")+rounded(431,217,94,68,"#eaf8ef");
     a+=txt(368,154,"SCHOOL",15)+txt(368,175,"A",18)+txt(478,244,"SCHOOL",15)+txt(478,265,"B",18);
     a+=connector(402,191,445,228)+txt(437,209,"LONG LINK",12);
     a+=txt(138,281,"Local connections",15)+txt(421,112,"Across towns",16);
     return svg(a);
   }
   if(kind==="bandwidth"){
     a+=txt(112,79,"CONNECTED USERS",18);
     [120,174,229].forEach((y,i)=>{a+=rounded(36,y-20,107,42,i%2?"#e5f2fb":"#e4f2ec");a+=txt(89,y+8,"USER "+(i+1),14);a+=connector(143,y,227,174);});
     a+=rounded(227,109,110,131,"#f4eccc")+txt(282,144,"SHARED",18)+txt(282,171,"LINK",21)+txt(282,206,"Mb/s",20);
     a+=arrow(340,174,392,174)+rounded(393,117,130,115,"#e0f2e7")+txt(458,153,"NETWORK",19)+txt(458,181,"SERVICE",19);
     a+=foot("More users may share the same capacity.");
     return svg(a);
   }
   if(kind==="clientserver"){
     a+=rounded(219,106,122,156,"#dff1e4")+txt(280,153,"SERVER",22);
     [185,207,229].forEach(y=>a+=connector(243,y,317,y));
     [[91,118],[94,255],[466,161]].forEach((p,i)=>{a+=node(p[0],p[1],"CLIENT "+(i+1));a+=connector(p[0]<200?158:399,p[1],p[0]<200?219:341,178);});
     a+=txt(280,287,"Clients request · server provides",17);
     return svg(a);
   }
   if(kind==="peer"){
     const pts=[[280,95],[116,237],[446,237]];
     [[0,1],[0,2],[1,2]].forEach(e=>{const p=pts[e[0]],q=pts[e[1]];a+=connector(p[0],p[1],q[0],q[1]);});
     pts.forEach((p,i)=>a+=node(p[0],p[1],"PEER "+(i+1)));
     a+=txt(280,304,"Each device can send and receive",17);
     return svg(a);
   }
   if(kind==="switch"){
     const pts=[[279,174],[94,111],[464,111],[94,260],[464,260]];
     for(let i=1;i<5;i++)a+=connector(pts[0][0],pts[0][1],pts[i][0],pts[i][1]);
     a+=rounded(202,131,154,86,"#def1e4")+txt(279,165,"LAN SWITCH",18)+txt(279,191,"MAC",19);
     ["PC A","PC B","PRINTER","SERVER"].forEach((name,i)=>a+=node(pts[i+1][0],pts[i+1][1],name));
     a+=txt(280,313,"Forwards traffic inside the LAN",16);
     return svg(a);
   }
   if(kind==="router"){
     a+=rounded(21,87,187,180,"#e8f3fc")+rounded(351,87,187,180,"#e4f2e9");
     a+=txt(114,125,"SCHOOL LAN",18)+txt(445,125,"OTHER NETWORK",17);
     a+=node(114,190,"PC")+node(445,190,"SERVER");
     a+=rounded(231,148,98,85,"#f7eccf")+txt(280,182,"ROUTER",18)+txt(280,204,"IP",17);
     a+=arrow(184,190,231,190)+arrow(329,190,376,190);
     a+=txt(280,307,"IP helps route between networks",17);
     return svg(a);
   }
   if(kind==="dns"){
     a+=rounded(23,93,155,92,"#e4eef9")+rounded(204,93,154,92,"#e1f2e7")+rounded(384,93,154,92,"#f8ecd4");
     a+=txt(100,130,"BROWSER",19)+txt(100,156,"Domain name",14);
     a+=txt(281,130,"DNS",21)+txt(281,156,"Lookup service",14);
     a+=txt(461,130,"WEB SERVER",18)+txt(461,156,"IP destination",14);
     a+=arrow(178,113,202,113);
     a+=connector(204,179,178,179)+txt(190,218,"IP back",14);
     a+=connector(99,185,99,253)+arrow(101,254,460,254)+connector(460,254,460,185);
     a+=txt(280,242,"BROWSER USES IP TO CONTACT SERVER",16);
     a+=foot("Name → DNS lookup → IP → web request");
     return svg(a);
   }
   if(kind==="cloud"){
     a+=node(91,218,"LAPTOP")+node(471,218,"TABLET");
     a+=connector(158,218,198,163)+connector(362,163,404,218);
     a+=rounded(197,91,165,161,"#e2f3e9");
     a+='<path d="M235 110 C231 86 277 72 291 100 C315 65 365 98 342 125" fill="none" stroke="#609f8a" stroke-width="5"/>';
     a+=txt(280,169,"CLOUD",25)+txt(280,200,"REMOTE FILES",18);
     a+=foot("Data is held on remote servers");
     return svg(a);
   }
   return null;
 }

 function j277SecurityScene(spec){
   const kind=String(spec.layout||"");
   const names=["attack-flow","malware-types","phishing","email-warning","ransomware","attack-patterns","brute","dos","intercept","database","security-cycle","firewall","antimalware","access","security-layers","login","lockout","encryption","pentest","feedback","error-types","assessment","command-words","mark-explain"];
   if(!names.includes(kind))return null;
   const title=String(spec.title||"J277 Diagram"),labels=Array.isArray(spec.boxes)?spec.boxes.map(String):[];
   const ink="#204c3d",green="#3b8c6b",blue="#367dab",red="#c55c5c",orange="#dfac47";
   const esc=escape;
   const text=(x,y,v,size=18,w=800,c=ink)=>'<text x="'+x+'" y="'+y+'" font-family="Arial,sans-serif" text-anchor="middle" font-size="'+size+'" font-weight="'+w+'" fill="'+c+'">'+esc(String(v))+'</text>';
   const line=(x,y,x2,y2,color=green,width=4,dashed=false)=>'<path d="M'+x+' '+y+' L'+x2+' '+y2+'" stroke="'+color+'" stroke-width="'+width+'" stroke-linecap="round" fill="none"'+(dashed?' stroke-dasharray="9 6"':'')+'/>';
   const arrow=(x,y,x2,y2,color=green)=>{const a=Math.atan2(y2-y,x2-x),q=Math.PI/6,l=11;return line(x,y,x2,y2,color,4)+line(x2-Math.cos(a-q)*l,y2-Math.sin(a-q)*l,x2,y2,color,3)+line(x2-Math.cos(a+q)*l,y2-Math.sin(a+q)*l,x2,y2,color,3);};
   const rect=(x,y,w,h,colour="#e5f1eb",stroke="#8ab5a3")=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="14" fill="'+colour+'" stroke="'+stroke+'" stroke-width="2.5"/>';
   const split=(raw,max)=>{const words=String(raw||"?").split(/\s+/),out=[];let current="";for(const w of words){if(current && (current+" "+w).length>max){out.push(current);current=w;}else current+=(current?" ":"")+w;}if(current)out.push(current);return out.slice(0,3);};
   const label=(x,y,raw,font=18,max=14)=>{const lines=split(raw,max);return lines.map((word,i)=>text(x,y-(lines.length-1)*13+i*26,word,font)).join("");};
   const card=(x,y,w,h,name,colour="#e6f2ea")=>rect(x,y,w,h,colour)+label(x+w/2,y+h/2+7,name,w>=210?19:17,w>=210?20:14);
   const icon=(type,cx,cy,col=green)=>{
     if(type==="mail")return '<rect x="'+(cx-34)+'" y="'+(cy-22)+'" width="68" height="45" rx="5" fill="#f0f7fb" stroke="'+col+'" stroke-width="4"/>'+
       '<path d="M'+(cx-34)+' '+(cy-20)+' L'+cx+' '+(cy+5)+' L'+(cx+34)+' '+(cy-20)+'" fill="none" stroke="'+col+'" stroke-width="3"/>';
     if(type==="lock")return '<rect x="'+(cx-28)+'" y="'+(cy-3)+'" width="56" height="47" rx="8" fill="#e9f2e9" stroke="'+col+'" stroke-width="4"/>'+
       '<path d="M'+(cx-19)+' '+(cy-3)+' v-12 a19 19 0 0 1 38 0 v12" fill="none" stroke="'+col+'" stroke-width="5"/>'+
       '<circle cx="'+cx+'" cy="'+(cy+18)+'" r="4" fill="'+col+'"/>';
     if(type==="shield")return '<path d="M'+cx+' '+(cy-43)+' l39 16 v29 c0 26 -23 40 -39 49 c-16 -9 -39 -23 -39 -49 v-29z" fill="#e0f2e7" stroke="'+col+'" stroke-width="4"/>';
     if(type==="server")return '<rect x="'+(cx-39)+'" y="'+(cy-48)+'" width="78" height="93" rx="10" fill="#e5eef9" stroke="'+col+'" stroke-width="4"/>'+
       [0,1,2].map(i=>'<path d="M'+(cx-28)+' '+(cy-31+i*27)+' h56" stroke="'+col+'" stroke-width="5"/><circle cx="'+(cx-20)+'" cy="'+(cy-23+i*27)+'" r="4" fill="'+col+'"/>').join("");
     if(type==="document")return '<path d="M'+(cx-32)+' '+(cy-40)+' h46 l18 20 v62 h-64z" fill="#eff6f9" stroke="'+col+'" stroke-width="4"/>'+
       '<path d="M'+(cx+14)+' '+(cy-40)+' v20 h18 M'+(cx-22)+' '+(cy-1)+' h43 M'+(cx-22)+' '+(cy+14)+' h38" fill="none" stroke="'+col+'" stroke-width="3"/>';
     if(type==="person")return '<circle cx="'+cx+'" cy="'+(cy-18)+'" r="19" fill="#e4eef7" stroke="'+col+'" stroke-width="3"/>'+
       '<path d="M'+(cx-35)+' '+(cy+40)+' q0 -40 35 -40 q35 0 35 40" fill="#e4eef7" stroke="'+col+'" stroke-width="3"/>';
     if(type==="database")return '<ellipse cx="'+cx+'" cy="'+(cy-32)+'" rx="36" ry="14" fill="#e7f3ef" stroke="'+col+'" stroke-width="3"/>'+
       '<path d="M'+(cx-36)+' '+(cy-32)+' v63 q36 26 72 0 v-63 M'+(cx-36)+' '+(cy+10)+' q36 22 72 0" fill="#e7f3ef" stroke="'+col+'" stroke-width="3"/>';
     if(type==="magnify")return '<circle cx="'+(cx-10)+'" cy="'+(cy-13)+'" r="31" fill="#eff6fa" stroke="'+col+'" stroke-width="5"/>'+
       '<path d="M'+(cx+12)+' '+(cy+10)+' l32 32" fill="none" stroke="'+col+'" stroke-width="7"/>';
     return '<circle cx="'+cx+'" cy="'+cy+'" r="34" fill="#e8f3ef" stroke="'+col+'" stroke-width="4"/>';
   };
   const foot=String(spec.foot||"").slice(0,72);
   const render=(body)=>'<figure class="a1-scene j277-security-scene"><svg viewBox="0 0 560 340" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+esc(title)+': '+esc(labels.join(", "))+'"><rect x="3" y="3" width="554" height="334" rx="15" fill="#f8fbf9" stroke="#bfd5c7" stroke-width="2"/>'+text(280,39,title.slice(0,43),title.length>33?18:22,850)+body+(foot?text(280,326,foot,foot.length>54?13:16,700):"")+'</svg></figure>';
   const name=(i,fallback)=>labels[i]||fallback;
   let a="";
   if(["phishing","email-warning"].includes(kind)){
     a+=rect(24,74,283,209,"#e8f1fb");
     a+=text(160,106,"INBOX · UNEXPECTED MESSAGE",15,850);
     a+=icon("mail",72,154,red);
     a+=text(191,152,"SENDER: ?",20,850,red);
     a+=line(122,171,272,171,red,3);
     a+=text(174,201,"URGENT · CLICK LINK",16,850,red);
     a+=card(122,218,171,49,name(0,"SUSPICIOUS LINK"),"#fbe9e5");
     a+=arrow(309,173,362,173,red);
     a+=icon("lock",443,156,red);
     a+=text(441,239,"ACCOUNT RISK",19,850,red);
     return render(a);
   }
   if(kind==="ransomware"){
     a+=icon("document",90,161,blue)+icon("lock",280,149,red)+icon("document",467,161,red);
     a+=arrow(145,158,224,158,red)+arrow(337,158,408,158,red);
     a+=text(90,243,name(0,"FILES"),18)+text(280,243,name(1,"LOCKED"),18,850,red)+text(467,243,name(2,"UNAVAILABLE"),18,850,red);
     a+=text(280,280,"ACCESS TO DATA IS DISRUPTED",18,800,red);
     return render(a);
   }
   if(kind==="dos"){
     a+=icon("server",320,166,red);
     for(let i=0;i<6;i++){const y=88+i*30; a+='<circle cx="48" cy="'+y+'" r="12" fill="#e4effb" stroke="'+blue+'" stroke-width="2"/>';
       a+=arrow(65,y,259,145+(y-160)*.23,red);}
     a+=text(137,70,"EXCESSIVE REQUESTS",17,850,red);
     a+=text(321,252,"OVERLOADED",19,850,red);
     a+=icon("person",472,154,blue)+text(473,260,"WAITING USER",16);
     a+=line(380,167,417,167,red,5)+text(405,149,"X",25,850,red);
     return render(a);
   }
   if(kind==="intercept"){
     a+=icon("person",86,191,blue)+icon("person",475,191,blue);
     a+=arrow(146,194,423,194,blue);
     a+=icon("magnify",279,108,red);
     a+=line(279,143,279,184,red,4,true);
     a+=text(280,68,"POSSIBLE EAVESDROPPER",16,850,red);
     a+=text(88,269,name(0,"SENDER"),18)+text(473,269,name(2,"RECEIVER"),18);
     a+=text(280,230,"TRANSMITTED DATA",16,800);
     return render(a);
   }
   if(kind==="firewall"){
     a+=icon("shield",280,164,green);
     a+=text(280,180,"RULES",18,850);
     a+=arrow(51,128,227,151,green)+arrow(332,147,492,128,green);
     a+=arrow(51,225,218,183,red);
     a+=text(123,101,"ALLOWED REQUEST",17)+text(122,258,"BLOCKED REQUEST",17,850,red);
     a+=text(453,103,"SCHOOL LAN",17);
     a+=text(346,237,"X",33,900,red);
     return render(a);
   }
   if(kind==="encryption"){
     a+=card(20,118,145,112,name(0,"PLAINTEXT"),"#e2eefb");
     a+=icon("lock",281,151,green);
     a+=arrow(168,174,241,174)+arrow(327,174,395,174);
     a+=card(398,118,142,112,name(2,"CIPHERTEXT"),"#e1f2e6");
     a+=text(91,260,"READABLE",17)+text(281,260,"KEY",17)+text(469,260,"SCRAMBLED",17);
     return render(a);
   }
   if(kind==="lockout"||kind==="brute"||kind==="login"){
     const top=kind==="login"?"SECOND FACTOR":"REPEATED GUESSES";
     a+=text(124,83,top,17,850,kind==="login"?green:red);
     for(let i=0;i<3;i++){
       a+=card(23+i*83,113,70,62,kind==="login"?["ID","PASS","APP"][i]:"TRY "+(i+1),kind==="login"?"#e4effb":"#fbede7");
     }
     a+=arrow(286,144,354,144,kind==="login"?green:red);
     a+=icon("lock",421,146,kind==="login"?green:red);
     a+=text(421,246,kind==="login"?"SECOND CHECK":"LIMIT / LOCKOUT",18,850);
     a+=text(280,283,kind==="brute"?"An attack tries many passwords":kind==="lockout"?"Blocking attempts reduces guesses":"Two independent checks reduce risk",17);
     return render(a);
   }
   if(kind==="database"){
     a+=icon("document",88,169,blue);
     a+=arrow(146,169,232,169,red)+icon("database",282,169,red)+arrow(339,169,422,169,red)+icon("document",466,169,red);
     a+=text(89,262,name(0,"INPUT"),16)+text(282,262,"DATABASE QUERY",17)+text(465,262,"RECORDS",17);
     a+=text(280,93,"UNTRUSTED INPUT MUST BE HANDLED SAFELY",16,850,red);
     return render(a);
   }
   if(kind==="antimalware"||kind==="attack-flow"){
     a+=icon("document",91,161,kind==="attack-flow"?red:blue);
     a+=arrow(151,162,229,162,kind==="attack-flow"?red:green);
     a+=icon("shield",281,164,kind==="attack-flow"?red:green);
     a+=arrow(338,162,407,162,kind==="attack-flow"?red:green);
     a+=icon("document",467,161,kind==="attack-flow"?red:green);
     a+=text(91,264,name(0,"FILE"),17)+text(281,264,name(1,kind==="attack-flow"?"MALWARE":"SCAN"),17)+text(467,264,name(2,"RESULT"),17);
     return render(a);
   }
   if(kind==="access"){
     a+=icon("person",93,165,blue)+icon("lock",278,151,green)+icon("database",464,166,green);
     a+=arrow(149,166,231,166,blue)+arrow(325,166,413,166,green);
     a+=text(92,263,name(0,"USER"),17)+text(280,263,name(1,"PERMISSIONS"),17)+text(466,263,name(2,"PRIVATE FILES"),17);
     return render(a);
   }
   if(kind==="security-layers"){
     a+=rect(21,77,518,231,"#e2eef9");
     a+=rect(73,119,415,158,"#e0f2e7");
     a+=rect(149,156,262,89,"#faf0db");
     a+=text(280,106,name(0,"FIREWALL"),19,850);
     a+=text(280,145,name(1,"ANTI-MALWARE"),18,850);
     a+=text(280,192,name(2,"PERMISSIONS"),19,850);
     a+=text(280,221,"PROTECTED RESOURCES",15,850);
     return render(a);
   }
   if(kind==="malware-types"||kind==="attack-patterns"||kind==="error-types"||kind==="command-words"){
     const words=kind==="malware-types"?["TROJAN","WORM","RANSOMWARE"]:kind==="command-words"?["STATE","DESCRIBE","EXPLAIN","COMPARE"]:labels.slice(0,kind==="error-types"?3:3);
     const n=words.length,wide=(512-14*(n-1))/n;
     words.forEach((w,i)=>{const x=24+i*(wide+14);
       a+=rect(x,91,wide,194,i%2?"#e7f4ec":"#e8effa");
       const ico=kind==="malware-types"?(i===2?"lock":i===1?"document":"shield"):kind==="attack-patterns"?(i===0?"mail":i===1?"document":"server"):kind==="error-types"?"document":"magnify";
       a+=icon(ico,x+wide/2,159,kind==="attack-patterns"||kind==="malware-types"?red:green);
       a+=label(x+wide/2,253,w,n===4?16:18,n===4?10:12);
     });
     return render(a);
   }
   if(kind==="pentest"||kind==="security-cycle"||kind==="feedback"||kind==="assessment"||kind==="mark-explain"){
     const types=kind==="pentest"?["document","magnify","document"]:kind==="feedback"?["document","magnify","document"]:kind==="assessment"?["document","magnify","document"]:kind==="mark-explain"?["document","magnify","shield"]:["magnify","document","shield"];
     for(let i=0;i<3;i++){
       const x=103+i*173;
       a+=rect(x-75,96,150,164,i===1?"#eff5dc":"#e4f1ed");
       a+=icon(types[i],x,152,green);
       a+=label(x,230,name(i,["STEP 1","STEP 2","STEP 3"][i]),16,15);
       if(i<2)a+=arrow(x+76,168,x+96,168);
     }
     return render(a);
   }
   return null;
 }

 function j277SpringScene(spec){
  const mode=String(spec.layout||"");
  const supported=["os-ui","memory-map","multitask","driver-flow","file-tree","os-users","defrag","utility","ethics-map","data-flow","law-map","licensing","stakeholders","decomposition","abstraction","algorithm-steps","ipo","flowchart","trace-grid","code-trace"];
  if(!supported.includes(mode))return null;
  const title=String(spec.title||"J277 learning diagram"),words=(Array.isArray(spec.boxes)?spec.boxes:[]).map(x=>String(x).slice(0,30));
  const e=escape,green="#398266",ink="#244f3d",blue="#497fa7",orange="#ba7c2e",red="#b65053";
  const t=(x,y,v,size=17,col=ink,weight=800)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-family="Arial,sans-serif" font-size="'+size+'" font-weight="'+weight+'" fill="'+col+'">'+e(String(v))+'</text>';
  const shape=(x,y,w,h,col="#e3f2e9",r=11)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+col+'" stroke="#79a991" stroke-width="2.5"/>';
  const link=(x,y,x2,y2,colour=green,dash=false)=>'<path d="M'+x+' '+y+' L'+x2+' '+y2+'" fill="none" stroke="'+colour+'" stroke-width="4" stroke-linecap="round"'+(dash?' stroke-dasharray="8 6"':'')+'/>';
  const arrow=(x,y,x2,y2,colour=green)=>{const a=Math.atan2(y2-y,x2-x),l=11;return link(x,y,x2,y2,colour)+link(x2-Math.cos(a-.55)*l,y2-Math.sin(a-.55)*l,x2,y2,colour)+link(x2-Math.cos(a+.55)*l,y2-Math.sin(a+.55)*l,x2,y2,colour);};
  const multiline=(x,y,txt,max=16,sz=18)=>{
   const ws=String(txt||"?").split(/\s+/),out=[];let line="";
   ws.forEach(w=>{if(line&&(line+" "+w).length>max){out.push(line);line=w;}else line+=(line?" ":"")+w;});
   if(line)out.push(line);
   const arr=out.slice(0,3);return arr.map((v,i)=>t(x,y-(arr.length-1)*12+i*24,v,sz)).join("");
  };
  const card=(x,y,w,h,txt,col="#e4f1e9",sz=18)=>shape(x,y,w,h,col)+multiline(x+w/2,y+h/2+6,txt,w>180?20:14,sz);
  const foot=String(spec.foot||"").slice(0,68);
  const frame=body=>'<figure class="a1-scene j277-spring-scene"><svg viewBox="0 0 560 340" role="img" aria-label="'+e(title)+': '+e(words.join(", "))+'" xmlns="http://www.w3.org/2000/svg">'+shape(3,3,554,334,"#f8fbf9",15)+t(280,39,title.slice(0,44),title.length>34?18:22)+body+(foot?t(280,323,foot,foot.length>50?14:16):"")+'</svg></figure>';
  const named=(i,defaultVal)=>words[i]||defaultVal;let b="";
  if(mode==="os-ui"){
   b+=shape(28,74,244,209,"#e3eef9")+shape(299,74,233,209,"#e4f2e8");
   b+=t(150,102,"GUI",21)+t(413,102,"CLI",21);
   b+=shape(47,121,208,144,"#f6fafc")+shape(315,121,201,144,"#172e28");
   for(let i=0;i<3;i++){const x=75+(i%2)*89,y=143+Math.floor(i/2)*66;b+=shape(x,y,61,51,i===1?"#c9eac9":"#d7e8fc");}
   b+=t(414,155,"> open file",17,"#a5f6c8")+t(414,192,"> save",17,"#a5f6c8")+t(414,228,"> _",17,"#a5f6c8");
  }else if(mode==="memory-map"){
   b+=t(280,83,"TOTAL AVAILABLE RAM",18);
   const cols=["#a8d6ef","#d8efce","#f8e6bc","#f4cece"];const labels=[named(0,"App A"),named(1,"App B"),named(2,"App C"),"FREE"];
   for(let i=0;i<4;i++){const x=28+i*128;b+=shape(x,117,116,122,cols[i]);b+=multiline(x+58,184,labels[i],11,18);}
   b+=arrow(280,96,280,113)+t(280,275,"OS allocates separate portions to applications",16);
  }else if(mode==="multitask"){
   const apps=[named(0,"Browser"),named(1,"Music"),named(2,"Editor")];
   b+=t(280,79,"ILLUSTRATIVE CPU TIME SLICES",17);
   for(let i=0;i<3;i++){
    const y=102+i*64;b+=card(20,y,112,45,apps[i],i%2?"#e8f4df":"#e6edf9",15);
    for(let k=0;k<7;k++){const x=149+k*54;const active=(k%3)===i;b+=shape(x,y,47,43,active?"#a9ddbf":"#edf0ee",5);if(active)b+=t(x+23,y+28,"RUN",12);}
   }
   b+=t(280,313,"A CPU can switch between tasks to support multitasking",15);
  }else if(mode==="driver-flow"){
   const labs=[named(0,"Application"),named(1,"OS / driver"),named(2,"Peripheral")];
   labs.forEach((v,i)=>{const x=22+i*179;b+=card(x,116,153,119,v,i===0?"#e2effb":i===1?"#e2f2e8":"#f8ead5");if(i<2)b+=arrow(x+156,171,x+175,171);});
   b+=t(280,276,"Drivers enable device-specific communication",16);
  }else if(mode==="file-tree"){
   b+=card(205,63,150,60,named(0,"Documents"),"#dceaf8");
   b+=link(280,123,280,156)+link(113,156,447,156)+link(113,156,113,182)+link(447,156,447,182);
   b+=card(32,184,162,64,named(1,"Coursework"),"#e0f2e7");
   b+=card(366,184,162,64,named(2,"Revision"),"#f9ebd3");
   b+=t(280,288,"Folders organise named files",18);
  }else if(mode==="os-users"){
   const labels=[named(0,"Student"),named(1,"Teacher"),named(2,"Administrator")];
   labels.forEach((v,i)=>{const x=20+i*177;b+=card(x,99,157,118,v,["#e4effb","#e5f2e6","#f8ecd9"][i]);b+=t(x+79,255,i===0?"LIMITED":i===1?"STAFF":"HIGHER",16);});
  }else if(mode==="defrag"){
   const raw=["A","B","A","FREE","C","B","FREE","A","C"],fixed=["A","A","A","B","B","C","C","FREE","FREE"];
   for(let row=0;row<2;row++){
    b+=t(279,row?218:91,row?"AFTER · CONTIGUOUS GROUPS":"BEFORE · FRAGMENTED",18);
    (row?fixed:raw).forEach((name,i)=>{const x=28+i*57,y=row?232:106;
     const col=name==="A"?"#bad8f5":name==="B"?"#c3e9cc":name==="C"?"#f6e1a9":"#ecf0ed";
     b+=shape(x,y,50,56,col,5)+t(x+25,y+33,name,name==="FREE"?10:18);
    });
   }
   b+=t(280,191,"REARRANGE DATA ON A MAGNETIC HARD DISK",15);
  }else if(mode==="utility"){
   const ico=[named(0,"Encryption"),named(1,"Compression"),named(2,"Defrag")];
   const utilityOverviewIcons=spec.newLearningUtilityIcons===true&&ico.join("|")==="Encryption|Compression|Defragmentation";
   ico.forEach((v,i)=>{
    const x=18+i*180,col=["#e1effa","#e2f2e7","#f8edd4"][i];
    if(!utilityOverviewIcons){b+=card(x,97,163,167,v,col,18);return;}
    b+=shape(x,97,163,167,col)+t(x+81.5,231,v,18);
    // Subject-specific pictograms: locked data, smaller file, contiguous disk blocks.
    const icons=[
     '<path d="M31 39V27a19 19 0 0 1 38 0v12" fill="none" stroke="#497fa7" stroke-width="5" stroke-linecap="round"/><rect x="22" y="39" width="56" height="43" rx="8" fill="#f8fbff" stroke="#497fa7" stroke-width="4"/><circle cx="50" cy="56" r="4.5" fill="#497fa7"/><path d="M50 60v10" stroke="#497fa7" stroke-width="4" stroke-linecap="round"/>',
     '<rect x="16" y="10" width="68" height="70" rx="6" fill="none" stroke="#398266" stroke-width="2.5" stroke-dasharray="5 5"/><rect x="32" y="29" width="36" height="34" rx="4" fill="#f8fbf9" stroke="#398266" stroke-width="3.5"/><path d="M17 11L30 26M21 26h9v-9M83 11L70 26M79 26h-9v-9M17 79L30 66M21 66h9v9M83 79L70 66M79 66h-9v9" fill="none" stroke="#398266" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M40 40h20M40 48h20M40 56h12" stroke="#398266" stroke-width="2.5" stroke-linecap="round"/>',
     '<g stroke="#9c7839" stroke-width="1.8"><rect x="8" y="9" width="18" height="19" rx="2" fill="#bad8f5"/><rect x="30" y="9" width="18" height="19" rx="2" fill="#f6e1a9"/><rect x="52" y="9" width="18" height="19" rx="2" fill="#bad8f5"/><rect x="74" y="9" width="18" height="19" rx="2" fill="#f6e1a9"/><path d="M50 34v17m-7-7 7 7 7-7" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><rect x="8" y="59" width="18" height="19" rx="2" fill="#bad8f5"/><rect x="30" y="59" width="18" height="19" rx="2" fill="#bad8f5"/><rect x="52" y="59" width="18" height="19" rx="2" fill="#f6e1a9"/><rect x="74" y="59" width="18" height="19" rx="2" fill="#f6e1a9"/></g>'
    ];
    b+='<g transform="translate('+(x+31.5)+' 113)" aria-hidden="true">'+icons[i]+'</g>';
   });
   b+=t(280,289,"Utilities perform additional maintenance or protection tasks",15);
  }else if(mode==="ethics-map"||mode==="stakeholders"){
   const entries=words.slice(0,4);while(entries.length<4)entries.push(["Privacy","Environment","Access","Culture"][entries.length]);
   entries.forEach((v,i)=>{const x=18+(i%2)*265,y=77+Math.floor(i/2)*111;b+=card(x,y,249,93,v,["#e0ecf8","#e3f2e8","#f8e9d5","#eeeafa"][i],18);});
  }else if(mode==="data-flow"){
   const labs=[named(0,"Collect"),named(1,"Store"),named(2,"Use")];
   labs.forEach((v,i)=>{const x=20+i*179;b+=card(x,111,153,117,v,["#e1ecfa","#e3f3e6","#f8ebd7"][i]);if(i<2)b+=arrow(x+156,166,x+176,166);});
   b+=t(280,277,"Handle personal data lawfully and securely",17);
  }else if(mode==="law-map"){
   const entries=words.length?words:["Data protection","Computer misuse","Copyright"];
   for(let i=0;i<3;i++){const x=19+i*181;b+=card(x,94,163,170,entries[i]||"Law",["#e2eefa","#e0f2e9","#faebd7"][i],17);}
  }else if(mode==="licensing"){
   b+=card(24,102,238,154,named(0,"OPEN SOURCE"),"#e5f1e9",21);
   b+=card(299,102,238,154,named(1,"PROPRIETARY"),"#e3eefb",20);
   b+=t(280,289,"Licence conditions govern copying, using and changing code",15);
  }else if(mode==="decomposition"){
   b+=card(210,68,140,68,named(0,"Main problem"),"#e1eefb");
   b+=link(280,136,280,167)+link(100,167,460,167);
   const names=[named(1,"Input"),named(2,"Calculate"),named(3,"Output")];
   names.forEach((v,i)=>{const x=23+i*176;b+=link(x+79,167,x+79,203)+card(x,207,158,65,v,"#e3f2e8",16);});
  }else if(mode==="abstraction"){
   b+=card(25,104,220,147,named(0,"All real-world details"),"#e6eefb",19);
   b+=arrow(253,179,310,179);
   b+=card(319,104,214,147,named(1,"Relevant features"),"#e1f2e7",19);
   b+=t(280,284,"Keep what the solution needs · leave out the rest",16);
  }else if(mode==="algorithm-steps"){
   const parts=[named(0,"Start"),named(1,"Action 1"),named(2,"Action 2"),named(3,"Finish")];
   for(let i=0;i<4;i++){const x=12+i*139;b+=card(x,119,124,105,parts[i],i%2?"#e2f2e8":"#e3eefb",16);if(i<3)b+=arrow(x+126,172,x+135,172);}
  }else if(mode==="ipo"){
   const labels=[named(0,"Input"),named(1,"Process"),named(2,"Output")];
   for(let i=0;i<3;i++){const x=20+i*179;b+=card(x,112,157,131,labels[i],["#e2edf9","#f8ecd5","#e2f2e8"][i]);if(i<2)b+=arrow(x+159,173,x+176,173);}
   b+=t(280,280,"List the actual data and transformation, not just their names",15);
  }else if(mode==="flowchart"){
   b+=shape(37,141,131,72,"#e5effa",36)+t(102,181,named(0,"START"),17);
   b+=arrow(169,177,213,177);
   b+='<path d="M282 93 L365 177 L282 262 L199 177 Z" fill="#f9edd5" stroke="#ba903a" stroke-width="3"/>';
   b+=multiline(282,176,named(1,"Condition?"),12,15);
   b+=arrow(366,177,399,177)+card(403,141,134,74,named(2,"YES action"),"#e0f2e7",16);
   b+=link(282,261,282,291,blue)+t(330,280,"NO",14,blue)+t(382,166,"YES",14);
  }else if(mode==="trace-grid"||mode==="code-trace"){
   const cols=words.slice(0,3);while(cols.length<3)cols.push(["step","total","output"][cols.length]);
   const xs=[28,197,366];
   for(let c=0;c<3;c++){b+=shape(xs[c],86,166,47,"#d9e8f5",3)+t(xs[c]+83,116,cols[c],16);}
   for(let row=0;row<4;row++)for(let c=0;c<3;c++){b+=shape(xs[c],133+row*38,166,36,row%2?"#f6f9f7":"#eaf2ec",1);b+=t(xs[c]+83,157+row*38,row===0?"?":"",16);}
   b+=t(280,308,"Record values after each executed instruction",16);
  }
  return frame(b);
 }

 function j277ProgrammingScene(spec){
 const kind=String(spec.layout||"");
 const kinds=["sequence","variables","data-types","operators","boolean","if-branch","nested-if","for-loop","while-loop","array-1d","array-2d","record","function-call","procedure-call","file-io","sql-table","random-die","validation","test-cases","debug","project-cycle","linear-search","binary-search","bubble-sort","insertion-sort","merge-sort","logic-gates","logic-or","logic-not","truth-table","combined-truth","combined-logic"];
 if(!kinds.includes(kind))return null;
 const title=String(spec.title||"J277"),labels=Array.isArray(spec.boxes)?spec.boxes.map(String):[];
 const colour=["#e5effb","#e4f2e8","#f9ecd4","#eeeafb"],ink="#245342",green="#378161",blue="#4b83a9";
 const T=(x,y,v,z=18)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="'+z+'" fill="'+ink+'">'+escape(String(v))+'</text>';
 const B=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="9" fill="'+c+'" stroke="#79a892" stroke-width="2.5"/>';
 const L=(x,y,a,b,c=green)=>'<path d="M'+x+' '+y+' L'+a+' '+b+'" fill="none" stroke="'+c+'" stroke-width="4"/>';
 const A=(x,y,a,b)=>L(x,y,a,b)+L(a-10,b-8,a,b)+L(a-10,b+8,a,b);
 const label=(x,y,v,w=17)=>{let z=String(v||"?");return z.length>20?T(x,y-7,z.slice(0,17),w)+T(x,y+17,z.slice(17,32),w):T(x,y,z,w);};
 const C=(x,y,w,h,v,col)=>B(x,y,w,h,col)+label(x+w/2,y+h/2+7,v,w>140?18:15);
 const v=(i,f)=>labels[i]||f;
 const F=body=>'<figure class="a1-scene j277-program-scene"><svg viewBox="0 0 560 340" role="img" aria-label="'+escape(title)+': '+escape(labels.join(", "))+'" xmlns="http://www.w3.org/2000/svg">'+B(3,3,554,334,"#f9fcfa")+T(280,40,title.slice(0,42),title.length>35?17:21)+body+(spec.foot?T(280,323,String(spec.foot).slice(0,59),15):"")+'</svg></figure>';
 let b="";
 const row=(parts)=>{const size=parts.length,w=size===4?117:160,gap=size===4?17:23;parts.forEach((p,i)=>{const x=12+i*(w+gap);b+=C(x,124,w,105,p,colour[i%4]);if(i<size-1)b+=A(x+w+2,175,x+w+gap-4,175);});};
 if(["sequence","operators","data-types","procedure-call","debug","project-cycle"].includes(kind))row(labels.length>=3?labels.slice(0,3):["Input","Process","Output"]);
 else if(kind==="variables"){row(labels.length>=3?labels.slice(0,3):["x = 2","x = x+1","x = 3"]);b+=T(280,273,"Assignments replace previous values",17);}
 else if(["boolean","logic-gates","logic-or","logic-not"].includes(kind)){
 const isNot=kind==="logic-not",isOr=kind==="logic-or";
 b+=C(18,96,132,75,v(0,"Input A"),colour[0]);
 if(!isNot)b+=C(18,210,132,75,v(1,"Input B"),colour[0]);
 if(isNot){b+=L(150,134,213,134)+L(213,134,213,184)+L(213,184,236,184);}
 else {b+=L(150,151, isOr?243:236,151)+L(150,229,isOr?246:236,229);}
 if(isNot){
  b+='<path d="M236 126 L364 184 L236 244 Z" fill="#e5f3e9" stroke="'+green+'" stroke-width="4"/>'+
  '<circle cx="372" cy="184" r="9" fill="#fff" stroke="'+green+'" stroke-width="4"/>';
 }else if(isOr){
  b+='<path d="M230 133 Q280 194 230 253 Q333 262 377 194 Q333 123 230 133 Z" fill="#e5f3e9" stroke="'+green+'" stroke-width="4"/>';
 }else{
  b+='<path d="M236 135 L307 135 C386 135 386 251 307 251 L236 251 Z" fill="#e5f3e9" stroke="'+green+'" stroke-width="4"/>';
 }
 b+=L(isNot?381:isOr?377:366,isNot?184:isOr?194:193,438,193)+C(438,153,98,81,"Q",colour[2]);
 b+=T(306,192,isNot?"NOT":isOr?"OR":"AND",17);
 b+=T(282,297,kind==="combined-logic"?"Q=(A AND B) OR C · concept stage":isNot?"Q=NOT A":isOr?"Q=A OR B":"Q=A AND B",17);
 }
 else if(kind==="combined-logic"){
   // Separate A/B input wires. AND's output X feeds OR alongside independent C.
   b+=C(14,87,105,60,"A",colour[0])+C(14,175,105,60,"B",colour[0])+C(14,247,105,60,"C",colour[0]);
   b+=L(119,117,165,117)+L(165,117,165,130)+L(165,130,185,130);
   b+=L(119,205,165,205)+L(165,205,165,184)+L(165,184,185,184);
   b+='<path d="M185 102 L232 102 C303 102 303 212 232 212 L185 212 Z" fill="#dff2e8" stroke="'+green+'" stroke-width="4"/>';
   b+=T(240,163,"AND",16);
   b+=L(285.25,157,332,157)+L(332,157,332,204)+L(332,204,370,204);
   b+=T(319,142,"X",15);
   b+=L(119,277,322,277)+L(322,277,322,255)+L(322,255,369,255);
   b+='<path d="M357 180 Q392 229 357 277 Q442 283 475 229 Q442 175 357 180 Z" fill="#f7edd4" stroke="'+green+'" stroke-width="4"/>';
   b+=T(420,234,"OR",17);
   b+=L(475,229,503,229)+C(503,195,49,70,"Q",colour[2]);
   b+=T(279,329,"Q = (A AND B) OR C",18);
 }
else if(["if-branch","nested-if","validation"].includes(kind)){
 b+=C(23,146,127,77,v(0,"Input"),colour[0])+A(151,184,211,184);
 b+='<path d="M287 91 L374 184 L287 274 L200 184 Z" fill="#f9edda" stroke="#bb9437" stroke-width="3"/>';
 b+=label(287,188,v(1,"Condition?"),16)+A(375,184,422,142)+C(429,108,108,74,v(2,"TRUE"),colour[1])+L(286,274,286,293)+T(335,284,"FALSE",13);
 }else if(["for-loop","while-loop"].includes(kind)){
 b+=C(37,99,188,92,v(0,"Loop condition"),colour[0])+A(228,145,317,145)+C(321,99,203,92,v(1,"Loop body"),colour[1]);
 b+=L(423,195,423,257)+L(423,257,128,257)+L(128,257,128,195)+T(282,289,v(2,"Repeat while required"),17);
 }else if(["array-1d","linear-search","binary-search","bubble-sort","insertion-sort","merge-sort"].includes(kind)){
 const a=labels.length&&labels.every(v=>/^-?\d+(?:\.\d+)?$/.test(v))?labels.slice(0,6):["3","7","1","9","4","6"],w=80,g=7,x0=(560-(a.length*w+(a.length-1)*g))/2;
 a.forEach((v,i)=>{const x=x0+i*(w+g);b+=B(x,127,w,96,kind==="binary-search"&&i===Math.floor((a.length-1)/2)?colour[2]:kind==="bubble-sort"&&i<2?"#f9dede":colour[0]);b+=T(x+w/2,185,v,24)+T(x+w/2,109,String(i),15);});
 b+=T(280,264,kind==="binary-search"?"Sorted data · compare midpoint":kind==="linear-search"?"Check each position in turn":kind==="bubble-sort"?"Compare neighbours, swap if necessary":kind==="insertion-sort"?"Grow a sorted section":kind==="merge-sort"?"Divide into halves · merge ordered": "Arrays start at index zero",16);
 }else if(["array-2d","sql-table","truth-table","combined-truth"].includes(kind)){
 const isTruth=kind==="truth-table",isCombined=kind==="combined-truth",op=String(labels[0]||"AND").toUpperCase();
 const cols=isCombined?4:3,rows=isCombined?9:isTruth?5:4,w=isCombined?125:isTruth?155:155,x0=(560-cols*w)/2;
 const headings=isCombined?["A","B","C","Q"]:isTruth?["A","B",op.includes("OR")?"A OR B":"A AND B"]:kind==="sql-table"?["ID","Name","Score"]:["COL 0","COL 1","COL 2"];
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
  const X=x0+x*w,Y=(isCombined?65:76)+y*(isCombined?28:isTruth?47:57),cellH=isCombined?26:isTruth?43:52;
  b+=B(X,Y,w-5,cellH,y===0?colour[0]:y%2?colour[1]:"#f4f7f6");
  let value;
  if(y===0)value=headings[x];
  else if(isTruth){const A=[0,0,1,1][y-1],Bv=[0,1,0,1][y-1],q=op.includes("OR")?(A||Bv):(A&&Bv);value=x===0?A:x===1?Bv:q;}
  else if(isCombined){const A=Math.floor((y-1)/4),Bv=Math.floor(((y-1)%4)/2),C=(y-1)%2,q=(A&&Bv)||C;value=[A,Bv,C,q][x];}
  else if(kind==="sql-table")value=[[1,"Mia",7],[2,"Leo",9],[3,"Ava",6]][y-1][x];
  else value="["+String(y-1)+","+String(x)+"]";
  b+=T(X+w/2,Y+(isCombined?19:isTruth?29:33),value,isCombined?14:17);
 }
 }else if(kind==="record"){
 b+=C(25,76,509,60,"ONE RECORD",colour[0]);["Name","Age","Score"].forEach((name,i)=>{b+=C(25+i*177,151,164,98,v(i,name),colour[(i+1)%4]);});b+=T(280,284,"Related fields describe one item",17);
 }else if(kind==="function-call"){row([v(0,"Arguments"),v(1,"Function"),v(2,"Return value")]);}
 else if(kind==="file-io")row([v(0,"Open"),v(1,"Read / write"),v(2,"Close")]);
 else if(kind==="random-die"){b+=B(187,75,186,186,colour[0]);[[227,115],[328,115],[277,165],[227,215],[328,215]].forEach(p=>{b+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="11" fill="'+blue+'"/>';});b+=T(280,293,"random(1,6) · inclusive",17);}
 else if(kind==="test-cases")row(["Normal","Boundary","Invalid"]);
 return F(b);
 }

 const J277_VISUAL_PLANS={
 "037":{keepOriginalStages:[0,1,2,3],family:"timeline",labels:["Open applications","Allocate RAM","Schedule CPU","Switch between apps"],families:["timeline","timeline","comparison","timeline"]},
 "038":{keepOriginalStages:[0,1,2],family:"file",labels:["Application","OS and driver","Peripheral","Working device"],families:["file","comparison","tree","file"]},
 "039":{keepOriginalStages:[0,1,2,3],family:"disk",labels:["File fragments","Rearrange blocks","Group file parts","Read faster on HDD"],families:["comparison","process","disk","comparison"],modelFamily:"disk"},
 "040":{keepOriginalStages:[0,1,2,3],family:"ethics",labels:["Connected people","People without access","Energy and e-waste","Respect privacy"],families:["ethics","comparison","cycle","ethics"]},
 "041":{keepOriginalStages:[0,1,2,3],family:"process",labels:["Purpose and basis","Collect only needed","Keep data accurate","Protect and delete"],families:["process","comparison","cycle","process"]},
 "042":{keepOriginalStages:[1,2],family:"branch",labels:["Account request","Permission?","Authorised use","Refuse access"],families:["branch","comparison","branch","process"]},
 "043":{keepOriginalStages:[0,1,2,3],family:"comparison",labels:["Open-source licence","Proprietary licence","Permissions matter","Follow licence terms"],families:["comparison","process","comparison","ethics"]},
 "044":{keepOriginalStages:[2,3],family:"ethics",labels:["Practical benefits","Risks for users","Environmental costs","Supported judgement"],families:["comparison","ethics","ethics","cycle"]},
 "045":{keepOriginalStages:[1,2],family:"tree",labels:["Booking program","Get duration","Calculate cost","Show result"],families:["process","tree","comparison","tree"]},
 "046":{keepOriginalStages:[0,1],family:"process",labels:["Read two prices","Add the values","Display total","Test an example"],families:["process","process","trace","cycle"]},
 "047":{family:"process",labels:["Length and width","Multiply length × width","Area result","Check units"],families:["process","process","process","trace"]},
 "048":{family:"branch",labels:["Input mark","mark >= 5?","Pass","Try again"],families:["branch","process","branch","branch"],modelFamily:"branch"},
 "049":{family:"trace",labels:["total = 4","total = total + 3","Print total","Record result"],values:["4","7","7"],rows:[["1","4",""],["2","7",""],["3","7","7"]],families:["trace","trace","branch","trace"],modelFamily:"trace"},
 "050":{keepOriginalStages:[0,1,2,3],keepOriginalModel:true,keepOriginalGuided:true,family:"process",labels:["Recall knowledge","Work independently","Show each step","Review afterwards"],families:["cycle","comparison","process","trace"]},
 "051":{family:"process",labels:["Input two fares","Add fares","Store total","Print result"],families:["process","timeline","trace","process"]},
 "052":{family:"trace",labels:["points = 5","Add 3","Store 8","Print result"],rows:[["1","5",""],["2","8",""],["3","8","8"]],values:["5","8","8"],families:["trace","trace","comparison","trace"]},
 "053":{family:"process",labels:["Convert input to integer","Multiply by count","Compare value","Output cost"],families:["process","trace","comparison","process"]},
 "054":{family:"gate",labels:["Age >= 16","Membership valid","AND condition","Allow entry"],families:["gate","gate","gate","gate"],gateStages:["AND","AND","OR","NOT"]},
 "055":{family:"branch",labels:["Read height","height >= 140?","Tall enough","Too short"],families:["process","branch","branch","flow"],modelFamily:"branch"},
 "056":{family:"branch",labels:["Read mark","mark >= 80?","Gold","Other grade"],families:["branch","branch","tree","branch"]},
 "057":{family:"loop",labels:["Initialise i = 1","i <= 3?","Print i","Next i"],families:["process","loop","trace","loop"],rows:[["i=1","1","1"],["i=2","2","2"],["i=3","3","3"]]},
 "058":{family:"loop",labels:["Set attempts=0","attempts < 3?","Print attempts","Increment count"],families:["loop","branch","trace","loop"],rows:[["0","0","0"],["1","1","1"],["2","2","2"]]},
 "059":{family:"trace",labels:["Initial total=0","Add i each loop","Record total","Print final total"],rows:[["0","0",""],["1","1",""],["2","3",""],["3","6","6"]],families:["trace","branch","loop","trace"]},
 "060":{family:"branch",labels:["Read guess","guess == secret?","Correct","Try again"],families:["process","branch","loop","branch"]},
 "061":{family:"test",labels:["Find syntax issue","Locate wrong logic","Correct a condition","Retest boundary"],families:["comparison","trace","branch","test"],rows:[["59","Try again","?"],["60","Pass","?"],["61","Pass","?"]]},
 "062":{family:"cycle",labels:["Set requirements","Implement program","Test outcomes","Refine design"],families:["tree","branch","loop","test"]},
 "063":{family:"string",labels:["Concatenate text","Use substring","Count characters","Index from zero"],values:["COMPUTER"],families:["process","string","string","string"]},
 "064":{family:"branch",labels:["Read candidate","Length >= 6?","Accept length","Request again"],values:["abc123"],families:["string","branch","validation","comparison"]},
 "065":{family:"array",labels:["Index 0 to 4","Access element","Update element","Keep valid index"],values:["4","7","9","2","6"],families:["array","array","array","trace"]},
 "066":{family:"array",labels:["Start total = 0","Read next array item","Add to total","Compute mean"],values:["2","5","7","1"],families:["array","loop","trace","array"],rows:[["0","0",""],["1","2",""],["2","7",""],["3","14",""],["4","15","15"]]},
 "067":{family:"grid",labels:["Choose row","Choose column","Read value","Update a cell"],families:["grid","grid","grid","trace"]},
 "068":{family:"comparison",labels:["One pupil record","Named fields","Mixed data types","Versus one-type array"],families:["comparison","tree","comparison","grid"]},
 "069":{family:"function",labels:["Call area(4,3)","Parameters 4 and 3","Multiply values","Return 12"],families:["function","function","process","trace"]},
 "070":{family:"function",labels:["Call greet(name)","Send argument","Local parameters","Display message"],families:["function","function","comparison","function"]},
 "071":{family:"function",labels:["Pass score array","Read index 0","Return first value","Test another case"],values:["6","3","8"],families:["function","array","function","test"]},
 "072":{family:"file",labels:["Open notes.txt","Write a text line","Read file if needed","Close the handle"],families:["file","process","file","file"]},
 "073":{family:"sql",labels:["Pupils table","SELECT Name","FROM Pupils","WHERE Year = 10"],families:["sql","sql","process","sql"]},
 "074":{family:"dice",labels:["Random range","Inclusive endpoints","Possible outcomes","Simulate a dice"],families:["dice","process","dice","branch"]},
 "075":{family:"validation",labels:["Read mark","0 <= mark <= 100?","Accept input","Reject and retry"],families:["branch","test","validation","loop"]},
 "076":{family:"comparison",labels:["Meaningful names","Consistent indentation","Helpful comments","Small subprograms"],families:["comparison","process","trace","cycle"]},
 "077":{family:"test",labels:["Normal: 50","Boundary: 0,100","Invalid: -1,101","Expected output"],families:["test","test","test","test"],rows:[["50","Accepted","?"],["0,100","Accepted","?"],["-1,101","Rejected","?"]]},
 "078":{family:"cycle",labels:["Design tickets app","Build core feature","Test values","Improve faults"],families:["tree","process","test","cycle"]},
 "079":{family:"test",labels:["Failed test case","Compare output","Correct fault","Retest"],families:["test","trace","cycle","test"],rows:[["3","18","?"],["0","0","?"],["-1","Reject","?"]]},
 "080":{family:"trace",labels:["total=0","Add 1,2,3","Record each total","Print sum=6"],families:["trace","loop","trace","test"],rows:[["1","1",""],["2","3",""],["3","6","6"]]},
 "081":{family:"test",labels:["Expected cost=12","Actual sum=7","Correct * operator","Retest output"],families:["comparison","trace","test","cycle"],rows:[["3 tickets","12","7"],["Corrected","12","12"]]},
 "082":{family:"search",labels:["Check index 0","Move to index 1","Compare index 2","Find target 2"],values:["8","4","11","2","7"],target:"2",searchType:"linear",families:["array","search","search","search"]},
 "083":{family:"search",labels:["Sorted prerequisite","Check midpoint","Discard lower half","Find target 12"],values:["2","4","6","8","10","12","14"],target:"12",searchType:"binary",families:["array","search","search","search"]},
 "084":{modelSnapshots:[["5","2","4"],["2","5","4"],["2","5","4"],["2","4","5"]],modelHighlights:[[0,1],[0,1],[1,2],[1,2]],family:"sort",labels:["Start 5,2,4","Compare 5 and 2","Swap 5 and 4","First pass ordered"],values:["5","2","4"],sortType:"bubble",families:["array","sort","sort","sort"],snapshots:[["5","2","4"],["2","5","4"],["2","4","5"],["2","4","5"]]},
 "085":{modelSnapshots:[["4","1","3"],["1","4","3"],["1","4","3"],["1","3","4"]],modelHighlights:[[0],[0,1],[1,2],[1,2]],family:"sort",labels:["Start 4,1,3","Insert key 1","Insert key 3","Sorted 1,3,4"],values:["4","1","3"],sortType:"insertion",families:["array","sort","sort","sort"],snapshots:[["4","1","3"],["1","4","3"],["1","3","4"],["1","3","4"]]},
 "086":{modelSplitFirst:true,family:"merge",labels:["Split 8,3,5,1","Pairs [8,3] [5,1]","Merge sorted pairs","Final 1,3,5,8"],values:["8","3","5","1"],families:["array","merge","merge","merge"]},
 "087":{modelHighlights:[[],[0],[1],[2]],stageValues:[["5","2","9","1"],["1","3","5","7","9"],["6","2","4","1","8"],["8","3","5","1"]],family:"search",labels:["Linear: unsorted","Binary: sorted","Bubble: adjacent","Merge: split groups"],values:["5","2","9","1"],searchType:"linear",searchTypes:["linear","binary","linear","linear"],families:["search","search","sort","merge"],sortType:"bubble"},
 "088":{family:"gate",labels:["Inputs 0 and 1","AND needs both","OR needs either","NOT reverses input"],families:["gate","gate","gate","gate"],gateStages:["AND","AND","OR","NOT"]},
 "089":{family:"truth",labels:["List 00,01,10,11","AND outputs 0001","OR outputs 0111","NOT reverses one input"],families:["truth","truth","truth","gate"],logicStages:["AND","AND","OR","NOT"],gateStages:["AND","AND","OR","NOT"]},
 "090":{family:"truth",labels:["First AND gate","OR with input C","Compute X then Q","Eight input cases"],families:["compound-gate","gate","truth","truth"],modelFamily:"compound-gate",threeInput:true,gateStages:["AND","AND","OR","AND"],logicStages:["AND","AND","OR","AND"]},


 };

 function j277UpgradeVisuals(lesson,number){
  const n=String(number).padStart(3,"0"),plan=J277_VISUAL_PLANS[n];
  if(!plan||!lesson||lesson.visualAuditV3)return lesson;
  const pickNums=q=>{
    const lists=[...String(q||"").matchAll(/\[\s*-?\d+(?:\s*,\s*-?\d+)+\s*\]/g)];
    if(!lists.length)return null;
    return lists.map(v=>v[0].slice(1,-1).split(",").map(x=>x.trim())).flat();
  };
  const gate=q=>/\bNOT\b/i.test(q)?"NOT":/\bOR\b/i.test(q)?"OR":"AND";
  const cfg=(index,phase,q)=>{
    const isTeaching=phase==="learning";
    let family=isTeaching?(plan.families?.[index]||plan.family):(phase==="guided"?plan.family:(plan.modelFamily||plan.family));
    if(phase==="guided"){
      if(/\bbubble sort\b/i.test(q))family="sort";
      else if(/\binsertion sort\b/i.test(q))family="sort";
      else if(/\bmerge sort\b|\bmerge the sorted\b/i.test(q))family="merge";
      else if(/\bbinary search\b|\blinear search\b/i.test(q))family="search";
      else if(/\bNOT(?: gate| outputs?)\b/i.test(q)&&!(/\bAND\b|\bOR\b/i.test(q)))family="gate";
    }
    const nums=pickNums(q),useNums=nums||(isTeaching&&plan.stageValues?.[index])||plan.values||[];
    const askedTarget=String(q||"").match(/(?:search(?:ing)?\s+for|find|target|looking\s+for)\s+(\d+)\b/i);
    const resolvedTarget=askedTarget?askedTarget[1]:String(plan.target||"");
    const neutral=(phase==="guided"&&["branch","flow","validation","loop"].includes(family));
    const contextLabels=neutral?["Given input","Condition?","Yes branch","No branch"]:plan.labels.slice();
    const effectiveSearch=/\bbinary search\b/i.test(q)?"binary":/\blinear search\b/i.test(q)?"linear":(plan.searchTypes||[])[index]||plan.searchType||"linear";
    const effectiveSort=/\binsertion sort\b/i.test(q)?"insertion":/\bbubble sort\b/i.test(q)?"bubble":plan.sortType||"bubble";
    return {
      family,focus:isTeaching?index:phase==="guided"?index:0,phase,
      labels:contextLabels,values:useNums,
      target:nums&&!useNums.includes(resolvedTarget)?"":resolvedTarget,
      rows:plan.rows||null,threeInput:!!plan.threeInput,
      logic:(plan.logicStages||[])[index]||"AND",
      gate:phase==="guided"?gate(q):(plan.gateStages||[])[index]||gate(q),
      searchType:effectiveSearch,sortType:effectiveSort,
      snapshots:(!nums&&phase==="learning")?plan.snapshots||null:null,
      ...(phase==="model"?{modelSnapshots:plan.modelSnapshots||null,modelHighlights:plan.modelHighlights||null,modelSplitFirst:!!plan.modelSplitFirst}:{}),
      unsafe:/\bunsorted\b|without sorting|not sorted/i.test(q),
      question:String(q||"").slice(0,220)
    };
  };
  lesson.visuals=(lesson.visuals||[]).map((spec,i)=>plan.keepOriginalStages?.includes(i)?spec:({...spec,rich:cfg(i,"learning",lesson.c?.[i]?.[1]||"")}));
  if(lesson.idoVisual&&!plan.keepOriginalModel)lesson.idoVisual={...lesson.idoVisual,rich:cfg(0,"model",lesson.m?.q||"")};
  if(Array.isArray(lesson.wVisuals))lesson.wVisuals=lesson.wVisuals.map((spec,i)=>{
    const question=lesson.w?.[i]?.[0]||"";
    if(plan.keepOriginalGuided||(n==="090"&&i===1))return spec;
    if(n==="048"&&i===2)return spec;
    return {...spec,rich:cfg(i,"guided",question)};
  });
  const mini=(base,phase,q,index,earlier)=>{
    const source=J277_VISUAL_PLANS[String(earlier||n).padStart(3,"0")]||plan;
    const kind=source.family;
    const oldCfg=cfg(index,phase,q),nums=pickNums(q);
    return {
      ...(base||{}),
      title:phase==="retrieval"?"PREVIOUS LEARNING · VISUAL RECALL":"EXAM QUESTION · WORK IT OUT",
      rich:{...oldCfg,phase,focus:0,labels:["Given data","Method?","Answer?"],values:nums||(["array","sort","search","merge","string"].includes(source.family)?["?","?","?","?"]:[]),
        target:"",threeInput:!!source.threeInput,
        family:["sort","search","array","truth","gate","string","trace"].includes(kind)?kind:
               ["branch","flow","validation","loop"].includes(kind)?"branch":"process"}
    };
  };
  if(Array.isArray(lesson.retrievalVisuals)){
    lesson.retrievalVisuals=[...lesson.retrievalVisuals];
    [1,3].forEach(i=>{
      const source=String(lesson.refs?.[i]||"").match(/L(\d{3})/);
      if(!lesson.retrievalVisuals[i])lesson.retrievalVisuals[i]=mini({},"retrieval",lesson.r?.[i]?.[0]||"",i,source?.[1]);
    });
  }
  if(!lesson.isAssessment&&Array.isArray(lesson.examVisuals)){
    lesson.examVisuals=[...lesson.examVisuals];
    for(let i=0;i<lesson.examVisuals.length;i++){
      lesson.examVisuals[i]=mini(lesson.examVisuals[i]||{},"independent",lesson.e?.[i]?.[0]||"",i,n);
    }
  }
  if(lesson.priorExam?.visual)lesson.priorExam.visual=mini(lesson.priorExam.visual,"retrieval",lesson.priorExam.q||"",0,lesson.priorExam.from);
  lesson.visualAuditV3=true;
  return lesson;
 }
 // J277 visual teaching audit V3: scenario-led, stateful SVGs (2026-10-17).
 // All text is escaped. Worked graphics show states; guided graphics leave answers blank.
 function j277LearningScene(spec){
  const p=spec&&spec.rich;if(!p)return null;
  const family=String(p.family||"process"),stage=Math.max(0,Math.min(3,Number(p.focus)||0));
  const input=Array.isArray(p.values)?p.values.map(String):[],labels=Array.isArray(p.labels)?p.labels.map(String):[];
  const mode=String(p.phase||"learning"),guided=mode==="guided"||mode==="independent"||mode==="model",question=String(p.question||"");
  const label=String(spec.title||"OCR J277 visual model").slice(0,65);
  // Teacher-approved L056 IF/ELSEIF/ELSE artwork, learning stages 1, 2 and 4 only.
  if(mode==="learning"&&label===["Selection: ELSE and Nested Conditions · ELSE","Selection: ELSE and Nested Conditions · ELSEIF",null,"Selection: ELSE and Nested Conditions · MUTUALLY EXCLUSIVE BRANCH"][stage])return "<figure class=\"a1-scene j277-learning-scene\"><svg viewBox=\"0 0 620 465\" role=\"img\" aria-label=\"Set mark to 74. If mark is at least 80 print Gold, otherwise if mark is at least 60 print Silver, otherwise print Bronze. Only one output executes; the three routes join below the output symbols before End.\" xmlns=\"http://www.w3.org/2000/svg\"><defs><marker id=\"j277-l056-arrow\" markerWidth=\"8\" markerHeight=\"8\" refX=\"7\" refY=\"4\" orient=\"auto\" markerUnits=\"userSpaceOnUse\"><path d=\"M0 0 L8 4 L0 8Z\" fill=\"#34453f\"/></marker></defs><g fill=\"none\" stroke=\"#34453f\" stroke-width=\"2.5\" stroke-linejoin=\"round\" marker-end=\"url(#j277-l056-arrow)\"><path d=\"M145 44 V62\"/><path d=\"M145 98 V116\"/><path d=\"M235 150 H515 V330\"/><path d=\"M145 184 V214\"/><path d=\"M235 248 H330 V330\"/><path d=\"M145 282 V330\"/><path d=\"M145 370 V399\" marker-end=\"none\"/><path d=\"M330 370 V399\" marker-end=\"none\"/><path d=\"M515 370 V399 H145\" marker-end=\"none\"/><path d=\"M145 399 V418\"/></g><g stroke=\"#34453f\" stroke-width=\"2\"><rect x=\"85\" y=\"8\" width=\"120\" height=\"36\" rx=\"18\" fill=\"#e9f3ee\"/><rect x=\"60\" y=\"62\" width=\"170\" height=\"36\" fill=\"#f4f7f9\"/><path d=\"M145 116 L235 150 L145 184 L55 150 Z\" fill=\"#fff2d4\"/><path d=\"M145 214 L235 248 L145 282 L55 248 Z\" fill=\"#fff2d4\"/><path d=\"M74 330 H230 L216 370 H60 Z\" fill=\"#e8f1f8\"/><path d=\"M259 330 H415 L401 370 H245 Z\" fill=\"#e8f1f8\"/><path d=\"M444 330 H600 L586 370 H430 Z\" fill=\"#e8f1f8\"/><rect x=\"85\" y=\"418\" width=\"120\" height=\"36\" rx=\"18\" fill=\"#e9f3ee\"/></g><g font-family=\"Arial,sans-serif\" font-size=\"18\" font-weight=\"600\" text-anchor=\"middle\" fill=\"#213e35\"><text x=\"145\" y=\"32\">Start</text><text x=\"145\" y=\"86\">mark = 74</text><text x=\"145\" y=\"156\">mark &gt;= 80?</text><text x=\"145\" y=\"254\">mark &gt;= 60?</text><text x=\"145\" y=\"356\">print(\"Bronze\")</text><text x=\"330\" y=\"356\">print(\"Silver\")</text><text x=\"515\" y=\"356\">print(\"Gold\")</text><text x=\"145\" y=\"442\">End</text></g><g font-family=\"Arial,sans-serif\" font-size=\"16\" font-weight=\"700\"><text x=\"270\" y=\"140\" fill=\"#246b50\">Yes</text><text x=\"156\" y=\"204\" fill=\"#9b3f39\">No</text><text x=\"260\" y=\"238\" fill=\"#246b50\">Yes</text><text x=\"156\" y=\"308\" fill=\"#9b3f39\">No</text></g></svg></figure>".replaceAll("j277-l056-arrow","j277-l056-"+stage+"-arrow");
  // Teacher-approved L055 simple IF artwork: one shared example for all four learning stages.
  if(mode==="learning"&&label===["Selection: IF Statements · SELECTION","Selection: IF Statements · IF","Selection: IF Statements · COMPARISON","Selection: IF Statements · ENDIF"][stage])return "<figure class=\"a1-scene j277-learning-scene\"><svg viewBox=\"0 0 400 340\" role=\"img\" aria-label=\"Set height to 145. If height is at least 140 print Tall enough. Both paths continue to print Checked, then end.\" xmlns=\"http://www.w3.org/2000/svg\"><defs><marker id=\"j277-l055-arrow\" markerWidth=\"8\" markerHeight=\"8\" refX=\"7\" refY=\"4\" orient=\"auto\" markerUnits=\"userSpaceOnUse\"><path d=\"M0 0 L8 4 L0 8Z\" fill=\"#34453f\"/></marker></defs><g fill=\"none\" stroke=\"#34453f\" stroke-width=\"2\" stroke-linejoin=\"round\" marker-end=\"url(#j277-l055-arrow)\"><path d=\"M175 36 V52\"/><path d=\"M175 86 V104\"/><path d=\"M175 172 V191\"/><path d=\"M175 225 V238\"/><path d=\"M270 138 H365 V238 H175\"/><path d=\"M175 238 V250\"/><path d=\"M175 286 V302\"/></g><g stroke=\"#34453f\" stroke-width=\"1.7\"><rect x=\"125\" y=\"4\" width=\"100\" height=\"32\" rx=\"16\" fill=\"#e9f3ee\"/><rect x=\"95\" y=\"52\" width=\"160\" height=\"34\" fill=\"#f4f7f9\"/><path d=\"M175 104 L270 138 L175 172 L80 138Z\" fill=\"#fff2d4\"/><path d=\"M83 191 H287 L267 225 H63Z\" fill=\"#e8f1f8\"/><path d=\"M83 250 H287 L267 286 H63Z\" fill=\"#e8f1f8\"/><rect x=\"125\" y=\"302\" width=\"100\" height=\"32\" rx=\"16\" fill=\"#e9f3ee\"/></g><g font-family=\"Arial,sans-serif\" font-size=\"15\" font-weight=\"600\" text-anchor=\"middle\" fill=\"#213e35\"><text x=\"175\" y=\"25\">Start</text><text x=\"175\" y=\"74\">height = 145</text><text x=\"175\" y=\"143\">height &gt;= 140?</text><text x=\"175\" y=\"213\">print(\"Tall enough\")</text><text x=\"175\" y=\"273\">print(\"Checked\")</text><text x=\"175\" y=\"323\">End</text><text x=\"197\" y=\"185\" font-size=\"13\" fill=\"#246b50\">Yes</text><text x=\"315\" y=\"130\" font-size=\"13\" fill=\"#9b3f39\">No</text></g></svg></figure>".replaceAll("j277-l055-arrow","j277-l055-"+stage+"-arrow");
  // Teacher-approved L057 FOR artwork; reuse one SVG for the relevant learning stages only.
  if(mode==="learning"&&((stage===0&&label==="FOR LOOP · daily exercise counter")||(stage===1&&label==="COUNTER · quiz warm-up")||(stage===3&&label==="COUNTED ITERATION · row display")))return "<figure class=\"a1-scene j277-learning-scene\"><svg viewBox=\"0 0 340 365\" role=\"img\" aria-label=\"Counted FOR loop: initialise i to 1, print i while i is at most 3, automatically increment i at NEXT, and end when i exceeds 3.\" xmlns=\"http://www.w3.org/2000/svg\"><defs><marker id=\"j277-l057-arrow\" markerWidth=\"7\" markerHeight=\"7\" refX=\"6\" refY=\"3.5\" orient=\"auto\" markerUnits=\"userSpaceOnUse\"><path d=\"M0 0 L7 3.5 L0 7Z\" fill=\"#34453f\"/></marker></defs><g fill=\"none\" stroke=\"#34453f\" stroke-width=\"2\" stroke-linejoin=\"round\" marker-end=\"url(#j277-l057-arrow)\"><path d=\"M155 36 V55\"/><path d=\"M155 87 V107\"/><path d=\"M155 173 V193\"/><path d=\"M155 225 V245\"/><path d=\"M85 263 H23 V140 H75\"/><path d=\"M235 140 H315 V331 H205\"/></g><g stroke=\"#34453f\" stroke-width=\"1.7\"><rect x=\"105\" y=\"4\" width=\"100\" height=\"32\" rx=\"16\" fill=\"#e9f3ee\"/><rect x=\"85\" y=\"55\" width=\"140\" height=\"32\" fill=\"#f4f7f9\"/><path d=\"M155 107 L235 140 L155 173 L75 140Z\" fill=\"#fff2d4\"/><path d=\"M95 193 H235 L215 225 H75Z\" fill=\"#e8f1f8\"/><rect x=\"85\" y=\"245\" width=\"140\" height=\"36\" fill=\"#f4f7f9\"/><rect x=\"105\" y=\"315\" width=\"100\" height=\"32\" rx=\"16\" fill=\"#e9f3ee\"/></g><g font-size=\"15\" font-weight=\"600\" text-anchor=\"middle\" font-family=\"Arial,sans-serif\" fill=\"#213e35\"><text x=\"155\" y=\"25\">Start</text><text x=\"155\" y=\"76\">i = 1</text><text x=\"155\" y=\"145\">i &lt;= 3?</text><text x=\"155\" y=\"214\">print(i)</text><text x=\"155\" y=\"268\">i = i + 1</text><text x=\"155\" y=\"336\">End</text><text x=\"177\" y=\"187\" font-size=\"13\" fill=\"#246b50\">Yes</text><text x=\"271\" y=\"131\" font-size=\"13\" fill=\"#9b3f39\">No</text></g></svg></figure>".replaceAll("j277-l057-arrow","j277-l057-"+stage+"-arrow");
  // Teacher-approved artwork: L058 New Learning, WHILE loop and Condition share one SVG.
  if(mode==="learning"&&((stage===1&&label==="CONDITION · quiz retry")||(stage===0&&label==="WHILE LOOP · password attempt counter")))return "<figure class=\"a1-scene j277-learning-scene\"><svg viewBox=\"0 0 420 350\" role=\"img\" aria-label=\"WHILE loop: set attempts to zero, check attempts less than three, print and increment while true, otherwise end.\" xmlns=\"http://www.w3.org/2000/svg\">\n<defs><marker id=\"j277-l058-condition-arrow\" markerWidth=\"7\" markerHeight=\"7\" refX=\"6\" refY=\"3.5\" orient=\"auto\" markerUnits=\"userSpaceOnUse\"><path d=\"M0 0 L7 3.5 L0 7Z\" fill=\"#34453f\"/></marker></defs>\n<g stroke=\"#34453f\" stroke-width=\"2\" fill=\"none\" stroke-linejoin=\"round\" marker-end=\"url(#j277-l058-condition-arrow)\">\n<path d=\"M170 37 V53\"/><path d=\"M170 85 V103\"/><path d=\"M170 173 V193\"/><path d=\"M170 225 V245\"/><path d=\"M65 263 H20 V138 H80\"/><path d=\"M260 138 H375 V321 H220\"/>\n</g><g stroke=\"#34453f\" stroke-width=\"1.7\"><rect x=\"120\" y=\"5\" width=\"100\" height=\"32\" rx=\"16\" fill=\"#e9f3ee\"/><rect x=\"90\" y=\"53\" width=\"160\" height=\"32\" fill=\"#f4f7f9\"/><path d=\"M170 103 L260 138 L170 173 L80 138Z\" fill=\"#fff2d4\"/><path d=\"M95 193 H265 L245 225 H75Z\" fill=\"#e8f1f8\"/><rect x=\"65\" y=\"245\" width=\"210\" height=\"36\" fill=\"#f4f7f9\"/><rect x=\"120\" y=\"305\" width=\"100\" height=\"32\" rx=\"16\" fill=\"#e9f3ee\"/></g>\n<g font-family=\"Arial, sans-serif\" fill=\"#213e35\" font-size=\"14\" font-weight=\"600\" text-anchor=\"middle\"><text x=\"170\" y=\"26\">Start</text><text x=\"170\" y=\"74\">attempts = 0</text><text x=\"170\" y=\"143\">attempts &lt; 3?</text><text x=\"170\" y=\"214\">print(attempts)</text><text x=\"170\" y=\"268\">attempts = attempts + 1</text><text x=\"170\" y=\"326\">End</text><text x=\"192\" y=\"187\" fill=\"#246b50\" font-size=\"12\">True</text><text x=\"305\" y=\"129\" fill=\"#9b3f39\" font-size=\"12\">False</text></g></svg></figure>".replaceAll("j277-l058-condition-arrow","j277-l058-"+stage+"-arrow");
  // Teacher-approved Boolean flag example: L058 New Learning, Unknown repetition only.
  if(mode==="learning"&&stage===3&&label==="UNKNOWN REPETITION · temperature alarm")return "<figure class=\"a1-scene j277-learning-scene\"><svg viewBox=\"0 0 440 435\" role=\"img\" aria-label=\"Boolean flag WHILE loop: initialise finished to false, read temperature while finished is false, set finished to true when temperature reaches 30, recheck the condition and end.\" xmlns=\"http://www.w3.org/2000/svg\"><rect width=\"440\" height=\"435\" fill=\"#ffffff\" rx=\"5\"/><defs><marker id=\"j277-l058-flag-arrow\" markerWidth=\"7\" markerHeight=\"7\" refX=\"6\" refY=\"3.5\" orient=\"auto\" markerUnits=\"userSpaceOnUse\"><path d=\"M0 0 L7 3.5 L0 7Z\" fill=\"#34453f\"/></marker></defs><g stroke=\"#34453f\" stroke-width=\"2\" fill=\"none\" stroke-linejoin=\"round\" marker-end=\"url(#j277-l058-flag-arrow)\"><path d=\"M195 35 V49\"/><path d=\"M195 83 V103\"/><path d=\"M195 167 V187\"/><path d=\"M195 225 V244\"/><path d=\"M195 312 V333\"/><path d=\"M90 278 H24 V135 H95\"/><path d=\"M105 351 H24 V278\" marker-end=\"none\"/><path d=\"M295 135 H413 V403 H245\"/></g><g stroke=\"#34453f\" stroke-width=\"1.7\" fill=\"#f4f7f9\"><rect x=\"145\" y=\"5\" width=\"100\" height=\"30\" rx=\"15\" fill=\"#e9f3ee\"/><rect x=\"105\" y=\"49\" width=\"180\" height=\"34\"/><path d=\"M195 103 L295 135 L195 167 L95 135Z\" fill=\"#fff2d4\"/><path d=\"M100 187 H315 L290 225 H75Z\" fill=\"#e8f1f8\"/><path d=\"M195 244 L300 278 L195 312 L90 278Z\" fill=\"#fff2d4\"/><rect x=\"105\" y=\"333\" width=\"180\" height=\"36\"/><rect x=\"145\" y=\"388\" width=\"100\" height=\"30\" rx=\"15\" fill=\"#e9f3ee\"/></g><g font-size=\"15\" font-family=\"Arial,sans-serif\" font-weight=\"600\" text-anchor=\"middle\" fill=\"#213e35\"><text x=\"195\" y=\"25\">Start</text><text x=\"195\" y=\"71\">finished = false</text><text x=\"195\" y=\"132\">finished</text><text x=\"195\" y=\"148\">== false?</text><text x=\"195\" y=\"211\">Input temperature</text><text x=\"195\" y=\"275\">temperature</text><text x=\"195\" y=\"291\">&gt;= 30?</text><text x=\"195\" y=\"356\">finished = true</text><text x=\"195\" y=\"408\">End</text><text x=\"216\" y=\"181\" font-size=\"13\" fill=\"#246b50\">Yes</text><text x=\"350\" y=\"126\" font-size=\"13\" fill=\"#9b3f39\">No</text><text x=\"216\" y=\"327\" font-size=\"13\" fill=\"#246b50\">Yes</text><text x=\"56\" y=\"268\" font-size=\"13\" fill=\"#9b3f39\">No</text></g></svg></figure>";
  const c={blue:"#3d78a6",blueP:"#e1edf9",green:"#327b61",greenP:"#e0f2e8",gold:"#ab7d2e",goldP:"#f8edd5",rose:"#b15d55",roseP:"#f8e5e3",ink:"#204735",muted:"#506759"};
  const esc=escape;
  const text=(x,y,t,size=19,color=c.ink,weight=800)=>'<text x="'+x+'" y="'+y+'" font-family="Arial, sans-serif" text-anchor="middle" font-weight="'+weight+'" font-size="'+size+'" fill="'+color+'">'+esc(String(t))+'</text>';
  const box=(x,y,w,h,fill=c.blueP,rx=11)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+fill+'" stroke="'+c.green+'" stroke-width="2.4"/>';
  const line=(x,y,a,b,color=c.green,w=4)=>'<path d="M'+x+' '+y+' L'+a+' '+b+'" fill="none" stroke="'+color+'" stroke-width="'+w+'" stroke-linecap="round"/>';
  const arrow=(x,y,a,b,color=c.green)=>{const ang=Math.atan2(b-y,a-x),len=10;return line(x,y,a,b,color)+line(a-len*Math.cos(ang-.6),b-len*Math.sin(ang-.6),a,b,color,3)+line(a-len*Math.cos(ang+.6),b-len*Math.sin(ang+.6),a,b,color,3);};
  const wrap=(x,y,v,max=18,size=17)=>{
    const parts=String(v||"?").trim().split(/\s+/),lines=[];let row="";
    parts.forEach(w=>{if(row&&(row+" "+w).length>max){lines.push(row);row=w;}else row+=(row?" ":"")+w;});
    if(row)lines.push(row);const limited=lines.slice(0,3);
    return limited.map((v,i)=>text(x,y-(limited.length-1)*12+i*24,v.slice(0,24),size)).join("");
  };
  const card=(x,y,w,h,t,fill=c.blueP)=>box(x,y,w,h,fill)+wrap(x+w/2,y+h/2+6,t,w>150?19:12,w>150?18:16);
  const titleText=(txt)=>text(280,39,String(txt).slice(0,43),String(txt).length>30?18:22);
  const val=(i,f)=>input[i]===undefined?f:input[i];
  const name=(i,f)=>labels[i]===undefined?f:labels[i];
  let body="",lower="";
  const items=input.length?input.slice(0,8):["4","1","3","8","6"];
  const chart=(arr,highlight=[],y=130,blank=false)=>{
    const size=arr.length,w=Math.min(84,(508-(size-1)*7)/size),gap=7,x0=(560-(size*w+(size-1)*gap))/2;
    return arr.map((v,i)=>{const x=x0+i*(w+gap),colour=highlight.includes(i)?c.goldP:((i%2)?c.greenP:c.blueP);
      return box(x,y,w,68,colour,6)+text(x+w/2,y+44,blank?"?":v,Math.min(25,w*.41))+text(x+w/2,y-15,i,14,c.muted);}).join("");
  };
  if(["process","timeline","cycle","file","function","comparison","ethics","tree","disk"].includes(family)){
    const entries=labels.length>=4?labels.slice(0,4):labels.length>=3?labels.slice(0,3):["Input","Process","Output"];
    if(family==="comparison"||family==="ethics"){
      const left=name(0,"Benefit"),right=name(1,"Concern");
      body+=card(24,94,241,152,left,c.blueP)+card(295,94,241,152,right,c.greenP);
      body+=text(280,82,stage%2?"COMPARE EFFECTS":"TWO PERSPECTIVES",16,c.muted);
      body+=text(280,283,name(stage%Math.max(1,labels.length),left),16,c.muted);
    }else if(family==="tree"){
      body+=card(196,70,168,64,name(0,"Whole problem"),c.blueP);
      body+=line(280,134,280,171)+line(95,171,465,171);
      [1,2,3].forEach((j)=>{const x=22+(j-1)*180;body+=line(x+79,171,x+79,200)+card(x,206,157,75,name(j,["Input","Calculate","Output"][j-1]),j===stage+1?c.goldP:c.greenP);});
      lower="Decompose into manageable, testable parts";
    }else if(family==="disk"){
      const raw=["A","B","A","free","C","B","free","A","C"],ordered=["A","A","A","B","B","C","C","free","free"];
      const arr=stage>=2?ordered:raw;
      body+=text(280,88,stage>=2?"AFTER · GROUP FILE BLOCKS":"BEFORE · FRAGMENTED HDD",19);
      for(let j=0;j<arr.length;j++){const x=17+j*58,col=arr[j]==="A"?c.blueP:arr[j]==="B"?c.greenP:arr[j]==="C"?c.goldP:"#ebeeed";body+=box(x,135,52,80,col,4)+text(x+26,183,arr[j],arr[j]==="free"?13:20);}
      lower="Magnetic disk: fewer read-head movements";
    }else{
      const n=entries.length,w=n===4?117:156,gap=n===4?17:28;
      for(let i=0;i<n;i++){const x=13+i*(w+gap),shown=mode==="model"&&i>stage?"?":entries[i];body+=card(x,119,w,114,shown,i===stage?c.goldP:[c.blueP,c.greenP,c.goldP,c.roseP][i%4]);if(i<n-1)body+=arrow(x+w+2,176,x+w+gap-4,176);}
      lower=family==="file"?"Open → read/write → close the file":family==="function"?"Pass arguments → execute → use return value":family==="cycle"?"Plan → build → test → improve":"Follow the actual data or decision";
    }
  }else if(family==="loop"){
    const isFor=/\bfor\b|counter|i\s*<=|next i/i.test(labels.join(" "));
    body+=card(15,76,140,71,name(0,isFor?"Start counter":"Initial value"),stage===0?c.goldP:c.blueP);
    body+=arrow(157,112,207,112);
    body+='<path d="M287 62 L363 114 L287 166 L211 114 Z" fill="'+(stage===1?c.goldP:c.blueP)+'" stroke="'+c.gold+'" stroke-width="3"/>';
    body+=wrap(287,116,name(1,isFor?"i <= limit?":"Continue?"),11,15);
    body+=arrow(364,112,416,112)+card(420,77,121,70,name(2,"Repeat body"),stage===2?c.goldP:c.greenP);
    body+=text(396,99,"TRUE",13,c.green);
    body+=line(480,148,480,212)+card(380,215,161,62,name(3,isFor?"NEXT i":"Update state"),stage===3?c.goldP:c.greenP);
    body+=line(379,246,175,246)+line(175,246,175,165)+line(175,165,211,165)+text(284,239,"RECHECK",15,c.green);
    body+=line(287,167,287,290,c.rose)+text(326,182,"FALSE",13,c.rose);
    body+=text(287,301,"EXIT",16,c.rose);
    lower="Condition true → body and update → repeat; false → exit";
  }else if(["branch","flow","validation"].includes(family)){
    const condition=name(1,"Condition?");
    body+=card(12,146,122,68,name(0,"Input"),stage===0?c.goldP:c.blueP)+arrow(136,180,191,180);
    body+='<path d="M279 89 L368 180 L279 271 L190 180 Z" fill="'+(stage===1?c.goldP:c.blueP)+'" stroke="'+c.gold+'" stroke-width="3"/>';
    body+=wrap(279,182,condition,13,16);
    body+=arrow(370,177,414,130)+card(418,95,125,73,name(2,"Yes path"),stage===2?c.goldP:c.greenP);
    body+=text(398,154,"YES",14,c.green);
    body+=line(279,271,279,284,c.rose)+line(279,284,409,284,c.rose)+card(417,246,125,54,name(3,"No path"),stage===3?c.goldP:c.roseP);
    body+=text(364,275,"NO",14,c.rose);
    lower="Follow only the branch selected by the decision";
  }else if(["trace","test"].includes(family)){
    const rows=p.rows&&Array.isArray(p.rows)?p.rows.slice(0,4):stage===0?[["1",val(0,"4"),""],["2","?",""],["3","?",""]]:[["1",val(0,"4"),""],["2",val(1,"7"),""],["3",val(2,"7"),val(2,"7")]];
    const headers=family==="test"?["TEST INPUT","EXPECTED","ACTUAL"]:["STEP","VARIABLE","OUTPUT"];
    const x=[26,195,364];
    for(let j=0;j<3;j++){body+=box(x[j],91,165,48,c.blueP,4)+text(x[j]+82,121,headers[j],15);}
    for(let i=0;i<Math.min(rows.length,4);i++)for(let j=0;j<3;j++){
      body+=box(x[j],141+i*41,165,37,i===stage?c.goldP:i%2?c.greenP:"#f1f7f3",2);
      const z=(mode==="model"&&i>stage)||(mode!=="model"&&guided&&i>=1)?"?":String(rows[i][j]??"");
      body+=text(x[j]+82,166+i*41,z.slice(0,16),16);
    }
    lower=family==="test"?"Compare expected and actual results":"Record a value only when it changes or prints";
  }else if(["array","search","sort","merge","string"].includes(family)){
    if(family==="merge"){
      const original=items.slice();
      const levels=[[original]];
      while(levels[levels.length-1].some(g=>g.length>1)){
        levels.push(levels[levels.length-1].flatMap(g=>g.length<=1?[g]:[g.slice(0,Math.ceil(g.length/2)),g.slice(Math.ceil(g.length/2))]));
      }
      const merged=levels.slice(0,-1).reverse().map(groups=>groups.map(g=>g.slice().sort((a,b)=>Number(a)-Number(b))));
      const shown=stage===0?levels.slice(0,mode==="model"&&p.modelSplitFirst?2:1):stage===1?levels:stage===2?levels.concat(merged.slice(0,1)):levels.concat(merged);
      const dy=Math.min(52,225/Math.max(1,shown.length-1)),hh=Math.min(37,dy-8);
      shown.forEach((groups,i)=>{
        let x=26;const y=69+i*dy;
        groups.forEach(g=>{const w=508*g.length/original.length;
          body+=box(x+3,y,w-6,hh,i>=levels.length?c.greenP:c.blueP,5)+text(x+w/2,y+hh*.68,g.join("  "),Math.min(19,w/Math.max(2,g.join("  ").length)*1.5));
          x+=w;
        });
      });
      lower=stage===0?(mode==="model"&&p.modelSplitFirst?"Split the unsorted list into two halves":"Start with the unsorted list"):stage===1?"Split until every group has one item":stage===2?"Merge neighbouring items into sorted groups":"Merge sorted groups until one list remains";
    }else{
    let arr=items.slice();
    if(family==="string"){arr=String(val(0,"COMPUTER")).split("").slice(0,9);}
    const original=arr.slice(),target=String(p.target||"");
    let highlight=[];
    if(mode==="model"&&Array.isArray(p.modelSnapshots?.[stage]))arr=p.modelSnapshots[stage].map(String);
    if(family==="search"){
      if(p.searchType==="binary"){
        const middle=Math.floor((arr.length-1)/2),goal=arr.findIndex(x=>String(x)===target);
        if(stage===0)highlight=arr.map((_,i)=>i);
        else if(stage===1)highlight=[middle];
        else if(stage===2){
          highlight=goal<0?[]:arr.map((_,i)=>i).filter(i=>goal>middle?i>middle:i<middle);
        }else highlight=goal<0?[]:[goal];
        lower=guided?"Check whether the required ordering is present":p.unsafe?"UNSORTED · do not discard halves":"Binary search requires sorted values";
      }else{
        highlight=[Math.min(stage,arr.length-1)];
        lower="Linear search checks elements from index zero";
      }
    }else if(family==="sort"){
      if(!guided&&stage>0){
        if(p.sortType==="bubble"){
          for(let k=0;k<Math.min(stage,arr.length-1);k++){if(Number(arr[k])>Number(arr[k+1])){const temp=arr[k];arr[k]=arr[k+1];arr[k+1]=temp;}}
        }else if(p.sortType==="insertion"){
          for(let k=1;k<=Math.min(stage,arr.length-1);k++){const key=arr[k];let j=k-1;while(j>=0&&Number(arr[j])>Number(key)){arr[j+1]=arr[j];j--;}arr[j+1]=key;}
        }
      }
      highlight=[Math.min(Math.max(stage-1,0),arr.length-1),Math.min(stage,arr.length-1)];
      lower=p.sortType==="bubble"?"Compare neighbours; swap only if out of order":"Take the key; shift bigger values to its right";
    }else if(family==="merge"){highlight=stage<2?[0,1]:[Math.floor(arr.length/2),arr.length-1];lower="Split into halves, then merge sorted sublists";}
    else if(family==="string"){highlight=stage===0?[]:stage===1?[0,1,2,3]:stage===2?[4,5,6,7]:[0];lower="Character positions begin at index 0";}
    else{highlight=stage===0?[]:[Math.min(stage-1,arr.length-1)];lower="Zero-based index: first element is 0";}
    if(mode==="model"&&Array.isArray(p.modelHighlights?.[stage]))highlight=p.modelHighlights[stage];
    body+=text(280,94,guided?"IDENTIFY THE NEXT STEP":family==="sort"?"SORTING · STAGE "+(stage+1):family==="search"?"FOLLOW SEARCH RANGE":family==="string"?"CHARACTER POSITIONS":"INDEXED VALUES",17,c.muted);
    body+=chart(arr,highlight,145,guided&&mode==="independent");
    if(target&&(family==="search"||family==="sort"))body+=text(280,264,"Target: "+target,18);
    if(family==="merge"&&!guided&&stage>=2){body+=text(280,268,"One-item lists merge into sorted pairs",16);}
    }
  }else if(family==="grid"||family==="sql"||family==="truth"){
    const cols=family==="truth"?(p.threeInput?4:3):3;
    const rows=family==="truth"?(p.threeInput?9:5):4;
    const ww=family==="truth"?(p.threeInput?122:152):152,x0=(560-ww*cols)/2,cell=family==="truth"?(p.threeInput?27:47):54;
    const headings=family==="grid"?["ROW","COL 0","COL 1"]:family==="sql"?(guided?["FIELD 1","FIELD 2","FIELD 3"]:["NAME","YEAR","SCORE"]):p.threeInput?["A","B","C","Q"]:["A","B","Q"];
    for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
      const x=x0+j*ww,y=74+i*cell,fill=i===0?c.blueP:i===stage+1?c.goldP:i%2?c.greenP:"#f4f7f5";
      body+=box(x,y,ww-6,cell-4,fill,3);
      let v="";
      if(i===0)v=headings[j];
      else if(family==="sql")v=guided?"?":([["Ava","10","7"],["Leo","11","9"],["Mia","10","6"]][i-1]||[])[j]||"";
      else if(family==="grid")v=["row "+(i-1),"["+(i-1)+",0]","["+(i-1)+",1]"][j];
      else{
        const A=p.threeInput?Math.floor((i-1)/4):Math.floor((i-1)/2),B=p.threeInput?Math.floor(((i-1)%4)/2):(i-1)%2,C=p.threeInput?(i-1)%2:0;
        const Q=p.threeInput?((A&&B)||C):(String(p.logic||"AND").includes("OR")?(A||B):(A&&B));
        v=(p.threeInput?[A,B,C,Q]:[A,B,Q])[j];
        if(j===cols-1&&((mode==="model"&&(stage===0||stage===1&&i>2))||(mode!=="model"&&guided)))v="?";
      }
      body+=text(x+ww/2-3,y+cell*.67,v,rows>6?14:17);
    }
    lower=family==="grid"?"Select an item using row and column indices":family==="sql"?"SELECT Name FROM Pupils WHERE Year = 10":"Show every Boolean input combination";
  }else if(family==="compound-gate"){
    const exampleTwo=mode==="model"&&stage===3;
    const vals=mode==="model"?(exampleTwo?["1","1","0"]:["1","0","1"]):["A","B","C"];
    const xval=mode==="model"&&stage>=1?(exampleTwo?"1":"0"):"?";
    const qval=mode==="model"&&stage>=2?"1":"?";
    const inputText=mode==="model"?(exampleTwo?"EXAMPLE 2 · A=1 B=1 C=0":"EXAMPLE 1 · A=1 B=0 C=1"):"CIRCUIT · (A AND B) OR C";
    body+=text(280,80,inputText,17,c.muted);
    body+=card(12,101,100,51,"A = "+vals[0],c.blueP)+card(12,177,100,51,"B = "+vals[1],c.blueP)+card(12,248,100,51,"C = "+vals[2],c.blueP);
    body+=line(113,126,163,126)+line(163,126,163,135)+line(163,135,183,135);
    body+=line(113,202,163,202)+line(163,202,163,191)+line(163,191,183,191);
    body+='<path d="M183 110 L231 110 C297 110 297 217 231 217 L183 217 Z" fill="'+c.greenP+'" stroke="'+c.green+'" stroke-width="3.5"/>';
    body+=text(238,170,"AND",16);
    body+=line(280.5,164,323,164)+line(323,164,323,211)+line(323,211,365,211);
    body+=text(309,150,"X="+xval,15,stage>=1?c.green:c.muted);
    body+=line(113,274,315,274)+line(315,274,315,253)+line(315,253,365,253);
    body+='<path d="M351 189 Q388 232 351 280 Q432 287 466 233 Q432 181 351 189 Z" fill="'+c.goldP+'" stroke="'+c.green+'" stroke-width="3.5"/>';
    body+=text(414,237,"OR",16);
    body+=line(466,233,493,233)+card(493,196,58,73,"Q="+qval,c.goldP);
    lower="X = A AND B; then Q = X OR C";
  }else if(family==="gate"){
    const op=(String(p.gate||"AND")).toUpperCase();
    body+=card(22,93,134,72,"A",c.blueP);
    if(op!=="NOT")body+=card(22,207,134,72,"B",c.blueP);
    if(op==="NOT"){body+=line(156,128,208,128)+line(208,128,208,185)+line(208,185,234,185);}
    else {body+=line(156,148,op==="OR"?248:235,148)+line(156,223,op==="OR"?249:235,223);}
    if(op==="NOT"){body+='<path d="M234 130 L372 185 L234 241 Z" fill="'+c.greenP+'" stroke="'+c.green+'" stroke-width="4"/><circle cx="380" cy="185" r="9" fill="#fff" stroke="'+c.green+'" stroke-width="4"/>';}
    else if(op==="OR"){body+='<path d="M232 128 Q289 186 232 244 Q343 254 392 185 Q343 116 232 128 Z" fill="'+c.greenP+'" stroke="'+c.green+'" stroke-width="4"/>';}
    else {body+='<path d="M235 129 L301 129 C381 129 381 242 301 242 L235 242 Z" fill="'+c.greenP+'" stroke="'+c.green+'" stroke-width="4"/>';}
    body+=text(309,192,op,18)+line(op==="NOT"?389:op==="OR"?392:361,185,445,185)+card(445,150,92,73,guided?"?":"Q",c.goldP);
    lower=op==="NOT"?"NOT reverses one input":op==="OR"?"OR needs at least one input high":"AND requires both inputs high";
  }else if(family==="dice"){
    if(guided){body+=chart(["1","2","3","4","5","6"],[],126);lower="Possible values within the stated range";}
    else{
    body+=box(195,88,171,170,c.blueP,18);
    const dots=[[230,124],[333,124],[280,173],[230,219],[333,219]];
    dots.forEach(z=>body+='<circle cx="'+z[0]+'" cy="'+z[1]+'" r="12" fill="'+c.blue+'"/>');
    lower="random(1,6) can give any integer from 1 to 6";
    }
  }else{
    body+=card(37,123,140,100,name(0,"Input"),c.blueP)+arrow(181,173,227,173)+card(231,123,141,100,name(1,"Process"),c.greenP)+arrow(376,173,416,173)+card(420,123,112,100,name(2,"Result"),c.goldP);
    lower="Follow input → process → output";
  }
  return '<figure class="a1-scene j277-learning-scene"><svg viewBox="0 0 560 340" role="img" aria-label="'+esc(label)+'; '+esc(family)+'; '+esc(mode)+'" xmlns="http://www.w3.org/2000/svg">'+box(2,2,556,336,"#f8fbf9",17)+titleText(label)+body+text(280,314,String(lower).slice(0,65),15,c.muted,700)+'</svg></figure>';
 }

 // Subject-specific schematics for OCR J277 2.5.1 / 2.5.2.
 // Illustrate code translation and IDE facilities rather than decorative flow boxes.
 function j277LanguageToolScene(spec){
  const mode=String(spec?.layout||"");
  const supported=["language-levels","language-machine","language-tradeoffs","language-choice","compiler-pipeline","interpreter-pipeline","translator-errors","translator-choice","ide-editor","ide-diagnostics","ide-features","ide-workflow","revision-map","revision-feedback","revision-plan","revision-code","revision-storage","revision-security"];
  if(!supported.includes(mode))return null;
  const esc=escape,ink="#235040",green="#388362",blue="#4d83ab",gold="#f7e8c4",cool="#e2eff9",soft="#e3f2e9";
  const R=(x,y,w,h,fill,r=10)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="#9ebdaf" stroke-width="2"/>';
  const T=(x,y,value,size=17,weight=750,color=ink,anchor="middle")=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" font-family="Arial,Helvetica,sans-serif" font-size="'+size+'" font-weight="'+weight+'" fill="'+color+'">'+esc(value)+'</text>';
  const A=(x,y,x2,y2)=>'<path d="M'+x+' '+y+' L'+x2+' '+y2+' m-9 -7 l9 7 l-9 7" fill="none" stroke="'+green+'" stroke-width="3" stroke-linecap="round"/>';
  const C=(x,y,w,h,one,two,fill)=>R(x,y,w,h,fill)+T(x+w/2,y+Math.max(23,h/2-2),one,w>145?18:15,850)+(two?T(x+w/2,y+Math.max(46,h/2+25),two,w>145?15:13,600):"");
  const L=(x,y,str)=>T(x,y,str,16,650);
  let p="";
  if(mode==="language-levels"){
   p+=C(24,79,244,149,"HIGH-LEVEL","score = score + 1",cool)+C(292,79,244,149,"LOW-LEVEL","ADD R1, #1",soft);
   p+=T(146,251,"Easier to read and change",16)+T(413,251,"Close to CPU instructions",16);
   p+=T(146,280,"Usually more portable",15,750,blue)+T(413,280,"Processor-dependent",15,750,blue);
  } else if(mode==="language-machine"){
   p+=C(15,102,140,103,"SOURCE CODE","Human-readable",cool)+A(158,154,199,154);
   p+=C(204,102,143,103,"TRANSLATOR","Converts code",gold)+A(351,154,392,154);
   p+=C(397,102,145,103,"MACHINE CODE","CPU instructions",soft);
   p+=T(280,245,"A processor executes machine code, not source code.",17);
  } else if(mode==="language-tradeoffs"){
   p+=C(22,92,249,142,"HIGH-LEVEL","Portable and readable",cool)+C(289,92,249,142,"LOW-LEVEL","Precise hardware control",soft);
   p+=T(146,264,"More abstraction",17)+T(413,264,"Less abstraction",17);
   p+=T(280,299,"Both ultimately require executable machine instructions.",15);
  } else if(mode==="language-choice"){
   p+=C(22,93,248,142,"SCHOOL TIMETABLE","Maintenance and portability?",cool)+C(291,93,246,142,"DEVICE CONTROLLER","Hardware-specific control?",soft);
   p+=T(280,283,"What matters most in each scenario?",18,800);
  } else if(mode==="compiler-pipeline"){
   p+=C(16,91,137,93,"SOURCE","Whole program",cool)+A(156,139,194,139);
   p+=C(199,91,150,93,"COMPILER","Translate first",gold)+A(352,139,392,139);
   p+=C(397,91,146,93,"EXECUTABLE","Machine code",soft);
   p+=A(468,189,468,222)+C(328,225,215,63,"RUN AGAIN","No retranslation",soft);
  } else if(mode==="interpreter-pipeline"){
   p+=C(18,86,161,112,"SOURCE","Statement 1, 2, 3...",cool)+A(183,144,220,144);
   p+=C(225,86,156,112,"INTERPRETER","Translate and run",gold)+A(385,144,424,144);
   p+=C(429,86,113,112,"RESULT","As it runs",soft);
   p+=T(280,253,"Execution can stop when it reaches an error.",16);
  } else if(mode==="translator-errors"){
   p+=C(20,82,248,148,"COMPILER","Errors during translation",cool)+C(291,82,246,148,"INTERPRETER","Error when reached",soft);
   p+=T(280,266,"The stage at which errors appear is different.",17);
  } else if(mode==="translator-choice"){
   p+=C(20,94,249,138,"DISTRIBUTED APP","Run repeatedly?",cool)+C(290,94,248,138,"QUICK TESTING","Change and retry?",soft);
   p+=T(280,279,"Compare preparation, running and error feedback.",16);
  } else if(mode==="ide-editor"){
   p+=R(28,68,504,220,"#f4f9fc",13)+R(29,69,503,36,"#cbe3f5",10)+T(135,93,"EDITOR · main.erl",17,800);
   p+=T(66,146,"1",17,650,blue)+T(100,146,"total = 5",18,700,ink,"start");
   p+=T(66,183,"2",17,650,blue)+T(100,183,"total = total + 2",18,700,ink,"start");
   p+=T(66,222,"3",17,650,blue)+T(100,222,"print(total)",18,700,ink,"start");
   p+=R(380,121,128,98,soft)+T(444,154,"RUN",19,900)+T(444,186,"Output: 7",16);
  } else if(mode==="ide-diagnostics"){
   p+=R(28,76,505,196,"#f5f9fb")+T(67,117,"1",17,700,blue)+T(109,117,"total = 5",18,750,ink,"start");
   p+=T(67,154,"2",17,700,blue)+T(109,154,"print(total",18,750,ink,"start");
   p+='<path d="M106 167 L260 167" stroke="#be5656" stroke-width="4" stroke-dasharray="5 5"/>';
   p+=R(110,189,381,59,"#fae6e4")+T(301,225,"Diagnostic: check missing bracket",15,780,"#9b3e3e");
  } else if(mode==="ide-features"){
   p+=C(17,77,249,88,"EDITOR","Write and edit code",cool);
   p+=C(294,77,249,88,"DIAGNOSTICS","Find coding errors",gold);
   p+=C(17,186,249,88,"RUN-TIME","Execute and test",soft);
   p+=C(294,186,249,88,"TRANSLATOR","Prepare code to run","#e8e5f6");
  } else if(mode==="ide-workflow"){
   p+=C(14,98,120,104,"EDITOR","Write",cool)+A(136,150,151,150);
   p+=C(155,98,120,104,"CHECK","Diagnostics",gold)+A(278,150,294,150);
   p+=C(298,98,120,104,"TRANSLATE","Prepare",soft)+A(422,150,438,150);
   p+=C(441,98,105,104,"RUN","Test",cool);
   p+=T(280,250,"Use feedback from testing to improve the source code.",16);
  }

  if(mode==="revision-map"){
   p+=R(17,77,252,211,cool)+R(290,77,252,211,soft);
   p+=T(143,110,"PAPER 1",20,850)+T(414,110,"PAPER 2",20,850);
   [["Systems and CPU","Memory and storage","Networks and security","Software and impacts"],["Algorithms and traces","Programming techniques","Robustness and testing","Logic, languages, IDEs"]].forEach((items,col)=>items.forEach((s,i)=>{p+=T(col?414:143,145+i*35,s,16,700);}));
   p+=T(280,308,"Two papers · 50% each",17,800);
  }else if(mode==="revision-feedback"){
   p+=C(17,87,245,154,"WEAK ANSWER","RAM is fast",cool)+C(295,87,247,154,"BETTER ANSWER","RAM stores active data",soft);
   p+=T(139,276,"Too little explanation",16,700,"#a34c49");
   p+=T(415,276,"Link fact to effect",16,800,green);
  }else if(mode==="revision-plan"){
   const labels=[["FIND GAP","Mark scheme"],["RECALL","No notes"],["CORRECT","Model answer"],["REVISIT","New question"]];
   labels.forEach((v,i)=>{const x=13+i*139;p+=C(x,122,125,114,v[0],v[1],i%2?soft:cool);if(i<3)p+=A(x+127,178,x+138,178);});
   p+=T(280,275,"Repeat retrieval after a delay, then check progress.",16,700);
  }else if(mode==="revision-code"){
   p+=R(30,83,500,212,"#eff6fa")+T(78,127,"1",17,700,blue)+T(119,127,"total = 2",18,750,ink,"start");
   p+=T(78,174,"2",17,700,blue)+T(119,174,"total = total + 3",18,750,ink,"start");
   p+=T(78,220,"3",17,700,blue)+T(119,220,"print(total)",18,750,ink,"start");
   p+=R(375,127,126,114,soft)+T(438,158,"TRACE",17,800)+T(438,191,"2 → 5",22,850)+T(438,217,"Print 5",15);
  }else if(mode==="revision-storage"){
   p+=C(19,91,248,157,"HDD","Moving mechanical parts",cool)+C(291,91,248,157,"SSD","Flash memory; no moving parts",soft);
   p+=T(280,284,"Compare reliability, speed, capacity and cost.",16);
  }else if(mode==="revision-security"){
   p+=C(17,103,154,111,"MESSAGE","Urgent link",cool)+A(175,159,214,159);
   p+=C(219,103,145,111,"CHECK","Sender + URL",gold)+A(367,159,404,159);
   p+=C(408,103,132,111,"DECIDE","Do not click?",soft);
   p+=T(280,264,"Identify the risk and explain the protective action.",16);
  }

  const heading=String(spec?.title||"OCR J277 · 2.5").slice(0,42);
  const footer=String(spec?.foot||"").slice(0,70);
  return '<figure class="a1-scene j277-tools-scene"><svg viewBox="0 0 560 340" role="img" aria-label="'+esc(heading)+'" xmlns="http://www.w3.org/2000/svg">'+R(2,2,556,336,"#f9fcfa",15)+T(280,43,heading,heading.length>32?18:21,850)+p+(footer?T(280,317,footer,footer.length>49?13:15,650):"")+'</svg></figure>';
 }

 function topicVisual(spec){
  // Never silently display STEP 1 / STEP 2 placeholders for Year 11 subject diagrams.
  // The early Year 11 bank uses spec.y11; the later bank uses spec.year11.
  if(spec&&(spec.y11||spec.year11Extension)){
    const family=spec.y11||(typeof spec.year11==="string"?spec.year11:"");
    if(!family||typeof window.J277Y11Diagram!=="function"){
      return '<div class="j277-visual-error" role="alert">Teaching diagram unavailable — please refresh the page.</div>';
    }
    if(!supportsDetailedIdo(spec)){
      return '<div class="j277-visual-error" role="alert">This detailed I Do diagram needs the updated renderer. Refresh the lesson after updating the preview.</div>';
    }
    return window.J277Y11Diagram({...spec,y11:family});
  }
  const learning=j277LearningScene(spec);if(learning)return learning;
  const specialist=j277LanguageToolScene(spec);if(specialist)return specialist;
  const codeDiagram=j277ProgrammingScene(spec);if(codeDiagram)return codeDiagram;
  const spring=j277SpringScene(spec);if(spring)return spring;
  const richer=j277NetworkExpansion(spec);if(richer)return richer;
  const security=j277SecurityScene(spec);if(security)return security;
  const advanced=networkScene(spec);if(advanced)return advanced;
  const values=(Array.isArray(spec.boxes)?spec.boxes:[]).map(v=>String(v).slice(0,21));
  const title=String(spec.title||"OCR J277").slice(0,35),foot=String(spec.foot||"").slice(0,69);
  const frame=(label,body)=>svgScene(label,body).replace('viewBox="0 0 560 232"','viewBox="0 0 560 340"').replace('width="554" height="226"','width="554" height="334"');
  const arrow=(x1,y1,x2,y2)=>'<path d="M'+x1+' '+y1+' L'+x2+' '+y2+'" fill="none" stroke="#44876b" stroke-width="5"/>';
  let content=note(24,38,title,22);
  const mode=String(spec.layout||"flow");
  if(mode==="flow"){
    const n=Math.max(2,Math.min(4,values.length)),gap=16,w=(520-gap*(n-1))/n;
    for(let i=0;i<n;i++){const x=20+i*(w+gap);content+=pill(x,115,w,120,values[i]||"STEP "+(i+1),["#e0eef9","#def3e6","#fae9d4","#e5eafb"][i],n>3?15:18);if(i<n-1)content+=arrow(x+w+2,173,x+w+gap-2,173);}
  }else if(mode==="compare"){
    content+=pill(20,93,252,171,values[0]||"OPTION A","#e0effb",20)+pill(290,93,250,171,values[1]||"OPTION B","#e0f2e7",20);
    if(values[2])content+=note(32,294,values[2],17);
  }else if(mode==="star"||mode==="mesh"){
    const pts=[[280,100],[115,182],[445,182],[185,279],[378,279]];
    const lines=mode==="star"?[[0,1],[0,2],[0,3],[0,4]]:[[0,1],[0,2],[0,3],[0,4],[1,3],[2,4],[3,4]];
    for(const pair of lines){const a=pts[pair[0]],b=pts[pair[1]];content+=arrow(a[0],a[1],b[0],b[1]);}
    pts.forEach((p,i)=>{content+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="34" fill="#e3f2eb" stroke="#62987b" stroke-width="3"/>';content+='<text x="'+p[0]+'" y="'+(p[1]+5)+'" text-anchor="middle" font-size="15" font-family="Arial,sans-serif" fill="#254a3a" font-weight="800">'+escape(values[i]||"NODE "+(i+1))+'</text>';});
  }else if(mode==="layers"){
    for(let i=0;i<Math.min(4,values.length);i++)content+=pill(41,71+i*55,477,48,values[i],["#e0edf8","#e0f0e6","#f8ebd9","#e9eefa"][i],20);
  }else{
    for(let i=0;i<Math.min(4,values.length);i++)content+=pill(23+(i%2)*264,81+Math.floor(i/2)*112,248,96,values[i],["#e0edf8","#e0f0e6","#f8ebd9","#e9eefa"][i],18);
  }
  if(foot)content+=note(22,327,foot,foot.length>55?14:17);
  return frame(title+": "+values.join(", "),content);
 }

 // Compact, meaningful scenario prompts for Years 10 021-024.
 // Deliberately show relationships without supplying the exam answer.

 // Scaled schematic prompts for J277 CPU and embedded systems.
 // Diagrams show the supplied facts/structure without revealing retrieval answers.
 function j277HardwarePrompt(spec){
   const kind=String(spec.layout||"");
   if(!["cpu-registers","bitmap","cpu-comparison","cpu-factors-blank","embedded-flow"].includes(kind))return null;
   const words=Array.isArray(spec.boxes)?spec.boxes.map(v=>String(v).slice(0,35)):[];
   const title=String(spec.title||"Use the diagram");
   const esc=escape,ink="#1b4f3b",green="#3b8063",blue="#4b83ad";
   const rect=(x,y,w,h,color="#e3f2e9")=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="11" fill="'+color+'" stroke="#81aa98" stroke-width="2.5"/>';
   const txt=(x,y,s,font=17,c=ink)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-family="Arial,sans-serif" font-size="'+font+'" font-weight="800" fill="'+c+'">'+esc(String(s))+'</text>';
   const arrow=(x,y,x2,y2)=>'<path d="M'+x+' '+y+' L'+x2+' '+y2+' M'+(x2-10)+' '+(y2-7)+' L'+x2+' '+y2+' L'+(x2-10)+' '+(y2+7)+'" fill="none" stroke="'+green+'" stroke-width="4" stroke-linecap="round"/>';
   const card=(x,y,w,h,content,color)=>rect(x,y,w,h,color)+txt(x+w/2,y+h/2+6,content,content.length>18?14:18);
   let scene="";
   if(kind==="cpu-registers"){
     scene+=rect(17,25,141,117,"#e1edf9");
     scene+='<rect x="35" y="45" width="105" height="78" rx="9" fill="#cce4f8" stroke="'+blue+'" stroke-width="3"/>';
     scene+=txt(87,92,"CPU",25);
     scene+=arrow(160,83,216,83);
     scene+=card(220,25,144,117,words[0]||"PC","#e4f2e9");
     scene+=card(391,25,151,117,words[1]||"MDR","#f8ecd7");
     scene+=txt(292,123,"?",22);
     scene+=txt(466,123,"?",22);
   }else if(kind==="bitmap"){
     scene+=rect(18,16,225,132,"#e5effa");
     for(let row=0;row<4;row++)for(let col=0;col<7;col++){
       const colors=["#5ca78b","#e6bc59","#78a7cb","#8a97b9"];
       scene+='<rect x="'+(36+col*26)+'" y="'+(28+row*26)+'" width="24" height="24" fill="'+colors[(row*2+col)%4]+'" stroke="#fff" stroke-width="1.5"/>';
     }
     scene+=txt(368,50,words[0]||"Width",17);
     scene+=txt(368,91,words[1]||"Height",17);
     scene+=txt(368,131,words[2]||"Bit depth",17);
   }else if(kind==="cpu-comparison"){
     const sides=[{name:words[0]||"CPU G",values:words.slice(1,4),x:14,c:"#e3effb"},{name:words[4]||"CPU H",values:words.slice(5,8),x:286,c:"#e1f2e7"}];
     for(const side of sides){
       scene+=rect(side.x,9,260,146,side.c);
       scene+=txt(side.x+130,36,side.name,21);
       (side.values.length?side.values:["?","?","?"]).forEach((value,i)=>{scene+=txt(side.x+130,65+i*29,value,18);});
     }
   }else if(kind==="cpu-factors-blank"){
     scene+=rect(222,47,115,67,"#e1eefb");
     scene+=txt(280,91,words[0]||"CPU",26);
     const pts=[[89,82],[471,82],[280,135]];
     const targets=[[222,82],[338,82],[280,114]];
     pts.forEach((p,i)=>{
       scene+='<path d="M'+p[0]+' '+p[1]+' L'+targets[i][0]+' '+targets[i][1]+'" stroke="'+green+'" stroke-width="3.5" fill="none"/>';
       scene+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="26" fill="#e5f3e9" stroke="'+green+'" stroke-width="3"/>';
       scene+=txt(p[0],p[1]+9,"?",30);
     });
   }else if(kind==="embedded-flow"){
     const width=162,gap=31;
     const fill=["#e1eefb","#e2f2e8","#f8ecd6"];
     for(let i=0;i<3;i++){
       const x=6+i*(width+gap);
       scene+=rect(x,23,width,110,fill[i]);
       const label=words[i]||["Sensor","Controller","Action"][i];
       const parts=label.split(/\s+/);
       if(label.length>16&&parts.length>1){
         const mid=Math.ceil(parts.length/2);
         scene+=txt(x+width/2,71,parts.slice(0,mid).join(" "),17);
         scene+=txt(x+width/2,94,parts.slice(mid).join(" "),17);
       }else scene+=txt(x+width/2,83,label,17);
       if(i<2)scene+=arrow(x+width+1,78,x+width+gap-5,78);
     }
   }
   return '<figure class="j277-prompt-diagram"><svg viewBox="0 0 560 165" role="img" aria-label="'+esc(title)+'" xmlns="http://www.w3.org/2000/svg"><rect x="1" y="1" width="558" height="163" rx="15" fill="#f6faf7" stroke="#b8d5c5" stroke-width="2"/>'+scene+'</svg></figure>';
 }

 // Compact question-first drawings: hide worked outputs until answers are revealed.
 function j277MiniLearningScene(spec){
  const p=spec&&spec.rich;if(!p)return null;
  const kind=String(p.family||"process"),answersHidden=p.phase!=="model"&&p.phase!=="learning";
  const e=escape,values=Array.isArray(p.values)?p.values.map(String):[],labels=Array.isArray(p.labels)?p.labels.map(String):[];
  const ink="#194f3d",blue="#4a7fa9",green="#3d8869";
  const T=(x,y,v,z=17)=>'<text x="'+x+'" y="'+y+'" font-family="Arial,sans-serif" font-weight="800" text-anchor="middle" font-size="'+z+'" fill="'+ink+'">'+e(String(v).slice(0,24))+'</text>';
  const R=(x,y,w,h,c="#e5f1ea")=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="9" fill="'+c+'" stroke="#83b09c" stroke-width="2"/>';
  const A=(x,y,a,b)=>'<path d="M'+x+' '+y+' L'+a+' '+b+' M'+(a-9)+' '+(b-6)+' L'+a+' '+b+' L'+(a-9)+' '+(b+6)+'" fill="none" stroke="'+green+'" stroke-width="3"/>';
  const row=(arr)=>{const n=Math.max(2,Math.min(7,arr.length)),w=(514-(n-1)*5)/n;return arr.slice(0,n).map((v,i)=>{const x=24+i*(w+5);return R(x,68,w,67,i%2?"#e2f2e8":"#e2eefb")+T(x+w/2,107,v,Math.min(18,w*.32))+T(x+w/2,58,i,13);}).join("");};
  const doc=(a,b,c)=>R(18,64,154,74,"#e3eefb")+T(95,107,a,15)+A(176,101,199,101)+R(202,64,154,74,"#e2f2e8")+T(279,107,b,15)+A(360,101,385,101)+R(390,64,152,74,"#f8edda")+T(466,107,c,15);
  let content="";
  if(["array","search","sort","merge","string"].includes(kind)){
    const arr=kind==="string"?String(values[0]||"COMPUTER").split(""):(values.length?values:["?","?","?","?"]);
    content+=row(arr);
  }else if(kind==="truth"||kind==="gate"){
    content+=doc(labels[0]||"Input A",labels[1]||"Gate",answersHidden?"?":labels[2]||"Output");
  }else if(kind==="branch"||kind==="flow"||kind==="validation"||kind==="loop"){
    content+=R(26,69,147,62,"#e3eefb")+T(99,104,labels[0]||"Input",16)+A(175,100,225,100);
    content+='<path d="M287 59 L350 100 L287 140 L224 100 Z" fill="#f8edda" stroke="#ba903a" stroke-width="2.7"/>';
    content+=T(287,105,"?",23)+A(352,100,402,100)+R(406,69,129,62,"#e3f2e9")+T(470,105,answersHidden?"?":"Output",17);
  }else if(kind==="trace"||kind==="test"){
    content+=doc(labels[0]||"Input",labels[1]||"Update","?");
    content+=T(280,149,"Record the changing value after each step",13);
  }else if(kind==="grid"||kind==="sql"){
    content+=row(["[0,0]","[0,1]","[1,0]","[1,1]"]);
  }else{
    const a=labels[0]||"Input",b=labels[1]||"Process",c=answersHidden?"?":labels[2]||"Result";
    content+=doc(a,b,c);
  }
  return '<figure class="j277-prompt-diagram"><svg viewBox="0 0 560 165" role="img" aria-label="'+e(String(spec.title||"Earlier learning question"))+'" xmlns="http://www.w3.org/2000/svg">'+R(1,1,558,163,"#f8fbf9")+T(280,29,String(spec.title||"VISUAL RETRIEVAL").slice(0,48),17)+content+'</svg></figure>';
 }
 function visualPrompt(spec){
   const mini=j277MiniLearningScene(spec);if(mini)return mini;
   const hardware=j277HardwarePrompt(spec);if(hardware)return hardware;
   const boxes=Array.isArray(spec.boxes)?spec.boxes.slice(0,5).map(v=>String(v).slice(0,30)):[];
   const title=String(spec.title||"Use the diagram").slice(0,85);
   const kind=String(spec.layout||"flow"),esc=escape,green="#368463",red="#c35a56",blue="#477ca8";
   const rect=(x,y,w,h,c="#e4f2e9")=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="12" fill="'+c+'" stroke="#83ad9b" stroke-width="2.5"/>';
   const txt=(x,y,v,size=18,color="#194f3b")=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="'+size+'" fill="'+color+'">'+esc(String(v))+'</text>';
   const wrapped=(x,y,v,width=13,size=17)=>{
      const words=String(v||"?").split(/\s+/),out=[];let part="";
      for(const word of words){if(part&&(part+" "+word).length>width){out.push(part);part=word;}else part+=(part?" ":"")+word;}
      if(part)out.push(part);
      const lines=out.slice(0,3),start=y-(lines.length-1)*10;
      return lines.map((line,i)=>txt(x,start+i*21,line,size)).join("");
   };
   const segment=(x,y,x2,y2,c=green,w=4,dash=false)=>'<path d="M'+x+' '+y+' L'+x2+' '+y2+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round"'+(dash?' stroke-dasharray="9 6"':'')+'/>';
   const arrow=(x,y,x2,y2,c=green)=>segment(x,y,x2,y2,c)+segment(x2-9,y2-7,x2,y2,c,3)+segment(x2-9,y2+7,x2,y2,c,3);
   const card=(x,y,w,h,v,c)=>rect(x,y,w,h,c)+wrapped(x+w/2,y+h/2+6,v,w>225?23:14,w>225?18:16);
   const node=(x,y,v)=>'<circle cx="'+x+'" cy="'+y+'" r="26" fill="#e3effa" stroke="'+blue+'" stroke-width="3"/>'+wrapped(x,y+5,v,7,13);
   let content="";
   if(["star","star-failure","mesh-failure"].includes(kind)){
     const pts=[[280,84],[111,51],[449,51],[111,132],[449,132]];
     const edges=kind==="mesh-failure"?[[0,1],[0,2],[0,3],[0,4],[1,2],[1,3],[2,4],[3,4]]:[[0,1],[0,2],[0,3],[0,4]];
     edges.forEach(e=>{const p=pts[e[0]],q=pts[e[1]],broken=kind==="mesh-failure"&&e[0]===1&&e[1]===3;content+=segment(p[0],p[1],q[0],q[1],broken?red:green,broken?5:3,broken);});
     pts.forEach((p,i)=>{content+=node(p[0],p[1],boxes[i]||"N"+i);});
   }else if(kind==="lanwan"){
     content+=rect(16,19,246,122,"#e6f0fb")+rect(299,19,246,122,"#e3f2e9");
     content+=txt(139,42,"ONE SITE",18)+txt(422,42,"SEPARATE SITES",18);
     content+=node(90,95,"PC")+node(187,95,"PC")+segment(117,95,160,95);
     content+=card(314,68,98,59,boxes[1]||"Site A","#e9f5ef")+card(437,68,98,59,boxes[2]||"Site B","#e9f5ef");
     content+=segment(412,100,437,100,blue,4,true);
   }else if(kind==="encryption"){
     content+=card(17,34,155,102,boxes[0]||"Readable data","#e1eefb");
     content+=card(211,36,136,98,"KEY","#e3f3e7");
     content+=card(386,34,156,102,boxes[2]||"Ciphertext","#f8eedb");
     content+='<path d="M253 65 v-11 a26 26 0 0 1 52 0 v11" stroke="'+green+'" stroke-width="5" fill="none"/>';
     content+=arrow(175,84,208,84)+arrow(351,84,382,84);
   }else if(["phishing","email-warning"].includes(kind)){
     content+=rect(21,27,212,115,"#e5effb");
     content+='<path d="M42 55 h62 v47 h-62z M42 55 l31 25 l31 -25" fill="none" stroke="'+red+'" stroke-width="4"/>';
     content+=txt(165,57,"URGENT!",21,red)+txt(164,103,"FAKE LINK",18,red);
     content+=arrow(237,84,304,84,red)+card(309,34,228,102,boxes[2]||"Password risk","#fbe9e5");
   }else if(["brute","lockout","login"].includes(kind)){
     const names=kind==="login"?["PASSWORD","SECOND FACTOR","ACCOUNT"]:["TRY 1","TRY 2","TRY 3"];
     names.forEach((v,i)=>{const x=19+i*182;content+=card(x,39,145,93,v,i===2?"#e2f2e7":"#e4effb");if(i<2)content+=arrow(x+148,86,x+179,86,kind==="login"?green:red);});
     content+=txt(481,151,kind==="login"?"CHECK":"LIMIT",16,kind==="login"?green:red);
   }else if(kind==="dos"){
     for(let i=0;i<4;i++){const y=36+i*33;content+='<circle cx="54" cy="'+y+'" r="13" fill="#e4effb" stroke="'+blue+'" stroke-width="2"/>'+segment(68,y,275,84+(y-85)*.14,red,3);}
     content+=card(277,45,145,86,boxes[1]||"Service busy","#fbe6e3");
     content+=card(448,52,96,72,"USERS","#e5f2e9");
     content+=txt(440,34,"X",24,red);
   }else if(kind==="intercept"){
     content+=card(17,68,139,68,boxes[0]||"Sender","#e3effb");
     content+=card(403,68,139,68,boxes[2]||"Receiver","#e3f1e9");
     content+=arrow(158,102,400,102,blue);
     content+='<circle cx="279" cy="32" r="27" fill="#f9ebe8" stroke="'+red+'" stroke-width="3"/>'+txt(279,40,"?",27,red)+segment(279,59,279,94,red,3,true);
   }else if(kind==="firewall"){
     content+=card(17,54,144,73,boxes[0]||"Traffic","#e3effb");
     content+='<path d="M282 31 l55 21 v40 c0 39 -33 56 -55 68 c-22 -12 -55 -29 -55 -68 v-40z" fill="#e2f3e8" stroke="'+green+'" stroke-width="4"/>';
     content+=txt(282,88,"RULES",20);
     content+=arrow(164,85,222,85,green);
     content+=arrow(343,85,401,85,green);
     content+=card(403,54,141,73,boxes[2]||"LAN","#e4f2e8");
     content+=txt(380,35,"ALLOW / BLOCK",15);
   }else if(kind==="ransomware"){
     content+=card(19,49,145,85,boxes[0]||"Files","#e4eef9");
     content+=card(209,49,145,85,"LOCKED","#f9e6e4");
     content+=card(398,49,145,85,boxes[2]||"Unavailable","#f6e9e3");
     content+=arrow(167,91,204,91,red)+arrow(357,91,394,91,red);
   }else if(kind==="wireless"){
     content+=card(20,41,153,94,boxes[0]||"Tablet","#e2eefb");
     content+=card(389,41,153,94,boxes[2]||"LAN","#e2f2e7");
     for(let i=0;i<3;i++){const radius=23+i*19;content+='<path d="M'+(280-radius)+' '+(75+radius*.18)+' Q280 '+(28-i*13)+' '+(280+radius)+' '+(75+radius*.18)+'" stroke="'+blue+'" stroke-width="3" fill="none"/>';}
     content+=segment(175,91,231,91,blue,4,true)+segment(331,91,386,91,blue,4,true);
   }else if(kind==="standard"){
     content+=card(17,43,160,92,boxes[0]||"Device A","#e3eefb");
     content+=card(201,43,160,92,boxes[1]||"Common rules","#f7ead2");
     content+=card(386,43,157,92,boxes[2]||"Device B","#e3f3e9");
     content+=arrow(180,88,197,88)+arrow(364,88,382,88);
   }else if(kind==="attack-patterns"){
     const x=[17,201,385];for(let i=0;i<3;i++){content+=card(x[i],38,160,100,boxes[i]||"THREAT",i===1?"#f7eedc":i===2?"#f8e8e8":"#e7eefb");}
   }else if(kind==="email"){
     content+=card(17,39,160,97,boxes[0]||"Sender","#e3eefb");
     content+=card(201,39,160,97,boxes[1]||"Mail server","#f4edda");
     content+=card(385,39,160,97,boxes[2]||"Receiver","#e5f3e9");
     content+=arrow(180,86,197,86)+arrow(363,86,382,86);
     content+=txt(281,157,"SEND / ACCESS EMAIL",15);
   }else if(kind==="compare"){
     content+=card(16,21,250,118,boxes[0]||"First","#e4effc");
     content+=card(294,21,250,118,boxes[1]||"Second","#e4f2e8");
   }else{
     const w=158,gap=37;
     for(let i=0;i<3;i++){
       const x=14+i*(w+gap);
       content+=card(x,34,w,100,boxes[i]||"?",["#e4effc","#e0f2e8","#f7eacf"][i]);
       if(i!==2)content+=arrow(x+w+2,84,x+w+gap-3,84);
     }
   }
   return '<figure class="j277-prompt-diagram"><svg viewBox="0 0 560 165" role="img" aria-label="'+esc(title)+'" xmlns="http://www.w3.org/2000/svg"><rect x="1" y="1" width="558" height="163" rx="15" fill="#f6faf7" stroke="#b8d5c5" stroke-width="2"/>'+content+'</svg></figure>';
 }
 // Shared bitmap artwork: phase-independent pixel geometry, palette and code mapping.
 const bitmapHeart=["00000000","02200220","02222220","00222200","00022000","00000000"];
 const bitmapPalettes={1:["#ffffff","#202020"],2:["#eaf1f7","#f4c86e","#d86c70","#a44750"],4:["#edf4fa","#dceaf5","#c1d8ea","#9ebdd5","#fff1ee","#fbd6d3","#f6b7b6","#ed9699","#e17d83","#d86c70","#c6535d","#ad3f50","#97384b","#812d40","#6a2238","#531a2e"]};
 function bitmapPixelCode(depth,i,j){
  const heart=bitmapHeart[j][i]!=="0";
  if(depth===1)return heart?1:0;
  if(depth===2)return heart?(j===1||i===2?1:i>=5||j>=4?3:2):0;
  return heart?Math.min(15,5+j*2+Math.max(0,i-2)):Math.min(3,Math.floor((i+j)/3));
 }
 function bitmapHeartGrid({x=65,y=46,size=34,depth=4,flat=false}={}){
  return bitmapHeart.map((row,j)=>[...row].map((c,i)=>'<rect x="'+(x+i*size)+'" y="'+(y+j*size)+'" width="'+size+'" height="'+size+'" fill="'+(flat?(c==="2"?"#d86c70":"#edf4fa"):bitmapPalettes[depth][bitmapPixelCode(depth,i,j)])+'" stroke="#a8b6b1" stroke-width="1"/>').join("")).join("");
 }
 function bitmapQuestionVisual(spec){
  const {width,height,depth}=spec;
  const body=bitmapHeartGrid({x:24,y:24,size:30,flat:true})+note(286,50,"Width",17)+note(286,78,width+" pixels",25)+note(286,110,"Height",17)+note(286,138,height+" pixels",25)+note(286,170,"Colour depth",17)+note(286,198,depth+" bits per pixel",23)+note(24,231,"Illustration — not actual resolution",17);
  return svgScene("Schematic heart bitmap; question gives width "+width+" pixels, height "+height+" pixels and colour depth "+depth+" bits per pixel. Illustration is not actual resolution.",body).replace('viewBox="0 0 560 232"','viewBox="0 0 560 250"').replace('width="554" height="226"','width="554" height="244"');
 }
 function bitmapDepthPrompt(spec){
  const body=note(24,29,"Same resolution",20)+note(24,61,spec.from+"-bit colour",22)+note(304,61,spec.to+"-bit colour",22)+bitmapHeartGrid({x:24,y:78,size:27,flat:true})+bitmapHeartGrid({x:304,y:78,size:27,depth:4})+note(24,270,"Illustrations — not full palettes",17);
  return svgScene("Two illustrations of the same bitmap at "+spec.from+" and "+spec.to+" bits per pixel, with unchanged resolution. Illustrative colours only.",body).replace('viewBox="0 0 560 232"','viewBox="0 0 560 290"').replace('width="554" height="226"','width="554" height="284"');
 }
 function characterSetPrompt(){
  const body=note(24,39,"Character sets",23)+note(24,76,"Which characters can each represent?",19)+["A","é","你"].map((ch,i)=>pill(24+i*178,100,156,68,ch,"#e4f0e8",34)).join("")+note(24,207,"ASCII or Unicode?",20);
  return svgScene("Compare whether ASCII and Unicode can represent A, é and 你.",body);
 }
 function diagram(kind){
  if(kind?.visual==="bitmap-question")return bitmapQuestionVisual(kind);
  if(kind?.visual==="bitmap-depth-prompt")return bitmapDepthPrompt(kind);
  if(kind?.visual==="character-set-prompt")return characterSetPrompt();
  if(kind==="ido-image-size-103")return bitmapQuestionVisual({width:200,height:100,depth:8});
  if(kind&&typeof kind==="object")return topicVisual(kind);
  if(["cpu-performance","cpu-speed","cpu-cache","cpu-cores","cpu-summary","cpu-we-compare","cpu-speed-ef","cpu-cache-upgrade"].includes(kind)){
    // GCSE J277 1.1.2 only. Taller, classroom-size drawings (not miniature badges).
    const frame=(label,contents)=>svgScene(label,contents)
      .replace('viewBox="0 0 560 232"','viewBox="0 0 560 340"')
      .replace('width="554" height="226"','width="554" height="334"');
    const speed=()=>frame("Comparing clock speeds: three GHz has more clock cycles each second than two GHz.",
      note(21,39,"CLOCK SPEED · cycles each second",24)+
      note(22,105,"2 GHz",25)+note(22,226,"3 GHz",25)+
      '<path d="M155 150 V96 H245 V150 H335 V96 H425 V150 H517" fill="none" stroke="#277959" stroke-width="6" stroke-linejoin="round"/>'+
      '<path d="M155 280 V225 H217 V280 H279 V225 H341 V280 H403 V225 H465 V280 H517" fill="none" stroke="#287caa" stroke-width="6" stroke-linejoin="round"/>'+
      note(158,176,"Same time period (schematic)",17)+
      note(22,319,"More cycles per second → faster processing",19));
    const cache=()=>frame("A CPU can find frequently used data and instructions faster in cache than by accessing main memory RAM.",
      note(22,38,"CACHE · fast access to stored data",24)+
      pill(20,96,148,110,"CPU","#e1effd",28)+
      pill(207,96,148,110,"CACHE","#ddf3e4",26)+
      pill(394,96,148,110,"RAM","#fae9d4",27)+
      '<path d="M170 150 H204 M197 143 L205 150 L197 157 M356 150 H391 M384 143 L392 150 L384 157" stroke="#317c5d" stroke-width="5" fill="none"/>'+
      note(22,252,"Cache holds frequently used instructions",19)+
      note(22,283,"and data close to the CPU.",19)+
      note(22,324,"Larger cache → fewer slower RAM accesses",18));
    const cores=()=>frame("A processor with four cores can work on more independent tasks at once than a processor with two cores.",
      note(22,39,"NUMBER OF CORES · tasks at once",24)+
      note(22,112,"2 CORES",21)+
      pill(162,76,164,78,"Task A","#e2edff",22)+
      pill(349,76,164,78,"Task B","#e2edff",22)+
      note(22,230,"4 CORES",21)+
      [0,1,2,3].map(i=>pill(98+i*114,194,103,78,"Task "+String.fromCharCode(65+i),"#def3e6",18)).join("")+
      note(22,321,"More cores → improved multitasking",19));
    const compare=()=>frame("CPU comparison. CPU A 3.2 GHz two cores and four MB cache; CPU B 2.8 GHz four cores and eight MB cache.",
      note(23,39,"COMPARE TWO CPUs · use all three factors",23)+
      pill(169,56,170,50,"CPU A","#e0edfc",23)+pill(364,56,170,50,"CPU B","#e3f3e7",23)+
      note(21,145,"CLOCK",19)+pill(174,115,158,46,"3.2 GHz","#e0edfc",21)+pill(369,115,158,46,"2.8 GHz","#e3f3e7",21)+
      note(21,215,"CORES",19)+pill(174,185,158,46,"2 cores","#e0edfc",21)+pill(369,185,158,46,"4 cores","#e3f3e7",21)+
      note(21,285,"CACHE",19)+pill(174,255,158,46,"4 MB","#e0edfc",21)+pill(369,255,158,46,"8 MB","#e3f3e7",21)+
      note(23,329,"Best CPU depends on the task.",19));
    const weCompare=()=>frame("We Do comparison: CPU C has 3.6 GHz, two cores and 4 MB cache; CPU D has 3.0 GHz, six cores and 12 MB cache.",
      note(23,39,"COMPARE TWO CPUs · RUNNING SEVERAL PROGRAMS",18)+
      pill(169,56,170,50,"CPU C","#e0edfc",23)+pill(364,56,170,50,"CPU D","#e3f3e7",23)+
      note(21,145,"CLOCK",19)+pill(174,115,158,46,"3.6 GHz","#e0edfc",21)+pill(369,115,158,46,"3.0 GHz","#e3f3e7",21)+
      note(21,215,"CORES",19)+pill(174,185,158,46,"2 cores","#e0edfc",21)+pill(369,185,158,46,"6 cores","#e3f3e7",21)+
      note(21,285,"CACHE",19)+pill(174,255,158,46,"4 MB","#e0edfc",21)+pill(369,255,158,46,"12 MB","#e3f3e7",21)+
      note(23,329,"Which features help when many programs are open?",17));
    const cpuClockEF=()=>frame("CPU E is 3 GHz and CPU F is 2 GHz. The two waveforms show illustrative clock cycles over the same time interval.",
      note(22,39,"WE DO · COMPARE CLOCK SPEED",23)+
      pill(22,73,245,89,"CPU E · 3 GHz","#e0edfc",25)+
      pill(22,190,245,89,"CPU F · 2 GHz","#e3f3e7",25)+
      (function(){
        const wave=(y,cycles,col)=>{
          const left=301,width=229,cycle=width/cycles;
          let d="M "+left+" "+y;
          for(let i=0;i<cycles;i++){
            const x=left+i*cycle;
            d+=" H "+(x+cycle*0.1).toFixed(1)+" V "+(y-48)+" H "+(x+cycle*0.58).toFixed(1)+" V "+y+" H "+(x+cycle).toFixed(1);
          }
          return '<path d="'+d+'" fill="none" stroke="'+col+'" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>';
        };
        return wave(151,3,"#3978a6")+wave(268,2,"#32855b");
      })()+
      note(22,325,"Same time interval · schematic, not to scale",18));
    const cpuCacheUpgrade=()=>frame("The CPU cache was increased from 2 MB to 8 MB. The blocks illustrate how the cache can hold more frequently accessed information.",
      note(22,39,"WE DO · CACHE UPGRADE",24)+
      pill(22,72,239,68,"BEFORE · 2 MB","#e0edfc",22)+
      pill(300,72,239,68,"AFTER · 8 MB","#e3f3e7",22)+
      [0,1].map(i=>pill(56+i*89,170,72,74,"Data","#e0edfc",16)).join("")+
      [0,1,2,3,4,5,6,7].map(i=>
        '<rect x="'+(310+(i%4)*55)+'" y="'+(162+Math.floor(i/4)*61)+'" width="46" height="49" rx="7" fill="#d9efe1" stroke="#45976e" stroke-width="2"/>'
      ).join("")+
      note(22,321,"Blocks illustrate capacity (not a memory layout).",17));
    return kind==="cpu-speed"?speed():kind==="cpu-cache"?cache():kind==="cpu-cores"?cores():kind==="cpu-we-compare"?weCompare():kind==="cpu-speed-ef"?cpuClockEF():kind==="cpu-cache-upgrade"?cpuCacheUpgrade():compare();
  }

  if(["embedded-systems","embedded-purpose","embedded-ipo","embedded-memory","embedded-features","embedded-washer","embedded-thermostat","embedded-crossing","embedded-tracker"].includes(kind)){
    // Purpose-built GCSE J277 1.1.3 diagrams. Labels fit a 560 by 340 viewbox.
    const frame=(label,content)=>svgScene(label,content)
      .replace('viewBox="0 0 560 232"','viewBox="0 0 560 340"')
      .replace('width="554" height="226"','width="554" height="334"');
    const arrow=(x1,y,x2,color="#347c5f")=>'<path d="M'+x1+' '+y+' H'+x2+' M'+(x2-12)+' '+(y-8)+' L'+x2+' '+y+' L'+(x2-12)+' '+(y+8)+'" fill="none" stroke="'+color+'" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>';
    if(kind==="embedded-systems"||kind==="embedded-purpose"){
      return frame("An embedded controller is a computer performing one specific task inside a larger device.",
        note(22,37,"EMBEDDED SYSTEM · ONE SPECIFIC JOB",22)+
        '<rect x="30" y="63" width="500" height="232" rx="21" fill="#ebf5ef" stroke="#589b76" stroke-width="4"/>'+
        note(53,98,"LARGER DEVICE",22)+
        pill(58,138,185,90,"SENSOR / INPUT","#e1effc",20)+
        pill(307,138,190,90,"CONTROLLER","#e0f3e6",20)+
        arrow(244,184,304)+
        note(60,269,"Computer built into a larger device",18));
    }
    if(kind==="embedded-ipo"){
      return frame("Input from a sensor is processed by the embedded controller, which directs an output.",
        note(24,38,"INPUT → PROCESS → OUTPUT",24)+
        pill(22,108,145,110,"SENSOR","#e2effb",25)+
        pill(207,108,145,110,"PROCESSOR","#dcefe2",21)+
        pill(391,108,145,110,"OUTPUT","#f6e9d5",23)+
        arrow(168,162,204)+arrow(353,162,389)+
        note(32,267,"Measure",20)+note(217,267,"Decide",20)+note(409,267,"Act",20)+
        note(22,316,"Example: temperature → decision → heater",18));
    }
    if(kind==="embedded-memory"){
      return frame("Embedded systems store a dedicated control program in non-volatile memory, with temporary data in RAM.",
        note(22,40,"STORED PROGRAM · WORKING DATA",22)+
        pill(30,83,234,132,"ROM / FLASH","#e0ecf8",24)+
        pill(296,83,234,132,"RAM","#e3f3e6",26)+
        note(59,257,"Program stays stored",19)+
        note(311,257,"Temporary values",19)+
        note(31,314,"Non-volatile",19)+note(312,314,"Volatile",19));
    }
    if(kind==="embedded-features"){
      return frame("Embedded systems often have specific purposes, simple interfaces and low-power requirements; some need real-time response.",
        note(24,40,"TYPICAL CHARACTERISTICS",24)+
        pill(24,67,244,94,"SPECIFIC JOB","#e1f1e9",22)+
        pill(292,67,244,94,"SIMPLE INTERFACE","#e4edf9",20)+
        pill(24,184,244,94,"LOW POWER","#f7ecd7",23)+
        pill(292,184,244,94,"TIMELY RESPONSE","#e9eefb",20)+
        note(31,318,"Often, not always: features depend on the device.",17));
    }
    if(kind==="embedded-washer"){
      return frame("A washing machine contains a dedicated controller, water-level sensor and motor output.",
        note(22,39,"I DO · WASHING MACHINE",24)+
        '<rect x="20" y="58" width="520" height="247" rx="19" fill="#edf5fa" stroke="#7ca1bb" stroke-width="3"/>'+
        '<circle cx="139" cy="188" r="86" fill="#daeaf4" stroke="#287a9a" stroke-width="6"/>'+
        '<circle cx="139" cy="188" r="55" fill="#f8fcff" stroke="#83adc4" stroke-width="4"/>'+
        '<path d="M104 183 Q145 163 174 189 Q145 220 104 183" stroke="#5c98b7" fill="none" stroke-width="5"/>'+
        pill(268,95,234,50,"WATER SENSOR","#e0effc",19)+
        pill(268,162,234,50,"CONTROLLER","#e1f5e8",19)+
        pill(268,229,234,50,"DRUM MOTOR","#f8e9d3",19)+
        '<path d="M382 145 V160 M382 213 V227" stroke="#2e7e61" stroke-width="5"/>'+
        note(26,330,"INPUT → PROCESS → OUTPUT",19));
    }
    if(kind==="embedded-thermostat"){
      return frame("A smart thermostat reads a temperature sensor and switches heating on or off.",
        note(22,37,"WE DO · SMART THERMOSTAT",22)+
        pill(22,103,152,119,"TEMPERATURE","#e0effc",19)+
        pill(203,103,152,119,"CONTROLLER","#def4e7",18)+
        pill(384,103,153,119,"HEATING","#f8e7d0",19)+
        arrow(175,160,201)+arrow(356,160,381)+
        note(41,266,"Sensor input",18)+note(214,266,"Decision",18)+note(395,266,"On / off",18)+
        note(25,316,"Dedicated job: monitor and control temperature",18));
    }
    if(kind==="embedded-crossing"){
      return frame("A pedestrian crossing receives a push-button input, processes the request and changes signal lights.",
        note(22,39,"WE DO · PEDESTRIAN CROSSING",21)+
        pill(24,99,148,112,"PUSH BUTTON","#e2effc",19)+
        pill(206,99,149,112,"CONTROLLER","#def3e6",18)+
        '<rect x="402" y="90" width="116" height="140" rx="20" fill="#eff3f6" stroke="#627c8e" stroke-width="4"/>'+
        '<circle cx="460" cy="129" r="24" fill="#ec5551"/><circle cx="460" cy="194" r="24" fill="#52b76c"/>'+
        arrow(175,154,203)+arrow(356,154,396)+
        note(24,270,"Input",20)+note(221,270,"Process",20)+note(420,270,"Lights",20)+
        note(24,317,"Dedicated job: control crossing signals",18));
    }
    if(kind==="embedded-tracker"){
      return frame("A fitness tracker uses a sensor and a simple display, often with low-power operation.",
        note(22,37,"WE DO · FITNESS TRACKER",22)+
        '<rect x="26" y="73" width="200" height="219" rx="35" fill="#e5f0f9" stroke="#718fa7" stroke-width="5"/>'+
        '<rect x="53" y="124" width="144" height="117" rx="15" fill="#d8f2e7" stroke="#6d9e83" stroke-width="3"/>'+
        note(81,182,"3 200",30)+note(81,216,"STEPS",17)+
        pill(272,79,257,67,"MOTION SENSOR","#dfedf9",18)+
        pill(272,164,257,67,"SMALL DISPLAY","#e1f2e8",19)+
        note(273,278,"Low power → longer battery life",18)+
        note(273,312,"Simple controls suit the job",18));
    }
  }
  if(kind==="nl-shift-round-down"){
   const x=i=>63+i*59, bits=n=>n.toString(2).padStart(8,"0");
   const digit=(bit,i,lost=false)=>'<text class="nl-bit-digit'+(bit==="1"?" nl-bit-one":"")+(lost?" nl-bit-lost":"")+'" x="'+x(i)+'" y="83">'+bit+'</text>';
   const cells=Array.from({length:8},(_,i)=>'<text class="nl-bit-place" x="'+x(i)+'" y="26">'+(128>>i)+'</text><rect class="nl-bit-cell" x="'+(x(i)-26)+'" y="42" width="52" height="58" rx="7"/>').join("");
   const clipId="nl-shift-round-down-clip", directions=["right","right","left","left"];
   let value=7;
   const steps=directions.map((direction,i)=>{
    const left=direction==="left",dx=left?-59:59;
    const digits=[...bits(value)].map((b,j)=>digit(b,j,b==="1"&&j===(left?0:7))).join("")+digit("0",left?8:-1);
    const scene='<g data-shift-sequence-step="" style="--nl-shift-delay:'+(i*2)+'s;--nl-shift-duration:2s"><g clip-path="url(#'+clipId+')"><g class="nl-shift-motion" style="--nl-shift-dx:'+dx+'px">'+digits+'</g></g><text class="nl-shift-direction" x="270" y="132">'+(left?"Shift left":"Shift right")+'</text><text class="nl-shift-denary" x="270" y="166">Denary: '+value+'</text></g>';
    value=left?(value<<1)&255:value>>>1;
    return scene;
   }).join("");
   return '<figure class="a1-scene nl-shift-board" data-no-zoom><svg data-nl-animation="shift-round-down" style="--nl-shift-total:8s" viewBox="0 0 540 190" role="img" aria-label="Start at 7. Two right shifts give 3 then 1. Two left shifts give 2 then 4. Lost bits cannot be recovered." xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="'+clipId+'"><rect x="37" y="42" width="465" height="58"/></clipPath></defs>'+cells+steps+'<g data-shift-sequence-final="">'+[...bits(value)].map((b,i)=>digit(b,i)).join("")+'<text class="nl-shift-direction" x="270" y="132">Lost bits cannot return</text><text class="nl-shift-denary" x="270" y="166">Denary: '+value+'</text></g></svg></figure>';
  }
  if(kind==="nl-shift-left"||kind==="nl-shift-right"||kind==="nl-logical-shifts"){
   const left=kind!=="nl-shift-right",direction=left?"left":"right",dx=left?-59:59;
   const start="00000110",result=left?"00001100":"00000011",value=left?12:3;
   const x=i=>63+i*59;
   const digit=(bit,i)=>'<text class="nl-bit-digit'+(bit==="1"?" nl-bit-one":"")+'" x="'+x(i)+'" y="83">'+bit+'</text>';
   const cells=[...start].map((_,i)=>'<text class="nl-bit-place" x="'+x(i)+'" y="26">'+(128>>i)+'</text><rect class="nl-bit-cell" x="'+(x(i)-26)+'" y="42" width="52" height="58" rx="7"/>').join("");
   const before=[...start].map(digit).join("")+digit("0",left?8:-1);
   const after=[...result].map(digit).join("");
   const clipId="nl-shift-"+direction+"-clip";
   return '<figure class="a1-scene nl-shift-board" data-no-zoom><svg data-nl-animation="shift-'+direction+'" viewBox="0 0 540 190" role="img" aria-label="Shift '+direction+' one place: 6 becomes '+value+'" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="'+clipId+'"><rect x="37" y="42" width="465" height="58"/></clipPath></defs>'+cells+'<g data-shift-before=""><g clip-path="url(#'+clipId+')"><g class="nl-shift-motion" style="--nl-shift-dx:'+dx+'px">'+before+'</g></g><text class="nl-shift-denary" x="270" y="151">Denary: 6</text></g><g data-shift-after="">'+after+'<text class="nl-shift-denary" x="270" y="151">Denary: '+value+'</text></g></svg></figure>';
  }
  if(kind==="nl-binary-overflow"){
   const x=i=>74+i*56;
   const row=(bits,y)=>[...bits].map((v,i)=>pill(x(i),y,50,38,v,"#e4f1e8",23)).join("");
   const body=note(24,29,"255 + 1",23)+row("11111111",47)+note(43,112,"+",26)+row("00000001",94)+line(74,140,516,140)
    +'<g data-nl-result="">'+pill(18,154,50,38,"1","#f5d7d3",23)+row("00000000",154)+note(18,215,"Extra bit",15)+note(18,247,"256 needs 9 bits. Only 8 are available.",19)+'</g>';
   return svgScene("255 plus 1 equals 256, which needs nine bits. The extra bit cannot fit into eight-bit storage.",body).replace('viewBox="0 0 560 232"','viewBox="0 0 560 264"').replace('width="554" height="226"','width="554" height="258"').replace("<svg ",'<svg data-nl-animation="overflow" ');
  }
  if(kind==="shift"){
   let positions=[128,64,32,16,8,4,2,1],bits="00010110";
   return svgScene("Eight-bit logical left shift: 00010110 becomes 01011000 after shifting left two places",note(26,37,"8-bit value: 00010110",19)+positions.map((v,i)=>pill(20+i*65,57,60,48,`${bits[i]}`,"#eaf3ee",23)).join("")+`<path d="M280 109 V149 L269 137 M280 149 L291 137" stroke="#be8632" fill="none" stroke-width="4"/>`+note(35,169,"LEFT 2 PLACES · fill zeros on right",17)+note(115,209,"01011000  =  88",23));
  }
  // New Learning: one code listing and cumulative trace table across all four reveals.
  if(["nl-trace-order","nl-trace-total","nl-trace-branch","nl-trace-output"].includes(kind)){
   const stage=["nl-trace-order","nl-trace-total","nl-trace-branch","nl-trace-output"].indexOf(kind);
   const code=["total = 0","for i = 1 to 3","  if i != 2 then","    total = total + i","  endif","next i","print(total)"];
   // Record executed assignments, explicit condition checks and output only.
   const rows=[[1,"","","0",""],[2,"1","","",""],[3,"","True","",""],[4,"","","1",""],[2,"2","","",""],[3,"","False","",""],[2,"3","","",""],[3,"","True","",""],[4,"","","4",""],[7,"","","","4"]];
   const from=[0,2,4,9][stage],to=[2,4,9,10][stage],seconds=1.5;
   const ink="#254a3a",grid="#d1ded7";
   const center=(x,y,t,size=16,colour=ink)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-family="Arial,sans-serif" font-size="'+size+'" font-weight="700" fill="'+colour+'">'+escape(String(t))+'</text>';
   const rect=(x,y,w,h,fill)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" stroke="'+grid+'" stroke-width="1"/>';
   const render=count=>{
   const active=count?rows[count-1][0]:1;
   const codePanel=note(16,31,"Program",20)+rect(14,46,263,233,"#ffffff")+code.map((t,i)=>{
    const y=55+i*30,highlight=i+1===active;
    return (highlight?'<rect x="16" y="'+y+'" width="259" height="28" rx="4" fill="#fdf2df"/>':"")+center(29,y+19,i+1,14,"#58766a")+'<text x="45" y="'+(y+19)+'" xml:space="preserve" font-family="Consolas,monospace" font-weight="600" font-size="16" fill="'+ink+'">'+escape(t)+'</text>';
   }).join("");
   const widths=[40,33,55,54,58],starts=[294,334,367,422,476],labels=["Line","i","i != 2","total","Output"];
   const header=labels.map((t,i)=>rect(starts[i],46,widths[i],29,"#e4f0e8")+center(starts[i]+widths[i]/2,65,t,14)).join("");
   const table=note(294,31,"Trace table",20)+header+rows.map((row,i)=>{
    const visible=i<count,last=i===count-1,fill=last?"#fdf2df":visible&&row[2]==="False"?"#edf2ef":"#ffffff",y=75+i*26;
    return row.map((value,j)=>rect(starts[j],y,widths[j],26,visible?fill:"#f7fbf8")+(visible?center(starts[j]+widths[j]/2,y+18,value,16):"")).join("");
   }).join("");
   const messages=[
    ["Start at line 1.","Record changed values only."],
    ["Line 1 sets total to 0.","Record 0 in the total column."],
    ["Line 2 sets i to 1.","Record 1 in the i column."],
    ["1 != 2 is True.","Continue to line 4."],
    ["The first addition:","0 + 1 = 1"],
    ["The loop counter becomes 2.","Check the condition again."],
    ["2 != 2 is False.","Line 4 is skipped."],
    ["The loop counter becomes 3.","No addition was made for i = 2."],
    ["3 != 2 is True.","Continue to line 4."],
    ["Add 3 to the running total.","1 + 3 = 4"],
    ["The last total is 4.","The program prints 4."]
   ];
   const notes=messages[count];
   return codePanel+table+note(16,305,notes[0],17)+note(16,329,notes[1],17)+note(16,368,"Blank cell = no new value recorded.",18);
   };
   // Reuse the central timed SVG sequence. Each stage starts with the preceding
   // trace state, then adds only its own rows; the full final state is static.
   const body=Array.from({length:to-from},(_,i)=>'<g data-nl-sequence-step="" data-trace-count="'+(from+i)+'" style="--nl-delay:'+(i*seconds)+'s;--nl-duration:'+seconds+'s">'+render(from+i)+'</g>').join("")+'<g data-nl-sequence-final="" data-trace-count="'+to+'">'+render(to)+'</g>';
   const label=["Initial total zero and loop counter one are recorded.","The first condition is true, so the accumulator becomes one.","When i is two the condition is false; no addition occurs. The next addition makes the total four.","The final total is four and print outputs four."][stage];
   return svgScene(label,body).replace('viewBox="0 0 560 232"','viewBox="0 0 560 386"').replace('width="554" height="226"','width="554" height="380"').replace("<svg ",'<svg data-nl-animation="trace-table" style="--nl-total:'+((to-from)*seconds)+'s" ');
  }
  // New Learning: one mark-validation example, from clear instructions to a trace.
  if(["nl-mark-algorithm","nl-mark-shapes","nl-mark-validation","nl-mark-pseudocode"].includes(kind)){
   const frame=(label,body,h=320)=>svgScene(label,body).replace('viewBox="0 0 560 232"','viewBox="0 0 560 '+h+'"').replace('width="554" height="226"','width="554" height="'+(h-6)+'"');
   const ink="#254a3a",green="#428063",blue="#e8f0f7",mint="#e4f0e8",gold="#fdf2df";
   const txt=(x,y,t,size=18)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-family="Arial,sans-serif" font-size="'+size+'" font-weight="700" fill="'+ink+'">'+escape(t)+'</text>';
   const path=(d,colour=green,w=2.5)=>'<path d="'+d+'" fill="none" stroke="'+colour+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>';
   const arrow=(x,y,x2,y2,colour=green,w=2.5)=>{const a=Math.atan2(y2-y,x2-x);return path('M'+x+' '+y+' L'+x2+' '+y2+' M'+(x2-8*Math.cos(a-.55))+' '+(y2-8*Math.sin(a-.55))+' L'+x2+' '+y2+' L'+(x2-8*Math.cos(a+.55))+' '+(y2-8*Math.sin(a+.55)),colour,w);};
   const shape=(type,x,y,w,h,label,fill,size=18)=>{
    let outline;
    if(type==="terminal")outline='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+h/2+'"';
    else if(type==="process")outline='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"';
    else if(type==="io")outline='<path d="M'+(x+18)+' '+y+' H'+(x+w)+' L'+(x+w-18)+' '+(y+h)+' H'+x+' Z"';
    else outline='<path d="M'+(x+w/2)+' '+y+' L'+(x+w)+' '+(y+h/2)+' L'+(x+w/2)+' '+(y+h)+' L'+x+' '+(y+h/2)+' Z"';
    return outline+' fill="'+fill+'" stroke="#8eafa0" stroke-width="2"/>'+txt(x+w/2,y+h/2+size/3,label,size);
   };
   if(kind==="nl-mark-algorithm"){
    const steps=[["1","Read a mark"],["2","Repeat input until mark is 0–100"],["3","Display the accepted mark"]];
    const body=note(24,34,"Goal: accept a mark from 0 to 100",23)+steps.map(([n,t],i)=>pill(24,55+i*65,45,44,n,mint,22)+note(86,85+i*65,t,22)).join("")+note(24,276,"Precise instructions and a clear result",20);
    return frame("A clear mark validation algorithm reads a mark, repeats input until the mark is between zero and one hundred inclusive, then displays the accepted mark.",body);
   }
   if(kind==="nl-mark-shapes"){
    const body=note(24,34,"Flowchart symbols",23)+shape("terminal",22,54,235,54,"Start / End",mint,19)+note(22,132,"Terminal",18)+shape("process",303,54,235,54,"Store mark",mint,19)+note(303,132,"Process",18)+shape("io",22,158,235,68,"Input mark",blue,19)+note(22,249,"Input / output",18)+shape("decision",303,151,235,82,"Valid mark?",gold,19)+note(303,249,"Decision",18)+arrow(26,286,104,286)+note(120,292,"Arrows show the direction of execution",17);
    return frame("Four standard flowchart shapes: rounded terminal, rectangular process, parallelogram input or output and diamond decision. Arrows show execution direction.",body);
   }
   if(kind==="nl-mark-validation"){
    const flow=(state)=>{
     const invalid=state===0,active="#ba8031";
     const body=shape("terminal",130,18,150,38,"Start",mint,18)+arrow(205,56,205,70)+shape("io",94,70,222,43,"Input mark",blue,19)+arrow(205,113,205,127)+shape("decision",84,127,242,88,"0 ≤ mark ≤ 100?",gold,18)+arrow(205,215,205,240,invalid?green:active,invalid?2.5:4)+note(220,232,"Yes",16)+shape("process",103,240,204,40,"Store mark",mint,18)+arrow(205,280,205,293)+shape("io",94,293,222,41,"Display mark",blue,18)+arrow(205,334,205,348)+shape("terminal",130,348,150,37,"End",mint,18)+path("M84 171 H40 V91 H94",invalid?active:green,invalid?4:2.5)+arrow(70,91,94,91,invalid?active:green,invalid?4:2.5)+note(48,161,"No",16);
     const panel=note(345,39,"Trace",21)+pill(345,60,187,50,invalid?"mark = 120":"mark = 72",blue,23)+note(345,140,invalid?"Invalid mark":"Valid mark",20)+note(345,170,invalid?"No → repeat input":"Yes → continue",18)+note(345,230,invalid?"Try another mark":"120 was rejected",18)+note(345,258,invalid?"":"72 is accepted",18);
     return body+panel;
    };
    const body='<g data-nl-sequence-step="" style="--nl-delay:0s;--nl-duration:3s">'+flow(0)+'</g><g data-nl-sequence-final="">'+flow(1)+'</g>'+note(25,412,"The No branch loops back to input.",18);
    return frame("A mark of 120 follows the No branch back to input. A mark of 72 follows Yes to store, display and end. The flowchart remains fixed throughout.",body,432).replace("<svg ",'<svg data-nl-animation="mark-validation" style="--nl-total:3s" ');
   }
   const code=["do","    mark = int(input(\"Enter mark\"))","until mark >= 0 AND mark <= 100","acceptedMark = mark","print(acceptedMark)"];
   const codeRows=code.map((t,i)=>'<text x="26" y="'+(64+i*28)+'" font-family="Consolas,monospace" font-size="21" font-weight="600" fill="#254a3a">'+escape(t)+'</text>').join("");
   const body=note(24,31,"Equivalent pseudocode",23)+codeRows+path("M24 196 H536","#bfd5c7",1.5)+note(24,224,"Input",18)+note(159,224,"Condition",18)+note(340,224,"Action",18)+note(24,258,"120",21)+note(159,258,"False",20)+note(340,258,"Repeat input",20)+note(24,291,"72",21)+note(159,291,"True",20)+note(340,291,"Print 72",20);
   return frame("Equivalent post-condition loop pseudocode and trace: input 120 fails the condition and repeats, input 72 passes and is printed.",body);
  }
  // New Learning: a single library-system scenario across four computational thinking concepts.
  if(["nl-library-decomposition","nl-library-abstraction","nl-library-algorithm","nl-library-testing"].includes(kind)){
   const frame=(label,body)=>svgScene(label,body).replace('viewBox="0 0 560 232"','viewBox="0 0 560 300"').replace('width="554" height="226"','width="554" height="294"');
   const arrow=(x1,y1,x2,y2)=>{const angle=Math.atan2(y2-y1,x2-x1);return line(x1,y1,x2,y2)+line(x2,y2,x2-9*Math.cos(angle-.55),y2-9*Math.sin(angle-.55))+line(x2,y2,x2-9*Math.cos(angle+.55),y2-9*Math.sin(angle+.55));};
   const tasks=["Borrow books","Return books","Search catalogue"];
   if(kind==="nl-library-decomposition"){
    const body=note(24,32,"One complex problem",21)+pill(165,54,230,56,"Library system","#e4f0e8",25)+line(280,110,280,144)+line(99,144,461,144)+[99,280,461].map(x=>arrow(x,144,x,174)).join("")+tasks.map((t,i)=>pill(16+i*181,174,166,55,t,i===0?"#fdf2df":"#e8f0f7",17)).join("")+note(24,272,"Three smaller, connected subproblems",20);
    return frame("The library system is decomposed into borrowing books, returning books and searching the catalogue.",body);
   }
   if(kind==="nl-library-abstraction"){
    const detail=(x,y,t,muted=false)=>'<text x="'+x+'" y="'+y+'" font-family="Arial,sans-serif" font-size="19" font-weight="700" fill="'+(muted?"#71827a":"#254a3a")+'"'+(muted?' text-decoration="line-through"':'')+'>'+escape(t)+'</text>';
    const body=note(24,31,"Borrow books",23)+note(24,68,"All available details",20)+note(322,68,"Keep what matters",20)+'<rect x="24" y="84" width="228" height="174" rx="10" fill="#edf2ef" stroke="#a9beb2"/><rect x="306" y="84" width="230" height="174" rx="10" fill="#e4f0e8" stroke="#92b4a0"/>'+["Member ID","Book ID","Available?","Cover colour","Shelf decoration"].map((t,i)=>detail(40,116+i*30,t,i>=3)).join("")+["Member ID","Book ID","Available?"].map((t,i)=>detail(322,116+i*30,t)).join("")+arrow(261,169,297,169)+note(24,282,"Ignore details not needed for this task.",18);
    return frame("For borrowing books, retain member ID, book ID and availability. Cover colour and shelf decoration are irrelevant to this task.",body);
   }
   if(kind==="nl-library-algorithm"){
    const body=note(24,30,"Borrow books · algorithm",22)+pill(24,46,230,46,"Read member and book IDs","#e4f0e8",16)+arrow(139,92,139,108)+'<path d="M139 108 L254 153 L139 198 L24 153 Z" fill="#fdf2df" stroke="#92b4a0"/><text x="139" y="150" fill="#254a3a" text-anchor="middle" font-family="Arial,sans-serif" font-size="17" font-weight="700">Book</text><text x="139" y="171" fill="#254a3a" text-anchor="middle" font-family="Arial,sans-serif" font-size="17" font-weight="700">available?</text>'+arrow(254,153,301,153)+note(263,140,"No",15)+pill(301,130,235,46,"Show unavailable message","#e8f0f7",17)+arrow(139,198,139,222)+note(149,214,"Yes",15)+pill(24,222,230,49,"Record loan and due date","#e4f0e8",17)+note(301,244,"Each path ends",17)+note(301,266,"with a clear result.",17);
    return frame("Borrowing algorithm: read member and book IDs, check availability, if available record the loan and due date, otherwise show an unavailable message.",body);
   }
   const body=note(24,31,"Test each part",23)+tasks.map((t,i)=>pill(16+i*181,48,166,47,t,"#e4f0e8",17)+note(36+i*181,118,"✓ Tested",18)).join("")+[99,280,461].map(x=>line(x,128,x,145)).join("")+line(99,145,461,145)+arrow(280,145,280,167)+note(24,187,"Test the whole system",22)+pill(24,202,157,45,"Borrow book","#e8f0f7",17)+arrow(185,225,200,225)+pill(204,202,152,45,"Search: on loan","#fdf2df",16)+arrow(360,225,375,225)+pill(379,202,157,45,"Return book","#e8f0f7",17)+note(24,277,"Check that search now shows it available.",18);
   return frame("Test each library subsystem, then test the connected system by borrowing a book, checking its loan status in search, returning it and checking availability.",body);
  }
  // New Learning: one continuous sound example, shared geometry across reveals.
  if(["nl-sound-sampling","nl-sound-rate","nl-sound-depth","nl-sound-size","nl-sound-compression"].includes(kind)){
   const frame=(label,body)=>svgScene(label,body).replace('viewBox="0 0 560 232"','viewBox="0 0 560 320"').replace('width="554" height="226"','width="554" height="314"');
   const levels=[1.4,4.8,6.6,3.2,1.1,2.2,5.6,4.5,1.4],x=t=>65+270*t,y=v=>245-185*v/7;
   const code=(v,bits)=>Math.round(v*(2**bits-1)/7);
   const quant=(v,bits)=>code(v,bits)*7/(2**bits-1);
   const binary=(v,bits)=>code(v,bits).toString(2).padStart(bits,"0");
   const graph=(rate,bits,highlight=false)=>{
    const count=2**bits;
    const grid=Array.from({length:count},(_,i)=>{const yy=y(7*i/(count-1));return '<path d="M65 '+yy+' H335" stroke="#d0ded6" stroke-width="1"/>'+note(16,yy+5,i.toString(2).padStart(bits,"0"),14);}).join("");
    const curve=levels.slice(1).reduce((d,v,i)=>d+' C '+x((i+.5)/8)+' '+y(levels[i])+' '+x((i+.5)/8)+' '+y(v)+' '+x((i+1)/8)+' '+y(v),'M '+x(0)+' '+y(levels[0]));
    const dots=Array.from({length:rate},(_,i)=>{
     const t=i/rate,v=levels[i*8/rate],xx=x(t),yy=y(v),qy=y(quant(v,bits)),focus=highlight&&t===.5;
     return '<path d="M'+xx+' 245 V60" stroke="#b2c2ba" stroke-width="1" stroke-dasharray="3 4"/><path d="M'+xx+' '+yy+' V'+qy+'" stroke="#a46427" stroke-width="2"/><circle cx="'+xx+'" cy="'+yy+'" r="4" fill="#fff" stroke="#397ba1" stroke-width="1.8"/><circle cx="'+xx+'" cy="'+qy+'" r="'+(focus?7:5)+'" fill="#267454" stroke="'+(focus?"#d6a348":"#fff")+'" stroke-width="'+(focus?3:1.2)+'"/>';
    }).join("");
    return note(16,32,"Binary level",16)+grid+'<path d="M65 54 V245 H335" stroke="#658477" stroke-width="1.8" fill="none"/><path d="'+curve+'" stroke="#397ba1" stroke-width="3" fill="none"/>'+dots+note(65,267,"0",15)+note(181,267,"0.5 s",15)+note(315,267,"1 s",15);
   };
   const legend=note(16,301,"Blue: analogue wave",16)+note(295,301,"Green: stored sample",16);
   if(kind==="nl-sound-sampling"){
    const body=graph(4,2,true)+note(359,70,"Measure the wave",19)+note(359,105,"4 samples in 1 s",18)+note(359,145,"Round to a level",18)+pill(359,157,153,41,binary(levels[4],2),"#fdf2df",25)+note(359,226,"Store in binary",18)+legend;
    return frame("A simplified analogue waveform sampled four times per second. Each measurement is rounded to one of four two-bit levels. Blue line is analogue and green points are stored samples.",body);
   }
   if(kind==="nl-sound-rate"){
    const scene=rate=>graph(rate,2)+note(359,85,rate+" samples",26)+note(359,115,"per second",19)+note(359,165,"Same wave",19)+note(359,195,"Same 2-bit depth",18);
    const body='<g data-nl-sequence-step="" style="--nl-delay:0s;--nl-duration:3s">'+scene(4)+'</g><g data-nl-sequence-final="">'+scene(8)+'</g>'+legend;
    return frame("The same analogue waveform sampled at four then eight samples per second. The number of bits per sample is unchanged.",body).replace("<svg ",'<svg data-nl-animation="sound-rate" style="--nl-total:3s" ');
   }
   if(kind==="nl-sound-depth"){
    const body=graph(8,3,true)+note(359,72,"2 bits → 3 bits",22)+note(359,108,"4 → 8 levels",22)+note(359,144,"Selected sample",18)+pill(359,156,153,42,binary(levels[4],3),"#fdf2df",24)+note(359,227,"Same 8 samples/s",18)+legend;
    return frame("The same wave and eight sample times, now using three bits per sample, giving eight possible levels instead of four. Selected sample is stored as 001.",body);
   }
   if(kind==="nl-sound-size"){
    const body=graph(8,3)+note(359,68,"8 samples/s",22)+note(359,102,"× 1 second",20)+note(359,136,"× 3 bits",20)+line(359,153,528,153)+note(359,186,"24 bits",26)+note(359,226,"÷ 8 = 3 bytes",22)+note(16,301,"Uncompressed mono data only",18);
    return frame("The same one-second mono example has eight samples per second and three bits per sample. It requires 24 bits or three bytes, excluding metadata.",body);
   }
   const originals=levels.slice(0,8).map(v=>code(v,3));
   const lossy=originals.map(v=>Math.round(quant(v,2)));
   const row=(label,values,yy,changed=false)=>note(24,yy,label,19)+values.map((v,i)=>pill(24+i*64,yy+9,59,34,v.toString(2).padStart(3,"0"),changed&&v!==originals[i]?"#fae9c9":"#e4f0e8",16)).join("");
   const body=row("Original sample data",originals,34)+row("Lossless: after decompression",originals,114)+row("Lossy: after decompression",lossy,194,true)+note(24,285,"Highlighted values have changed permanently.",17);
   return frame("Original sound samples compared with recovered samples. Lossless compression recovers exactly the original values. Lossy compression can discard detail; the example shows rounded values after decompression.",body);
  }
  // New Learning: distinct visual explanations for characters and images.
  if(["nl-character-codes","nl-unicode","nl-bitmap-grid","nl-colour-depth","nl-image-size"].includes(kind)){
   const frame=(label,body)=>svgScene(label,body).replace('viewBox="0 0 560 232"','viewBox="0 0 560 300"').replace('width="554" height="226"','width="554" height="294"');
   if(kind==="nl-character-codes"||kind==="nl-unicode"){
    const unicode=kind==="nl-unicode";
    const title=unicode?"Unicode":"ASCII";
    const chars=unicode?["A","é","你"]:["A","B","a"];
    const row=(ch,i)=>{
     const code=ch.codePointAt(0),binary=code.toString(2).padStart(7,"0"),y=76+i*53;
     const markup=pill(20,y,110,44,ch,"#e4f0e8",25)+pill(168,y,125,44,String(code),"#e4f0e8",22)+pill(312,y,224,44,binary,i&&unicode?"#fae9c9":"#fdf2df",binary.length>8?18:21);
     return markup;
    };
    const foot=unicode?"More characters need a wider range of codes.":"128 characters · 7 bits";
    const body=note(24,30,title,23)+note(28,65,"Character",16)+note(183,65,"Denary code",16)+note(312,65,unicode?"Binary code point":"Binary (7 bits)",16)+chars.map(row).join("")+note(24,267,foot,19);
    const label=unicode?"Unicode keeps A at code 65 and adds characters such as é at code 233 and 你 at code 20320. Binary code point values are shown, not encoded bytes.":"Standard ASCII uses seven bits and represents 128 characters. A is 65, B is 66 and a is 97.";
    return frame(label,body);
   }
   const image=depth=>bitmapHeartGrid({depth});
   const selected=(depth,y)=>{
    const code=bitmapPixelCode(depth,3,2);
    return '<rect x="167" y="114" width="34" height="34" fill="none" stroke="#173c2d" stroke-width="3"/>'+pill(359,y,151,39,code.toString(2).padStart(depth,"0"),"#fdf2df",23);
   };
   const header=note(65,30,"8 × 6 pixels",20);
   if(kind==="nl-bitmap-grid"){
    const key=(y,colour,label)=>'<rect x="359" y="'+y+'" width="30" height="30" rx="3" fill="'+colour+'" stroke="#8c9e96" stroke-width="1.2"/>'+note(401,y+21,label,20);
    const body=header+image(1)+note(359,73,"Monochrome",23)+key(91,"#ffffff","0 = White")+key(134,"#202020","1 = Black")+note(359,198,"1 bit per pixel",20)+note(359,229,"2 possible colours",18)+note(65,280,"48 pixels · Each pixel has a binary code.",20);
    return frame("An 8 by 6 monochrome bitmap has 48 pixels. In this example each white pixel is represented by 0 and each black pixel by 1. One bit per pixel allows two possible colours.",body);
   }
   if(kind==="nl-colour-depth"){
    const render=depth=>{
     const n=2**depth,power=depth===1?"¹":depth===2?"²":"⁴";
     return image(depth)+selected(depth,101)+note(359,81,depth+" bit"+(depth===1?"":"s")+" per pixel",21)+note(359,165,"Pixel colour code",16)+note(359,208,"2"+power+" = "+n,27)+note(359,233,"possible colours",18);
    };
    const body=header+'<g data-nl-sequence-step="" style="--nl-delay:0s;--nl-duration:2.6s">'+render(1)+'</g><g data-nl-sequence-step="" style="--nl-delay:2.6s;--nl-duration:2.6s">'+render(2)+'</g><g data-nl-sequence-final="">'+render(4)+'</g>'+note(65,280,"Same 48 pixels. More possible colours.",20);
    return frame("The same 8 by 6 heart at 1-bit, 2-bit and 4-bit colour depth, showing the selected pixel's binary colour code and 2, 4 and 16 possible colours.",body).replace("<svg ",'<svg data-nl-animation="colour-depth" style="--nl-total:5.2s" ');
   }
   const body=header+image(4)+note(359,73,"48 pixels",23)+note(359,107,"× 4 bits per pixel",18)+line(359,124,525,124)+note(359,160,"192 bits",25)+note(359,202,"÷ 8 = 24 bytes",21)+note(65,280,"Uncompressed image data",20);
   return frame("The same 8 by 6 bitmap at 4 bits per pixel needs 192 bits or 24 bytes, excluding metadata.",body);
  }
  if(kind==="chars"){
   return svgScene("Character set: three characters mapped to numbers and binary codes",note(28,34,"CHARACTER",17)+note(208,34,"DENARY CODE",17)+note(380,34,"BINARY",17)+[["A","65","01000001"],["B","66","01000010"],["a","97","01100001"]].map((row,i)=>pill(20,49+i*54,110,43,row[0],"#e4f0e8",22)+pill(168,49+i*54,135,43,row[1]) +pill(335,49+i*54,200,43,row[2],"#fdf2df",19)).join(""));
  }
  if(kind==="pixels"||kind==="image-size"){
   const cells=Array.from({length:24},(_,i)=>{const x=35+(i%6)*53,y=48+Math.floor(i/6)*39;const colors=["#d3e9dc","#a5ceb5","#f2dca7","#c5d7ed"];return `<rect x="${x}" y="${y}" width="49" height="35" rx="3" fill="${colors[(i+Math.floor(i/6))%4]}" stroke="#41765b" stroke-width="1.3"/>`;}).join("");
   return svgScene("Bitmap image drawn as a six by four grid of pixels",note(35,31,"6 pixels wide",17)+cells+note(387,84,"24 pixels",19)+note(387,126,"8 bits/pixel",18)+note(387,173,"192 bits",20)+note(35,223,"raw size = width × height × colour depth",16));
  }
  if(kind==="wave"||kind==="audio-size"){
   const points=Array.from({length:150},(_,i)=>{let x=20+i*3.35,y=120-55*Math.sin(i*.15)-8*Math.sin(i*.44);return `${i?'L':'M'}${x.toFixed(1)} ${y.toFixed(1)}`;}).join(" ");
   return svgScene("Sound sampling: measured amplitude at equally spaced points along an analogue waveform",note(24,29,"Analogue sound wave",19)+`<path d="${points}" stroke="#287d6d" stroke-width="3.5" fill="none"/>`+[0,1,2,3,4,5,6,7,8,9].map(i=>{let j=i*15,x=20+j*3.35,y=120-55*Math.sin(j*.15)-8*Math.sin(j*.44);return `<line x1="${x}" x2="${x}" y1="42" y2="195" stroke="#cf9650" stroke-dasharray="4 5" stroke-width="1.7"/><circle cx="${x}" cy="${y}" r="5.5" fill="#c57422" stroke="white" stroke-width="2"/>`;}).join("")+note(215,219,"Samples taken at regular intervals",16));
  }
  if(kind==="compression"){
   return svgScene("Lossless compression can restore an original text file exactly, whereas lossy compression reduces size by permanently discarding some image detail.",
    pill(22,23,155,49,"TEXT FILE","#e3f1e9",20)+
    pill(202,23,155,49,"LOSSLESS","#e3f1e9",20)+
    pill(382,23,155,49,"RESTORED","#e3f1e9",20)+
    line(177,47,201,47)+line(357,47,381,47)+
    note(37,94,"Original text",15)+note(219,94,"Smaller file",15)+note(386,94,"Exact copy",15)+
    pill(22,123,155,49,"PHOTO","#faecce",20)+
    pill(202,123,155,49,"LOSSY","#faecce",20)+
    pill(382,123,155,49,"RESULT","#faecce",20)+
    line(177,147,201,147)+line(357,147,381,147)+
    note(31,195,"Original detail",15)+note(209,195,"Smaller file",15)+note(383,195,"Some detail lost",15));
  }
  if(kind==="memory"){
   return svgScene("The CPU accesses cache and RAM for working data. ROM holds non-volatile firmware; SSD stores saved files long-term.",
    pill(175,14,215,48,"CPU","#e5f2e8",22)+
    pill(212,79,140,40,"CACHE","#faebcc",19)+
    line(282,62,282,79)+
    pill(42,160,145,43,"RAM","#e2eff9",21)+
    pill(209,160,145,43,"ROM","#e2eff9",21)+
    pill(375,160,145,43,"SSD / HDD","#e8e8ee",19)+
    line(282,119,114,160)+
    note(27,218,"RAM: working",15)+note(205,218,"ROM: firmware",15)+note(379,218,"SSD: saved files",15));
  }
  if(kind==="virtual"){
   return svgScene("Virtual memory sends less-used pages from limited RAM to slower secondary storage",pill(20,58,190,120,"RAM   4 GB","#e1eff8",22)+pill(360,58,176,120,"SSD / HDD","#f8edda",21)+`<path d="M216 89 C285 45 297 45 350 89 M342 83 L351 90 L348 73" fill="none" stroke="#be772e" stroke-width="4"/><path d="M350 145 C280 184 270 184 216 145 M222 137 L216 145 L229 150" fill="none" stroke="#28779a" stroke-width="4"/>`+note(241,55,"swap out",16)+note(238,192,"swap in",16));
  }
  if(kind==="storage"||kind==="choice"){
   return svgScene("Three secondary storage technologies: magnetic hard disk, optical disc and solid-state SSD",pill(17,42,166,122,"MAGNETIC HDD","#e5f1ec",19)+pill(195,42,166,122,"OPTICAL DISC","#ecf1f8",18)+pill(373,42,166,122,"SOLID STATE","#faedda",19)+note(33,190,"capacity / cost",16)+note(211,190,"removable media",16)+note(393,190,"speed / durability",16));
  }
  if(kind==="units"){
   return svgScene("Data unit ladder: bit to nibble to byte to KB to MB to GB",["1 bit","4 bits = nibble","8 bits = byte","1,000 bytes = KB","1,000 KB = MB","1,000 MB = GB"].map((t,i)=>pill(30+(i%3)*178,44+Math.floor(i/3)*86,161,56,t,i<3?"#e4f2e8":"#f6edda",i>=3?15:18)).join(""));
  }
  if(kind==="cpu"){
   return svgScene("Inside the CPU, the control unit coordinates operations, the ALU performs calculations, and the cache provides fast access to frequently used data.",
    `<rect x="39" y="25" width="482" height="187" rx="18" fill="#e5f2e8" stroke="#669e79" stroke-width="3"/>`+
    note(64,57,"CENTRAL PROCESSING UNIT",20)+
    pill(65,79,201,69,"CONTROL UNIT","#ffffff",20)+
    pill(290,79,204,69,"ALU","#ffffff",24)+
    pill(165,164,230,35,"FAST CACHE","#f7e9c5",17));
  }
  if(kind==="fde"){
   return svgScene("Fetch decode execute cycle with three arrows",pill(27,75,151,82,"FETCH","#e5f3e7",21)+pill(207,75,151,82,"DECODE","#e1eff9",21)+pill(386,75,150,82,"EXECUTE","#fbebcd",20)+`<path d="M178 116 H204 M198 109 L205 116 L198 123 M358 116 H383 M377 109 L384 116 L377 123 M462 166 Q291 220 102 165" fill="none" stroke="#337959" stroke-width="3.5"/>`+note(224,216,"repeat",17));
  }
  if(kind==="review") return ""; // Synoptic lesson: omit decorative topic tiles.

  return svgScene("A diagram reinforcing the new learning",pill(60,70,180,78,"INPUT")+pill(317,70,180,78,"OUTPUT")+line(241,109,316,109));
 }
 const a=(n)=>(n<10?"00":"0")+n;
 const arr=(items,fn)=>items.map(fn).join("");
 function objectives(lesson){
  const terms=lesson.v.map(([term,definition],i)=>`<article class="objective-vocab-stage"${i?' hidden':''}><span class="objective-vocab-count">KEY TERM ${i+1} OF ${lesson.v.length}</span><h2>${escape(term)}</h2><div class="objective-vocab-definition" data-objective-vocab-definition hidden><span>DEFINITION</span><p>${escape(definition)}</p></div></article>`).join("");
  const hovers=lesson.v.map(([term,def])=>`<span class="vocab-tip" tabindex="0" data-definition="${escape(def)}">${escape(term)}</span>`).join("");
  return `<section id="overview" class="page" data-objectives-vocab="true" data-vocab-display="focus" data-phase-time="Objectives and vocabulary"><div class="objectives-vocab-layout"><article class="objectives-vocab-left"><span class="phase-tag">OCR J277 · ${escape(lesson.s)}</span><h1>${escape(lesson.t)}</h1><div class="objectives"><strong>By the end, you can…</strong><ul>${arr(lesson.o,p=>`<li>${escape(p)}</li>`)}</ul></div><div class="vocab-intro"><strong>Key vocabulary</strong><div class="vocab-intro-list">${hovers}</div></div></article><div class="objectives-vocab-right">${terms}</div></div></section>`;
 }

 let j277RetrievalPromise;
 async function applyJ277Retrieval(data,number){
  j277RetrievalPromise ||= fetch("../donow-bank-20261020.json?v=20261113-mcq-compact1",{cache:"no-store"}).then(r=>{if(!r.ok)throw Error("Do Now bank unavailable");return r.json()});
  const bank=await j277RetrievalPromise, entry=bank.lessons[String(number).padStart(3,"0")];
  if(!entry||entry.questions.length!==4)throw Error("Incomplete Do Now bank");
  data.doNowItems=entry.questions;
  data.r=entry.questions.map(q=>[q.question+(q.options.length?"\n"+q.options.map((o,i)=>"ABCD"[i]+") "+o).join("\n"):""),q.explanation]);
  data.refs=entry.questions.map(q=>[...new Set((q.source_lesson||'').split(',').map(ref=>ref.trim()).filter(Boolean))].join(', '));
  data.c=[...data.c,...(entry.teachingAdditions||[])];
  data.teachingVisuals=entry.teachingVisuals||{};
 }
 function j277Question(lesson,i){
  const item=lesson.doNowItems?.[i];
  if(!item)return '<p>'+escape(lesson.r[i][0])+'</p>';
  return '<p'+(item.centralWorked?' style="white-space:pre-line"':'')+'>'+escape(item.question)+'</p>'+(item.options.length?'<ol class="j277-mcq" type="A">'+item.options.map(o=>'<li>'+escape(o)+'</li>').join("")+'</ol>':"");
 }
 function centralRetrievalAnswer(item,answer){
  if(!item?.centralWorked)return '<p class="review-answer">'+escape(item?.answer||answer)+'</p>';
  const m=item.centralWorked;
  return m.steps.map(step=>'<div><strong>'+escape(step.title)+'</strong>'+step.blocks.map(b=>b.type==="code"?'<pre style="white-space:pre-wrap">'+escape(b.text)+'</pre>':'<p>'+escape(b.text)+'</p>').join("")+'</div>').join("")+'<p class="review-answer">'+escape(m.note)+'</p>';
 }
 function doNow(lesson){
  const labels=["LAST LESSON","EARLIER LEARNING · MCQ","EARLIER LEARNING","HIGH CHALLENGE"];
  const qs=arr(lesson.r,([q],i)=>`<article class="donow-question"><strong>${i+1} · ${labels[i]}${lesson.refs?" · "+escape(lesson.refs[i]):""}</strong>${j277Question(lesson,i)}</article>`);
  const answers=arr(lesson.r,([q,answer],i)=>`<div class="donow-stage" hidden><div class="donow-review"><article class="donow-review-question"><span class="review-number">QUESTION ${i+1} OF 4 · ${labels[i]}${lesson.refs?" · "+escape(lesson.refs[i]):""}</span><h2>Recall earlier learning</h2><div class="review-question">${j277Question(lesson,i)}</div></article><article class="donow-review-answer"><span class="review-label">ANSWER · EXPLAIN</span>${centralRetrievalAnswer(lesson.doNowItems?.[i],answer)}${lesson.doNowItems?.[i]?.correct_option?'<p>'+escape(lesson.doNowItems[i].explanation)+'</p>':""}</article></div></div>`);
  const item=lesson.doNowItems?.[3],m=item?.centralWorked;
  const centralQ4=m&&item.question_id==="J277-L155-Q4"?' data-central-q4="'+escape(JSON.stringify({sourceRefs:lesson.refs[3].split(', '),replacement:{question:item.question,worked:{presentation:"stepper",steps:m.steps,final:{label:m.finalLabel,value:m.final,note:m.note}}}}))+'"':"";
  return `<section id="do-now" class="page phase-donow" data-phase-time="Retrieval from earlier lessons"${centralQ4}><div class="donow-deck"><div class="donow-stage"><div class="donow-questions">${qs}</div></div>${answers}</div></section>`;
 }

 // New Learning only: reusable ERL code, indexed data and output scene.
 function newLearningCodeVisual(p){
  const code=Array.isArray(p.code)?p.code.map(String):[],cells=Array.isArray(p.cells)?p.cells:[],out=Array.isArray(p.output)?p.output.map(String):[];
  const active=Array.isArray(p.activeLines)?p.activeLines:[],ink="#254a3a";
  const tx=(x,y,value,size=19,anchor="start",font="Arial,sans-serif")=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" font-family="'+font+'" font-weight="650" fill="'+ink+'" text-anchor="'+anchor+'" xml:space="preserve">'+escape(value)+'</text>';
  const rect=(x,y,w,h,fill,stroke="#a4c2b1")=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="7" fill="'+fill+'" stroke="'+stroke+'"/>';
  const cellY=53,outputY=cellY+(cells.length?105:0),height=outputY+out.length*29+65;
  let b="";
  if(cells.length){
   b+=tx(22,cellY-16,p.dataLabel||"Data",19);
   const w=Math.min(124,(580-(cells.length-1)*8)/cells.length),x0=(620-(w*cells.length+8*(cells.length-1)))/2;
   cells.forEach((cell,i)=>{const x=x0+i*(w+8);b+=tx(x+w/2,cellY+8,String(cell.label??i),15,"middle")+rect(x,cellY+16,w,54,cell.active?"#f9e9cd":"#e5eff7",cell.active?"#bf8a31":"#a4c2b1")+tx(x+w/2,cellY+49,String(cell.value),24,"middle");});
  }
  b+=tx(22,outputY+10,"Output",19)+rect(20,outputY+20,580,out.length*29+14,"#e0f1e5");
  out.forEach((value,i)=>{b+=tx(310,outputY+45+i*29,value,23,"middle","Consolas,monospace");});
  return '<figure class="a1-scene"><svg viewBox="0 0 620 '+height+'" role="img" aria-label="'+escape(code.join("; ")+"; Output: "+out.join(", "))+'" xmlns="http://www.w3.org/2000/svg">'+rect(2,2,616,height-4,"#f7fbf8")+b+'</svg></figure>';
 }
 function newLearningErlPanel(p){
  if(!p||!Array.isArray(p.code))return "";
  const active=Array.isArray(p.activeLines)?p.activeLines:[];
  const lines=p.code.map((line,i)=>'<span class="nl-erl-line'+(active.includes(i)?' nl-erl-active':'')+'" data-line="'+(i+1)+'">'+erlModelCode(line)+'</span>').join("");
  // Opt-in execution frames: data only; the shared phase controller owns the interaction.
  const execution=Array.isArray(p.execution)&&p.execution.length?' data-nl-execution="'+escape(JSON.stringify(p.execution))+'"':"";
  return '<div class="nl-erl-label">OCR ERL</div><pre class="nl-erl-code"'+execution+'><code>'+lines+'</code></pre>';
 }
 function newLearning(lesson){
  const stages=arr(lesson.c,([title,body],i)=>`<div class="nl-stage"${i?' hidden':''}><span class="nl-stage-label">STEP ${i+1} OF ${lesson.c.length}</span><h2>${escape(title)}</h2>${lesson.teachingVisuals?.[title]||""}<p>${examWords(lesson,body)}</p>${newLearningErlPanel(lesson.visuals?.[i]?.nlCodeVisual)}<span class="nl-stage-count">${i+1} of ${lesson.c.length}</span></div>`);
  const visualKinds=lesson.vis==="cpu-performance"?["cpu-speed","cpu-cache","cpu-cores","cpu-summary"]:Array.isArray(lesson.visuals)?lesson.visuals:null;
  const visuals=visualKinds?visualKinds.map((type,i)=>`<div class="j277-cpu-visual" data-cpu-step="${i}"${i?" hidden":""}>${type?.approvedFlowchartSvg&&type?.flowchartCode?`<figure class="a1-scene j277-learning-scene" data-flowchart-code data-no-zoom role="button" tabindex="0" aria-label="Show equivalent code" aria-pressed="false">${type.approvedFlowchartSvg}<pre class="flowchart-code" hidden><code>${escape(type.flowchartCode)}</code></pre></figure>`:type?.approvedFlowchartSvg?`<figure class="a1-scene j277-learning-scene">${type.approvedFlowchartSvg}</figure>`:type?.nlCodeVisual&&!type.nlCodeVisual.keepDiagram?newLearningCodeVisual(type.nlCodeVisual):diagram(type&&typeof type==="object"&&type.layout==="utility"?{...type,newLearningUtilityIcons:true}:type)}</div>`).join(""):diagram(lesson.vis);
  const hasDiagram=visuals.includes("<svg");
  const topAlignedVisuals=visuals.replace(/<svg\b(?![^>]*\bpreserveAspectRatio=)/g,'<svg preserveAspectRatio="xMidYMin meet"');
  const heading=hasDiagram?'':`<span class="phase-tag">VISUAL REFERENCE · ${escape(lesson.s)}</span><h2>${escape(lesson.t)}</h2>`;
  const note=hasDiagram?'':`<div class="nl-reference-note"><strong>Remember:</strong> ${escape(lesson.memoryCue||(lesson.vis==="embedded-systems"?"Dedicated purpose → sensor/input → controller → output.":"Name the factor and explain its effect on performance."))}</div>`;
  return `<section id="new-learning" class="page phase-focus${hasDiagram?' a1-visual-learning':''}${lesson.visuals?.some(v=>v?.nlCodeVisual)?' nl-erl-learning':''}" data-phase-time="New learning"><div class="nl-focus"><article class="nl-reference">${heading}${topAlignedVisuals}${note}</article><article class="nl-explanation">${stages}</article></div></section>`;
 }

 function erlModelCode(source){
   const code=String(source??"");
   const keywords=/^(?:if|then|else|elseif|endif|switch|case|default|endswitch|for|to|step|next|while|endwhile|do|until|function|endfunction|procedure|endprocedure|return|array|const|global|and|or|not|xor|div|mod|select|from|where|order|by|asc|desc)$/i;
   const builtins=/^(?:print|input|int|float|real|str|string|bool|asc|chr|random|open|newfile|readline|writeline|endoffile|close|substring|length|upper|lower)$/i;
   const tokens=/(\/\/[^\n]*|#[^\n]*|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b|[^\w\s]|\s+|.)/g;
   return Array.from(code.matchAll(tokens),m=>{
     const t=m[0],kind=t.startsWith("//")||t.startsWith("#")?"comment":/^["']/.test(t)?"string":/^(?:true|false|null)$/i.test(t)?"literal":/^\d/.test(t)?"literal":keywords.test(t)?"keyword":builtins.test(t)?"builtin":"";
     return kind?'<span class="erl-'+kind+'">'+escape(t)+'</span>':escape(t);
   }).join("");
 }
 function idoStarterPresentation(m){
   const scaffold=String(m.scaffold??""),question=String(m.question??"");
   const hasBlanks=/(?:^|[^\w])_{1,}(?!\w)|\.\.\./.test(scaffold);
   const faulty=/^\s*\/\/\s*faulty\b/i.test(scaffold)||(!hasBlanks&&/\b(?:faulty|logic error|syntax error|locate the fault|find the fault)\b/i.test(question));
   const trace=!faulty&&/\btrace\b/i.test(question)&&!hasBlanks;
   return {label:m.starterLabel||(faulty?"FAULTY CODE":trace?"TRACE THIS CODE":"STARTER CODE"),note:""};
 }
 function j277AuthoredTraceTable(source,reserve=0){
    const raw=String(source??"");
    const lines=raw.split("\n");
    const start=lines.findIndex(line=>/^\s*Line\s*\|/i.test(line));
    if(start<0)return null;
    const grid=lines.slice(start).filter(line=>line.trim()).map(line=>line.split("|").map(cell=>cell.trim()));
    if(grid.length<2||grid.some(row=>row.length!==grid[0].length))return null;
    const code=lines.slice(0,start).join("\n").trimEnd();
    const rowMarkup=grid.slice(1).map(row=>'<tr>'+row.map(cell=>'<td>'+escape(cell)+'</td>').join("")+'</tr>').join("");
    const blank='<tr aria-hidden="true">'+grid[0].map(()=>'<td></td>').join("")+'</tr>';
    return '<div class="j277-authored-trace" data-authored-trace-source="'+escape(raw)+'">'+(code?'<pre class="j277-model-code j277-model-starter"><code>'+erlModelCode(code)+'</code></pre>':"")+'<table class="j277-authored-trace-table"><caption>Trace table</caption><thead><tr>'+grid[0].map(cell=>'<th scope="col">'+escape(cell)+'</th>').join("")+'</tr></thead><tbody>'+rowMarkup+blank.repeat(Math.max(0,reserve-grid.length+1))+'</tbody></table></div>';
 }
 function renderJ277CodeModel(m,starter,phase){
    // Standard for code-led I Do models; trace tables keep their specialist layout.
    const traceModel=m.steps.some(item=>/^\s*Line\s*\|/im.test(String(item.code)));
    const traceRows=traceModel?Math.max(...m.steps.map(item=>String(item.code).split("\n").filter(line=>line.includes("|")).length-1),0):0;
    const fixed=m.fixedCode===true||(m.fixedCode!==false&&!traceModel);
    // Respect authored highlights; otherwise identify added or changed source lines.
    const changedLines=(previous,current)=>{
      const a=String(previous??"").split("\n"),b=String(current??"").split("\n");
      const dp=Array.from({length:a.length+1},()=>Array(b.length+1).fill(0));
      for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--)
        dp[i][j]=a[i]===b[j]?1+dp[i+1][j+1]:Math.max(dp[i+1][j],dp[i][j+1]);
      const matched=new Set();
      for(let i=0,j=0;i<a.length&&j<b.length;){
        if(a[i]===b[j]){matched.add(j++);i++;}
        else if(dp[i+1][j]>=dp[i][j+1])i++;else j++;
      }
      return b.flatMap((line,j)=>line.trim()&&!matched.has(j)?[j+1]:[]);
    };
    // A prose plan is not source code. Only explicitly labelled, comment-only
    // plans use the list; code and trace scaffolds keep their original editor.
    const planLines=String(m.scaffold??"").split("\n").filter(line=>line.trim());
    const prosePlan=fixed&&starter.label==="PLAN"&&planLines.length>0&&planLines.every(line=>/^\s*\/\/\s*\S/.test(line));
    const planMarkup=prosePlan?'<ol class="j277-ido-plan">'+planLines.map(line=>'<li>'+escape(line.replace(/^\s*\/\/\s*/,"").trim())+'</li>').join("")+'</ol>':"";
    const fixedRows=fixed?Math.max(...m.steps.map(item=>String(item.code).split("\n").length)):0;
    // Choose one classroom font tier from the longest and tallest reveal,
    // not the currently visible snippet. Longer programs retain room to fit.
    const fixedWidth=fixed?Math.max(...m.steps.flatMap(item=>String(item.code).split("\n").map(line=>line.replace(/\t/g,"    ").length)),0):0;
    const codeSize=!fixed?"":fixedRows<=8&&fixedWidth<=38?"large":fixedRows<=10&&fixedWidth<=46?"medium":"standard";
    // Number only actual source lines, never the empty rows reserved for layout.
    const numberedCode=(source,rows,highlights=new Set(),highlightSyntax=false)=>{
      const lines=String(source).split("\n");
      const alreadyNumbered=lines.filter(line=>line.trim()).every(line=>/^\s*\d+\s+\S/.test(line));
      return Array.from({length:rows},(_,j)=>{
        const actual=j<lines.length,line=actual?lines[j]:"";
        return '<span class="j277-model-line'+(highlights.has(j+1)?' j277-model-line-active':'')+'" data-line="'+(actual&&!alreadyNumbered?j+1:"")+'">'+(actual?(highlightSyntax?erlModelCode(line):escape(line))||"&#160;":"&#160;")+'</span>';
      }).join("\n");
    };
    // Invisible sizing copies reserve the largest explanation at the current width.
    const fixedCopy=fixed?m.steps.map(item=>'<span class="j277-model-measure" aria-hidden="true">'+escape(item.explanation)+'</span>').join(""):"";
    const fixedTitles=fixed?m.steps.map(item=>'<span class="j277-model-measure" aria-hidden="true">'+escape(item.title)+'</span>').join(""):"";
    // Optional authored screen output belongs to its own existing model reveal.
    const outputVisual=item=>item.outputSvg?'<figure class="a1-scene">'+item.outputSvg+'</figure>':"";
    const steps=arr(m.steps,(item,i)=>{
      if(fixed){
        const lines=String(item.code).split("\n");
        const highlights=new Set(item.highlightLines??changedLines(i?m.steps[i-1].code:"",item.code));
        const panel=numberedCode(item.code,fixedRows,highlights,true);
        return '<div class="'+phase+'-step" hidden><span class="'+phase+'-step-label">STEP '+(i+1)+' OF '+m.steps.length+'</span><div class="j277-model-heading"><h2>'+escape(item.title)+'</h2>'+fixedTitles+'</div><div class="j277-model-explanation"><p>'+escape(item.explanation)+'</p>'+fixedCopy+'</div><pre class="j277-model-code j277-model-result"><code>'+panel+'</code></pre>'+outputVisual(item)+'</div>';
      }
      const shown=item.displayCode??item.code;
      const isFocus=item.displayCode!==undefined&&item.displayCode!==item.code;
      const lines=String(shown).split("\n");
      const longest=Math.max(...lines.map(l=>l.replace(/\t/g,"    ").length),0);
      const compact=lines.length>10||longest>44;
      return '<div class="'+phase+'-step" hidden><span class="'+phase+'-step-label">STEP '+(i+1)+' OF '+m.steps.length+'</span><h2>'+escape(item.title)+'</h2><p>'+escape(item.explanation)+'</p>'+(isFocus?'<div class="j277-model-focus-label">FOCUS · CODE SECTION</div>':'')+(traceModel&&j277AuthoredTraceTable(shown,traceRows)||'<pre class="j277-model-code j277-model-result'+(compact?' j277-model-compact':'')+'"><code>'+erlModelCode(shown)+'</code></pre>')+outputVisual(item)+'</div>';
    });
    return {fixed,codeSize,steps,starterMarkup:prosePlan?planMarkup:(traceModel&&j277AuthoredTraceTable(m.scaffold)||'<pre class="j277-model-code j277-model-starter"><code>'+(fixed?numberedCode(m.scaffold,String(m.scaffold).split("\n").length):escape(m.scaffold))+'</code></pre>')};
 }

 function doNowModelPhase(lesson,phase){
   const items=phase==="ido"?[lesson.codeModelling.ido]:lesson.codeModelling.wedo;
   const ref=phase==="ido"?"ido-reference":"wedo-reference",method=phase==="ido"?"ido-method":"wedo-practice";
   const cases=items.map((item,i)=>{
     const tag=phase==="ido"?"I DO · WORKED EXAMPLE":"WE DO "+(i+1)+" OF "+items.length+" · MINI-WHITEBOARDS";
     const layout=item.examLayout;
     const instruction=item.question.slice(item.question.indexOf("Assume ")).replace(/\bComplete the algorithm\b/,"Write an algorithm");
     const context=layout?'<div class="j277-practical-context"><p>'+escape(layout.intro)+'</p><table class="j277-practical-data"><thead><tr>'+layout.headers.map(h=>'<th scope="col">'+escape(h)+'</th>').join("")+'</tr></thead><tbody>'+layout.rows.map(row=>'<tr>'+row.map(v=>'<td>'+escape(v)+'</td>').join("")+'</tr>').join("")+'</tbody></table><p>'+escape(instruction).replace(/\bWrite\b/,'<mark class="j277-exam-word">Write</mark>')+'</p></div>':'<div class="j277-practical-context"><p>'+escape(item.question.replace(/\bComplete the algorithm\b/,"Write an algorithm")).replace(/\b(Write|Construct|Input|Use|Count|Enter)\b/i,'<mark class="j277-exam-word">$1</mark>')+'</p></div>';
     // Fixed authored reference material: a prose plan is not ERL, and file data must remain visible while tracing.
     const scaffoldLines=String(item.scaffold||"").split("\n");
     const plan=lesson.practicalConstructionBatch&&item.starterLabel==="PLAN"&&scaffoldLines.every(line=>/^\s*\/\/\s*\S/.test(line));
     const fileContext=lesson.practicalConstructionBatch&&scaffoldLines[0]==="// pupils.csv"&&scaffoldLines.findIndex(line=>!line.trim())>0;
     const fileEnd=fileContext?scaffoldLines.findIndex(line=>!line.trim()):0;
     const extra=plan?'<div class="j277-practical-context"><p><strong>Plan</strong></p><ol>'+scaffoldLines.map(line=>'<li>'+escape(line.replace(/^\s*\/\/\s*/,""))+'</li>').join("")+'</ol></div>':fileContext?'<div class="j277-practical-context"><p><strong>'+escape(scaffoldLines[0].slice(3))+'</strong></p><table class="j277-practical-data"><tbody>'+scaffoldLines.slice(1,fileEnd).map((line,i)=>'<tr>'+line.slice(3).split(",").map(cell=>'<'+(i?"td":"th")+'>'+escape(cell)+'</'+(i?"td":"th")+'>').join("")+'</tr>').join("")+'</tbody></table></div>':"";
     const finalCode=item.steps.at(-1).code,rows=Math.max(finalCode.split("\n").length,...item.steps.map(step=>step.code.split("\n").length));
     const builds=item.steps.map((step,j)=>{
       const previous=j?item.steps[j-1].code.split("\n"):[],current=step.code.split("\n");
       const activeLines=Array.isArray(step.highlightLines)?step.highlightLines.map(n=>n-1):current.flatMap((line,k)=>line.trim()&&line!==previous[k]?[k]:[]);
       const padded=current.concat(Array(Math.max(0,rows-current.length)).fill(" "));
       return '<div class="'+phase+'-step j277-guided-build" hidden><div class="j277-guided-build-grid" data-stepper-type="j277-erl-stepper">'+newLearningErlPanel({code:padded,activeLines})+'<div class="nl-exec-status"><span class="nl-exec-count">CONSTRUCT '+(j+1)+' OF '+item.steps.length+' · '+escape(step.title)+'</span>'+escape(step.explanation)+'</div></div></div>';
     }).join("");
     const starter=lesson.practicalConstructionBatch&&!plan?(fileContext?scaffoldLines.slice(fileEnd+1):scaffoldLines):null;
     const opening='<div class="j277-practical-opening" data-stepper-type="j277-erl-stepper">'+newLearningErlPanel({code:starter?starter.concat(Array(Math.max(0,rows-starter.length)).fill(" ")):Array(rows).fill(" ")})+'<div class="nl-exec-status">'+(starter?(phase==="ido"?"Use the starter to model the construction.":"Try the starter on your mini-whiteboard before revealing."):(phase==="ido"?"Watch how the program is constructed.":"Suggest the first line of code."))+'</div></div>';
     const worked={stepperType:"j277-erl-stepper",steps:[{blocks:[{type:"code",language:"erl",text:finalCode}]}],execution:item.execution};
     const trace=Array.isArray(item.execution)&&item.execution.length?'<div class="'+phase+'-step j277-guided-trace-stage" hidden><div class="j277-guided-trace-host" data-worked="'+escape(JSON.stringify(worked))+'"><span class="nl-erl-label">TEST THE COMPLETED PROGRAM</span>'+newLearningErlPanel({code:finalCode.split("\n")})+'</div></div>':"";
     return '<article class="'+phase+'-example j277-donow-model-example j277-practical-model"'+(i?' hidden':'')+'><div class="'+ref+'"><span class="phase-tag">'+tag+'</span>'+context+extra+'</div><div class="'+method+'">'+opening+builds+trace+'</div></article>';
   }).join("");
   return '<section id="'+(phase==="ido"?"i-do":"we-do")+'" class="page phase-'+phase+' j277-donow-model-phase" data-phase-time="'+(phase==="ido"?"Teacher models":"Guided coding")+'"'+(phase==="wedo"?' data-guided-steps="true"':"")+'><div class="'+phase+'-focus-deck">'+cases+'</div></section>';
 }
 function iDo(lesson){
  if(lesson.doNowModelPilot)return doNowModelPhase(lesson,"ido");
  // Explicit opt-in: keep the coding question/scaffold visible while model ERL builds one step at a time.
  if(lesson.codeModelling && lesson.codeModelling.ido){
    const m=lesson.codeModelling.ido;
    const starter=idoStarterPresentation(m);
    const {fixed,codeSize,steps,starterMarkup}=renderJ277CodeModel(m,starter,'ido');
    return '<section id="i-do" class="page phase-ido j277-code-model-phase'+(fixed?' j277-ido-fixed-code':'')+(fixed?' j277-ido-code-size-'+codeSize:'')+'" data-phase-time="Teacher models"><div class="ido-focus-deck"><article class="ido-example"><div class="ido-reference"><span class="phase-tag">I DO · BUILD THE ERL PROGRAM</span><h2>'+escape(m.question)+'</h2>'+(m.showStarter===false?"":'<p class="j277-code-scaffold-label">'+escape(starter.label)+'</p>'+starterMarkup+(starter.note?'<p class="j277-code-scaffold-note">'+escape(starter.note)+'</p>':""))+'</div><div class="ido-method"><span class="phase-tag">TEACHER MODEL · ONE STEP AT A TIME</span>'+steps+'</div></article></div></section>';
  }
  const isCpu=["cpu-performance","embedded-systems","diagram-spec"].includes(lesson.vis);
  const headings=lesson.m.headings||["Read the comparison","Explain cache size","Explain number of cores","Check all four marks"];
  const steps=arr(lesson.m.st,(step,i)=>`<div class="ido-step"${i?' hidden':''}><span class="ido-step-label">STEP ${i+1} OF ${lesson.m.st.length}</span>${isCpu?`<h2>${escape(headings[i]||"Explain the method")}</h2><p>${examWords(lesson,step)}</p>`:`<h2>${escape(step)}</h2>`}</div>`);
  // I Do artwork opt-in: use the existing static or staged model layout. Other phases never read these fields.
  const idoArtwork=svg=>`<figure class="a1-scene">${svg}</figure>`;
  const stageVisuals=(lesson.visualAuditV3||lesson.year11)&&(lesson.idoVisual?.rich||lesson.idoVisual?.y11)
    ?lesson.m.st.map((_,i)=>`<div class="j277-ido-visual-frame" data-ido-step-visual="${i}"${i?" hidden":""}>${lesson.idoVisual.artworkStages?.[i]?idoArtwork(lesson.idoVisual.artworkStages[i]):diagram({...lesson.idoVisual,focus:i,rich:lesson.idoVisual.rich?{...lesson.idoVisual.rich,focus:i,phase:"model"}:undefined})}</div>`).join("")
    :lesson.idoVisual?.artworkSvg?idoArtwork(lesson.idoVisual.artworkSvg):diagram(lesson.idoVisual||lesson.vis);
  const reference=isCpu
    ?`<h2>${escape(lesson.m.title||"Compare CPU specifications")}</h2>${stageVisuals}<p class="j277-cpu-question">${examWords(lesson,lesson.m.q)}</p>`
    :`<h2>${escape(lesson.m.q)}</h2>${diagram(lesson.vis)}`;
  return `<section id="i-do" class="page phase-ido" data-phase-time="Teacher models"${lesson.idoCumulative===true?' data-ido-reveal="cumulative" data-ido-current-highlight="true"':""}><div class="ido-focus-deck"><article class="ido-example"><div class="ido-reference"><span class="phase-tag">I DO · ONE COMPLETE MODEL</span>${reference}</div><div class="ido-method">${steps}</div></article></div></section>`;
 }
 function weDo(lesson){
  if(lesson.doNowModelPilot)return doNowModelPhase(lesson,"wedo");
  // Opt-in: fixed, numbered ERL model shares the I Do renderer and presentation.
  if(lesson.codeModelling?.wedo?.length&&lesson.codeModelling.wedo.every(item=>item.fixedCode===true)){
    const cases=arr(lesson.codeModelling.wedo,(item,i)=>{
      const {codeSize,steps,starterMarkup}=renderJ277CodeModel(item,{label:"STARTER CODE"},'wedo');
      const initial=item.initialPrompt?'<div class="j277-guided-intro"><div class="j277-model-heading"><h2>'+escape(item.initialPrompt.title)+'</h2></div><div class="j277-model-explanation"><p>'+escape(item.initialPrompt.explanation)+'</p></div><pre class="j277-model-code j277-model-result" aria-label="Empty code editor"><code>'+Array.from({length:Math.max(...item.steps.map(s=>String(s.code).split("\n").length))},(_,n)=>'<span class="j277-model-line" data-line="'+(n+1)+'">&#160;</span>').join("\n")+'</code></pre></div>':"";
      return '<article class="wedo-example j277-wedo-fixed-example j277-ido-code-size-'+codeSize+'"'+(i?' hidden':'')+'><div class="wedo-reference"><span class="phase-tag">WE DO '+(i+1)+' OF '+lesson.codeModelling.wedo.length+' · MINI-WHITEBOARDS</span><h2>'+escape(item.question)+'</h2>'+(item.contextSvg?'<figure class="a1-scene">'+item.contextSvg+'</figure>':"")+(item.showStarter===false?"":'<p class="j277-code-scaffold-label">STARTER CODE · TRY BEFORE REVEAL</p>'+starterMarkup+'<p class="j277-code-scaffold-note">'+(lesson.guidedStylePilot&&lesson.t!=="Programming: Subprograms and Parameters"?"Try each part on your mini-whiteboard before revealing it.":"First, choose the parameter for the function. Try each part on your mini-whiteboard before revealing it.")+'</p>')+'</div><div class="wedo-practice"><span class="phase-tag">GUIDED MODEL · ONE STEP AT A TIME</span>'+initial+steps+'</div></article>';
    });
    return '<section id="we-do" class="page phase-wedo j277-code-model-phase j277-wedo-fixed-code" data-phase-time="Guided coding" data-guided-steps="true"><div class="wedo-focus-deck">'+cases+'</div></section>';
  }
  // Explicit opt-in: guide short ERL programs through mini-whiteboard stages, fading the scaffold.
  if(lesson.codeModelling && Array.isArray(lesson.codeModelling.wedo)){
    const cases=arr(lesson.codeModelling.wedo,(item,i)=>{
      const stages=arr(item.steps,(step,j)=>'<div class="wedo-step" hidden><span class="wedo-step-label">STEP '+(j+1)+' OF '+item.steps.length+'</span><h2>'+escape(step.title)+'</h2><p>'+escape(step.explanation)+'</p>'+(j277AuthoredTraceTable(step.code,Math.max(...item.steps.map(s=>String(s.code).split("\n").filter(l=>l.includes("|")).length-1),0))||'<pre class="j277-model-code j277-model-result"><code>'+escape(step.code)+'</code></pre>')+'</div>');
      return '<article class="wedo-example"'+(i?' hidden':'')+'><div class="wedo-reference"><span class="phase-tag">WE DO '+(i+1)+' OF '+lesson.codeModelling.wedo.length+' · MINI-WHITEBOARDS</span><h2>'+escape(item.question)+'</h2><p class="j277-code-scaffold-label">STARTER · TRY BEFORE REVEAL</p>'+(j277AuthoredTraceTable(item.scaffold)||'<pre class="j277-model-code j277-model-starter"><code>'+escape(item.scaffold)+'</code></pre>')+'<p class="j277-code-scaffold-note">Complete the missing instructions on your mini-whiteboard first.</p></div><div class="wedo-practice"><span class="phase-tag">GUIDED CHECK · REVEAL EACH STAGE</span>'+stages+'</div></article>';
    });
    return '<section id="we-do" class="page phase-wedo j277-code-model-phase" data-phase-time="Guided coding" data-guided-steps="true"><div class="wedo-focus-deck">'+cases+'</div></section>';
  }
  const isCpu=["cpu-performance","embedded-systems","diagram-spec"].includes(lesson.vis);
  const topics=lesson.wTitles||["Compare the processors","Clock speed","Cache size"];
  const views=lesson.wVisuals||["cpu-we-compare","cpu-speed","cpu-cache"];
  const cases=arr(lesson.w,(entry,i)=>{
    const [q,answer]=entry.length===3?[entry[1],entry[2]]:entry;
    const guided=isCpu&&Array.isArray(lesson.wSteps)&&Array.isArray(lesson.wSteps[i]);
    const stages=guided?arr(lesson.wSteps[i],([title,explanation],j)=>`<div class="wedo-step j277-cpu-guided-step"${j?' hidden':''}><span class="wedo-step-label">GUIDED PRACTICE · STEP ${j+1} OF ${lesson.wSteps[i].length}</span><h2>${escape(title)}</h2><p>${examWords(lesson,explanation)}</p></div>`):
      `<div class="wedo-step"><span class="wedo-step-label">YOUR TURN · THINK AND WRITE</span><h2>Explain your method</h2><p>Work on your mini-whiteboard. Be ready to justify your answer.</p></div><div class="wedo-step" hidden><span class="wedo-step-label">CHECK · MODEL ANSWER</span>${isCpu?`<h2>Model answer</h2><p>${examWords(lesson,answer)}</p>`:`<h2>${escape(answer)}</h2>`}</div>`;
    return `<article class="wedo-example"${i?' hidden':''}><div class="wedo-reference"><span class="phase-tag">WE DO ${i+1} OF ${lesson.w.length} · MINI-WHITEBOARDS</span><h2>${isCpu?escape(topics[i]||"CPU performance"):"Work it out together"}</h2>${isCpu?(lesson.year11&&views[i]?.y11?lesson.wSteps[i].map((_,j)=>`<div class="y11-guided-visual" data-y11-guided-visual="${j}"${j?" hidden":""}>${views[i]?.artworkStages?.[j]?`<figure class="a1-scene">${views[i].artworkStages[j]}</figure>`:diagram({...views[i],focus:j})}</div>`).join(""):(views[i]?.artworkSvg?`<figure class="a1-scene">${views[i].artworkSvg}</figure>`:diagram(views[i]||"cpu-summary"))):""}<p class="${isCpu?"j277-cpu-question":""}">${examWords(lesson,q)}</p>${!isCpu?(i===0?diagram(lesson.vis):`<p class="a1-we-hint">Use the same method as the I Do. Explain your first step before revealing.</p>`):""}</div><div class="wedo-practice">${stages}</div></article>`;
  });
  return `<section id="we-do" class="page phase-wedo" data-phase-time="Guided practice"${isCpu&&lesson.wSteps?' data-guided-steps="true"':''}><div class="wedo-focus-deck">${cases}</div></section>`;
 }
 // Independent practice: no automatic SVGs. A required source diagram should only be added explicitly alongside the particular question, never inferred from a topic template.
 function youDo(lesson,number){
  if(lesson.isAssessment){
    return `<section id="you-do" class="page phase-youdo j277-assessment" data-assessment-mode="true" data-phase-time="Independent assessment"><article class="j277-assessment-panel"><span class="phase-tag">${escape(lesson.assessmentMinutes||45)} MINUTES · ${escape(lesson.assessmentMarks||45)} MARKS · INDEPENDENT</span><h2>${escape(lesson.t)}</h2><p>Before starting the timer, complete the short Code First warm-up on mini-whiteboards. It is NOT part of the assessed marks.</p><div class="j277-assessment-warmup"><h3>CODE FIRST · 2 MINUTES (UNASSESSED)</h3><p>${escape(lesson.k.q)}</p><pre class="arithmetic">${escape(lesson.k.code)}</pre></div><p>When instructed, open the question paper. Answer all questions independently, showing working. No calculators. Do not view the marking guidance during the assessment.</p><a class="j277-assessment-open" href="assessment.html" target="_blank" rel="noopener">Open the ${escape(lesson.assessmentMarks||45)}-mark assessment paper →</a></article></section>`;
  }
  const codeFirst=`<article class="exam-card youdo-question j277-code-first">
   <h3 class="j277-code-first-title"><img class="j277-code-first-logo" src="../../../assets/j277/code-first.svg" width="440" height="92" alt="CODE FIRST"></h3><p class="j277-code-topic">${escape(lesson.t)}</p>
   <div class="question-text"><div class="j277-code-content"><div class="j277-code-tasks">
   <p class="j277-code-start">One short task: begin on your mini-whiteboard, then test when appropriate.</p>${lesson.k.paper1Ref?`<p class="source-note">Paper 1 retrieval · ${escape(lesson.k.paper1Ref)} ${escape(lesson.k.paper1Topic||"")}</p>`:""}
   <p><strong>YOUR TASK:</strong> ${escape(lesson.k.q)}</p>
   <pre class="arithmetic">${escape(lesson.k.code)}</pre>
   ${String(number)==="057"?`<details class="j277-code-trace" data-code-first-trace="optional">
     <summary>TEST · Optional blank trace table</summary>
     <div class="j277-code-trace-body">
       <p>After filling the missing loop bound, dry-run your code on a mini-whiteboard. Write the value of <code>attempt</code> and what the program prints on each pass. Only complete rows that execute.</p>
       <div class="j277-code-trace-scroll">
         <table aria-label="Empty trace table for the FOR loop">
           <thead><tr><th scope="col">Loop pass</th><th scope="col">attempt</th><th scope="col">Printed message</th></tr></thead>
           <tbody>
             <tr><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr>
             <tr><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr>
             <tr><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr>
             <tr><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr>
           </tbody>
         </table>
       </div>
       <p class="j277-trace-note">Use the spare row only if your loop reaches it. Marking remains at the end of You Do.</p>
     </div>
   </details>`:''}
   ${arr(lesson.k.p,(p,i)=>`<p><strong>${i===0?"Check":i===1?"Change":"Extend"}:</strong> ${escape(p)}</p>`)}
   
   </div></div></div></article>`;
  const prior=lesson.priorExam
    ? `<article class="exam-card youdo-question j277-prior-exam" hidden>
       <span class="phase-tag">QUESTION 2 · PREVIOUS LEARNING · LESSON ${escape(lesson.priorExam.from)}</span>
       <h3>Retrieval · earlier learning</h3>
       
       <div class="question-text"><p>${examWords(lesson,lesson.priorExam.q)}</p>
       <p class="source-note">Previously taught OCR J277 content · Lesson ${escape(lesson.priorExam.from)}. Original retrieval question.</p></div>
     </article>`
    : "";
  const paper=lesson.s.startsWith("1.1")?["qp11","ms11"]:lesson.s.startsWith("1.2")?["qp12","ms12"]:null;
  const exams=arr(lesson.e,([question],i)=>`<article class="exam-card youdo-question" hidden><span class="phase-tag">QUESTION ${i+2+(lesson.priorExam?1:0)} · OCR J277 STYLE</span><h3>Exam practice</h3>${lesson.year11&&lesson.requiredVisuals?.[i]?.required?diagram(lesson.requiredVisuals[i]):""}<div class="question-text"><p>${examWords(lesson,question)}</p>${i===0?`<p class="source-note">Practice question · source shown above. ${paper?`<a href="${PMT[paper[0]]}" target="_blank" rel="noopener">Related topic practice ↗</a>`:""}</p>`:""}</div></article>`);
  const extensions=lesson.year11&&lesson.challenge?
    ["stretch","mastery"].map((level,i)=>{
      const c=lesson.challenge[level],kind=i?"MASTERY · INDEPENDENT DESIGN":"STRETCH · ADAPT THE CODE";
      return `<article class="exam-card youdo-question" hidden><span class="phase-tag">${kind}</span><h3>${i?"Mastery · Design and test":"Stretch · Modify and apply"}</h3><div class="question-text"><p>${examWords(lesson,c.task)}</p><details class="y11-challenge-hint"><summary>Need a hint?</summary><p>${escape(c.hint)}</p></details><p class="source-note">Continue from Code First. These are optional extensions after exam practice.</p></div></article>`;
    }).join(""):"";
  return `<section id="you-do" class="page phase-youdo" data-phase-time="Code first · then exam practice" data-window-size="3" data-coding-first="true"><div class="youdo-deck"><div class="youdo-rolling">${codeFirst}${prior}${exams}${extensions}</div></div></section>`;
 }
 function vocabulary(lesson){
  const cards=arr(lesson.v,([term,def],i)=>`<article class="vocab-stage"${i?' hidden':''}><div class="vocab-prompt"><span class="vocab-test-label">DEFINITION ${i+1} OF ${lesson.v.length}</span><h2>What is the term?</h2><p class="vocab-question">${escape(def)}</p><span class="vocab-stage-count">${i+1} of ${lesson.v.length}</span></div><div class="vocab-answer" data-vocab-answer hidden><span class="vocab-test-label">TERM</span><div class="vocab-answer-value">${escape(term)}</div></div></article>`);
  return `<section id="vocabulary" class="page phase-vocab" data-phase-time="Key vocabulary" data-vocab-flow="retrieval"><div class="vocab-deck">${cards}</div></section>`;
 }
 function exit(lesson){
  return `<section id="exit" class="page phase-exit" data-phase-time="Exit ticket" data-exit-correct="${lesson.x[1]===true?'yes':lesson.x[1]===false?'no':''}" data-exit-explanation="${escape(typeof lesson.x[2]==='string'?lesson.x[2]:'')}"><div class="exit-compact"><div class="exit-check-card"><div class="exit-check-kicker">TRUE OR FALSE?</div><p class="exit-check-question">${escape(lesson.x[0])}</p><div class="exit-check-response"><span class="exit-key-item">👍 True</span><span class="exit-key-item">👎 False</span></div></div><div class="exit-reflection-strip"><div class="exit-confidence-title"><strong>How confident are you?</strong></div><div class="exit-confidence-choice"><div><strong>👍 Confident</strong><span>I can explain today’s ideas.</span></div></div><div class="exit-confidence-choice"><div><strong>↔ Nearly there</strong><span>I need another example.</span></div></div><div class="exit-confidence-choice"><div><strong>👎 Help needed</strong><span>I need extra support.</span></div></div></div></div></section>`;
 }
 const lessonStyles=`
 <style>
 #you-do .question-text p{white-space:pre-line;line-height:1.5}
 #you-do .answer-card-pair{display:grid;grid-template-columns:1fr 1.1fr;gap:12px}
 #you-do .question-pane,#you-do .answer-pane{padding:14px;border:1px solid #c8dace;border-radius:12px}
 #you-do .question-pane{background:#eff8f3}
 #you-do .answer-pane{background:#fff}
 @media(max-width:900px){#you-do .answer-card-pair{grid-template-columns:1fr}}
 
 
 .a1-scene{margin:9px auto;max-width:min(100%,540px);background:#f7fbf8;border-radius:12px}
 .a1-scene svg{display:block;width:100%;height:auto;max-height:min(35vh,220px)}
 .a1-we-hint{padding:15px;background:#eaf4ed;border-left:5px solid #3b8b5a;border-radius:7px;font-weight:700}
 .a1-scene text{font-family:Arial,Helvetica,sans-serif}
 .a1-source{font-size:14px}
 #you-do .source-note{font-size:clamp(12px,.9vw,15px);line-height:1.3}
 #i-do .ido-reference .a1-scene{max-width:490px}
 #we-do .wedo-reference .a1-scene{max-width:460px}
 
 #we-do .wedo-practice .wedo-step h2{font-size:clamp(19px,1.6vw,27px);line-height:1.35}
 #i-do .ido-method .ido-step h2{font-size:clamp(21px,1.75vw,30px);line-height:1.35}
 @media(max-height:740px) and (min-width:901px){.a1-scene svg{max-height:150px}#i-do .ido-reference .a1-scene{max-width:390px}}
 @media(max-width:900px){.a1-scene svg{max-height:none}#you-do .source-note{font-size:14px}}
 /* J277 independent question-data SVGs: at portrait phone width the labels
    become ~7 px if a whole 560/640-unit diagram is shrunk into a 290 px card.
    Keep diagrams readable at near-native scale inside their own horizontal
    panning region. The shared touch-navigation engine recognises overflow-x
    scrollers, so panning the diagram does not accidentally advance the lesson.
    Teaching-phase diagrams, TV and landscape layouts are left unchanged. */
 @media(max-width:700px){
   #you-do .exam-card .a1-scene{
     box-sizing:border-box;display:block;width:100%;max-width:100%;
     overflow-x:auto;overflow-y:hidden;overscroll-behavior-x:contain;
     -webkit-overflow-scrolling:touch;scrollbar-width:thin;
     border:1px solid #cedfd3;border-radius:10px;
     touch-action:auto; /* Allow vertical reading scroll as well as horizontal diagram pan. */
   }
   #you-do .exam-card .a1-scene>svg{
     display:block;width:560px!important;min-width:560px;
     max-width:none!important;height:auto!important;max-height:none!important;
   }
 }

 /* Year 11 step-synchronised classroom diagrams. */
 .y11-guided-visual[hidden]{display:none!important}
 .y11-guided-visual .y11-scene svg{width:100%;height:auto;max-height:min(40vh,335px)}
 #i-do .j277-ido-visual-frame .y11-scene svg{width:100%;height:auto;max-height:min(42vh,345px)}
 #you-do .y11-scene svg{width:100%;height:auto;max-height:190px}
 @media(max-width:900px){.y11-guided-visual .y11-scene svg,#i-do .j277-ido-visual-frame .y11-scene svg{max-height:none}}
 .y11-challenge-hint{margin:16px 0 4px;padding:13px 16px;border:1px solid #c7d9c8;background:#f0f8f2;border-radius:11px}.y11-challenge-hint summary{font-weight:850;cursor:pointer}.y11-challenge-hint p{line-height:1.5} 
 /* Year 11: scale substantive teaching diagrams for classroom TVs and phones. */
 .j277-visual-lesson #i-do .ido-reference .y11-scene,
.j277-visual-lesson #we-do .wedo-reference .y11-scene{max-width:min(100%,610px)}
 
 .j277-visual-lesson #i-do .j277-ido-visual-frame .y11-scene svg{max-height:min(45vh,365px)}
 .j277-visual-lesson #we-do .y11-guided-visual .y11-scene svg{max-height:min(43vh,350px)}
 @media(max-width:900px){.j277-visual-lesson #i-do .j277-ido-visual-frame .y11-scene svg,
.j277-visual-lesson #we-do .y11-guided-visual .y11-scene svg{max-height:none}}
  /* Make failed teaching visuals explicit instead of silently substituting generic boxes. */
 .j277-visual-error{margin:12px;padding:20px;border:2px solid #b65c48;border-radius:12px;background:#fff2ed;color:#773e2f;font-size:18px;font-weight:800}
 .j277-assessment-warmup{margin:15px 0 19px;padding:16px;border:1px solid #bdd7c5;border-radius:11px;background:#f2f8f3}.j277-assessment-warmup h3{font-size:16px}.j277-assessment-warmup pre{white-space:pre-wrap;font-size:17px;line-height:1.5} 
 /* Lesson 019: larger visuals, balanced two-panel classroom layout.
    Scoped to J277 CPU; shared H446 classroom CSS stays untouched. */
 @media(min-width:901px){
  
  
 }
 
 
 
 
 
 
 
 
 .j277-visual-lesson #i-do .ido-reference h2,
 .j277-visual-lesson #we-do .wedo-reference h2{font-size:clamp(21px,1.4vw,27px);line-height:1.24}
 .j277-visual-lesson #i-do .ido-method .ido-step h2,
 .j277-visual-lesson #we-do .wedo-practice .wedo-step h2{font-size:clamp(20px,1.32vw,25px);line-height:1.28}
 .j277-visual-lesson #i-do .ido-reference .a1-scene,
 .j277-visual-lesson #we-do .wedo-reference .a1-scene{max-width:none;width:100%}
 .j277-visual-lesson #i-do .ido-reference .a1-scene svg,
 .j277-visual-lesson #we-do .wedo-reference .a1-scene svg{max-height:min(45vh,460px);width:100%;height:auto}
 .j277-visual-lesson #i-do .ido-reference p,
 .j277-visual-lesson #we-do .wedo-reference p{font-size:clamp(17px,1.1vw,21px);line-height:1.35}
 @media(max-width:900px){
  
  
  
  .j277-visual-lesson #i-do .ido-reference .a1-scene svg,
  .j277-visual-lesson #we-do .wedo-reference .a1-scene svg{max-height:none}
 }

 .j277-visual-lesson #we-do .j277-cpu-guided-step h2{
   font-size:clamp(21px,1.55vw,28px);
   line-height:1.23;
   margin:0 0 13px;
 }
 .j277-visual-lesson #we-do .j277-cpu-guided-step p{
   font-size:clamp(19px,1.3vw,24px);
   font-weight:550;
   line-height:1.45;
   overflow-wrap:anywhere;
 }
 .j277-visual-lesson #we-do .j277-cpu-guided-step{
   min-height:230px;
   justify-content:flex-start;
 }
 .j277-visual-lesson .j277-assessment-panel{
   margin:0 auto;max-width:960px;height:100%;overflow:auto;
   border:1px solid var(--line);border-top:7px solid var(--green);
   background:white;border-radius:14px;padding:clamp(20px,3vw,42px);
   display:flex;flex-direction:column;gap:18px;
 }
 .j277-visual-lesson .j277-assessment-panel h2{font-size:clamp(27px,2.2vw,42px);line-height:1.2;margin:0}
 .j277-visual-lesson .j277-assessment-panel p{font-size:clamp(19px,1.5vw,25px);line-height:1.4;margin:0}
 .j277-visual-lesson .j277-assessment-open{
   padding:17px 23px;display:inline-block;align-self:flex-start;
   text-decoration:none;background:#28694c;color:#fff;
   font-size:clamp(18px,1.35vw,23px);font-weight:850;border-radius:10px;
 }
 .j277-visual-lesson .j277-assessment-note{font-size:clamp(15px,1.1vw,18px);color:#445448}
 .j277-assessment-lesson .youdo-solutions-link{display:none!important}

 .j277-visual-lesson #you-do .j277-prior-exam{border-top:5px solid #e0b247;}
 .j277-visual-lesson #you-do .j277-prior-exam h3{font-size:clamp(19px,1.35vw,25px);margin:8px 0;}

 
 .j277-visual-v3 .j277-ido-visual-frame[hidden]{display:none!important;}
 .j277-visual-v3 .j277-ido-visual-frame{width:100%;}
 .j277-visual-v3 .a1-scene.j277-learning-scene{
   width:100%;max-width:min(100%,680px);margin:8px auto;
 }
 .j277-visual-v3 .a1-scene.j277-learning-scene svg{
   width:100%;height:auto;max-height:min(42vh,330px);
 }
 .j277-visual-v3 #do-now .j277-prompt-diagram svg{max-height:130px;}
 .j277-visual-v3 #you-do .j277-prompt-diagram svg{max-height:170px;}
 @media(max-width:720px){
   .j277-visual-v3 .a1-scene.j277-learning-scene svg{max-height:240px;}
   .j277-visual-v3 #do-now .j277-prompt-diagram svg{max-height:105px;}
 }
 /* Extra diagram-led teaching for Year 10, opt-in lessons only. */
 /* Year 10 Do Now typography deliberately inherits Lesson 001's shared classroom CSS.
    Do not shrink questions for visual or diagram-heavy lessons. */
 .j277-dense-visual .j277-prompt-diagram{
   width:100%;margin:6px auto 8px;
   flex:none;
 }
 .j277-dense-visual .j277-prompt-diagram svg{
   display:block;
   width:100%;
   height:auto;
   max-height:158px;
 }
 .j277-dense-visual #you-do .exam-card > .j277-prompt-diagram{
   margin:3px auto 12px;
   max-width:640px;
 }
 .j277-dense-visual #you-do .exam-card > .j277-prompt-diagram svg{
   max-height:170px;
 }
 .j277-dense-visual #you-do .exam-card .question-text{
   font-size:clamp(17px,1.2vw,20px);
   line-height:1.35;
   overflow-wrap:anywhere;
   overflow-y:auto;
 }
 .j277-dense-visual #you-do .exam-card .source-note{
   font-size:clamp(11px,.85vw,13px);
   line-height:1.22;
 }
 @media(max-height:775px) and (min-width:901px){
   .j277-dense-visual #do-now .j277-prompt-diagram svg{max-height:115px}
   .j277-dense-visual #you-do .exam-card > .j277-prompt-diagram svg{max-height:125px}

 }
 @media(max-width:900px){
   .j277-dense-visual #do-now .j277-prompt-diagram svg{max-height:none}
   .j277-dense-visual #you-do .exam-card > .j277-prompt-diagram svg{max-height:none}
 }
 /* Selective yellow highlighter for OCR exam wording (keeps diagrams and code unmarked). */
 .j277-visual-lesson mark.j277-exam-word{
   color:#29230b;
   background:#ffe477;
   font-weight:800;
   padding:0 .12em;
   border-radius:3px;
   box-decoration-break:clone;
   -webkit-box-decoration-break:clone;
 }
 /* Consistent readable typography; the SVG leads, then the question/explanation. */
 .j277-visual-lesson{
   --j277-cpu-title:clamp(24px,1.75vw,30px);
   --j277-cpu-copy:clamp(19px,1.24vw,22px);
 }
 .j277-visual-lesson #i-do .ido-reference h2,
.j277-visual-lesson #i-do .ido-method .ido-step h2,
.j277-visual-lesson #we-do .wedo-reference h2,
.j277-visual-lesson #we-do .wedo-practice .wedo-step h2{
   font-size:var(--j277-cpu-title);
   line-height:1.22;
   margin:0 0 12px;
 }
 .j277-visual-lesson #i-do .ido-reference .j277-cpu-question,
.j277-visual-lesson #i-do .ido-method .ido-step p,
.j277-visual-lesson #we-do .wedo-reference .j277-cpu-question,
.j277-visual-lesson #we-do .wedo-practice .wedo-step p{
   font-size:var(--j277-cpu-copy);
   line-height:1.42;
   font-weight:500;
   margin:8px 0 12px;
   overflow-wrap:break-word;
 }
 .j277-visual-lesson #i-do .ido-reference .j277-cpu-question,
 .j277-visual-lesson #we-do .wedo-reference .j277-cpu-question{
   padding:12px 15px;
   border-left:5px solid var(--green);
   background:var(--green-soft);
   border-radius:0 9px 9px 0;
 }
 .j277-visual-lesson #i-do .ido-reference,
.j277-visual-lesson #i-do .ido-method,
.j277-visual-lesson #we-do .wedo-reference,
.j277-visual-lesson #we-do .wedo-practice{
   min-width:0;
 }
 
 /* Keep the visible New Learning scene at the top, rather than filling and centring in the reference panel. */
 
 
 
 
 
 .j277-visual-lesson #i-do .ido-reference .a1-scene,
 .j277-visual-lesson #we-do .wedo-reference .a1-scene{
   width:100%;
   max-width:none;
   margin:5px 0 12px;
 }
 .j277-visual-lesson #i-do .ido-reference .a1-scene svg,
 .j277-visual-lesson #we-do .wedo-reference .a1-scene svg{
   display:block;
   width:100%;
   height:auto;
   max-height:min(42vh,370px);
 }
 .j277-visual-lesson #i-do .ido-example-count,
 .j277-visual-lesson #we-do .wedo-example-count{
   font-size:12px;
   margin-top:4px;
 }
 @media(min-width:901px){
   
   .j277-visual-lesson #i-do .ido-example,
   .j277-visual-lesson #we-do .wedo-example{
     grid-template-columns:minmax(0,1.08fr) minmax(0,1fr);
     gap:16px;
   }
 }
 @media(max-width:900px){
   .j277-visual-lesson #i-do .ido-reference .a1-scene svg,
.j277-visual-lesson #we-do .wedo-reference .a1-scene svg{
     max-height:none;
   }
 }
 
 /* Opt-in J277 coding model: persistent reference and incrementally revealed code. */
 #i-do.j277-code-model-phase .ido-example,
 #we-do.j277-code-model-phase .wedo-example{
   display:grid;
   grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important;
   align-items:start;gap:clamp(12px,1.35vw,22px);width:100%;max-width:none;
 }
 /* Lesson navigation owns visibility: never let layout overrides display [hidden] examples. */
 #i-do.j277-code-model-phase .ido-example[hidden],
 #we-do.j277-code-model-phase .wedo-example[hidden],
 #i-do.j277-code-model-phase .ido-step[hidden],
 #we-do.j277-code-model-phase .wedo-step[hidden]{display:none!important}
 #i-do.j277-code-model-phase .ido-reference,
 #i-do.j277-code-model-phase .ido-method,
 #we-do.j277-code-model-phase .wedo-reference,
 #we-do.j277-code-model-phase .wedo-practice{
   min-width:0;max-width:none;overflow:visible;
   padding:clamp(12px,1.2vw,20px);
 }
 #i-do.j277-code-model-phase h2,
 #we-do.j277-code-model-phase h2{
   font-size:clamp(19px,1.75vw,27px);
   line-height:1.24;margin:8px 0 10px;
 }
 #i-do.j277-code-model-phase p,
 #we-do.j277-code-model-phase p{
   font-size:clamp(16px,1.2vw,20px);line-height:1.34;margin:8px 0;
 }
 .j277-code-model-phase .j277-code-scaffold-label{
   font-size:clamp(12px,.85vw,15px)!important;font-weight:850;letter-spacing:.04em;
   color:#286e53;margin:16px 0 6px!important;
 }
 .j277-code-model-phase .j277-code-scaffold-note{
   font-size:clamp(13px,.9vw,16px)!important;color:#52675d;
 }
 .j277-code-model-phase pre.j277-model-code{
   box-sizing:border-box;display:block;min-width:0;width:100%;
   margin:8px 0 10px;padding:clamp(10px,1.1vw,15px);
   font:600 clamp(15px,1.23vw,20px)/1.5 Consolas,"Liberation Mono",monospace;
   white-space:pre-wrap;overflow-wrap:anywhere;overflow-x:visible;
   background:#153044;color:#f7fcff;border-radius:9px;
 }
 .j277-code-model-phase pre.j277-model-starter{
   background:#f3f8f5;color:#1b392f;border:1px solid #b6d2c4;
 }

 /* Shared J277 I Do / opt-in We Do code models: compact reading and ERL token colours. */
 #i-do.j277-code-model-phase .ido-method .ido-step > p,
 #we-do.j277-wedo-fixed-code .j277-wedo-fixed-example .wedo-practice .wedo-step > p{
   font-size:clamp(16px,1.1vw,21px)!important;line-height:1.3;font-weight:500;
   margin:6px 0 10px;
 }
 #i-do.j277-code-model-phase .ido-reference .j277-code-scaffold-label,
 #we-do.j277-wedo-fixed-code .j277-wedo-fixed-example .wedo-reference .j277-code-scaffold-label{
   margin:10px 0 5px!important;font-size:clamp(12px,.9vw,15px)!important;
 }
 #i-do.j277-code-model-phase .ido-method pre.j277-model-result,
 #we-do.j277-wedo-fixed-code .j277-wedo-fixed-example .wedo-practice pre.j277-model-result{
   font-size:clamp(15px,1.05vw,20px)!important;line-height:1.35;font-weight:500;
   white-space:pre;overflow-x:auto;overflow-wrap:normal;tab-size:4;
   background:#242b3a;color:#f4f7fa;padding:10px 12px;
 }
 #i-do.j277-code-model-phase .ido-method pre.j277-model-result.j277-model-compact,
 #we-do.j277-wedo-fixed-code .j277-wedo-fixed-example .wedo-practice pre.j277-model-result.j277-model-compact{
   font-size:clamp(13px,.88vw,17px)!important;line-height:1.28;
 }
 #i-do.j277-code-model-phase .ido-method pre.j277-model-result code,
 #we-do.j277-wedo-fixed-code .j277-wedo-fixed-example .wedo-practice pre.j277-model-result code{
   font:inherit;white-space:inherit;overflow-wrap:normal;color:inherit;
 }
 #i-do.j277-code-model-phase .ido-method .erl-keyword,
 #we-do.j277-wedo-fixed-code .j277-wedo-fixed-example .wedo-practice .erl-keyword{color:#70d9ee;font-weight:650}
 #i-do.j277-code-model-phase .ido-method .erl-builtin,
 #we-do.j277-wedo-fixed-code .j277-wedo-fixed-example .wedo-practice .erl-builtin{color:#d5acff}
 #i-do.j277-code-model-phase .ido-method .erl-string,
 #we-do.j277-wedo-fixed-code .j277-wedo-fixed-example .wedo-practice .erl-string{color:#a8d875}
 #i-do.j277-code-model-phase .ido-method .erl-literal,
 #we-do.j277-wedo-fixed-code .j277-wedo-fixed-example .wedo-practice .erl-literal{color:#ffc336}
 #i-do.j277-code-model-phase .ido-method .erl-comment,
 #we-do.j277-wedo-fixed-code .j277-wedo-fixed-example .wedo-practice .erl-comment{color:#f18ac4;font-style:normal}
 #i-do.j277-code-model-phase .ido-method .j277-model-focus-label,
 #we-do.j277-wedo-fixed-code .j277-wedo-fixed-example .wedo-practice .j277-model-focus-label{
   font-size:12px;font-weight:700;letter-spacing:.04em;color:#52675d;margin:4px 0;
 }
 @media(max-width:900px){
   #i-do.j277-code-model-phase .ido-method pre.j277-model-result,
   #we-do.j277-wedo-fixed-code .j277-wedo-fixed-example .wedo-practice pre.j277-model-result,
   #i-do.j277-code-model-phase .ido-method pre.j277-model-result.j277-model-compact,
   #we-do.j277-wedo-fixed-code .j277-wedo-fixed-example .wedo-practice pre.j277-model-result.j277-model-compact{
     font-size:14px!important;
   }
 }

 /* Opt-in fixed-position I Do editor: wider solution panel, numbered source,
    and identical reveal geometry. Other examples keep their existing split. */
 @media(min-width:901px){
   #i-do.j277-code-model-phase.j277-ido-fixed-code .ido-focus-deck > .ido-example,
   #we-do.j277-wedo-fixed-code .j277-wedo-fixed-example{
     grid-template-columns:minmax(0,35fr) minmax(0,65fr)!important;
   }
 }
 #i-do.j277-ido-fixed-code .ido-reference pre.j277-model-starter,
 #we-do.j277-wedo-fixed-code .j277-wedo-fixed-example .wedo-reference pre.j277-model-starter{
   font-size:clamp(14px,1.02vw,19px)!important;
   line-height:1.4!important;white-space:pre;overflow-x:auto;
   padding:10px 8px;
 }
 #i-do.j277-ido-fixed-code .ido-reference pre.j277-model-starter code,
 #we-do.j277-wedo-fixed-code .j277-wedo-fixed-example .wedo-reference pre.j277-model-starter code{
   display:block;font:inherit!important;white-space:normal;
 }
 #i-do.j277-ido-fixed-code .j277-model-line::before,
 #we-do.j277-wedo-fixed-code .j277-wedo-fixed-example .j277-model-line::before{
   content:attr(data-line);
   display:inline-block;box-sizing:border-box;width:2.4em;
   padding-right:.7em;text-align:right;vertical-align:baseline;
   color:#98a4b7;font-size:.78em;font-weight:500;
   font-variant-numeric:tabular-nums;user-select:none;
 }
 #i-do.j277-ido-fixed-code .ido-reference .j277-model-line::before,
 #we-do.j277-wedo-fixed-code .j277-wedo-fixed-example .wedo-reference .j277-model-line::before{color:#6d8279}
 #i-do.j277-ido-fixed-code .j277-model-line-active::before,
 #we-do.j277-wedo-fixed-code .j277-wedo-fixed-example .j277-model-line-active::before{color:#e5bd70}
 /* Plain-language plans use normal text instead of a second code editor. */
 #i-do.j277-code-model-phase .ido-reference ol.j277-ido-plan,
 #we-do.j277-wedo-fixed-code .j277-wedo-fixed-example .wedo-reference ol.j277-ido-plan{
   list-style:none;counter-reset:j277-plan;display:grid;gap:10px;
   margin:12px 0 0!important;padding:0!important;
 }
 body:not(.answer-page) #i-do.j277-code-model-phase .ido-reference ol.j277-ido-plan > li,
 body:not(.answer-page) #we-do.j277-wedo-fixed-code .j277-wedo-fixed-example .wedo-reference ol.j277-ido-plan > li{
   counter-increment:j277-plan;list-style:none;display:grid;
   grid-template-columns:1.65em minmax(0,1fr);gap:.55em;align-items:start;
   margin:0!important;padding:0!important;
   font-size:clamp(17px,1.2vw,22px)!important;line-height:1.35!important;
   font-weight:500;overflow-wrap:break-word;
 }
 #i-do.j277-code-model-phase .ido-reference ol.j277-ido-plan > li::before,
 #we-do.j277-wedo-fixed-code .j277-wedo-fixed-example .wedo-reference ol.j277-ido-plan > li::before{
   content:counter(j277-plan);display:grid;place-items:center;
   width:1.75em;height:1.75em;border-radius:50%;
   background:#e5eee9;color:#184a3c;font-size:.82em;font-weight:700;
   font-variant-numeric:tabular-nums;
 }
 /* Optional guided opening prompt uses the existing reveal state; no separate navigation. */
 #we-do.j277-wedo-fixed-code .wedo-practice:has(.wedo-step:not([hidden])) > .j277-guided-intro{display:none}
 #we-do.j277-wedo-fixed-code .j277-guided-intro{display:grid;align-content:start;gap:5px;margin-top:8px}
 /* Fixed-position I Do editor geometry. */
 #i-do.j277-ido-fixed-code .ido-method .ido-step:not([hidden]),
 #we-do.j277-wedo-fixed-code .j277-wedo-fixed-example .wedo-practice .wedo-step:not([hidden]){
   display:grid;grid-template-rows:20px minmax(30px,auto) auto auto;
   align-content:start;align-items:start;gap:5px;
   font-size:clamp(15px,1.05vw,19px);line-height:1.35;
 }
 #i-do.j277-ido-fixed-code .ido-method .ido-step > .ido-step-label,
 #we-do.j277-wedo-fixed-code .j277-wedo-fixed-example .wedo-practice .wedo-step > .wedo-step-label{
   margin:0!important;line-height:20px;
 }
 #i-do.j277-ido-fixed-code .ido-method .j277-model-heading,
 #we-do.j277-wedo-fixed-code .j277-wedo-fixed-example .wedo-practice .j277-model-heading{
   display:grid;grid-template-columns:minmax(0,1fr);align-items:start;min-width:0;
 }
 body:not(.answer-page) #i-do.j277-ido-fixed-code .ido-method .j277-model-heading > :is(h2,span),
 body:not(.answer-page) #we-do.j277-wedo-fixed-code .j277-wedo-fixed-example .wedo-practice .j277-model-heading > :is(h2,span){
   grid-area:1/1;min-width:0;font-size:clamp(19px,1.35vw,25px)!important;
   line-height:1.2!important;font-weight:700;letter-spacing:-.025em;
   margin:0!important;padding:0;overflow-wrap:break-word;
 }
 #i-do.j277-ido-fixed-code .ido-method .j277-model-explanation,
 #we-do.j277-wedo-fixed-code .j277-wedo-fixed-example .wedo-practice .j277-model-explanation{
   display:grid;grid-template-columns:minmax(0,1fr);align-items:start;min-width:0;
 }
 body:not(.answer-page) #i-do.j277-ido-fixed-code .ido-method .ido-step .j277-model-explanation > :is(p,span),
 body:not(.answer-page) #we-do.j277-wedo-fixed-code .j277-wedo-fixed-example .wedo-practice .wedo-step .j277-model-explanation > :is(p,span){
   grid-area:1/1;min-width:0;
   font-size:clamp(17px,1.2vw,22px)!important;line-height:1.35!important;
   font-weight:500;margin:0!important;padding:0;overflow-wrap:break-word;
 }
 #i-do.j277-ido-fixed-code .j277-model-measure,
 #we-do.j277-wedo-fixed-code .j277-wedo-fixed-example .j277-model-measure{
   visibility:hidden;pointer-events:none;user-select:none;
 }
 #i-do.j277-ido-fixed-code .ido-method .ido-step > pre.j277-model-result,
 #we-do.j277-wedo-fixed-code .j277-wedo-fixed-example .wedo-practice .wedo-step > pre.j277-model-result{
   margin:0!important;padding:10px 10px;
   font-size:clamp(17px,1.27vw,23px)!important;line-height:1.34!important;
   font-weight:500;white-space:pre;overflow-x:auto;
 }
 #i-do.j277-ido-fixed-code .ido-method pre.j277-model-result code,
 #we-do.j277-wedo-fixed-code .j277-wedo-fixed-example .wedo-practice pre.j277-model-result code{
   display:block;white-space:normal;font:inherit!important;
 }
 #i-do.j277-ido-fixed-code .j277-model-line,
 #we-do.j277-wedo-fixed-code .j277-wedo-fixed-example .j277-model-line{
   display:block;white-space:pre;min-height:1.34em;line-height:1.34;
   padding:0 4px;border-radius:3px;
 }
 #i-do.j277-ido-fixed-code .ido-method .j277-model-line-active,
 #we-do.j277-wedo-fixed-code .j277-wedo-fixed-example .wedo-practice .j277-model-line-active{
   background:#414438;box-shadow:inset 3px 0 #d9af53;
 }
 @media(min-width:901px) and (max-height:760px){
   #i-do.j277-ido-fixed-code .ido-method .ido-step > pre.j277-model-result,
   #we-do.j277-wedo-fixed-code .j277-wedo-fixed-example .wedo-practice .wedo-step > pre.j277-model-result{
     font-size:clamp(17px,1.15vw,20px)!important;
   }
 }
 @media(max-width:900px){
   #i-do.j277-ido-fixed-code .ido-method .ido-step > pre.j277-model-result,
   #we-do.j277-wedo-fixed-code .j277-wedo-fixed-example .wedo-practice .wedo-step > pre.j277-model-result,
   #i-do.j277-ido-fixed-code .ido-reference pre.j277-model-starter,
   #we-do.j277-wedo-fixed-code .j277-wedo-fixed-example .wedo-reference pre.j277-model-starter{
     font-size:14px!important;
   }
 }
 /* Classroom code size tiers: the largest reveal determines one font size. */
 @media(min-width:901px){
   #i-do.j277-ido-fixed-code.j277-ido-code-size-large .ido-method .ido-step > pre.j277-model-result,
   #we-do.j277-wedo-fixed-code .j277-wedo-fixed-example.j277-ido-code-size-large .wedo-practice .wedo-step > pre.j277-model-result{
     font-size:clamp(21px,1.52vw,28px)!important;
   }
   #i-do.j277-ido-fixed-code.j277-ido-code-size-medium .ido-method .ido-step > pre.j277-model-result,
   #we-do.j277-wedo-fixed-code .j277-wedo-fixed-example.j277-ido-code-size-medium .wedo-practice .wedo-step > pre.j277-model-result{
     font-size:clamp(19px,1.38vw,25px)!important;
   }
 }
 @media(min-width:901px) and (max-height:760px){
   #i-do.j277-ido-fixed-code.j277-ido-code-size-large .ido-method .ido-step > pre.j277-model-result,
   #we-do.j277-wedo-fixed-code .j277-wedo-fixed-example.j277-ido-code-size-large .wedo-practice .wedo-step > pre.j277-model-result{
     font-size:clamp(21px,1.42vw,24px)!important;
   }
   #i-do.j277-ido-fixed-code.j277-ido-code-size-medium .ido-method .ido-step > pre.j277-model-result,
   #we-do.j277-wedo-fixed-code .j277-wedo-fixed-example.j277-ido-code-size-medium .wedo-practice .wedo-step > pre.j277-model-result{
     font-size:clamp(19px,1.25vw,22px)!important;
   }
 }
 @media(max-width:900px){
   #i-do.j277-code-model-phase .ido-example,
   #we-do.j277-code-model-phase .wedo-example{
     grid-template-columns:minmax(0,1fr)!important;
   }
   #i-do.j277-code-model-phase .ido-reference,
   #i-do.j277-code-model-phase .ido-method,
   #we-do.j277-code-model-phase .wedo-reference,
   #we-do.j277-code-model-phase .wedo-practice{
     height:auto;max-height:none;
   }
 }
</style>`;
 const sharedHead=(number,title,year11=false)=>`<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lesson ${number} · ${escape(title)}</title><meta name="description" content="OCR J277 Year ${year11?11:10} lesson ${number}: ${escape(title)}.">
 <link rel="stylesheet" href="../../../assets/h446-lesson/lesson-base.css?v=20261025-exit-unified1">
 <link rel="stylesheet" href="../../../assets/h446-lesson/lesson-classroom.css?v=20261215-exam-paper4">
 <link rel="stylesheet" href="../../../assets/h446-lesson/lesson-print.css?v=20260929-1815">
 <link rel="stylesheet" href="../../../assets/j277/code-first.css?v=20261013-logo1"><link rel="stylesheet" href="../../../assets/j277/classroom-polish.css?v=20261214-authoredtrace12">${lessonStyles}<link rel="stylesheet" href="../../../assets/j277/new-learning.css?v=20261213-erl-compact1"><link rel="stylesheet" href="../../../assets/classroom-visual-zoom.css?v=20261213-dockedzoom1"></head>`;
 // J277 I Do / We Do presentation pilot only; preserve authored examples and reveal order.
 const guidedStylePilot=number=>["056","066","072","082","096","106","129"].includes(String(number))&&new URLSearchParams(location.search).get("guided-style")!=="off";
 function renderLesson(number,lesson,rhsExistingPriorExam=null,centralSkillAnswer=null){
  // Approved 056 layout: opt in only reviewed, compatible construction examples.
  const practicalModelBatch=["019","020","051","052","053","054","055","057","058","060","063","064","065","066","067","068","069","070","072","075","114","117","122","128","150","160"];
  const compatibleConstruction=item=>item&&typeof item.question==="string"&&typeof item.scaffold==="string"&&item.steps?.length&&item.fixedCode!==false&&!item.contextSvg&&!item.initialPrompt&&item.steps.every(step=>typeof step.code==="string"&&!/^\s*Line\s*\|/im.test(step.code)&&step.displayCode===undefined&&!step.outputSvg&&(step.highlightLines===undefined||Array.isArray(step.highlightLines)&&step.highlightLines.every(n=>Number.isInteger(n)&&n>=1&&n<=step.code.split("\n").length)));
  const model=lesson.codeModelling;
  if(String(number)==="056"&&guidedStylePilot(number))lesson={...lesson,doNowModelPilot:true};
  else if(practicalModelBatch.includes(String(number))&&!lesson.isAssessment&&new URLSearchParams(location.search).get("guided-style")!=="off"&&(model?.mode==="persistent-code"||String(number)==="114"&&model&&!model.mode)&&compatibleConstruction(model.ido)&&model.wedo?.length&&model.wedo.every(compatibleConstruction))lesson={...lesson,doNowModelPilot:true,practicalConstructionBatch:true};
  if(guidedStylePilot(number)&&lesson.codeModelling?.wedo?.length){
    // Construction steps reuse the approved fixed editor, not invented execution frames.
    // Specialist trace tables and deliberate partial-code displays remain untouched.
    const examples=lesson.codeModelling.wedo;
    if(examples.every(item=>item.fixedCode!==false&&item.steps.every(step=>typeof step.code==="string"&&!/^\s*Line\s*\|/im.test(step.code)&&(step.displayCode===undefined||step.displayCode===step.code)))){
      lesson={...lesson,guidedStylePilot:true,codeModelling:{...lesson.codeModelling,wedo:examples.map(item=>({...item,fixedCode:true}))}};
    }
  }
  // Canonicalise the Year 11 diagram schema before generating any phase.
  // A silent fallback would hide the dedicated SVGs and disable I Do / We Do reveals.
  if(lesson.year11){
    const normalize=spec=>spec&&typeof spec==="object"&&spec.year11Extension&&!spec.y11
      ?{...spec,y11:typeof spec.year11==="string"?spec.year11:""}:spec;
    lesson.visuals=Array.isArray(lesson.visuals)?lesson.visuals.map(normalize):lesson.visuals;
    lesson.idoVisual=normalize(lesson.idoVisual);
    lesson.wVisuals=Array.isArray(lesson.wVisuals)?lesson.wVisuals.map(normalize):lesson.wVisuals;
    lesson.requiredVisuals=Array.isArray(lesson.requiredVisuals)?lesson.requiredVisuals.map(normalize):lesson.requiredVisuals;
  }
  lesson=j277UpgradeVisuals(lesson,number);
  const nav=["do-now","overview","new-learning","i-do","we-do","you-do","vocabulary","exit"];
  const names=["Do Now","Objectives","New Learning","I Do","We Do","You Do","Key Vocabulary","Exit Ticket"];
  const parts=[doNow(lesson),objectives(lesson),newLearning(lesson),iDo(lesson),weDo(lesson),youDo(lesson,number),vocabulary(lesson),exit(lesson)];
   const newLearningSync=["cpu-performance","embedded-systems","diagram-spec"].includes(lesson.vis)?'<script src="../../../assets/j277/new-learning.js?v=20261202-execution-nav2"><\/script>':"";
 const idoSync=(lesson.visualAuditV3||lesson.year11)?'<script>(function(){const root=document.getElementById("i-do");if(!root)return;const steps=[...root.querySelectorAll(".ido-step")],scenes=[...root.querySelectorAll("[data-ido-step-visual]")];if(!steps.length||!scenes.length)return;function sync(){const active=Math.max(0,root.dataset.idoReveal==="cumulative"?steps.reduce((last,s,i)=>s.hidden?last:i,-1):steps.findIndex(s=>!s.hidden));scenes.forEach((v,i)=>v.hidden=i!==active);}const observer=new MutationObserver(sync);steps.forEach(s=>observer.observe(s,{attributes:true,attributeFilter:["hidden"]}));sync();})();<\/script>':"";
 const y11Sync=lesson.year11?'<script>(function(){document.querySelectorAll("#we-do .wedo-example").forEach(ex=>{const steps=[...ex.querySelectorAll(".wedo-step")],visuals=[...ex.querySelectorAll("[data-y11-guided-visual]")];if(!steps.length||!visuals.length)return;function sync(){const i=Math.max(0,steps.findIndex(el=>!el.hidden));visuals.forEach((v,j)=>v.hidden=i!==j)}const obs=new MutationObserver(sync);steps.forEach(x=>obs.observe(x,{attributes:true,attributeFilter:["hidden"]}));sync()})})();<\/script>':"";
  // Use the existing shared I Do controller by default; retain its diagnostic opt-out.
  const idoPreviewHead=new URLSearchParams(location.search).get("ido-layout")!=="off"
    ?'<link rel="stylesheet" href="../../../assets/h446-lesson/ido-wide-preview.css?v=20261128-j277staged1"><script defer src="../../../assets/h446-lesson/ido-wide-preview.js?v=20261128-j277staged1"></script>':"";
  const guidedStyleHead=(guidedStylePilot(number)||lesson.practicalConstructionBatch)?'<link rel="stylesheet" href="../../../assets/j277/modelled-guided-pilot.css?v=20261214-pilot1">':"";
  const baseHead=sharedHead(number,lesson.t,lesson.year11).replace("</head>",idoPreviewHead+guidedStyleHead+(lesson.doNowModelPilot?'<link rel="stylesheet" href="../../../assets/j277/modelled-guided-donow-pilot.css?v=20261214-readable10">':"")+"</head>");
  const pageHead=String(number)==="057"
    ?baseHead.replace("</head>",'<link rel="stylesheet" href="../../../assets/j277/code-first-trace.css?v=20261025-loop-trace1"></head>')
    :baseHead;
  const requestedExamPilot=new URLSearchParams(location.search).get("exam-pilot");
  const rhsExamPilot=!!lesson.examClassroom && String(number)==="134" && requestedExamPilot==="2";
  const useExamPilot=!!lesson.examClassroom && (requestedExamPilot==="1" || rhsExamPilot);
  const pilotHead=useExamPilot?pageHead.replace("</head>",'<link rel="stylesheet" href="../../../assets/j277/exam-classroom.css?v=20261121-rhs2">'+(rhsExamPilot?'<link rel="stylesheet" href="../../../assets/j277/exam-classroom-projector.css?v=20261121-hidden-stage-fix-v9">':"")+'</head>'):pageHead;
  const pilotData=rhsExamPilot?'<script src="../../../assets/j277/exam-classroom-134-data.js?v=20261121-rhs2"></script>':"";
  const pilotJsVersion=rhsExamPilot?"20261121-unified-code-v8":"20261121-rhs2";
  const pilotSetup=useExamPilot?pilotData+'<script src="../../../assets/j277/exam-classroom.js?v='+pilotJsVersion+'"></script><script>window.J277ExamClassroom.install('+JSON.stringify({config:lesson.examClassroom,code:lesson.k,rhsPilot:rhsExamPilot})+');</script>':"";
  // One shared J277 You Do presentation for ordinary source-backed lessons.
  // The existing three lesson questions and a separately authored previous-
  // learning exam question form the four prompts; no unapproved RHS draft
  // questions are automatically published. Other seven phases stay intact.
  const rhsProtectedYouDo=new Set(["018","035","036","050","078","079","094","095","113","120","121","143","144","156","157"]);
  const rhsPreviewRequested=new URLSearchParams(location.search).get("youdo-trial")==="1";
  // The explicit Lesson 031 editorial Q4 is retained for opt-in preview only.
  const rhsLesson031Draft=["A concert website receives requests from hundreds of compromised computers at the same time. Genuine customers cannot load the booking page.\n\nIdentify the type of attack and explain how it affects the website. [3 marks]",
    "Distributed denial-of-service (DDoS) attack [1]. Requests come from multiple computers/sources [1]. The volume overwhelms service capacity, preventing legitimate access [1]."];
  const rhsSourceQuestions=rhsPreviewRequested && String(number)==="031"
    ?[...lesson.e,rhsLesson031Draft]:lesson.e;
  const rhsPriorExam=rhsSourceQuestions.length===4?null:
    ((lesson.priorExam&&lesson.priorExam.q&&lesson.priorExam.a)
      ?lesson.priorExam:rhsExistingPriorExam);
  const rhsSharedYouDoEnabled=!rhsProtectedYouDo.has(String(number)) &&
    !lesson.isAssessment && !useExamPilot &&
    lesson.k && lesson.k.q && lesson.k.code && lesson.k.a &&
    Array.isArray(rhsSourceQuestions) &&
    (rhsSourceQuestions.length===4 ||
      (rhsSourceQuestions.length===3 && rhsPriorExam&&rhsPriorExam.q&&rhsPriorExam.a));
  const rhsSharedYouDoData=rhsSharedYouDoEnabled?{
    lesson:String(number),code:lesson.k,priorExam:rhsPriorExam,
    questions:rhsSourceQuestions,preview:rhsPreviewRequested,
    workedMarkup:rhsSourceQuestions.map(q=>renderExamWorking(lesson,q[0],q[1])),
    visuals:(lesson.examVisuals||[]).map((v,i)=>
      v && !(String(number)==="021" && i===2 && v.title==="Two different network extents")?diagram(v):"")
  }:null;
  const rhsSharedYouDoHead=rhsSharedYouDoEnabled?
    '<link rel="stylesheet" href="../../../assets/rhs-youdo/youdo-presentation-20261122-compact.css?v='+(lesson.k?.pairedTasks?'20261202-code-pair1':'3760e602b5bb')+'">':"";
  const rhsSharedYouDoSetup=rhsSharedYouDoEnabled?
    '<script src="../../../assets/h446-y13/h446-you-do.js?v=20261216-student-pilot2"></script><script src="../../../assets/rhs-youdo/youdo-presentation-20261122-compact.js?v=20261215-exam-script3"></script><script>window.RHSYouDoTrial.installJ277('+JSON.stringify(rhsSharedYouDoData).replace(/</g,"\\u003c")+');</script>':"";
  // J277-only default presentation: one independent question per screen,
  // with every authored marking scheme revealed only after all questions.
  // Assessment, timed-practice and existing opt-in pilots keep their own flow.
  const unifiedJ277=Number(number)>=19 && Number(number)<=25 &&
    !lesson.isAssessment && !useExamPilot && !rhsSharedYouDoEnabled &&
    !new URLSearchParams(location.search).has("youdo-trial") &&
    !["078","113","156","157"].includes(String(number));
  const unifiedData=unifiedJ277?{
    lesson:String(number),
    answers:[lesson.k.a,
      ...(lesson.priorExam?[lesson.priorExam.a]:[]),
      ...lesson.e.map(q=>q[1]),
      ...(lesson.year11&&lesson.challenge
        ?[lesson.challenge.stretch.answer,lesson.challenge.mastery.answer]:[])]
  }:null;
  const unifiedScripts=unifiedJ277
    ?'<script>window.RHSJ277YouDoData='+
       JSON.stringify(unifiedData).replace(/</g,"\\u003c")+
       ';<\/script><script src="../../../assets/j277/youdo-unified.js?v=3760e602b5bb"><\/script>'
    :"";
  // Never load a second You Do renderer when the shared presentation owns
  // the seven stages; this otherwise silently restores the grouped layout.
  const defaultYouDo=useExamPilot||rhsSharedYouDoEnabled?"":unifiedJ277?unifiedScripts:
    '<script src="../../../assets/j277/youdo-grouped.js?v=20261024-adaptive1"></script>';
  // J277 Year 11 mapped bank questions appear in the standard You Do phase.
  // Keep both original Code First screens; replace only the older practice slides.
  // Review metadata stays in GitHub, not on the student-facing lesson.
  const rhsYear11BankActive=["096","097","098","099","100","101","102","103","104","105","106","107","108","109","110","111","112","114","115","116","117","118","119","122","123","124","125","126","127","128","129","130","131","132","133","134","135","136","137","138","139","140","141","142","145","146","147","148","149","150","151","152","153","154","155","158","159","160","161","162","163","164"].includes(String(number)) &&
    !!lesson.year11 && !lesson.isAssessment && rhsSharedYouDoEnabled;
  const rhsH446YouDoPreview=rhsYear11BankActive&&["096","100","109","110","118","137"].includes(String(number))&&new URLSearchParams(location.search).get("youdo-style")==="h446";
  const rhsYear11BankActiveHead=rhsYear11BankActive
    ?'<link rel="stylesheet" href="../../../assets/j277/year11-bank-preview.css?v=3760e602b5bb">'+(["106","107","115"].includes(String(number))&&new URLSearchParams(location.search).get("paper-reference")==="1"?'<link rel="stylesheet" href="../../../assets/rhs-youdo/j277-paper.css?v=2">':""):"";
  const rhsYear11BankActiveSetup=rhsYear11BankActive
    ?'<script src="../../../assets/j277/year11-bank-preview.js?v='+(new URLSearchParams(location.search).get("exam-feedback")==="1"?"20261218-float1":"20261216-student-pilot2")+'"></script>':"";
  const lessonControllerVersion=(String(number)==='129'?'20261213-j277donowpilot1':lesson.visuals?.some(v=>v?.nlCodeVisual?.execution?.length)?"20261202-execution-nav2":rhsExamPilot?"20261121-rhs-codefirst-isolated-v10":rhsYear11BankActive?"20261122-j277-live-controller-b1":"20261127-flowchart-code1")+'-dockedzoom1'+(['078','156','157'].includes(String(number))?'-generatedanswers1':'');
  // We Do Skills pilot: fifteen explicitly enabled Year 10 lessons only.
  const weDoSkillPilots={"003":{"id":"p1:convert","title":"Conversion grid","url":"/exercise/paper1/?skill=convert","preserve":true,"check":"Convert 1010 0011 into hexadecimal.","answer":"A3. The first nibble is 10 (A) and the second is 3."},"100":{"id":"p1:convert","title":"Conversion grid","url":"/exercise/paper1/?skill=convert","preserve":true,"check":"Convert 00101101 to denary.","answer":"32 + 8 + 4 + 1 = 45."},"101":{"id":"p1:add","title":"Binary addition","url":"/exercise/paper1/?skill=add","preserve":true,"practiceNote":"Practise binary addition. Use the classroom examples for logical shifts.","check":"Add 00000111 and 00000101 in binary.","answer":"00001100 (12 denary). Carry when a column total is two or three."},"102":{"id":"p1:convert","title":"Conversion grid","url":"/exercise/paper1/?skill=convert","preserve":true,"check":"Convert hexadecimal 3D to denary.","answer":"3 × 16 + 13 = 61."},"103":{"id":"p1:image","title":"Image file sizes","url":"/exercise/paper1/?skill=image","preserve":true,"practiceNote":"Practise image size calculations. Retain the classroom examples for ASCII and Unicode.","check":"Find the uncompressed pixel-data size of a 20 × 10 image at 4 bits per pixel, in bytes.","answer":"20 × 10 × 4 ÷ 8 = 100 bytes, ignoring metadata."},"104":{"id":"p1:sound","title":"Sound file sizes","url":"/exercise/paper1/?skill=sound","preserve":true,"practiceNote":"Practise sound size calculations. Retain the classroom example for compression.","check":"Find the uncompressed size of 2 seconds of mono audio at 8000 samples/s and 8 bits/sample, in bytes.","answer":"2 × 8000 × 8 ÷ 8 = 16000 bytes, ignoring metadata."},"105":{"id":"p2:thinking","title":"Computational Thinking","url":"/exercise/paper2/thinking/","preserve":true,"check":"Explain the difference between abstraction and decomposition.","answer":"Abstraction removes irrelevant detail; decomposition breaks a problem into smaller manageable parts."},"106":{"id":"p2:flowcharts","title":"Flowchart Builder","url":"/exercise/paper2/flowcharts/","preserve":true,"check":"What shape represents a decision in a flowchart?","answer":"A diamond, normally with two labelled routes such as Yes and No."},"107":{"id":"p2:tracing","title":"Trace Table Lab","url":"/exercise/skills-review/?skill=trace-table","preserve":true,"practiceNote":"Practise line-by-line tracing, including initialization and repeated loop statements.","check":"Why can the same line number appear several times in a trace table?","answer":"A loop may execute the same statement on multiple iterations."},"108":{"id":"p2:linear-search","title":"Linear Search","url":"/exercise/paper2/linear-search/","preserve":true,"check":"When does a linear search finish?","answer":"When the target is found or every item has been checked without finding it."},"109":{"id":"p2:binary-search","title":"Binary Search","url":"/exercise/paper2/binary-search/","preserve":true,"check":"Why does binary search need sorted data?","answer":"The middle value must tell us which half can be discarded."},"110":{"id":"p2:bubble-sort","title":"Bubble Sort","url":"/exercise/paper2/bubble-sort/","preserve":true,"check":"What happens to the largest unsorted value after a complete ascending bubble-sort pass?","answer":"It reaches the rightmost position in the unsorted section."},"111":{"id":"p2:insertion-sort","title":"Insertion Sort","url":"/exercise/paper2/insertion-sort/","preserve":true,"check":"How does insertion sort place its next value?","answer":"Shift larger values in the sorted section to the right and insert the key in the gap."},"112":{"id":"p2:merge-sort","title":"Merge Sort","url":"/exercise/paper2/merge-sort/","preserve":true,"check":"How are the groups combined during merge sort?","answer":"Compare the next available values in two sorted groups and take the smaller until both groups are exhausted."},"114":{"id":"p2:strings","title":"String Handling","url":"/exercise/paper2/strings/","preserve":true,"check":"What is the length of the string COMPUTER?","answer":"8 characters."},"115":{"id":"p2:array-2d","title":"2D Arrays","url":"/exercise/paper2/array-2d/","preserve":true,"practiceNote":"Practise accessing and updating cells in a two-dimensional array. Use the classroom examples to consolidate records and fields.","check":"What does grid[1,2] identify in a zero-indexed two-dimensional array?","answer":"The cell in the second row and third column."},"116":{"id":"p2:functions","title":"Functions","url":"/exercise/paper2/functions/","preserve":true,"practiceNote":"Practise function calls, parameters and returned values. Use the classroom teaching for local and global scope.","check":"What is the difference between a parameter and a return value?","answer":"A parameter receives a supplied argument. A return value is sent back to the calling code."},"117":{"id":"p2:files","title":"File Handling","url":"/exercise/paper2/files/","preserve":true,"check":"Why should a program close a file after writing to it?","answer":"Closing completes work with the file and releases the file resource."},"118":{"id":"p2:sql","title":"SQL Builder","url":"/exercise/paper2/sql/","preserve":true,"check":"Which SQL clause filters records by a condition?","answer":"WHERE, for example WHERE Mark < 50."},"119":{"id":"p2:random","title":"Random Numbers","url":"/exercise/paper2/random/","preserve":true,"check":"What values could random(1,6) produce?","answer":"Any integer from 1 to 6 inclusive."},"122":{"id":"p2:validation","title":"Validation & Authentication","url":"/exercise/paper2/validation/","preserve":true,"check":"Write a condition accepting ages from 13 to 18 inclusive.","answer":"age >= 13 AND age <= 18"},"123":{"id":"p2:maintain","title":"Maintainable Code","url":"/exercise/paper2/maintain/","preserve":true,"practiceNote":"Practise naming, indentation, useful comments and subprograms. Retain the classroom examples for defensive design and input handling.","check":"How does using a meaningful variable name help maintainability?","answer":"It helps other programmers understand the purpose of the stored value, making code easier to read and change."},"124":{"id":"p2:test-data","title":"Test Data & Plans","url":"/exercise/paper2/test-data/","preserve":true,"check":"For an allowed integer quantity of 1 to 10, give a valid boundary value and an invalid value.","answer":"1 or 10 is a valid boundary value. 0 or 11 is invalid."},"125":{"id":"p2:algorithm-repair","title":"Algorithm Repair","url":"/exercise/paper2/algorithm-repair/","preserve":true,"check":"Why is score >= 0 OR score <= 100 incorrect for a range check?","answer":"An out-of-range value can still satisfy one comparison. Use AND so both conditions must be true."},"126":{"id":"p1:cpu-cycle","title":"CPU Cycle Simulator","url":"/exercise/skills-review/?skill=cpu-cycle","preserve":true,"practiceNote":"Practise the register transfers during fetch and the roles of the CU, ALU and ACC.","check":"Which CPU component performs arithmetic, and which register may hold the result?","answer":"The ALU performs arithmetic; the accumulator (ACC) may hold the result."},"127":{"id":"p1:cpu","title":"CPU Performance & Embedded Systems","url":"/exercise/paper1/?skill=cpu","preserve":true,"check":"Why is a washing machine controller an embedded system?","answer":"It is built into a larger device and performs a dedicated control function."},"128":{"id":"p2:array-1d","title":"1D Arrays","url":"/exercise/paper2/array-1d/","preserve":true,"check":"Why use iteration to access every element of an array?","answer":"A loop can visit each index in turn without duplicating code."},"129":{"id":"p2:procedures","title":"Procedures","preserve":true,"url":"/exercise/paper2/procedures/","preserve":true,"check":"In printGreeting(\"Mia\"), what is the argument?","answer":"The string \"Mia\" is the value supplied to the parameter."},"130":{"id":"p2:files","title":"File Handling","url":"/exercise/paper2/files/","preserve":true,"practiceNote":"Practise file-handling operations. Use the classroom examples for SQL and string manipulation.","check":"Which file-handling operation retrieves the next line of text?","answer":"readLine() reads the next line and advances the reading position."},"131":{"id":"p2:algorithm-repair","title":"Algorithm Repair","url":"/exercise/paper2/algorithm-repair/","preserve":true,"check":"How would you test a correction to an off-by-one error?","answer":"Run the corrected algorithm using suitable test data and compare the actual output with the expected output, including the affected boundary."},"133":{"id":"p1:netmodels","title":"Network Models","url":"/exercise/paper1/?skill=netmodels","preserve":true,"check":"What distinguishes a LAN from a WAN?","answer":"A LAN covers a limited geographical area; a WAN connects networks over a wider geographical area."},"134":{"id":"p1:topology","title":"Build a Network","url":"/exercise/paper1/?skill=topology","preserve":true,"practiceNote":"Practise network topologies. Retain the classroom examples for network hardware and its purpose.","check":"What is one disadvantage of a star network?","answer":"Failure of the central switch can prevent connected devices from communicating."},"135":{"id":"p1:protocol","title":"Protocol Paths","url":"/exercise/paper1/?skill=protocol","preserve":true,"check":"Why are network protocols needed?","answer":"They define agreed rules for communication so devices can exchange data correctly."},"136":{"id":"p1:netperformance","title":"Network Performance","url":"/exercise/paper1/?skill=netperformance","preserve":true,"check":"How can increased bandwidth affect network performance?","answer":"It allows more data to be transferred per second, provided other factors do not limit performance."},"137":{"id":"p1:security","title":"Cybersecurity Investigator","url":"/exercise/paper1/?skill=security","preserve":true,"practiceNote":"Focus on identifying threats and explaining their effects.","check":"What is phishing?","answer":"A deceptive message or website attempts to trick a person into revealing sensitive information or taking an unsafe action."},"138":{"id":"p1:security","title":"Cybersecurity Investigator","url":"/exercise/paper1/?skill=security","preserve":true,"practiceNote":"Focus on selecting appropriate prevention methods and explaining how they reduce risk.","check":"How does multi-factor authentication help protect an account?","answer":"It requires evidence from more than one authentication factor, making a stolen password alone insufficient."},"139":{"id":"p1:os","title":"Operating Systems","url":"/exercise/paper1/?skill=os","preserve":true,"check":"Why does an operating system manage memory?","answer":"It allocates memory to running programs and manages the memory they use."},"140":{"id":"p1:utility","title":"Utility Software","url":"/exercise/paper1/?skill=utility","preserve":true,"check":"What is the purpose of file compression?","answer":"It reduces the amount of storage space needed for data."},"141":{"id":"p1:impact","title":"Impact Answer Builder","url":"/exercise/paper1/?skill=impact","preserve":true,"practiceNote":"Practise explaining the positive and negative impacts of technology, linking each point to the scenario.","check":"Why should the environmental impact of a computing device be considered throughout its life cycle?","answer":"Manufacturing uses energy and raw materials, operation consumes energy, and disposal can create electronic waste. Reuse and recycling can reduce some impacts."},"142":{"id":"p1:legislation","title":"Legislation & Licences","url":"/exercise/paper1/?skill=legislation","preserve":true,"practiceNote":"Practise legislation and software licensing questions, applying the correct law or licence to each scenario.","check":"What is the purpose of copyright law when using another person's software or artwork?","answer":"It protects the creator's rights over copying and distribution. Users must have permission, comply with a licence or rely on a valid legal exception."},"145":{"id":"p2:logic","title":"Logic Gates","url":"/exercise/paper2/logic/","preserve":true,"check":"For A = 1 and B = 0, calculate A AND B, A OR B and NOT A.","answer":"A AND B = 0; A OR B = 1; NOT A = 0."},"146":{"id":"p2:truth","title":"Truth Tables","url":"/exercise/paper2/truth/","preserve":true,"practiceNote":"Choose combined-gate truth table questions. Calculate intermediate outputs before the final output.","check":"If X = A OR B and Q = NOT X, what is Q for A = 0 and B = 1?","answer":"X = 1, so Q = NOT 1 = 0."},"147":{"id":"p2:ides","title":"Translators & IDEs","url":"/exercise/paper2/ides/","preserve":true,"practiceNote":"Focus on high-level and low-level languages and the roles of translators.","check":"What is the difference between a compiler and an interpreter?","answer":"A compiler translates a program before execution; an interpreter translates and executes instructions during execution."},"148":{"id":"p2:ides","title":"Translators & IDEs","url":"/exercise/paper2/ides/","preserve":true,"practiceNote":"Focus on IDE tools and explain how they help develop, test and debug programs.","check":"How can a breakpoint and a variable watch help find a logic error?","answer":"A breakpoint pauses execution at a chosen point. A variable watch displays values so they can be compared with expected values."},"022":{"id":"p1:netmodels","title":"Network Models","url":"/exercise/paper1/?skill=netmodels"},"057":{"id":"p2:for-loops","title":"FOR Loops","url":"/exercise/paper2/for-loops/","preserve":true,"check":"Four posters at £3 each give what total?","answer":"£12."},"023":{"id":"p1:hardware","title":"Network Hardware","url":"/exercise/paper1/?skill=hardware"},"024":{"id":"p1:dns","title":"DNS, Web Requests & Cloud Storage","url":"/exercise/paper1/?skill=dns"},"025":{"id":"p1:topology","title":"Build a Network","url":"/exercise/paper1/?skill=topology"},"058":{"id":"p2:while-until","title":"WHILE / UNTIL","url":"/exercise/paper2/while-until/","preserve":true,"check":"For valid house numbers 1–4, does 5 require another input?","answer":"Yes."},"026":{"id":"p1:netperformance","title":"Network Performance","url":"/exercise/paper1/?skill=netperformance"},"027":{"id":"p1:address","title":"Address Detective","url":"/exercise/paper1/?skill=address"},"028":{"id":"p1:protocol","title":"Protocol Paths","url":"/exercise/paper1/?skill=protocol"},"029":{"id":"p1:protocol","title":"Protocol Paths","url":"/exercise/paper1/?skill=protocol","variant":"standards"},"030":{"id":"p1:security","title":"Cybersecurity Investigator","url":"/exercise/paper1/?skill=security","variant":"malware"},"031":{"id":"p1:security","title":"Cybersecurity Investigator","url":"/exercise/paper1/?skill=security","variant":"attacks"},"032":{"id":"p1:security","title":"Cybersecurity Investigator","url":"/exercise/paper1/?skill=security","variant":"firewalls"},"033":{"id":"p1:security","title":"Cybersecurity Investigator","url":"/exercise/paper1/?skill=security","variant":"controls"},"034":{"id":"p1:security","title":"Cybersecurity Investigator","url":"/exercise/paper1/?skill=security"},"037":{"id":"p1:os","title":"Operating Systems","url":"/exercise/paper1/?skill=os","variant":"interfaces-memory"},"038":{"id":"p1:os","title":"Operating Systems","url":"/exercise/paper1/?skill=os","variant":"files-devices"},"039":{"id":"p1:utility","title":"Utility Software","url":"/exercise/paper1/?skill=utility"},"040":{"id":"p1:impact","title":"Impact Answer Builder","url":"/exercise/paper1/?skill=impact","variant":"social"},"041":{"id":"p1:legislation","title":"Legislation & Licences","url":"/exercise/paper1/?skill=legislation","variant":"data-protection"},"042":{"id":"p1:legislation","title":"Legislation & Licences","url":"/exercise/paper1/?skill=legislation","variant":"computer-misuse"},"043":{"id":"p1:legislation","title":"Legislation & Licences","url":"/exercise/paper1/?skill=legislation","variant":"copyright-licences"},"044":{"id":"p1:impact","title":"Impact Answer Builder","url":"/exercise/paper1/?skill=impact","variant":"evaluation"},"045":{"id":"p2:thinking","title":"Computational Thinking","url":"/exercise/paper2/thinking/","variant":"abstraction-decomposition"},"046":{"id":"p2:thinking","title":"Computational Thinking","url":"/exercise/paper2/thinking/","variant":"algorithmic-thinking"},"047":{"id":"p2:sequence","title":"Sequence","url":"/exercise/paper2/sequence/","variant":"ipo"},"051":{"id":"p2:sequence","title":"Sequence","url":"/exercise/paper2/sequence/","variant":"input-output","preserve":true,"check":"If three items cost £2 each, what is the total?","answer":"£6. Multiply the unit price by the quantity."},"052":{"id":"p2:variables","title":"Variables & Constants","url":"/exercise/paper2/variables/","variant":"assignment","preserve":true,"check":"What does sessions = sessions + 1 do?","answer":"It increases the stored value by one."},"053":{"id":"p2:operators","title":"Operators","url":"/exercise/paper2/operators/","variant":"arithmetic","preserve":true,"check":"Four hours at £7 per hour plus £5 gives what cost?","answer":"£33."},"055":{"id":"p2:selection","title":"Selection","url":"/exercise/paper2/selection/","variant":"if","preserve":true,"check":"If age is 16, is age < 16 true or false?","answer":"False. The else branch runs."},"065":{"id":"p2:array-1d","title":"1D Arrays","url":"/exercise/paper2/array-1d/","variant":"lesson065","preserve":true,"check":"Which index refers to the second array element?","answer":"Index 1. Array indexing starts at zero."},"066":{"id":"p2:array-1d","title":"1D Arrays","url":"/exercise/paper2/array-1d/","variant":"lesson066","preserve":true,"practiceNote":"Practise traversal and accumulation after the classroom array update and average example.","check":"What is the mean of 12, 19, 17 and 16?","answer":"64 / 4 = 16."},"067":{"id":"p2:array-2d","title":"2D Arrays","url":"/exercise/paper2/array-2d/","variant":"lesson067","preserve":true,"check":"What does grid[1,2] display in the guided example?","answer":"8."},"068":{"id":"p2:records","title":"Records","url":"/exercise/paper2/records/","variant":"lesson068","preserve":true,"check":"Which index identifies the second row and second column?","answer":"[1,1]."},"061":{"id":"p2:algorithm-repair","title":"Algorithm Repair","url":"/exercise/paper2/algorithm-repair/","variant":"lesson061"},"063":{"id":"p2:strings","title":"String Handling","url":"/exercise/paper2/strings/","variant":"lesson063","preserve":true,"check":"What does club.substring(0, 4) return for Robotics, and what is club.length?","answer":"Robo; length 8."},"064":{"id":"p2:validation","title":"Validation & Authentication","url":"/exercise/paper2/validation/","variant":"lesson064","preserve":true,"check":"For an exactly six-character membership code, which lengths are accepted: 5, 6 or 7?","answer":"Only 6. Lengths 5 and 7 require another input."},"069":{"id":"p2:functions","title":"Functions","url":"/exercise/paper2/functions/","variant":"lesson069","preserve":true,"check":"What is fare(0) when the function returns 3 + distance * 2?","answer":"3."},"072":{"id":"p2:files","title":"File Handling","url":"/exercise/paper2/files/","variant":"lesson072","preserve":true,"check":"After writing Blue 8 and Red 5 to an initially empty file, what are its two lines?","answer":"Line 1: Blue 8. Line 2: Red 5. Close the file."},"073":{"id":"p2:sql","title":"SQL Builder","url":"/exercise/paper2/sql/","variant":"lesson073"},"074":{"id":"p2:random","title":"Random Numbers","url":"/exercise/paper2/random/","variant":"lesson074","preserve":true,"check":"Can random(2,5) generate 5?","answer":"Yes. Both endpoints are included."},"075":{"id":"p2:validation","title":"Validation & Authentication","url":"/exercise/paper2/validation/","variant":"lesson075","preserve":true,"check":"What is the difference between validation and authentication?","answer":"Validation checks whether input meets rules. Authentication checks identity."},"076":{"id":"p2:maintain","title":"Maintainable Code","url":"/exercise/paper2/maintain/","variant":"lesson076"},"077":{"id":"p2:test-data","title":"Test Data & Plans","url":"/exercise/paper2/test-data/","variant":"lesson077"},"091":{"id":"p2:ides","title":"Translators & IDEs","url":"/exercise/paper2/ides/","variant":"lesson091"},"092":{"id":"p2:ides","title":"Translators & IDEs","url":"/exercise/paper2/ides/","variant":"lesson092"},"093":{"id":"p2:ides","title":"Translators & IDEs","url":"/exercise/paper2/ides/","variant":"lesson093"},"019":{"id":"p2:sequence","title":"Sequence","url":"/exercise/paper2/sequence/","variant":"input-output","preserve":true,"check":"Which instruction stores the user's response?","answer":"input() reads the response; assignment stores it in a variable."},"020":{"id":"p2:variables","title":"Variables & Constants","url":"/exercise/paper2/variables/","variant":"assignment","preserve":true,"check":"A pupil starts with 5 merits and gains 4. What is displayed?","answer":"9."},"021":{"id":"p1:netmodels","title":"Network Models","url":"/exercise/paper1/?skill=netmodels","variant":"coverage"},"048":{"id":"p2:flowcharts","title":"Flowchart Builder","url":"/exercise/paper2/flowcharts/","preserve":true,"check":"Which shape is used to represent a decision in a flowchart?","answer":"A diamond. Label its outgoing routes, usually Yes and No."},"081":{"id":"p2:algorithm-repair","title":"Algorithm Repair","url":"/exercise/paper2/algorithm-repair/","preserve":true,"check":"How does a syntax error differ from a logic error?","answer":"A syntax error breaks the rules of the language. A logic error can allow the program to run but produce incorrect results."},"082":{"id":"p2:linear-search","title":"Linear Search","url":"/exercise/paper2/linear-search/","preserve":true,"check":"Does linear search require a sorted list?","answer":"No. It checks items in order until a match is found or the list ends."},"083":{"id":"p2:binary-search","title":"Binary Search","url":"/exercise/paper2/binary-search/","preserve":true,"check":"Why must the list be sorted before binary search?","answer":"The comparison with the middle value tells us which half cannot contain the target only when the list is sorted."},"084":{"id":"p2:bubble-sort","title":"Bubble Sort","url":"/exercise/paper2/bubble-sort/","preserve":true,"check":"What happens to the largest unsorted value after a complete ascending bubble-sort pass?","answer":"It reaches the rightmost position of the unsorted part through adjacent swaps."},"085":{"id":"p2:insertion-sort","title":"Insertion Sort","url":"/exercise/paper2/insertion-sort/","preserve":true,"check":"How does insertion sort place the next value?","answer":"Store the key, shift larger values in the sorted section to the right, then insert the key in the gap."},"086":{"id":"p2:merge-sort","title":"Merge Sort","url":"/exercise/paper2/merge-sort/","preserve":true,"check":"When does merge sort stop splitting and start combining?","answer":"When each group contains one item (or is empty). It then merges sorted groups into larger sorted groups."},"088":{"id":"p2:logic","title":"Logic Gates","url":"/exercise/paper2/logic/","preserve":true,"check":"For A = 1 and B = 0, what are A AND B, A OR B and NOT A?","answer":"AND = 0, OR = 1, NOT A = 0."},"089":{"id":"p2:truth","title":"Truth Tables","url":"/exercise/paper2/truth/","preserve":true,"check":"How many input combinations are needed for a two-input truth table?","answer":"Four: 00, 01, 10 and 11."},"090":{"id":"p2:truth","title":"Truth Tables","url":"/exercise/paper2/truth/","preserve":true,"check":"If X = NOT A and Q = X AND B, what is Q when A = 0 and B = 1?","answer":"X = 1, so Q = 1 AND 1 = 1."},"054":{"id":"p2:comparisons","title":"Comparisons","url":"/exercise/paper2/comparisons/","preserve":true,"practiceNote":"Practise individual comparisons used within AND, OR and NOT conditions. Use the classroom example for combined Boolean expressions.","check":"If age is 16 and hasPass is False, what is (age >= 16) AND hasPass?","answer":"False. The comparison is True, but AND requires both operands to be True."},"056":{"id":"p2:selection","title":"Selection","url":"/exercise/paper2/selection/","preserve":true,"practiceNote":"Practise IF, ELSEIF and ELSE decisions. Use the classroom example for nested IF statements.","check":"When is the inner condition of a nested IF tested?","answer":"Only when execution reaches the branch containing the inner IF."},"060":{"id":"p2:selection","title":"Selection","url":"/exercise/paper2/selection/","preserve":true,"practiceNote":"Practise selection decisions. Use the classroom example to see how decisions work inside a loop.","check":"What happens when an IF condition is False inside a FOR loop?","answer":"The IF body is skipped (or ELSE runs if present). The loop continues to its next iteration."},"070":{"id":"p2:procedures","title":"Procedures","url":"/exercise/paper2/procedures/","preserve":true,"practiceNote":"Practise procedure calls, parameters and arguments. Use the classroom example for local and global variable scope.","check":"Why is a local variable normally inaccessible outside its procedure?","answer":"Its scope is limited to the procedure in which it is declared."},"071":{"id":"p2:procedures","title":"Procedures","url":"/exercise/paper2/procedures/","preserve":true,"practiceNote":"Practise procedure calls and parameters. Use the classroom example to trace an array passed to a subprogram.","check":"Why might a procedure receive an array as a parameter?","answer":"It lets the procedure work with the supplied collection, making the code reusable for different arrays."},"096":{"id":"p1:memory","title":"Memory Explorer","url":"/exercise/paper1/?skill=memory","preserve":true,"check":"Why is RAM needed when a program is running?","answer":"RAM holds the instructions and data currently in use, allowing the CPU to access them quickly."},"097":{"id":"p1:memory","title":"Memory Explorer","url":"/exercise/paper1/?skill=memory","preserve":true,"practiceNote":"Choose memory questions about virtual memory. Use the classroom examples to explain why paging is slower than RAM.","check":"Why can heavy use of virtual memory reduce performance?","answer":"Moving pages between RAM and secondary storage is slower than accessing data directly in RAM."},"098":{"id":"p1:storage","title":"Storage Selector","url":"/exercise/paper1/?skill=storage","preserve":true,"check":"Why is solid-state storage useful in a portable device?","answer":"It has no moving parts and can provide fast access and greater resistance to physical shocks."},"099":{"id":"p1:units","title":"Data units","url":"/exercise/paper1/?skill=units","preserve":true,"check":"Convert 4 MB into kB using decimal units.","answer":"4 × 1000 = 4000 kB."},"049":{"id":"p2:tracing","title":"Trace Table Lab","url":"/exercise/skills-review/?skill=trace-table","preserve":true,"practiceNote":"Practise recording variable values after each numbered line.","check":"What value of x should be recorded after x = 3 followed by x = x + 2?","answer":"5. Use the previous value of x, then store the result."},"059":{"id":"p2:tracing","title":"Trace Table Lab","url":"/exercise/skills-review/?skill=trace-table","preserve":true,"practiceNote":"Choose loop tracing practice to record the running total on each iteration.","check":"Why must the previous value of a variable be carried forward during a trace?","answer":"The next assignment can use its current stored value."},"080":{"id":"p2:tracing","title":"Trace Table Lab","url":"/exercise/skills-review/?skill=trace-table","preserve":true,"practiceNote":"Practise tracking variables and locating unexpected changes in an algorithm.","check":"How can a trace table help find a logic error?","answer":"It records the actual values as instructions execute, helping identify the line where the values first differ from the expected result."},"149":{"id":"p2:binary-search","title":"Binary Search","url":"/exercise/paper2/binary-search/","preserve":true,"practiceNote":"Practise tracing binary search on different sorted arrays. Use the classroom examples for comparisons with linear search.","check":"Why can binary search discard half of the remaining sorted array?","answer":"The middle value and sorted order show which half cannot contain the target."},"162":{"id":"p2:algorithm-repair","title":"Algorithm Repair","url":"/exercise/paper2/algorithm-repair/","preserve":true,"practiceNote":"Practise identifying and correcting faulty code. Use normal and boundary test data to retest the corrected classroom algorithm.","check":"After correcting a loop boundary, what should you do?","answer":"Retest with suitable data, including the affected boundary, and compare actual with expected output."}};
  const originalSkillPilot=!lesson.isAssessment&&new URLSearchParams(location.search).get("we-do")!=="original"?weDoSkillPilots[String(number)]:null;
  const weDoSkillPilot=centralSkillAnswer!==null&&originalSkillPilot?.preserve?{...originalSkillPilot,answer:centralSkillAnswer}:originalSkillPilot;
  const weDoSkillHead=weDoSkillPilot?'<link rel="stylesheet" href="/assets/j277/we-do-skills.css?v=20261124-pilot1">':"";
  const weDoCodingSources={"p2:algorithm-repair":["algorithm-repair.js?v=20261115-repair1"],"p2:strings":["strings.js?v=20261115-strings3"],"p2:validation":["validation-auth.js?v=20261116-validation1"],"p2:functions":["strings.js?v=20261115-strings3","functions.js?v=20261115-functions1"],"p2:files":["files.js?v=20261115-file-loop1"],"p2:sql":["sql.js?v=20261115-full-demo1"],"p2:random":["strings.js?v=20261115-strings3","random.js?v=20261115-random1"],"p2:maintain":["maintain.js?v=20261116-maintain1"],"p2:test-data":["test-data.js?v=20261116-testdata1"],"p2:ides":["ides.js?v=20261124-ides1"]};
  const weDoSkillSetup=weDoSkillPilot?(weDoSkillPilot.id.startsWith("p1:")
    ?'<script src="/assets/j277-paper1-guided-demo.js?v=20261125-curriculum-focus"></script>'
    :(weDoSkillPilot.id==='p2:thinking'?'<script src="/exercise/paper2/thinking.js?v=20261115-thinking1"></script>':'')+((weDoCodingSources[weDoSkillPilot.id]||[]).map(src=>'<script src="/exercise/paper2/'+src+'"></script>').join(''))+'<script src="/assets/j277-skills-guided-examples.js?v=20261115-loop-return1"></script>')+
    '<script src="/assets/j277/we-do-skills.js?v=20261125-pilot14"></script><script>window.J277WeDoSkills&&window.J277WeDoSkills.install('+JSON.stringify(weDoSkillPilot)+');</script>':"";
  const html=pilotHead.replace("</head>",rhsSharedYouDoHead+rhsYear11BankActiveHead+weDoSkillHead+"</head>")+`<body class="${(["cpu-performance","embedded-systems","diagram-spec"].includes(lesson.vis)?"j277-visual-lesson":"")+(lesson.isAssessment?" j277-assessment-lesson":"")+(lesson.visualAuditV2?" j277-dense-visual":"")+(lesson.visualAuditV3?" j277-visual-v3":"")}"><a class="skip" href="#main">Skip to lesson</a><div class="navwrap">
   <a class="course-back" href="../../../j277-hub.html?year=${lesson.year11?11:10}#lessons">← Year ${lesson.year11?11:10} lessons</a>${String(number)==="003"?'<a class="lesson-resource-link" href="independent.html?version=bw">Independent lesson · Print</a>':""}
   <nav class="phase-nav" aria-label="Lesson phases">${arr(nav,(id,i)=>`<button type="button" data-page="${id}">${names[i]}</button>`)}</nav>
   <div class="nav-tools"><button id="advance" class="control-btn">Continue →</button><button id="previous" class="back-btn">← Previous</button><p id="page-count"></p></div></div>
   <div class="signal-wrap"><div class="signals" aria-label="Classroom routine"><span id="phase-logo" class="signal-tile signal-phase"></span><span id="behaviour-logo" class="signal-tile signal-routine"></span><span id="response-logo" class="signal-tile signal-response"></span></div><div class="signal-meta"><span id="phase-time" class="signal-phase-time"></span><span class="lesson-label">OCR J277 · Lesson ${number}<br>${escape(lesson.t)}</span></div></div>
   <main id="main">${parts.join("")}</main><div class="lesson-footer">Lesson ${number} · ${escape(lesson.t)} <span>Year ${lesson.year11?11:10} · OCR J277 · Original exam-style questions</span></div>
   ${pilotSetup}${rhsSharedYouDoSetup}${weDoSkillSetup}<script src="../../../assets/h446-lesson/lesson.js?v=${lessonControllerVersion}"></script>${rhsYear11BankActiveSetup}${newLearningSync}${idoSync}${y11Sync}${defaultYouDo}<script type="module">import {installDoNowErlStepper} from "../../../assets/j277/erl-stepper.js?v=20261213-erl-test-runs1";installDoNowErlStepper(window.J277Autumn2?.renderErlPanel).catch(error=>console.warn("J277 ERL stepper:",error));</script>${lesson.doNowModelPilot?'<script type="module" src="../../../assets/j277/modelled-guided-donow-pilot.js?v=20261214-click8"></script>':""}<script src="../../../assets/classroom-visual-zoom.js?v=20261217-clicker2"></script></body></html>`;
  document.open();document.write(html);document.close();
 }

 // Structured examination working is opt-in, matched to the exact source
 // question and answer. Never infer a mark award or change Code First.
 function renderExamWorking(lesson,question,answer){
  const w=lesson.examWorked?.find(item=>item.question===question&&item.answer===answer);
  if(!w||!Array.isArray(w.headers)||!w.headers.length||!Array.isArray(w.rows)||
     !w.rows.every(row=>Array.isArray(row)&&row.length===w.headers.length)||
     !Array.isArray(w.lines)||!w.lines.length)return "";
  return '<div class="rhs-binary-worked" data-example-count="1"><div class="rhs-binary-example">'+
    '<div class="rhs-binary-title">'+escape(w.title)+'</div><table aria-label="'+escape(w.title)+' working grid"><thead><tr>'+
    w.headers.map(x=>'<th scope="col">'+escape(x)+'</th>').join("")+'</tr></thead><tbody>'+
    w.rows.map(row=>'<tr>'+row.map(x=>'<td>'+escape(x)+'</td>').join("")+'</tr>').join("")+'</tbody></table>'+
    w.lines.map((line,i)=>'<div class="rhs-binary-line"><span>'+escape(line)+'</span>'+
      (i===w.lines.length-1?'<span class="rhs-teacher-tick" aria-label="Correct complete response">✓</span>':'')+'</div>').join("")+
    '</div></div>';
 }
 function renderAnswers(number,lesson){
  const questions=[lesson.k.q+(lesson.year11?"\n\n"+lesson.k.p.map((p,i)=>(i+1)+". "+p).join("\n"):""),...(lesson.priorExam?[lesson.priorExam.q]:[]),...lesson.e.map(a=>a[0]),...(lesson.year11&&lesson.challenge?[lesson.challenge.stretch.task,lesson.challenge.mastery.task]:[])];
  const answers=[lesson.k.a,...(lesson.priorExam?[lesson.priorExam.a]:[]),...lesson.e.map(a=>a[1]),...(lesson.year11&&lesson.challenge?[lesson.challenge.stretch.answer,lesson.challenge.mastery.answer]:[])];
  const sections=arr(questions,(q,i)=>`<section class="answer-stage"${i?' hidden':''}><article class="solution-card"><div class="answer-card-pair"><div class="question-pane"><span class="phase-tag">${i===0?"CODE FIRST · OCR ERL":i===1&&lesson.priorExam?"PREVIOUS LEARNING · LESSON "+escape(lesson.priorExam.from):lesson.challenge&&i>lesson.e.length+(lesson.priorExam?1:0)?(i===lesson.e.length+(lesson.priorExam?1:0)+1?"STRETCH · WORKED ANSWER":"MASTERY · WORKED ANSWER"):"EXAM QUESTION "+(i-(lesson.priorExam?1:0))+" OF "+lesson.e.length}</span><h2>${i===0?"Coding task · "+escape(lesson.t):"Question"}</h2><p>${escape(q)}</p>${i===0?`<pre class="solution-code">${escape(lesson.k.code)}</pre>`:""}</div><div class="answer-pane"><span class="phase-tag">MODEL ANSWER · MARKING POINTS</span><h2>Worked answer ${i+1} of ${questions.length}</h2>${(i>0&&renderExamWorking(lesson,q,answers[i]))||`<pre class="solution-code">${escape(answers[i])}</pre>`}</div></div></article></section>`);
  const html=`<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lesson ${number} · Worked answers</title>
   <link rel="stylesheet" href="../../../assets/h446-lesson/lesson-base.css?v=20261025-exit-unified1"><link rel="stylesheet" href="../../../assets/h446-lesson/lesson-classroom.css?v=20261215-exam-paper4">
   <style>body.answer-page{height:100vh;overflow:hidden;background:var(--paper)}.answer-toolbar{height:56px;position:fixed;left:0;right:0;top:0;z-index:30;padding:0 3vw;display:flex;align-items:center;gap:18px;background:#fff;border-bottom:1px solid var(--line)}.answer-toolbar a{font-weight:850;text-decoration:none}.answer-counter{margin-left:auto;font-size:15px}.answer-stage[hidden]{display:none!important}main.answer-stage-wrap{height:100vh;margin:0;max-width:none;padding:72px 3vw 76px}.answer-stage{height:100%;display:flex;gap:14px}.solution-card{min-width:0;max-width:100%;overflow:auto;flex:1;border:1px solid var(--line);background:white;border-radius:12px;padding:20px}.solution-code{white-space:pre-wrap;line-height:1.5}.answer-card-pair{display:grid;grid-template-columns:minmax(280px,1fr) minmax(300px,1.25fr);gap:18px}.question-pane,.answer-pane{padding:16px;border-radius:12px}.question-pane{background:#f0f8f4;border:1px solid #c8dace}.answer-pane{background:#fff;border:1px solid #c8dace}.question-pane p{white-space:pre-wrap;line-height:1.55}.answer-controls{position:fixed;left:0;right:0;bottom:0;height:62px;padding:8px 3vw;display:flex;align-items:center;gap:12px;background:white;border-top:1px solid var(--line)}.answer-controls button,.answer-controls a{font:inherit;font-weight:800;border:1px solid var(--line);border-radius:9px;padding:9px 14px;background:white;cursor:pointer;text-decoration:none}.answer-controls #next-answer{margin-left:auto;background:var(--green);color:white}@media(max-width:900px){.answer-card-pair{grid-template-columns:1fr}body.answer-page{height:auto;overflow:auto}.answer-toolbar{position:sticky;height:auto;min-height:56px;padding:10px 14px;flex-wrap:wrap}main.answer-stage-wrap{height:auto;padding:16px 12px 80px}.answer-stage{height:auto}.solution-card{overflow:visible}.answer-controls{position:sticky;bottom:0}}</style></head>
   <body class="answer-page"><header class="answer-toolbar"><a href="index.html#you-do">← Back to You Do</a><strong>LESSON ${number} · WORKED ANSWERS</strong><span class="answer-counter" id="answer-counter">Answer 1 of ${questions.length}</span></header>
   <main class="answer-stage-wrap">${sections}</main><div class="answer-controls"><button type="button" id="previous-answer" disabled>← Previous</button><a href="index.html#you-do">Return to lesson</a><button type="button" id="next-answer">Next answer →</button></div>
   <script>const stages=[...document.querySelectorAll('.answer-stage')],previous=document.getElementById('previous-answer'),next=document.getElementById('next-answer'),counter=document.getElementById('answer-counter');let current=0;function showAnswer(i){current=Math.max(0,Math.min(i,stages.length-1));stages.forEach((stage,k)=>stage.hidden=k!==current);previous.disabled=current===0;next.textContent=current===stages.length-1?'Return to lesson →':'Next answer →';counter.textContent='Answer '+(current+1)+' of '+stages.length}next.onclick=()=>current<stages.length-1?showAnswer(current+1):location.assign('index.html#you-do');previous.onclick=()=>showAnswer(current-1);document.addEventListener('keydown',e=>{if(e.key==='ArrowRight')next.click();if(e.key==='ArrowLeft')previous.click()});showAnswer(0);<\/script></body></html>`;
  document.open();document.write(html);document.close();
 }
 /* Year 10 You Do: live Paper 1 retrieval through genuine OCR ERL programming. */
 const interleaveY10={
  "045": {
    "paper1Ref": "1.2",
    "paper1Topic": "Image representation",
    "q": "Predict the uncompressed bitmap size in bits. Which details are essential for the algorithm?",
    "code": "width = 800\nheight = 600\ncolourDepth = 8\nbits = width * height * colourDepth\nprint(bits)",
    "p": [
      "Predict the printed number and identify input, process and output.",
      "Change colourDepth to 16 and recalculate.",
      "Explain why the image file name is irrelevant when calculating pixel data size."
    ],
    "a": "800 × 600 × 8 = 3,840,000 bits. At 16 bits per pixel: 7,680,000 bits. Width, height and colour depth matter; the filename does not affect the pixel-data calculation. File metadata may add extra bytes.",
    "paper1Point": "1.2.4"
  },
  "046": {
    "paper1Ref": "1.6",
    "paper1Topic": "Environmental impacts of technology",
    "q": "Break this environmental-impact calculation into inputs, processing and output.",
    "code": "retiredDevices = 12\nreused = 4\nrecycled = 3\nremaining = retiredDevices - reused - recycled\nprint(remaining)",
    "p": [
      "Predict how many retired devices remain unaccounted for.",
      "Change recycled to 5 and calculate again.",
      "Explain why reuse, repair and appropriate recycling can reduce electronic waste."
    ],
    "a": "Initially 12 − 4 − 3 = 5 devices remain. If recycled rises to 5, the remainder is 3. Reuse, repair and recycling may reduce waste and demand for new materials. This example treats reused and recycled groups as separate.",
    "paper1Point": "1.6.1"
  },
  "047": {
    "paper1Ref": "1.2",
    "paper1Topic": "Sound sampling",
    "q": "Identify input, process and output in this sound-data calculation.",
    "code": "sampleRate = 10\nduration = 4\nbitDepth = 8\nbits = sampleRate * duration * bitDepth\nprint(bits)",
    "p": [
      "Predict the number of bits for the uncompressed mono sound sample.",
      "Change duration to 5 seconds.",
      "Extend the code to print bytes, then explain what bit depth tells us about each sound sample."
    ],
    "a": "10 × 4 × 8 = 320 bits. At 5 seconds: 400 bits. To output bytes, add print(bits / 8); results are 40 bytes initially and 50 bytes after changing duration. This simplified formula assumes mono uncompressed audio.\nBit depth gives the number of bits used to store each digital sample.",
    "paper1Point": "1.2.4"
  },
  "048": {
    "paper1Ref": "1.1",
    "paper1Topic": "Fetch–execute cycle",
    "q": "Trace selection that identifies a stage of the fetch–decode–execute cycle.",
    "code": "stage = 2\nif stage == 1 then\n    print(\"Fetch\")\nelseif stage == 2 then\n    print(\"Decode\")\nelse\n    print(\"Execute\")\nendif",
    "p": [
      "Predict the output and sketch the decision.",
      "Change stage to 3 and predict again.",
      "State the job of the Control Unit and what happens during decode."
    ],
    "a": "At stage 2 the output is Decode; stage 3 prints Execute. The Control Unit coordinates CPU operations and decodes instructions to determine what must happen. The program labels stages; it does not simulate a real CPU.",
    "paper1Point": "1.1.1"
  },
  "049": {
    "paper1Ref": "1.3",
    "paper1Topic": "Star and mesh topologies",
    "q": "Trace a loop counting cables from four computers to a central switch in a star network.",
    "code": "computers = 4\nlinks = 0\nfor i = 1 to computers\n    links = links + 1\nnext i\nprint(links)",
    "p": [
      "Record links after every iteration.",
      "Change computers to 6 and predict the output.",
      "Describe one advantage and one disadvantage of a star topology compared with a mesh."
    ],
    "a": "The total increases 1, 2, 3, 4: output 4 links; with six computers output 6. In this simplified star network each computer has one connection to a central switch. A failed computer link affects only that computer, but failure of the central switch can stop the whole network; a mesh can offer alternative paths.",
    "paper1Point": "1.3.1"
  },
  "051": {
    "paper1Ref": "1.2",
    "paper1Topic": "Text-file size and characters",
    "q": "Use a sequence to calculate the bits needed for an uncompressed text file.",
    "code": "characters = 20\nbitsPerCharacter = 8\nbits = characters * bitsPerCharacter\nprint(bits)",
    "p": [
      "Predict the output and state the unit.",
      "Change characters to 40 and predict again.",
      "Add a statement that prints bytes and explain why the character encoding matters."
    ],
    "a": "20 × 8 = 160 bits or 20 bytes, ignoring metadata. At 40 characters: 320 bits or 40 bytes. Add print(bits / 8). Different character encodings may use different numbers of bits or bytes to represent characters.",
    "paper1Point": "1.2.3"
  },
  "052": {
    "paper1Ref": "1.2",
    "paper1Topic": "RAM and virtual memory",
    "q": "Trace a simplified memory shortfall calculation using assignment.",
    "code": "ramMB = 512\nneededMB = 700\nshortfallMB = neededMB - ramMB\nprint(shortfallMB)",
    "p": [
      "Predict the printed shortfall in MB.",
      "Change neededMB to 800.",
      "Explain how virtual memory uses secondary storage when RAM is insufficient and why this may be slower."
    ],
    "a": "The shortfall is 188 MB; at 800 MB required it is 288 MB. Virtual memory uses part of secondary storage when available RAM is insufficient, transferring data between RAM and secondary storage. Secondary storage is usually slower than RAM. This program calculates a shortfall, not actual virtual-memory activity.",
    "paper1Point": "1.2.1"
  },
  "053": {
    "paper1Ref": "1.2",
    "paper1Topic": "Hexadecimal number representation",
    "q": "Use casting and arithmetic to calculate a denary value, then express it in hexadecimal.",
    "code": "first = int(\"10\")\nsecond = 5\ntotal = first + second\nprint(total)",
    "p": [
      "Predict the denary output and its single hexadecimal digit.",
      "Change second to 6: give the new denary output and two-digit hexadecimal equivalent.",
      "State why two hexadecimal digits can represent one 8-bit binary number."
    ],
    "a": "10 + 5 = 15 denary = F hexadecimal. With second = 6: 16 denary = 10 hexadecimal. Each hexadecimal digit represents four bits, so two represent eight bits. The program uses denary arithmetic; students carry out the base conversion themselves.",
    "paper1Point": "1.2.4"
  },
  "054": {
    "paper1Ref": "1.2",
    "paper1Topic": "Unsigned 8-bit overflow",
    "q": "Use a Boolean condition to detect a total that exceeds the unsigned 8-bit range.",
    "code": "value = 250\nextra = 10\nif value + extra > 255 then\n    print(\"8-bit overflow\")\nelse\n    print(value + extra)\nendif",
    "p": [
      "Predict the output and calculate the denary sum.",
      "Change extra to 5 and predict again.",
      "Explain why an unsigned 8-bit value cannot represent 260."
    ],
    "a": "250 + 10 = 260, so the program prints 8-bit overflow. With extra = 5, it prints 255. Eight bits represent unsigned values from 0 to 255; 260 requires more than eight bits. This code detects overflow in a mathematical sum; it does not perform 8-bit arithmetic.",
    "paper1Point": "1.2.4"
  },
  "055": {
    "paper1Ref": "1.2",
    "paper1Topic": "Secondary storage capacity",
    "q": "Use an IF statement to test whether a file fits on a storage device.",
    "code": "fileSizeGB = 35\nfreeSpaceGB = 32\nif fileSizeGB <= freeSpaceGB then\n    print(\"Fits\")\nelse\n    print(\"Too large\")\nendif",
    "p": [
      "Predict the output.",
      "Change fileSizeGB to 30.",
      "Explain why capacity alone does not determine which storage device is best."
    ],
    "a": "35 > 32, so Too large. At 30 GB, Fits. Device selection also considers speed, reliability, durability, portability and cost.",
    "paper1Point": "1.2.2"
  },
  "056": {
    "paper1Ref": "1.3",
    "paper1Topic": "Client–server and peer-to-peer networks",
    "q": "Trace nested selection in a simplified client–server access check.",
    "code": "networkConnected = true\nserverOnline = false\nif networkConnected then\n    if serverOnline then\n        print(\"Use server\")\n    else\n        print(\"Server unavailable\")\n    endif\nelse\n    print(\"No connection\")\nendif",
    "p": [
      "Predict the printed output.",
      "Change serverOnline to true; then change networkConnected to false.",
      "Explain a difference between a client–server network and a peer-to-peer network."
    ],
    "a": "Initially Server unavailable. With serverOnline = true: Use server. When networkConnected = false: No connection. A client requests a service from a server; in peer-to-peer systems computers can share resources directly without a dedicated central server.",
    "paper1Point": "1.3.1"
  },
  "057": {
    "paper1Ref": "1.2",
    "paper1Topic": "Image colour depth",
    "q": "Use a FOR loop to calculate pixel-data sizes for several colour depths.",
    "code": "pixels = 1000\nfor depth = 1 to 3\n    print(pixels * depth)\nnext depth",
    "p": [
      "Predict all three outputs in bits.",
      "Change the upper loop bound to 4.",
      "Explain why increasing colour depth increases an uncompressed bitmap's data size."
    ],
    "a": "Outputs: 1000, 2000 and 3000 bits. Ending at 4 adds 4000 bits. Bitmap pixel data uses pixels × colour depth; each extra bit per pixel increases the total.",
    "paper1Point": "1.2.4"
  },
  "058": {
    "paper1Ref": "1.4",
    "paper1Topic": "Network security",
    "q": "Trace a WHILE loop counting failed login attempts in a simplified security log.",
    "code": "attempts = 0\nwhile attempts < 3\n    attempts = attempts + 1\n    print(attempts)\nendwhile",
    "p": [
      "Predict every printed value.",
      "Change the limit to 2.",
      "Explain why limiting unsuccessful login attempts can help defend against brute-force attacks."
    ],
    "a": "Outputs 1, 2, 3. Limit 2 outputs 1, 2. Repeated attempts can indicate a brute-force attack; rate limits or lockouts can help defend against it. The code only counts attempts.",
    "paper1Point": "1.4.1"
  },
  "059": {
    "paper1Ref": "1.1",
    "paper1Topic": "Clock speed and CPU performance",
    "q": "Trace a loop that counts an illustrative number of billions of CPU clock cycles.",
    "code": "clockGHz = 2\nseconds = 3\nbillionsOfCycles = 0\nfor i = 1 to seconds\n    billionsOfCycles = billionsOfCycles + clockGHz\nnext i\nprint(billionsOfCycles)",
    "p": [
      "Predict the output in billions of clock cycles.",
      "Change clockGHz to 3 and recalculate.",
      "Explain how cache size and core count can also affect performance; does one cycle always mean one instruction?"
    ],
    "a": "At 2 GHz for three seconds the estimate is 6 billion clock cycles; 3 GHz gives 9 billion. Cache can reduce time spent fetching frequently used data; multiple cores can support parallel processing. One clock cycle does not necessarily equal one instruction.",
    "paper1Point": "1.1.2"
  },
  "060": {
    "paper1Ref": "1.4",
    "paper1Topic": "Firewalls and network protection",
    "q": "Use a FOR loop and IF statement in a simplified firewall-rule model.",
    "code": "for request = 1 to 3\n    if request == 2 then\n        print(\"Blocked\")\n    else\n        print(\"Allowed\")\n    endif\nnext request",
    "p": [
      "Predict all three printed results.",
      "Change the blocked request from 2 to 3.",
      "Explain what a firewall helps prevent and why anti-malware software is still useful."
    ],
    "a": "The original outputs are Allowed, Blocked, Allowed. Blocking request 3 produces Allowed, Allowed, Blocked. Firewalls filter network traffic using configured rules; anti-malware helps detect or remove malicious software. This is a simplified rule demonstration, not a working firewall.",
    "paper1Point": "1.4.2"
  },
  "061": {
    "paper1Ref": "1.5",
    "paper1Topic": "Defragmentation utility",
    "q": "Trace a conditional suggesting a disk-maintenance utility for a fragmented HDD.",
    "code": "diskType = \"HDD\"\nfragmented = true\nif diskType == \"HDD\" AND fragmented then\n    print(\"Consider defragmentation\")\nelse\n    print(\"No defrag suggested\")\nendif",
    "p": [
      "Predict the output.",
      "Set fragmented to false; then set diskType to \"SSD\".",
      "Explain why defragmentation is useful for a magnetic HDD but not normally beneficial for an SSD."
    ],
    "a": "A fragmented HDD prints Consider defragmentation. A non-fragmented HDD and an SSD print No defrag suggested. Defragmentation reorganises scattered file data on an HDD to reduce head movement; SSDs have no moving read/write heads and generally should not be manually defragmented.",
    "paper1Point": "1.5.2"
  },
  "062": {
    "paper1Ref": "1.2",
    "paper1Topic": "Lossy and lossless compression",
    "q": "Calculate the storage saved by compressing a file, then use selection to check that it is smaller.",
    "code": "originalBytes = 1000\ncompressedBytes = 700\nsavedBytes = originalBytes - compressedBytes\nif compressedBytes < originalBytes then\n    print(savedBytes)\nelse\n    print(\"No saving\")\nendif",
    "p": [
      "Predict the output and convert the saving to a percentage of the original.",
      "Change compressedBytes to 900 and predict.",
      "Explain the difference between lossy and lossless compression."
    ],
    "a": "Initially 300 bytes saved, which is 300 ÷ 1000 × 100 = 30% of the original. With 900 compressed bytes, 100 bytes (10%) are saved. Lossless compression preserves all original information so the original can be reconstructed; lossy compression permanently removes some data.",
    "paper1Point": "1.2.5"
  },
  "063": {
    "paper1Ref": "1.3",
    "paper1Topic": "DNS and domain names",
    "q": "Predict which part of a web address the string operation prints.",
    "code": "domain = \"www.school.org\"\nprint(domain.substring(4,6))",
    "p": [
      "Predict the output using zero-based indexing.",
      "Change the operation to substring(0,3).",
      "Explain what DNS does with a domain name when a browser needs the site's IP address."
    ],
    "a": "substring(4,6) prints school; substring(0,3) prints www. DNS resolves domain names to IP addresses. This code manipulates a string; it does not itself perform a DNS lookup.",
    "paper1Point": "1.3.1"
  },
  "064": {
    "paper1Ref": "1.2",
    "paper1Topic": "ASCII and Unicode",
    "q": "Check the character code of B using a short string and Boolean condition.",
    "code": "letter = \"B\"\nif ASC(letter) == 66 then\n    print(\"Character code 66\")\nelse\n    print(\"Different code\")\nendif",
    "p": [
      "Predict the output; the code 66 is supplied, not something to memorise.",
      "Change letter to \"A\" and predict again.",
      "Explain why Unicode can represent a wider range of characters than ASCII."
    ],
    "a": "B has ASCII code 66, so Character code 66 is printed. A has code 65, so Different code is printed. ASCII uses a limited character set whereas Unicode supports a much larger range of writing systems and symbols. OCR does not require memorising character codes.",
    "paper1Point": "1.2.4"
  },
  "065": {
    "paper1Ref": "1.1",
    "paper1Topic": "CPU registers",
    "q": "Use a one-dimensional array to retrieve the name of a CPU register.",
    "code": "array registers = [\"MAR\",\"MDR\",\"PC\",\"ACC\"]\nprint(registers[2])",
    "p": [
      "Predict the output using zero-based indexes.",
      "Change the index to 3.",
      "Explain what PC and ACC store in the CPU."
    ],
    "a": "Index 2 gives PC; index 3 gives ACC. The Program Counter stores the address of the next instruction; the accumulator stores results of calculations.",
    "paper1Point": "1.1.1"
  },
  "066": {
    "paper1Ref": "1.3",
    "paper1Topic": "Network hardware",
    "q": "Traverse an array containing four pieces of network hardware.",
    "code": "array hardware = [\"NIC\",\"Switch\",\"Router\",\"WAP\"]\nfor i = 0 to 3\n    print(hardware[i])\nnext i",
    "p": [
      "Predict the four outputs in order.",
      "Change the loop start to 1 and predict again.",
      "State the jobs of a switch, a router and a wireless access point."
    ],
    "a": "Outputs NIC, Switch, Router, WAP. Starting at index 1 outputs Switch, Router, WAP. A switch connects devices and forwards data within a LAN; a router connects networks and forwards packets between them; a wireless access point connects wireless devices to a network.",
    "paper1Point": "1.3.1"
  },
  "067": {
    "paper1Ref": "1.1",
    "paper1Topic": "Embedded-system characteristics",
    "q": "Access a sensor reading from a two-dimensional array in a device controller.",
    "code": "array readings[2,3]\nreadings[0,0] = 21\nreadings[1,2] = 25\nprint(readings[1,2])",
    "p": [
      "Predict the output.",
      "Change the print statement to readings[0,0].",
      "Name one embedded-system example and give two typical characteristics."
    ],
    "a": "At [1,2], the output is 25; at [0,0], it is 21. An embedded system is built into another device to carry out a dedicated function, such as a washing-machine controller. It may have a limited user interface and be designed for low power or reliable real-time response.",
    "paper1Point": "1.1.3"
  },
  "068": {
    "paper1Ref": "1.3",
    "paper1Topic": "LANs and IP addresses",
    "q": "Trace three related fields describing a device on a local network.",
    "code": "deviceName = \"OfficePC\"\nipAddress = \"192.0.2.5\"\nnetworkType = \"LAN\"\nprint(deviceName)\nprint(networkType)",
    "p": [
      "Predict the two outputs.",
      "Change networkType to \"WAN\" and predict the second output.",
      "Explain why these related fields could form a record, and state one difference between a LAN and a WAN."
    ],
    "a": "Outputs OfficePC and LAN; after the change, OfficePC and WAN. A record could group name, IP address and network type under one item. A LAN normally covers a limited geographic area, often one site.\nA LAN covers a limited local area, such as a school site; a WAN spans a larger geographic area and can connect multiple LANs.",
    "paper1Point": "1.3.1"
  },
  "069": {
    "paper1Ref": "1.2",
    "paper1Topic": "RAM and ROM",
    "q": "Trace a function that returns whether one named memory type is volatile.",
    "code": "function isVolatile(kind)\n    if kind == \"RAM\" then\n        return true\n    else\n        return false\n    endif\nendfunction\nprint(isVolatile(\"ROM\"))",
    "p": [
      "Predict the Boolean output.",
      "Call isVolatile(\"RAM\") instead.",
      "Explain what RAM and ROM are normally used for and which retains its contents without power."
    ],
    "a": "ROM returns false; RAM returns true. RAM is volatile working memory for running programs and loses its contents when power is removed; ROM is non-volatile and stores instructions needed to start the computer. The function models only these two named types.",
    "paper1Point": "1.2.1"
  },
  "070": {
    "paper1Ref": "1.5",
    "paper1Topic": "Operating system device management",
    "q": "Trace a procedure that displays the name of a connected peripheral.",
    "code": "procedure showDevice(device)\n    print(\"Connected: \" + device)\nendprocedure\nshowDevice(\"Printer\")",
    "p": [
      "Predict the exact output.",
      "Change the argument to \"Scanner\".",
      "Add a second call for \"Keyboard\" and recall what a device driver enables the OS to do."
    ],
    "a": "Initially Connected: Printer. Scanner changes the output to Connected: Scanner. An additional call prints Connected: Keyboard. A device driver enables the operating system to communicate with and control a peripheral.",
    "paper1Point": "1.5.1"
  },
  "071": {
    "paper1Ref": "1.3",
    "paper1Topic": "Cloud storage",
    "q": "Trace a function that calculates free space in a remote cloud-storage quota.",
    "code": "function spaceLeft(quotaMB,usedMB)\n    return quotaMB - usedMB\nendfunction\nprint(spaceLeft(500,180))",
    "p": [
      "Predict the free storage in MB.",
      "Change usedMB to 350.",
      "Explain one advantage and one disadvantage of cloud storage compared with a local device."
    ],
    "a": "500 − 180 = 320 MB free; changing usedMB to 350 gives 150 MB. Cloud storage offers remote access and managed infrastructure, but may depend on connectivity and the provider's availability or terms. The calculation is a simplified capacity model.",
    "paper1Point": "1.3.1"
  },
  "072": {
    "paper1Ref": "1.5",
    "paper1Topic": "Operating system file management",
    "q": "Predict the output of a file-writing program and explain the OS connection.",
    "code": "myFile = open(\"revision.txt\")\nmyFile.writeLine(\"RAM is volatile\")\nmyFile.close()\nprint(\"Saved\")",
    "p": [
      "Predict what appears on screen.",
      "Change the line written to \"ROM is non-volatile\".",
      "Add another writeLine before close, and state one operating-system file-management function used here."
    ],
    "a": "The console prints Saved. The file receives RAM is volatile initially or ROM is non-volatile after the edit. Adding another writeLine adds a further line to the file. File management is an operating system function; this is a simplified teaching example.\nThe operating system manages file creation, naming, saving, organisation and access; writing to a named file uses file-management services.",
    "paper1Point": "1.5.1"
  },
  "073": {
    "paper1Ref": "1.6",
    "paper1Topic": "Data Protection Act 2018 and data minimisation",
    "q": "Trace a program that constructs, but does not execute, an SQL query selecting personal data.",
    "code": "query = \"SELECT Email FROM Pupils WHERE Year = 10\"\nprint(query)",
    "p": [
      "Predict the exact printed SQL string.",
      "Change Email to Name, keeping valid SELECT, FROM and WHERE syntax.",
      "Explain how data minimisation relates to the Data Protection Act 2018 and why the query should request only needed fields."
    ],
    "a": "The program prints the string SELECT Email FROM Pupils WHERE Year = 10; it does not access a database. Replacing Email with Name changes the requested column. Personal data should be processed for legitimate purposes and limited to what is necessary; data minimisation is a core protection principle.",
    "paper1Point": "1.6.1"
  },
  "074": {
    "paper1Ref": "1.4",
    "paper1Topic": "Phishing and authentication",
    "q": "Generate a simplified random one-time code, then consider its security limitations.",
    "code": "code = random(100,999)\nprint(code)",
    "p": [
      "State the smallest and largest possible outputs.",
      "Change the range to four-digit numbers, from 1000 to 9999.",
      "Explain how phishing might still trick someone into revealing a code, and why real systems need additional safeguards."
    ],
    "a": "The initial random integer can be 100–999 inclusive. The new range is 1000–9999. Phishing manipulates users into disclosing information, so making a code harder to guess does not stop someone from giving it away. Real systems need securely generated short-lived codes and protections against repeated guesses.",
    "paper1Point": "1.4.1 / 1.4.2"
  },
  "075": {
    "paper1Ref": "1.3",
    "paper1Topic": "IPv4 octet validation",
    "q": "Test a numerical rule that one IPv4 octet must be between 0 and 255.",
    "code": "octet = 256\nif octet >= 0 AND octet <= 255 then\n    print(\"Valid range\")\nelse\n    print(\"Invalid range\")\nendif",
    "p": [
      "Predict the output.",
      "Change octet to 255.",
      "Test -1 and 0 and identify which boundary values are accepted."
    ],
    "a": "256 produces Invalid range. 255 and 0 produce Valid range, while -1 produces Invalid range. This tests only one octet; a full IPv4 address needs exactly four valid octets.",
    "paper1Point": "1.3.2"
  },
  "076": {
    "paper1Ref": "1.6",
    "paper1Topic": "Computer Misuse Act 1990",
    "q": "Inspect a maintainable access-control program with descriptive names and a clear comment.",
    "code": "// Only allow authorised users to open the file\nuserAuthorised = false\nif userAuthorised then\n    print(\"Open file\")\nelse\n    print(\"Access denied\")\nendif",
    "p": [
      "Predict the printed output.",
      "Change userAuthorised to true, then rename the variable consistently.",
      "Explain what the Computer Misuse Act 1990 prohibits and why clear naming helps maintainability."
    ],
    "a": "Initially Access denied; if the variable becomes true the output is Open file. Renaming consistently leaves the behaviour unchanged. The Computer Misuse Act prohibits forms of unauthorised access and other computer misuse. Clear variable names help programmers understand and maintain code.",
    "paper1Point": "1.6.1"
  },
  "077": {
    "paper1Ref": "1.3",
    "paper1Topic": "IPv4 addresses and MAC addresses",
    "q": "Test normal, boundary and invalid values for one IPv4 octet.",
    "code": "octet = 255\nif octet >= 0 AND octet <= 255 then\n    print(\"Accepted\")\nelse\n    print(\"Rejected\")\nendif",
    "p": [
      "Predict the output for 255.",
      "Test -1, 0, 1, 128, 254, 255 and 256; record expected results.",
      "Explain why a valid octet does not by itself validate a full IPv4 address, and state what a MAC address identifies."
    ],
    "a": "255 is Accepted. -1 and 256 are Rejected; 0, 1, 128, 254 and 255 are Accepted. A full IPv4 address has four octets, so checking one is not enough. A MAC address identifies a network interface for local network communication.",
    "paper1Point": "1.3.2"
  },
  "078": {
    "paper1Ref": "1.6",
    "paper1Topic": "Software licences and copyright law",
    "q": "Trace a simple per-device software licence check using selection.",
    "code": "licensedDevices = 5\ninstalledDevices = 8\nif installedDevices >= 0 AND installedDevices <= licensedDevices then\n    print(\"Within licence\")\nelse\n    print(\"Check installations\")\nendif",
    "p": [
      "Predict the output.",
      "Test installedDevices = 3 and then -1.",
      "Name the Copyright, Designs and Patents Act 1988 and explain why a licence controls permitted software use."
    ],
    "a": "At 8 installations with a hypothetical limit of 5, output is Check installations. 3 prints Within licence; -1 is rejected. The Copyright, Designs and Patents Act 1988 protects creative works including software from unauthorised copying. Software licence terms set permitted uses; different licences impose different conditions.",
    "paper1Point": "1.6.1"
  },
  "079": {
    "paper1Ref": "1.3",
    "paper1Topic": "Network transfer rates",
    "q": "Check whether the algorithm estimates transfer time correctly.",
    "code": "sizeMB = 120\nrateMBPerSecond = 10\nseconds = sizeMB * rateMBPerSecond\nprint(seconds)",
    "p": [
      "Predict the incorrect output.",
      "Correct the logic error in the formula.",
      "Change sizeMB to 50, predict the corrected result, and name a factor that can reduce real network performance."
    ],
    "a": "The incorrect output is 1200. Transfer time at constant rate should be size ÷ rate: 120 ÷ 10 = 12 seconds. At 50 MB: 5 seconds. MB/s means megabytes per second; the simplified estimate ignores overhead and network variability.\nReal transfer rates may be reduced by limited bandwidth, network congestion or many devices sharing the connection.",
    "paper1Point": "1.3.1"
  },
  "080": {
    "paper1Ref": "1.5",
    "paper1Topic": "Operating systems and multitasking",
    "q": "Use a trace table to model an operating system allocating RAM to three applications.",
    "code": "freeMB = 400\nfor application = 1 to 3\n    freeMB = freeMB - 50\nnext application\nprint(freeMB)",
    "p": [
      "Record freeMB after each iteration.",
      "Predict the output, then change the allocation per application to 100 MB.",
      "Explain how an operating system manages memory so several applications can run at once."
    ],
    "a": "The original remaining values are 350, 300 and 250 MB; output 250. With 100 MB per application, output is 100 MB. The OS allocates memory to running applications and manages system resources to support multitasking. This calculation is a simplified model.",
    "paper1Point": "1.5.1"
  },
  "081": {
    "paper1Ref": "1.2",
    "paper1Topic": "Binary addition and overflow",
    "q": "Identify and correct a logic error in an addition calculation.",
    "code": "first = 250\nsecond = 10\ntotal = first - second\nprint(total)",
    "p": [
      "Predict the incorrect output.",
      "Correct the operator and predict the new total.",
      "Explain why the correct total causes overflow if stored as an unsigned 8-bit number."
    ],
    "a": "The incorrect output is 240. Correcting subtraction to addition produces 260. Eight unsigned bits can represent values only from 0 to 255; storing 260 would require more than eight bits. The code uses ordinary mathematical integers rather than an 8-bit register.",
    "paper1Point": "1.2.4"
  },
  "082": {
    "paper1Ref": "1.1",
    "paper1Topic": "CPU registers",
    "q": "Trace linear search through a list of CPU register names.",
    "code": "array registers = [\"MAR\",\"MDR\",\"PC\",\"ACC\"]\ntarget = \"PC\"\nfound = -1\nfor i = 0 to 3\n    if registers[i] == target AND found == -1 then\n        found = i\n    endif\nnext i\nprint(found)",
    "p": [
      "Predict the index reported.",
      "Change target to \"ACC\" and predict again.",
      "State the purpose of the PC and ACC registers."
    ],
    "a": "Searching PC finds index 2; ACC finds index 3. PC stores the address of the next instruction; ACC stores results of calculations. The array need not be sorted for linear search.",
    "paper1Point": "1.1.1"
  },
  "083": {
    "paper1Ref": "1.2",
    "paper1Topic": "Binary place values",
    "q": "Use binary search to locate a value in a sorted list of binary place values.",
    "code": "array values = [1,2,4,8,16,32,64,128]\ntarget = 32\nlow = 0\nhigh = 7\nfound = -1\nwhile low <= high AND found == -1\n    mid = (low + high) DIV 2\n    if values[mid] == target then\n        found = mid\n    elseif values[mid] < target then\n        low = mid + 1\n    else\n        high = mid - 1\n    endif\nendwhile\nprint(found)",
    "p": [
      "Predict the index printed.",
      "Change target to 128.",
      "Explain why both the list ordering and these place values matter."
    ],
    "a": "Target 32 is at zero-based index 5; target 128 is at index 7. The list is sorted, a prerequisite for binary search. The numbers 1,2,4,8,16,32,64,128 are powers of two used as binary place values.",
    "paper1Point": "1.2.4"
  },
  "084": {
    "paper1Ref": "1.3",
    "paper1Topic": "Star and mesh network topologies",
    "q": "Trace one bubble-sort pass over illustrative numbers of network links.",
    "code": "array links = [6,2,4]\nfor i = 0 to 1\n    if links[i] > links[i+1] then\n        temp = links[i]\n        links[i] = links[i+1]\n        links[i+1] = temp\n    endif\nnext i\nprint(links[0])\nprint(links[1])\nprint(links[2])",
    "p": [
      "Predict all three numbers after one pass.",
      "Change the starting list to [3,1,5] and trace one pass.",
      "Compare the fault tolerance and wiring requirements of star and mesh networks."
    ],
    "a": "The original pass gives [2,4,6]. For [3,1,5], one pass gives [1,3,5]. Mesh networks can offer alternative paths if links fail but typically require more connections; star networks are easier to manage but depend on the central device. These sample numbers are illustrative, not a topology calculation.",
    "paper1Point": "1.3.1"
  },
  "085": {
    "paper1Ref": "1.3",
    "paper1Topic": "Network latency",
    "q": "Trace an insertion-sort step ordering example network latencies (milliseconds).",
    "code": "array latencyMs = [40,10,20]\nkey = latencyMs[1]\nlatencyMs[1] = latencyMs[0]\nlatencyMs[0] = key\nprint(latencyMs[0])\nprint(latencyMs[1])",
    "p": [
      "Predict the two outputs.",
      "Change the starting list to [60,25,50] and trace the same step.",
      "On paper finish inserting the third value and explain whether a lower latency is generally preferable."
    ],
    "a": "Original outputs are 10 and 40; finish the ordering as [10,20,40] ms. Changed list prints 25 and 60; finish [25,50,60] ms. Lower latency generally helps time-sensitive network interactions. This snippet models only the first insertion.",
    "paper1Point": "1.3.1"
  },
  "086": {
    "paper1Ref": "1.1",
    "paper1Topic": "CPU cache",
    "q": "Predict the first number selected while merging two sorted lists of example CPU cache sizes in MB.",
    "code": "array left = [4,8]\narray right = [2,6]\nif left[0] < right[0] then\n    print(left[0])\nelse\n    print(right[0])\nendif",
    "p": [
      "Predict the first value printed.",
      "Change right[0] to 5 and predict again.",
      "Give the merged order of the original lists and explain why CPUs use cache."
    ],
    "a": "Initially 2 prints first. If right[0] becomes 5, the first printed value is 4. Original merged order: [2,4,6,8]. CPU cache stores frequently used data and instructions near the CPU, reducing access time; cache size alone does not determine overall speed.",
    "paper1Point": "1.1.1"
  },
  "087": {
    "paper1Ref": "1.3",
    "paper1Topic": "Email and web protocols",
    "q": "Trace linear search through a sorted array of network protocol names.",
    "code": "array protocols = [\"FTP\",\"HTTP\",\"HTTPS\",\"IMAP\",\"SMTP\"]\nfound = -1\nfor i = 0 to 4\n    if protocols[i] == \"SMTP\" AND found == -1 then\n        found = i\n    endif\nnext i\nprint(found)",
    "p": [
      "Predict the zero-based index.",
      "Change the search target to \"IMAP\".",
      "Explain the roles of SMTP, IMAP and POP when sending or receiving email."
    ],
    "a": "SMTP is found at index 4; IMAP at index 3. SMTP sends email, while IMAP and POP are used to retrieve received email; IMAP commonly keeps mail synchronised on the server, whereas POP traditionally downloads messages. This code is linear search and does not implement a network protocol.",
    "paper1Point": "1.3.2"
  },
  "088": {
    "paper1Ref": "1.5",
    "paper1Topic": "Encryption utility software",
    "q": "Apply Boolean logic to a simplified encrypted-file access rule.",
    "code": "encrypted = true\nhasKey = false\nif encrypted AND hasKey then\n    print(\"Can decrypt\")\nelse\n    print(\"Cannot decrypt\")\nendif",
    "p": [
      "Predict the output.",
      "Set hasKey to true; then replace AND with OR and predict.",
      "Explain why encryption utilities protect stored data and why this Boolean condition is only a teaching model."
    ],
    "a": "Initially Cannot decrypt. With hasKey = true, Can decrypt. Using OR would print Can decrypt when only encrypted is true, which would not be a meaningful security check. Encryption changes readable data into ciphertext so it cannot be understood without the appropriate key; real encryption is not performed by this code.",
    "paper1Point": "1.5.2"
  },
  "089": {
    "paper1Ref": "1.4",
    "paper1Topic": "Authentication and authorisation",
    "q": "Use nested loops to generate a simple two-input access-control truth table.",
    "code": "for A = 0 to 1\n    for B = 0 to 1\n        if A == 1 AND B == 1 then\n            print(1)\n        else\n            print(0)\n        endif\n    next B\nnext A",
    "p": [
      "Predict the four outputs in order.",
      "Replace AND with OR and predict the outputs.",
      "Explain what A=authenticated and B=authorised mean for allowing access."
    ],
    "a": "With AND: 0, 0, 0, 1 for pairs (0,0),(0,1),(1,0),(1,1). With OR: 0, 1, 1, 1. Authentication checks identity; authorisation checks permission. Both should hold in this simplified rule.",
    "paper1Point": "1.4.2"
  },
  "090": {
    "paper1Ref": "1.4",
    "paper1Topic": "Denial-of-service attacks and SQL injection",
    "q": "Evaluate a simple Boolean alert based on unusually heavy traffic or suspicious input.",
    "code": "requestsPerSecond = 5000\nsuspiciousInput = false\nalert = requestsPerSecond > 1000 OR suspiciousInput\nif alert then\n    print(\"Investigate\")\nelse\n    print(\"No alert\")\nendif",
    "p": [
      "Predict the output.",
      "Change requestsPerSecond to 500 and keep suspiciousInput false.",
      "Explain how a denial-of-service attack differs from an SQL injection attack."
    ],
    "a": "The initial output is Investigate. With 500 requests per second and no flagged input, output is No alert. Denial-of-service tries to disrupt a service by overwhelming it with traffic or requests; SQL injection exploits poorly handled input to interfere with database queries. This flag-based example neither detects nor performs either attack.",
    "paper1Point": "1.4.1"
  },
  "091": {
    "paper1Ref": "1.1",
    "paper1Topic": "ALU and Control Unit",
    "q": "Trace a simple high-level arithmetic program and relate it to CPU components.",
    "code": "first = 8\nsecond = 4\ntotal = first + second\nprint(total)",
    "p": [
      "Predict the output.",
      "Change second to 7 and predict again.",
      "State the role of the ALU and the Control Unit when executing machine instructions."
    ],
    "a": "Originally output is 12; after changing second to 7 it is 15. The ALU carries out arithmetic and logical operations; the Control Unit coordinates and controls CPU operations, including instruction decoding. High-level code is translated before the processor executes it.",
    "paper1Point": "1.1.1"
  },
  "092": {
    "paper1Ref": "1.5",
    "paper1Topic": "Compression utility software",
    "q": "Trace a program calculating how much storage a compression utility could save.",
    "code": "originalKB = 100\ncompressedKB = 70\nsavedKB = originalKB - compressedKB\nprint(savedKB)",
    "p": [
      "Predict the storage saved in KB.",
      "Change compressedKB to 60.",
      "Explain how compression utility software differs from a compiler or interpreter."
    ],
    "a": "Initially 30 KB is saved; after changing compressedKB to 60, 40 KB is saved. Compression utility software reduces file storage requirements; compilers and interpreters translate or execute source code. This program calculates savings but does not compress a file.",
    "paper1Point": "1.5.2"
  },
  "093": {
    "paper1Ref": "1.2",
    "paper1Topic": "Logical binary shifts",
    "q": "Use the IDE to debug an incorrect calculation intended to model a two-place logical left shift.",
    "code": "value = 8\nplaces = 2\nresult = value * places\nprint(result)",
    "p": [
      "Predict the incorrect output.",
      "Correct the expression for a two-place left shift without 8-bit overflow.",
      "Change value to 10; predict and run the corrected output."
    ],
    "a": "Incorrect result: 8 × 2 = 16. A logical left shift by two places multiplies a non-overflowing unsigned value by 2² = 4. Correct expression: result = value * 4, giving 32 for value 8 and 40 for value 10. The code models the arithmetic effect; it does not perform a bitwise shift instruction.",
    "paper1Point": "1.2.4"
  },
  "095": {
    "paper1Ref": "1.6",
    "paper1Topic": "Digital inclusion and social impacts",
    "q": "Trace a choice in a hypothetical online-only school service.",
    "code": "needsInternet = true\nhasInternet = false\nif needsInternet AND hasInternet then\n    print(\"Can participate online\")\nelse\n    print(\"Offer another route\")\nendif",
    "p": [
      "Predict the output.",
      "Change hasInternet to true.",
      "Explain one social or cultural disadvantage of online-only access and suggest a reasonable alternative."
    ],
    "a": "The initial output is Offer another route; with internet access it becomes Can participate online. Online-only provision may exclude households without reliable connectivity or digital skills. A paper, telephone or in-person option can improve access. This program illustrates a decision, not a full assessment of social impacts.",
    "paper1Point": "1.6.1"
  }
};

 // J277-only Code First master: one task, with a model answer on the existing answers page.
 // Any lesson not in the bank is a reserved exception and retains its current content.
 async function applyCodeFirstMaster(lesson,number){
   try{
     const response=await fetch("../code-first-master-20261021.json?v=20261202-code-pair1");
     if(!response.ok)throw Error("Code First bank unavailable");
     const entry=(await response.json()).lessons[String(number)];
     if(!entry)return;
     const paper=String(lesson.s||"").startsWith("2.")?String(entry.paper1||"").match(/^(1\.\d+(?:\.\d+)?)(?:\s+(.+))?$/):null;
     lesson.k={...lesson.k,q:entry.task,code:entry.starter,p:[],a:"MODEL "+entry.language+"\n"+entry.model+"\n\nEXPECTED RESULT\n"+entry.expected};
     if(Array.isArray(entry.paired_tasks)&&entry.paired_tasks.length===2)lesson.k.pairedTasks=entry.paired_tasks;
     if(paper){lesson.k.paper1Ref=paper[1];lesson.k.paper1Topic=paper[2]||"";}
     else{delete lesson.k.paper1Ref;delete lesson.k.paper1Topic;}
   }catch(error){console.error("J277 Code First: bank could not load; original task retained.",error);}
 }
 // Read one already-live, independently authored exam question from an
 // earlier non-assessment lesson when there is no stored priorExam.
 // This is a retrieval question, NOT a newly authored RHS bank override.
 async function rhsPreviousExamSource(number,lesson){
   if(lesson.priorExam&&lesson.priorExam.q&&lesson.priorExam.a)return null;
   const protectedIds=new Set(["018","035","036","050","078","079","094","095","113","120","121","143","144","156","157"]);
   const current=Number(number);
   const own=new Set((lesson.e||[]).map(pair=>String(pair[0]||"").trim().toLowerCase()));
   const candidates=[];
   for(let n=current-1;n>=19&&current-n<=5;n--){
     const id=String(n).padStart(3,"0");
     if(!protectedIds.has(id))candidates.push({id,path:"../autumn2-"+id+".json"});
   }
   if(current===19)candidates.push({id:"017",path:"../autumn1-014-018.json"});
   for(const candidate of candidates){
     try{
       const response=await fetch(candidate.path+"?v=20261122-original-retrieval1",{cache:"no-store"});
       if(!response.ok)continue;
       const prev=(await response.json())[candidate.id];
       if(!prev||prev.isAssessment||!Array.isArray(prev.e))continue;
       for(const pair of prev.e.slice().reverse()){
         if(Array.isArray(pair)&&pair.length===2&&typeof pair[0]==="string"&&
            typeof pair[1]==="string"&&pair[0].trim()&&pair[1].trim()&&
            !own.has(pair[0].trim().toLowerCase())){
           return {q:pair[0],a:pair[1],from:candidate.id};
         }
       }
     }catch(e){console.warn("RHS J277 prior-question lookup failed",candidate.id);}
   }
   return null;
 }
 // Only detailed I Do models need the expanded Year 11 renderer. If the browser
 // retained the old asset, reload it before generating the lesson HTML.
 function supportsDetailedIdo(spec){
   const draw=window.J277Y11Diagram;
   if(["defrag","mixed-revision"].includes(spec?.idoDetailedExtended))return draw?.idoRevisionVersion===1;
   if(spec?.idoDetailedExtended)return draw?.idoExtendedVersion===1;
   if(spec?.idoTwoArrays===true)return draw?.idoTwoArraysVersion===1;
   if(spec?.idoBitSteps===true||Array.isArray(spec?.idoSnapshots))return draw?.idoDetailedVersion===1;
   return true;
 }
 async function ensureDetailedIdoRenderer(lesson){
   const spec=lesson?.idoVisual;
   if(supportsDetailedIdo(spec))return;
   await new Promise(resolve=>{
     const script=document.createElement("script");
     script.src=(spec.idoDetailedExtended?"../year11-extended-diagrams.js?v=20261128-ido-final3":"../year11-diagrams.js?v=20261128-ido-insertion4")+"&retry="+Date.now();
     script.onload=resolve;script.onerror=resolve;
     document.head.appendChild(script);
   });
 }
 function load(number,mode,dataVersion="20261025-exit-why-057"){
  const n=Number(number),from=String(number);
  fetch("../autumn2-"+from+".json?v="+encodeURIComponent(dataVersion),{cache:"no-store"}).then(r=>{if(!r.ok)throw Error("Cannot load lesson data");return r.json()}).then(async all=>{
   let data=all[String(number)],centralSkillAnswer=null,centralCoreConnected=false,centralSeparateGuidedConnected=false;if(!data)throw Error("Missing lesson "+number);
   // Match central core against the original owner before the retrieval
   // bank appends its independently authored supplementary teaching stages.
   if(new URLSearchParams(location.search).get("central-core")==="1"&&!(["032","155"].includes(String(number))&&new URLSearchParams(location.search).get("central-delivery")==="1")){
     const bulk=await import("/data/database/central-j277-bulk-core.mjs");
     const result=await bulk.loadRegisteredCore(String(number),data,fetch);
     data=result.data;
     centralCoreConnected=result.connected;
   }
   await applyJ277Retrieval(data,number);
   if(new URLSearchParams(location.search).get("central-examples")==="1"&&!(["032","155"].includes(String(number))&&new URLSearchParams(location.search).get("central-delivery")==="1")){
     const bulk=await import("/data/database/central-j277-bulk-examples.mjs");
     data=(await bulk.loadRegisteredExamples(String(number),data,fetch)).data;
   }
   if(new URLSearchParams(location.search).get("central-specialist-examples")==="1"){
     const specialist=await import("/data/database/central-j277-specialist-examples.mjs");
     const result=await specialist.loadSpecialistExamples(String(number),data,fetch);
     data=result.data;centralSkillAnswer=result.skillAnswer;
   }
   if(new URLSearchParams(location.search).get("central-separate-guided")==="1"){
     const guided=await import("/data/database/central-j277-separate-guided.mjs");
     const result=await guided.loadSeparateGuided(String(number),data,fetch);
     data=result.data;
     centralSeparateGuidedConnected=result.connected;
   }
   if(new URLSearchParams(location.search).get("central-final-code")==="1"){
     const finalCode=await import("/data/database/central-j277-final-code.mjs");
     data=await finalCode.loadFinalCode(String(number),data,fetch);
   }
   if(new URLSearchParams(location.search).get("central-expanded-code")==="1"){
     const expanded=await import("/data/database/central-j277-expanded-code.mjs");
     data=await expanded.loadExpandedCode(String(number),data,fetch);
   }
   if(String(number)==="032"&&new URLSearchParams(location.search).get("central-delivery")==="1"){
     const central=await import("/data/database/shared-curriculum-read-model.mjs");
     const adapter=await import("/data/database/central-l032-core.mjs");
     const sources=Object.fromEntries(await Promise.all([...Object.keys(central.curriculumFields),"i_do"].map(async name=>{
       const response=await fetch("/data/database/"+name+".csv",{cache:"no-store"});
       if(!response.ok)throw Error("Shared curriculum unavailable "+name);
       return [name,await response.text()];
     })));
     data=adapter.applyL032Core(data,adapter.resolveL032Core(sources,data));
   }
   if(String(number)==="155"&&new URLSearchParams(location.search).get("central-delivery")==="1"){
     const central=await import("/data/database/shared-curriculum-read-model.mjs");
     const sources=Object.fromEntries(await Promise.all(Object.keys(central.pilotCurriculumFields).map(async name=>{
       const response=await fetch("/data/database/"+name+".csv",{cache:"no-store"});
       if(!response.ok)throw Error("Shared curriculum unavailable "+name);
       return [name,await response.text()];
     })));
     const delivery=central.resolvePilotDelivery(sources);
     data=central.applyPilotClassroom(data,delivery);
     const visual=await import("/data/database/central-visual-read-model.mjs");
     const [inventoryResponse,placementResponse]=await Promise.all([
       fetch("/data/database/visual_assets.csv",{cache:"no-store"}),
       fetch("/data/database/visual-placement-pilot.json",{cache:"no-store"})
     ]);
     if(!inventoryResponse.ok||!placementResponse.ok)throw Error("Shared visual relationships unavailable");
     const model=visual.resolvePilotVisuals({inventory:await inventoryResponse.text(),placements:await placementResponse.json(),owner:all,retrieval:delivery.selected.retrieval[3]});
     data=visual.applyPilotVisuals(data,model);
     const runtime=model.runtime[0],q=data.doNowItems[3];
     if(q.question_id!==runtime.question_id||q.question!==runtime.question||JSON.stringify(q.centralWorked.steps)!==JSON.stringify(runtime.worked.steps)||q.centralWorked.final!==runtime.worked.final.value||q.centralWorked.note!==runtime.worked.final.note||q.centralWorked.finalLabel!==runtime.worked.final.label||data.refs[3]!==runtime.sourceRefs.join(", "))throw Error("Central runtime visual mismatch");
   }

   if(!Array.isArray(data.r)||data.r.length!==4||!Array.isArray(data.v)||data.v.length<3||!Array.isArray(data.e)||data.e.length<(data.isAssessment?1:3))throw Error("Incomplete lesson "+number);
   if(interleaveY10[String(number)] && !data.isAssessment) data.k={...data.k,...interleaveY10[String(number)]};
   await applyCodeFirstMaster(data,number);
   if(mode==="answers")renderAnswers(number,data);
   else {
     await ensureDetailedIdoRenderer(data);
     renderLesson(number,data,await rhsPreviousExamSource(number,data),centralSkillAnswer);
     // renderLesson replaces the whole document. Mark the actual rendered
     // document, not the temporary loader HTML that it discards.
     if(centralCoreConnected)document.documentElement.dataset.centralCore="true";
     if(centralSeparateGuidedConnected)document.documentElement.dataset.centralSeparateGuided="true";
   }
  }).catch(e=>{document.body.innerHTML='<p style="padding:24px;font:700 18px Arial,sans-serif">Lesson could not load: '+escape(e.message)+'</p>';});
 }
 window.J277Autumn2={render:load,renderErlPanel:newLearningErlPanel};
})();
