(function buildAutumn1Module(){
 "use strict";
 const PMT={
  qp12:"https://pmt.physicsandmathstutor.com/download/Computer-Science/GCSE/Topic-Qs/OCR/1-Computer-systems/Set-A/1.2%20Memory%20and%20Storage%20QP.pdf",
  ms12:"https://pmt.physicsandmathstutor.com/download/Computer-Science/GCSE/Topic-Qs/OCR/1-Computer-systems/Set-A/1.2%20Memory%20and%20Storage%20MS.pdf",
  qp11:"https://pmt.physicsandmathstutor.com/download/Computer-Science/GCSE/Topic-Qs/OCR/1-Computer-systems/Set-A/1.1%20Systems%20Architecture%20QP.pdf",
  ms11:"https://pmt.physicsandmathstutor.com/download/Computer-Science/GCSE/Topic-Qs/OCR/1-Computer-systems/Set-A/1.1%20Systems%20Architecture%20MS.pdf"
 };
 const escape=s=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
 function svgScene(label,contents){
  return `<figure class="a1-scene rhsc-classroom-diagram" data-classroom-zoom tabindex="0" role="button" aria-label="Enlarge learning diagram: ${escape(label)}"><svg viewBox="0 0 560 232" role="img" aria-label="${escape(label)}" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="3" width="554" height="226" rx="14" fill="#f7fbf8" stroke="#bfd5c7" stroke-width="2"/>${contents}</svg></figure>`;
 }
 const pill=(x,y,w,h,label,color="#e6f3eb",font=17)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${color}" stroke="#92b4a0"/><text x="${x+w/2}" y="${y+h/2+font/3}" fill="#1c573e" font-size="${font}" font-weight="800" text-anchor="middle" font-family="Arial,sans-serif">${escape(label)}</text>`;
 const note=(x,y,label,size=16)=>`<text x="${x}" y="${y}" fill="#254a3a" font-size="${size}" font-weight="700" font-family="Arial,sans-serif">${escape(label)}</text>`;
 const line=(x1,y1,x2,y2)=>`<path d="M${x1} ${y1} L${x2} ${y2}" stroke="#428063" stroke-width="3" fill="none" stroke-linecap="round"/>`;
 
 function correctFlowchartSvg(phase){
  // J277 013: purpose-built, semantically correct, accessible SVG diagrams.
  // Terminator = oval, input/output = parallelogram, process = rectangle,
  // decision = diamond. Never depict an input or output in a rounded card.
  const outline="#245e82", text="#153f56", pale="#eef7fd", white="#fff";
  const txt=(x,y,content,size=14,weight=700,anchor="middle")=>'<text x="'+x+'" y="'+y+'" fill="'+text+'" font-size="'+size+'" font-weight="'+weight+'" text-anchor="'+anchor+'" font-family="Arial,sans-serif">'+escape(content)+'</text>';
  const oval=(x,y,w,h)=>'<ellipse cx="'+(x+w/2)+'" cy="'+(y+h/2)+'" rx="'+(w/2)+'" ry="'+(h/2)+'" fill="'+white+'" stroke="'+outline+'" stroke-width="2.3"/>';
  const box=(x,y,w,h)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+white+'" stroke="'+outline+'" stroke-width="2.3"/>';
  const io=(x,y,w,h)=>'<polygon points="'+(x+13)+','+y+' '+(x+w)+','+y+' '+(x+w-13)+','+(y+h)+' '+x+','+(y+h)+'" fill="'+white+'" stroke="'+outline+'" stroke-width="2.3"/>';
  const diamond=(cx,cy,rx,ry)=>'<polygon points="'+cx+','+(cy-ry)+' '+(cx+rx)+','+cy+' '+cx+','+(cy+ry)+' '+(cx-rx)+','+cy+'" fill="'+white+'" stroke="'+outline+'" stroke-width="2.3"/>';
  if(phase==="reference"){
   return svgScene("Four standard flowchart symbols: oval for Start and End; parallelogram for Input and Output; rectangle for Process; diamond for Decision",
    oval(26,33,105,40)+txt(78,59,"START / END",12)+txt(153,49,"Terminator: where",16,700,"start")+txt(153,70,"an algorithm starts or ends",14,400,"start")+
    io(307,33,102,40)+txt(358,58,"INPUT",14)+txt(425,49,"Input / Output:",15,700,"start")+txt(425,70,"read or show data",13,400,"start")+
    box(26,113,105,42)+txt(78,139,"total = 7",13)+txt(153,130,"Process: a calculation",16,700,"start")+txt(153,150,"or assignment",14,400,"start")+
    diamond(360,136,45,34)+txt(360,140,"x > 5?",12)+txt(425,130,"Decision:",15,700,"start")+txt(425,149,"test a condition",14,400,"start")+
    '<path d="M24 192 H533" stroke="#c5d5e0" stroke-width="1.5"/>'+
    txt(280,214,"Follow arrows. Label the decision branches Yes and No.",15,700));
  }
  // I Do only: conventional vertical flowchart, preserving the worked example.
  if(phase==="model"){
   const marker='<defs><marker id="j277-flow-model-clear" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0 L7 3.5 L0 7 Z" fill="'+outline+'"/></marker></defs>';
   const link=d=>'<path d="'+d+'" stroke="'+outline+'" stroke-width="2.1" fill="none" marker-end="url(#j277-flow-model-clear)" stroke-linejoin="round"/>';
   const join=d=>'<path d="'+d+'" stroke="'+outline+'" stroke-width="2.1" fill="none" stroke-linejoin="round"/>';
   return '<figure class="a1-scene rhsc-classroom-diagram" data-classroom-zoom tabindex="0" role="button" aria-label="Enlarge pass or fail flowchart"><svg viewBox="0 0 460 355" role="img" aria-label="Input mark, test mark greater than or equal to 50, print Pass or Try again, then finish. 52 passes; 48 tries again." xmlns="http://www.w3.org/2000/svg" style="max-height:min(48vh,355px);width:100%;height:auto">'+
    marker+
    link("M230 44 V65")+link("M230 104 V125")+
    link("M140 166 H103 V224")+link("M320 166 H357 V224")+
    join("M103 264 V288 H357 V264")+link("M230 288 V309")+
    '<circle cx="230" cy="288" r="2.8" fill="'+outline+'"/>'+
    oval(180,10,100,34)+txt(230,32,"Start",16)+
    io(150,65,160,39)+txt(230,90,"Input mark",16)+
    diamond(230,166,90,41)+txt(230,171,"mark ≥ 50?",17)+
    io(21,224,164,40)+txt(103,249,"Print Pass",16)+
    io(275,224,164,40)+txt(357,249,"Print Try again",16)+
    oval(180,309,100,34)+txt(230,331,"End",16)+
    txt(120,156,"Yes",15)+txt(340,156,"No",15)+
    '</svg></figure>';
  }
  // We Do only: the age-check scaffold retains both blank output shapes.
  if(phase==="guided"){
   const id="j277-flow-guided-vertical";
   const link=d=>'<path d="'+d+'" stroke="'+outline+'" stroke-width="2.1" fill="none" marker-end="url(#'+id+')" stroke-linejoin="round"/>';
   return '<figure class="a1-scene rhsc-classroom-diagram" data-classroom-zoom tabindex="0" role="button" aria-label="Enlarge age-check flowchart"><svg viewBox="0 0 460 355" role="img" aria-label="Input age, check age at least 18, two blank output parallelograms, then End." xmlns="http://www.w3.org/2000/svg" style="max-height:min(48vh,355px);width:100%;height:auto"><defs><marker id="'+id+'" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0 L7 3.5 L0 7 Z" fill="'+outline+'"/></marker></defs>'+
   link("M230 44 V65")+link("M230 104 V125")+link("M140 166 H103 V224")+link("M320 166 H357 V224")+
   '<path d="M103 264 V288 H357 V264" stroke="'+outline+'" stroke-width="2.1" fill="none"/>'+link("M230 288 V309")+
   oval(180,10,100,34)+txt(230,32,"Start",16)+io(150,65,160,39)+txt(230,90,"Input age",16)+diamond(230,166,90,41)+txt(230,171,"age ≥ 18?",17)+
   io(21,224,164,40)+txt(103,249,"________",16)+io(275,224,164,40)+txt(357,249,"________",16)+oval(180,309,100,34)+txt(230,331,"End",16)+txt(120,156,"Yes",15)+txt(340,156,"No",15)+'</svg></figure>';
  }
  const guided=phase==="guided", arrowId="j277-flow-arrow-"+phase;
  const arrows='<defs><marker id="'+arrowId+'" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="'+outline+'"/></marker></defs>';
  const route=d=>'<path d="'+d+'" stroke="'+outline+'" stroke-width="2.3" fill="none" marker-end="url(#'+arrowId+')"/>';
  const yes=guided?"________":"Print Pass",no=guided?"________":"Print Try again";
  const condition=guided?"age >= 18?":"mark >= 50?";
  return svgScene(
    guided?"Partly completed age-check flowchart: fill in the two output parallelograms and trace both branches to End":
           "Complete pass or fail algorithm: correct Start, Input, Decision, Yes and No Output, and End flowchart symbols",
    arrows+
    oval(15,97,69,38)+txt(49,121,"Start",13)+
    io(107,96,108,40)+txt(160,121,guided?"Input age":"Input mark",13)+
    diamond(281,116,55,54)+txt(281,120,condition,12)+
    io(367,54,116,39)+txt(425,78,yes,guided?16:13)+
    io(367,145,116,39)+txt(425,169,no,guided?16:12)+
    oval(499,97,57,39)+txt(527,121,"End",13)+
    route("M84 116 H106")+route("M215 116 H225")+
    route("M309 89 L366 74")+route("M309 143 L366 163")+
    route("M480 74 H492 V116 H499")+
    route("M480 164 H492 V116 H499")+
    txt(337,74,"Yes",14)+txt(337,163,"No",14)+
    txt(280,217,guided?"Your turn: label the outputs and explain which branch age 18 follows.":
                           "52 follows Yes: Print Pass. Both branches finish at End.",14,700));
 }

 function guideMatchedDiagram(kind,phase){
  const card=(x,y,w,h,label,fill="#e4f2e9",font=18)=>pill(x,y,w,h,label,fill,font);
  const bar=(label,expression,result)=>{
   return svgScene(label,
    note(23,35,label,20)+
    card(22,58,515,48,expression,"#e0eef9",17)+
    '<path d="M280 107 V143 M272 134 L280 143 L288 134" fill="none" stroke="#337a65" stroke-width="3"/>'+
    card(85,152,390,55,result,"#e4f2e9",22));
  };
  if(kind==="chars"){
    const rows=phase==="model"?[["B","66","01000010"],["C","67","01000011"],["NEXT","+1","ONE CODE ON"]]:
      phase==="guided"?[["H","72","01001000"],["I","73","01001001"],["NEXT","+1","ONE CODE ON"]]:
      [["A","65","01000001"],["B","66","01000010"],["C","67","01000011"]];
    return svgScene("ASCII capital letters: consecutive codes shown in eight-bit form",
      note(31,30,"CAPITAL",16)+note(202,30,"DENARY",16)+note(390,30,"8-BIT FORM",16)+
      rows.map((r,i)=>card(19,45+i*54,129,43,r[0],"#e4f0e8",19)+card(168,45+i*54,148,43,r[1],"#e0eef9",18)+card(329,45+i*54,211,43,r[2],"#fff0d1",r[2].length>12?14:19)).join(""));
  }
  if(kind==="pixels"&&phase==="model"){
    const cells=Array.from({length:64},(_,i)=>{const x=29+(i%8)*26,y=50+Math.floor(i/8)*21;return '<rect x="'+x+'" y="'+y+'" width="23" height="18" rx="2" fill="'+(["#b1d9c8","#90bce0","#f3d38c","#d5c5e8"][i%4])+'" stroke="#739482" stroke-width="1"/>';}).join("");
    return svgScene("8 by 8 bitmap, 2-bit colour depth, 128 bits or 16 bytes",
      note(30,34,"8 × 8 BITMAP",19)+cells+note(276,80,"64 pixels",20)+note(276,122,"2 bits per pixel",17)+note(276,161,"128 bits",20)+note(276,201,"16 bytes",20));
  }
  if(kind==="pixels"&&phase==="guided"){
    return bar("WE DO · BITMAP DATA","10 × 6 pixels × 4 bits per pixel","How many bits and bytes?");
  }
  if(kind==="image-size"){
    if(phase==="model")return bar("I DO · RAW IMAGE SIZE","200 × 100 pixels × 8 bits/pixel","160,000 bits = 20,000 bytes");
    if(phase==="guided")return bar("WE DO · RAW IMAGE SIZE","40 × 20 pixels × 4 bits/pixel","3,200 bits = 400 bytes");
    return bar("BOOKLET METHOD · IMAGE SIZE","8 × 8 pixels × 2 bits/pixel","128 bits = 16 bytes");
  }
  if(kind==="audio-size"){
    if(phase==="model")return bar("I DO · MONO SOUND SIZE","1,000 samples/s × 3 s × 8 bits","24,000 bits = 3,000 bytes");
    if(phase==="guided")return bar("WE DO · MONO SOUND SIZE","2,000 samples/s × 2 s × 4 bits","16,000 bits = 2,000 bytes");
    return bar("BOOKLET METHOD · MONO SOUND","20 samples/s × 100 s × 8 bits","16,000 bits = 2,000 bytes");
  }
  if(kind==="cpu-performance"){
    // This diagram occupies the left teaching panel. A wide, shallow row of
    // tiny labels became illegible on a classroom screen; use its height too.
    const row=(y,fill,title,description,icon)=>
      `<rect x="18" y="${y}" width="524" height="109" rx="14" fill="${fill}" stroke="#adcbc0" stroke-width="2"/>`+
      icon+
      `<text x="150" y="${y+45}" fill="#174a36" font-size="28" font-weight="800" font-family="Arial,sans-serif">${title}</text>`+
      `<text x="150" y="${y+80}" fill="#244e3c" font-size="20" font-weight="600" font-family="Arial,sans-serif">${description}</text>`;
    const clock=`<circle cx="83" cy="112" r="32" fill="#fff" stroke="#236b89" stroke-width="4"/>`+
      `<path d="M83 89 V112 L101 124" fill="none" stroke="#236b89" stroke-width="4" stroke-linecap="round"/>`;
    const cache=`<rect x="51" y="202" width="65" height="65" rx="8" fill="#fff" stroke="#2f7654" stroke-width="4"/>`+
      `<rect x="66" y="217" width="35" height="35" rx="4" fill="#c1e3d0" stroke="#2f7654" stroke-width="2"/>`+
      [0,1,2,3].map(i=>`<path d="M${61+i*15} 194 V202 M${61+i*15} 267 V275" stroke="#2f7654" stroke-width="3"/>`).join("");
    const cores=[0,1,2,3].map(i=>`<rect x="${48+(i%2)*38}" y="${329+Math.floor(i/2)*38}" width="33" height="33" rx="5" fill="#fff" stroke="#9b7238" stroke-width="3"/>`).join("");
    return `<figure class="a1-scene a1-scene--cpu-performance" data-classroom-zoom tabindex="0" role="button" aria-label="Enlarge CPU performance diagram"><svg viewBox="0 0 560 447" role="img" aria-label="Three factors influencing CPU performance: clock speed means cycles per second, cache stores frequently used data close to the CPU, and multiple cores can run tasks in parallel." xmlns="http://www.w3.org/2000/svg">`+
      `<rect x="3" y="3" width="554" height="441" rx="14" fill="#f7fbf8" stroke="#bfd5c7" stroke-width="2"/>`+
      `<text x="20" y="39" fill="#174a36" font-size="25" font-weight="800" font-family="Arial,sans-serif">CPU PERFORMANCE</text>`+
      row(57,"#e5f2fa","CLOCK SPEED","Clock cycles each second (Hz)",clock)+
      row(180,"#e5f4ec","CACHE","Frequently used data near the CPU",cache)+
      row(303,"#fff1d3","CORES","Tasks can run in parallel",cores)+
      `<text x="280" y="437" text-anchor="middle" fill="#244e3c" font-size="16" font-weight="700" font-family="Arial,sans-serif">Software and CPU design matter too.</text></svg></figure>`;
  }
  if(kind==="computational"){
    // I Do only: the journey-time worked example, not the guided cost example.
    if(phase==="model")return svgScene("Journey-time calculator: keep distance and speed, ignore car colour; divide distance by speed to obtain hours",
      '<g fill="none" stroke="#527598" stroke-width="2.5" stroke-linecap="round"><path d="M35 85 H148 M44 72 H139 M44 98 H139"/><path d="M55 72 L65 60 H116 L129 72"/></g>'+
      '<rect x="44" y="72" width="95" height="28" rx="6" fill="#dce8f1" stroke="#527598" stroke-width="2"/>'+
      '<circle cx="64" cy="102" r="8" fill="#526779"/><circle cx="119" cy="102" r="8" fill="#526779"/>'+
      '<path d="M158 84 H207 m-9 -6 l9 6 -9 6 M351 84 H399 m-9 -6 l9 6 -9 6" fill="none" stroke="#43856b" stroke-width="3"/>'+
      '<rect x="241" y="41" width="80" height="82" rx="7" fill="#e0eef9" stroke="#527598" stroke-width="2"/><rect x="250" y="50" width="62" height="30" rx="3" fill="#fff" stroke="#527598"/><text x="281" y="72" fill="#263d51" font-size="24" font-weight="700" text-anchor="middle">÷</text>'+
      [0,1,2,3,4,5].map(i=>'<rect x="'+(252+(i%3)*21)+'" y="'+(87+Math.floor(i/3)*14)+'" width="15" height="10" rx="2" fill="#fff" stroke="#527598"/>').join("")+
      '<circle cx="469" cy="82" r="37" fill="#e4f2e9" stroke="#43856b" stroke-width="3"/><path d="M469 55 V82 L490 94" fill="none" stroke="#43856b" stroke-width="4" stroke-linecap="round"/>'+
      note(42,148,"INPUT",20)+note(225,148,"PROCESS",20)+note(419,148,"OUTPUT",20)+
      note(20,173,"Distance, speed",17)+note(210,173,"Distance ÷ speed",17)+note(438,173,"Hours",17)+
      '<path d="M23 188 H537" stroke="#bfd5c7" stroke-width="1.5"/>'+note(131,213,"Ignore the car colour",18));

    return svgScene("An algorithm transforms essential inputs through a process into outputs",
      note(20,34,"KEEP THE ESSENTIAL DETAILS",18)+
      pill(20,64,145,76,"INPUT","#e0eef9",21)+
      pill(209,64,145,76,"PROCESS","#fff0d1",19)+
      pill(398,64,142,76,"OUTPUT","#e4f2e9",20)+
      line(168,103,208,103)+line(356,103,397,103)+
      note(phase==="guided"?28:32,174,phase==="guided"?"Quantity, price":"Distance, speed",16)+note(phase==="guided"?220:235,174,phase==="guided"?"Multiply":"Divide",17)+note(phase==="guided"?419:421,174,phase==="guided"?"Cost":"Hours",18)+
      note(phase==="guided"?88:80,211,phase==="guided"?"Ignore the plate colour":"Ignore the car colour",17));
  }
  if(kind==="flowchart") return correctFlowchartSvg(phase);
  if(kind==="linear-search"){
    const values=phase==="guided"?[7,2,6,4]:[3,9,1,8,5],target=phase==="guided"?6:8,match=phase==="guided"?-1:3;
    const start=values.length===4?83:27,width=values.length===4?96:92,gap=10;
    return svgScene("Linear search: compare each item with the target and identify its zero-based index",
      note(26,30,"FIND "+target+" · SCAN LEFT TO RIGHT",20)+
      values.map((n,i)=>pill(start+i*(width+gap),71,width,65,String(n),i===match?"#f9e3a6":match>=0&&i<match?"#e8edeb":"#e0eef9",25)).join("")+
      values.map((n,i)=>note(start+29+i*(width+gap),61,"i="+i,16)).join("")+
      values.map((n,i)=>match<0?"":note(start+i*(width+gap)+12,158,i===match?"MATCH":i<match?"Not "+target:"Untested",13)).join("")+
      '<path d="M44 179H516M505 172L516 179L505 186" fill="none" stroke="#428063" stroke-width="2.5"/>'+
      note(phase==="guided"?99:90,214,phase==="guided"?"COMPARE IN ORDER · FIND INDEX":"INDEX 3 · FOUR COMPARISONS",19));
  }
  if(kind==="sorting"){
    const guided=phase==="guided";
    const rows=guided?[[4,2,3],["?","?","?"]]:[[5,1,4,2],[1,5,4,2],[1,4,5,2],[1,4,2,5]];
    const labels=guided?["Start","Your result"]:["Start","Swap 5 / 1","Swap 5 / 4","Swap 5 / 2"];
    return svgScene("One full bubble-sort pass swaps out-of-order neighbouring values",
      note(22,27,"BUBBLE SORT · ONE PASS",19)+
      rows.map((r,i)=>{
        const y=guided?54+i*76:38+i*43;
        return note(24,y+27,labels[i],15)+r.map((v,j)=>pill(177+j*89,y,80,36,String(v),!guided&&i===3&&j===3?"#d1e9da":!guided&&i>0&&(j===i-1||j===i)?"#faebcc":"#e0eef9",21)).join("");
      }).join("")+
      note(guided?108:164,218,guided?"Predict the result after one pass":"Largest value moves right",16));
  }
  if(kind==="programming"){
    const nums=phase==="guided"?[6,3,8]:[4,7,9];
    return svgScene("One-dimensional array has zero-based indexes",
      note(27,32,"ONE-DIMENSIONAL ARRAY · marks",20)+
      nums.map((n,i)=>pill(32+i*171,80,157,70,String(n),i===0?"#fff0d1":"#e0eef9",25)).join("")+
      nums.map((n,i)=>note(64+i*171,67,"marks["+i+"]",17)).join("")+
      '<path d="M32 159V172H531V159" fill="none" stroke="#428063" stroke-width="2"/>'+
      note(78,204,"First item is at index 0, not 1",18));
  }
  if(kind==="testing"){
    // Shared illustration: retain the original mark rule and all test data.
    const input=(x,value,label,ok)=>`<rect x="${x}" y="54" width="158" height="112" rx="10" fill="#fff" stroke="${ok?"#41865f":"#b65353"}" stroke-width="2.5"/><rect x="${x+12}" y="67" width="134" height="42" rx="5" fill="#f5f7f8" stroke="#a8b8bd"/><text x="${x+23}" y="96" font-family="Arial,sans-serif" font-size="25" font-weight="700" fill="#263d51">${value}</text><circle cx="${x+124}" cy="88" r="12" fill="${ok?"#41865f":"#b65353"}"/><path d="${ok?`M${x+118} 88 l4 4 8 -9`:`M${x+119} 83 l10 10 m0 -10 l-10 10`}" stroke="#fff" stroke-width="2.5" fill="none"/><text x="${x+79}" y="130" font-family="Arial,sans-serif" text-anchor="middle" font-size="17" font-weight="700" fill="#254a3a">${label}</text><text x="${x+79}" y="151" font-family="Arial,sans-serif" text-anchor="middle" font-size="15" fill="${ok?"#28734a":"#a33c3c"}">${ok?"Accepted":"Rejected"}</text>`;
    return svgScene("Validation example: boundary values 0 and 100 accepted, 101 rejected; normal 56; erroneous hello",
      note(25,34,"ENTER A MARK FROM 0 TO 100",21)+input(22,0,"Boundary",true)+input(200,100,"Boundary",true)+input(378,101,"Invalid",false)+note(28,201,"Normal: 56",18)+note(286,201,"Erroneous: hello",18));
  }
  if(kind==="shift"&&phase==="guided"){
    const bits="00101000",result="00010100";
    return svgScene("8-bit right shift: 00101000 becomes 00010100",
      note(22,29,"RIGHT SHIFT 1 PLACE",18)+
      [...bits].map((v,i)=>card(22+i*65,43,58,42,v,i===7?"#f6e4df":"#e0eef9",22)).join("")+
      Array.from({length:7},(_,i)=>'<path d="M'+(51+i*65)+' 86L'+(116+i*65)+' 139M'+(106+i*65)+' 137L'+(116+i*65)+' 139L'+(111+i*65)+' 130" fill="none" stroke="#527063" stroke-width="2"/>').join("")+
      [...result].map((v,i)=>card(22+i*65,141,58,42,v,i===0?"#faebcc":"#e4f2e9",22)).join("")+
      note(22,210,"New zero",16)+note(352,210,"40 ÷ 2 = 20",18));
  }
  return null;
 }
 function diagram(kind,phase="reference"){
  const aligned=guideMatchedDiagram(kind,phase);if(aligned)return aligned;

  if(kind==="shift"){
   const bits="00010110",result="01011000";
   return svgScene("Eight-bit logical left shift: 00010110 becomes 01011000 after shifting left two places",
    note(22,29,"LEFT SHIFT 2 PLACES",18)+
    [...bits].map((v,i)=>pill(22+i*65,43,58,42,v,i<2?"#f6e4df":"#e0eef9",22)).join("")+
    Array.from({length:6},(_,i)=>'<path d="M'+(181+i*65)+' 86L'+(51+i*65)+' 139M'+(61+i*65)+' 139L'+(51+i*65)+' 139L'+(58+i*65)+' 131" fill="none" stroke="#527063" stroke-width="2"/>').join("")+
    [...result].map((v,i)=>pill(22+i*65,141,58,42,v,i>=6?"#faebcc":"#e4f2e9",22)).join("")+
    note(22,210,"22 × 4 = 88",18)+note(348,210,"New zeros →",16));
  }
  if(kind==="chars"){
   return svgScene("Character set: three characters mapped to numbers and binary codes",note(28,34,"CHARACTER",17)+note(208,34,"DENARY CODE",17)+note(380,34,"BINARY",17)+[["A","65","01000001"],["B","66","01000010"],["a","97","01100001"]].map((row,i)=>pill(20,49+i*54,110,43,row[0],"#e4f0e8",22)+pill(168,49+i*54,135,43,row[1]) +pill(335,49+i*54,200,43,row[2],"#fdf2df",19)).join(""));
  }
  if(kind==="pixels"||kind==="image-size"){
   const cells=Array.from({length:24},(_,i)=>{const x=35+(i%6)*53,y=48+Math.floor(i/6)*39;const colors=["#d3e9dc","#a5ceb5","#f2dca7","#c5d7ed"];return `<rect x="${x}" y="${y}" width="49" height="35" rx="3" fill="${colors[(i+Math.floor(i/6))%4]}" stroke="#41765b" stroke-width="1.3"/>`;}).join("");
   return svgScene("Bitmap image drawn as a six by four grid of pixels",note(35,31,"6 pixels wide",17)+cells+note(387,84,"24 pixels",19)+note(387,126,"8 bits/pixel",18)+note(387,173,"192 bits",20)+note(35,223,"raw size = width × height × colour depth",16));
  }
  if(kind==="wave"||kind==="audio-size"){
   const points=Array.from({length:150},(_,i)=>{let x=47+i*3.2,y=120-55*Math.sin(i*.15)-8*Math.sin(i*.44);return `${i?'L':'M'}${x.toFixed(1)} ${y.toFixed(1)}`;}).join(" ");
   return svgScene("Sound sampling: measured amplitude at equally spaced points along an analogue waveform",
    note(23,27,"Analogue sound wave",18)+
    '<path d="M39 39V192H535 M34 47L39 39L44 47 M527 187L535 192L527 197" fill="none" stroke="#527063" stroke-width="2"/>'+
    '<path d="M39 120H526" stroke="#a4b7ab" stroke-dasharray="4 4"/>'+
    '<text x="15" y="120" text-anchor="middle" font-size="12" font-weight="700" fill="#254a3a" transform="rotate(-90 15 120)">Amplitude</text>'+
    `<path d="${points}" stroke="#287d6d" stroke-width="3" fill="none"/>`+
    [0,1,2,3,4,5,6,7,8,9].map(i=>{let j=i*15,x=47+j*3.2,y=120-55*Math.sin(j*.15)-8*Math.sin(j*.44);return `<line x1="${x}" x2="${x}" y1="${y}" y2="192" stroke="#cf9650" stroke-dasharray="4 4" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="5" fill="#c57422" stroke="white" stroke-width="1.7"/>`;}).join("")+
    note(490,210,"Time",13)+note(57,222,"Samples are taken at regular intervals",15));
  }
  if(kind==="compression"){
   const image=(x,y,coarse)=>{const colours=["#e2c486","#a5c5b2","#8daed2","#526d8a"];const n=coarse?3:6;return Array.from({length:n*n},(_,i)=>'<rect x="'+(x+(i%n)*60/n)+'" y="'+(y+Math.floor(i/n)*60/n)+'" width="'+(60/n)+'" height="'+(60/n)+'" fill="'+colours[(Math.floor((i%n)*3/n)+Math.floor(Math.floor(i/n)*3/n)+(coarse?0:i%2))%4]+'" stroke="#fff" stroke-width=".5"/>').join("");};
   return svgScene("Lossless compression restores the original text exactly, while lossy compression discards some image detail.",
    note(20,26,"LOSSLESS · EXACT COPY",17)+
    pill(20,39,156,45,"AAAABB","#e4f2e9",20)+pill(202,39,156,45,"4A 2B","#faebcc",20)+pill(384,39,156,45,"AAAABB","#e4f2e9",20)+
    '<path d="M177 61H200M194 56L200 61L194 66 M359 61H382M376 56L382 61L376 66" fill="none" stroke="#428063" stroke-width="2.4"/>'+
    note(42,101,"Original",14)+note(221,101,"Encoded",14)+note(400,101,"Restored",14)+
    note(20,127,"LOSSY · SOME DETAIL LOST",17)+
    image(64,136,false)+pill(202,144,156,45,"LOSSY","#faebcc",19)+image(426,136,true)+
    '<path d="M130 166H200M194 161L200 166L194 171 M359 166H423M417 161L423 166L417 171" fill="none" stroke="#428063" stroke-width="2.4"/>'+
    note(34,217,"Original detail",14)+note(228,217,"Smaller file",14)+note(391,217,"Less detail",14));
  }
  if(kind==="memory"){
   // Shared hardware illustration: same concepts in reference, model and guided views.
   const label=(x,y,t,size=17)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial,sans-serif" font-size="${size}" font-weight="700" fill="#254a3a">${escape(t)}</text>`;
   const chip=(x,y,w,h,t)=>`<g transform="translate(${x} ${y})"><rect x="0" y="0" width="${w}" height="${h}" rx="5" fill="#526779" stroke="#293f52" stroke-width="2"/>${Array.from({length:5},(_,i)=>`<path d="M${12+i*(w-24)/4} -7 V0 M${12+i*(w-24)/4} ${h} v7" stroke="#526779" stroke-width="3"/>`).join("")}<text x="${w/2}" y="${h/2+6}" text-anchor="middle" font-family="Arial,sans-serif" font-size="19" font-weight="700" fill="#fff">${t}</text></g>`;
   const ram=`<rect x="24" y="137" width="144" height="43" rx="4" fill="#43856b" stroke="#285a46" stroke-width="2"/>${Array.from({length:4},(_,i)=>`<rect x="${32+i*33}" y="145" width="27" height="25" rx="2" fill="#243d38"/>`).join("")}${Array.from({length:16},(_,i)=>`<rect x="${29+i*8.4}" y="177" width="4" height="6" fill="#d9b04c"/>`).join("")}`;
   const disk='<rect x="405" y="129" width="122" height="54" rx="7" fill="#dfe7ec" stroke="#526779" stroke-width="2"/><circle cx="433" cy="154" r="15" fill="#fff" stroke="#526779" stroke-width="2"/><circle cx="433" cy="154" r="5" fill="#526779"/><path d="M454 165 L438 150" stroke="#526779" stroke-width="4" stroke-linecap="round"/><rect x="472" y="138" width="44" height="32" rx="3" fill="#43856b"/><rect x="482" y="146" width="24" height="16" rx="2" fill="#263d51"/>';
   return svgScene("CPU accesses cache and RAM for working data; ROM holds non-volatile firmware; SSD or HDD stores saved files long-term.",
    '<rect x="198" y="12" width="164" height="94" rx="12" fill="#e7edf5" stroke="#526779" stroke-width="2"/>'+chip(237,22,86,31,"CPU")+
    '<rect x="224" y="66" width="112" height="28" rx="5" fill="#faebcc" stroke="#b28a42"/>'+label(280,85,"Fast cache",16)+
    '<path d="M280 107 V118 H96 V131" fill="none" stroke="#527063" stroke-width="2.5"/>'+
    ram+chip(244,134,72,43,"ROM")+disk+
    label(96,202,"RAM",19)+label(96,220,"Working data",15)+label(280,202,"ROM",19)+label(280,220,"Firmware",15)+label(466,202,"SSD / HDD",18)+label(466,220,"Saved files",15));
  }
  if(kind==="virtual"){
   return svgScene("Virtual memory sends less-used pages from limited RAM to slower secondary storage",pill(20,58,190,120,"RAM   4 GB","#e1eff8",22)+pill(360,58,176,120,"SSD / HDD","#f8edda",21)+`<path d="M216 89 C285 45 297 45 350 89 M342 83 L351 90 L348 73" fill="none" stroke="#be772e" stroke-width="4"/><path d="M350 145 C280 184 270 184 216 145 M222 137 L216 145 L229 150" fill="none" stroke="#28779a" stroke-width="4"/>`+note(241,55,"swap out",16)+note(238,192,"swap in",16));
  }
  if(kind==="storage"||kind==="choice"){
   const disk='<circle cx="100" cy="105" r="37" fill="#dbe8f1" stroke="#527063" stroke-width="2"/>'+[13,23,31].map(r=>'<circle cx="100" cy="105" r="'+r+'" fill="none" stroke="#8faabd" stroke-width="1.5"/>').join("")+'<circle cx="100" cy="105" r="7" fill="#fff" stroke="#527063"/><circle cx="148" cy="143" r="8" fill="#64748b"/><path d="M148 143L117 98" stroke="#475569" stroke-width="6" stroke-linecap="round"/>';
   const optical='<circle cx="278" cy="105" r="37" fill="#eff2f0" stroke="#527063" stroke-width="2"/>'+[14,23,32].map(r=>'<circle cx="278" cy="105" r="'+r+'" fill="none" stroke="#8ba69d" stroke-width="1.5" stroke-dasharray="3 2"/>').join("")+'<circle cx="278" cy="105" r="7" fill="#fff" stroke="#527063"/><rect x="319" y="133" width="17" height="10" rx="3" fill="#475569"/><path d="M322 133L297 119" stroke="#b44b42" stroke-width="3"/>';
   const flash='<rect x="413" y="70" width="86" height="73" rx="6" fill="#39766e" stroke="#245e45" stroke-width="2"/>'+[0,1,2,3].map(i=>'<rect x="'+(421+(i%2)*36)+'" y="'+(78+Math.floor(i/2)*28)+'" width="29" height="22" rx="3" fill="#263d51"/>').join("")+'<path d="M420 139H491" stroke="#d4b26c" stroke-width="5" stroke-dasharray="4 4"/>';
   return svgScene("Three secondary storage technologies: magnetic hard disk, optical disc and solid-state SSD",
    '<rect x="17" y="17" width="166" height="181" rx="10" fill="#e5f1ec" stroke="#92b4a0"/><rect x="195" y="17" width="166" height="181" rx="10" fill="#ecf1f8" stroke="#92b4a0"/><rect x="373" y="17" width="166" height="181" rx="10" fill="#faedda" stroke="#92b4a0"/>'+
    note(29,43,"MAGNETIC HDD",16)+note(211,43,"OPTICAL DISC",16)+note(397,43,"SOLID STATE",16)+disk+optical+flash+
    note(44,180,"Capacity / cost",14)+note(216,180,"Removable media",14)+note(389,180,"Speed / durability",14));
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
   // Shared conceptual cycle; retain the three stages and repeat relationship.
   const heading=(x,t)=>`<text x="${x}" y="44" text-anchor="middle" font-family="Arial,sans-serif" font-size="20" font-weight="800" fill="#254a3a">${t}</text>`;
   const sub=(x,t)=>`<text x="${x}" y="158" text-anchor="middle" font-family="Arial,sans-serif" font-size="15" font-weight="700" fill="#254a3a">${t}</text>`;
   const fetchIcon='<rect x="47" y="61" width="68" height="73" rx="5" fill="#e2eff9" stroke="#527598" stroke-width="2"/><path d="M55 79 H105 M55 95 H105 M55 111 H105" stroke="#527598" stroke-width="3"/><rect x="60" y="87" width="43" height="13" rx="2" fill="#f6d57a"/><path d="M108 94 H147 l-8 -7 m8 7 l-8 7" fill="none" stroke="#ad7829" stroke-width="3"/>';
   const decodeIcon='<rect x="239" y="62" width="80" height="70" rx="7" fill="#e2eff9" stroke="#527598" stroke-width="2"/><path d="M249 78 H308 M249 91 H292" stroke="#527598" stroke-width="3"/><circle cx="291" cy="107" r="15" fill="#fff" stroke="#527598" stroke-width="3"/><path d="M302 118 L318 132" stroke="#527598" stroke-width="5" stroke-linecap="round"/>';
   const executeIcon='<rect x="420" y="63" width="83" height="70" rx="7" fill="#faebcc" stroke="#ad7829" stroke-width="2"/><path d="M456 73 l-13 26 h15 l-9 23 27 -34 h-16 l10 -15 Z" fill="#ad7829"/>';
   return svgScene("Fetch an instruction from memory, decode it, execute it, then repeat",
    heading(103,"FETCH")+heading(280,"DECODE")+heading(462,"EXECUTE")+fetchIcon+decodeIcon+executeIcon+
    sub(103,"Get instruction")+sub(280,"Interpret it")+sub(462,"Carry it out")+
    '<path d="M159 98 H221 l-9 -7 m9 7 l-9 7 M337 98 H401 l-9 -7 m9 7 l-9 7 M462 173 V190 Q462 200 452 200 H113 Q103 200 103 190 V174 l-6 8 m6 -8 l6 8" fill="none" stroke="#337959" stroke-width="3" stroke-linecap="round"/>'+note(253,220,"Repeat",17));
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
  return '<p>'+escape(item.question)+'</p>'+(item.options.length?'<ol class="j277-mcq" type="A">'+item.options.map(o=>'<li>'+escape(o)+'</li>').join("")+'</ol>':"");
 }
 function doNow(lesson){
  const labels=["LAST LESSON","EARLIER LEARNING · MCQ","EARLIER LEARNING","HIGH CHALLENGE"];
  const qs=arr(lesson.r,([q],i)=>`<article class="donow-question"><strong>${i+1} · ${labels[i]}${lesson.refs?" · "+escape(lesson.refs[i]):""}</strong>${j277Question(lesson,i)}</article>`);
  const answers=arr(lesson.r,([q,answer],i)=>`<div class="donow-stage" hidden><div class="donow-review"><article class="donow-review-question"><span class="review-number">QUESTION ${i+1} OF 4 · ${labels[i]}${lesson.refs?" · "+escape(lesson.refs[i]):""}</span><h2>Recall earlier learning</h2><div class="review-question">${j277Question(lesson,i)}</div></article><article class="donow-review-answer"><span class="review-label">ANSWER · EXPLAIN</span><p class="review-answer">${escape(lesson.doNowItems?.[i]?.answer||answer)}</p>${lesson.doNowItems?.[i]?.correct_option?'<p>'+escape(lesson.doNowItems[i].explanation)+'</p>':""}</article></div></div>`);
  return `<section id="do-now" class="page phase-donow" data-phase-time="Retrieval from earlier lessons"><div class="donow-deck"><div class="donow-stage"><div class="donow-questions">${qs}</div></div>${answers}</div></section>`;
 }
 function newLearning(lesson){
  const hasDiagram=lesson.vis!=="review";
  const stages=arr(lesson.c,([title,body],i)=>`<div class="nl-stage"${i?' hidden':''}><span class="nl-stage-label">STEP ${i+1} OF ${lesson.c.length}</span><h2>${escape(title)}</h2>${lesson.teachingVisuals?.[title]||""}<p>${escape(body)}</p><span class="nl-stage-count">${i+1} of ${lesson.c.length}</span></div>`);
  const referenceHeading=hasDiagram?'':`<span class="phase-tag">VISUAL REFERENCE · ${escape(lesson.s)}</span><h2>${escape(lesson.t)}</h2>`;
  const referenceNote=hasDiagram?'':`<div class="nl-reference-note"><strong>Keep in mind:</strong> Use the vocabulary and method shown in the example.</div>`;
  return `<section id="new-learning" class="page phase-focus${hasDiagram?' a1-visual-learning':''}" data-phase-time="New learning"><div class="nl-focus"><article class="nl-reference">${referenceHeading}${diagram(lesson.vis,"reference")}${referenceNote}</article><article class="nl-explanation">${stages}</article></div></section>`;
 }
 function iDo(lesson){
  const steps=arr(lesson.m.st,(step,i)=>`<div class="ido-step"${i?' hidden':''}><span class="ido-step-label">STEP ${i+1} OF ${lesson.m.st.length}</span><h2>${escape(step)}</h2></div>`);
  return `<section id="i-do" class="page phase-ido" data-phase-time="Teacher models"><div class="ido-focus-deck"><article class="ido-example"><div class="ido-reference"><span class="phase-tag">I DO · ONE COMPLETE MODEL</span><h2>${escape(lesson.m.q)}</h2>${diagram(lesson.vis,"model")}</div><div class="ido-method">${steps}</div></article></div></section>`;
 }
 function weDo(lesson,centralInstructions=null){
  const cases=arr(lesson.w,([q,answer],i)=>`<article class="wedo-example"${i?' hidden':''}><div class="wedo-reference"><span class="phase-tag">WE DO ${i+1} OF ${lesson.w.length} · MINI-WHITEBOARDS</span><h2>Work it out together</h2><p>${escape(q)}</p>${i===0?diagram(lesson.vis,"guided"):`<p class="a1-we-hint">Use the same method as the I Do. Explain your first step before revealing.</p>`}</div><div class="wedo-practice"><div class="wedo-step"><span class="wedo-step-label">YOUR TURN · THINK AND WRITE</span><h2>Explain your method</h2><p>${escape(centralInstructions?.[i]??"Work on your mini-whiteboard. Be ready to justify your answer.")}</p></div><div class="wedo-step" hidden><span class="wedo-step-label">CHECK · MODEL ANSWER</span><h2>${escape(answer)}</h2></div></div></article>`);
  return `<section id="we-do" class="page phase-wedo" data-phase-time="Guided practice"><div class="wedo-focus-deck">${cases}</div></section>`;
 }
 function youDo(lesson,number){
  const codeFirst=`<article class="exam-card youdo-question j277-code-first">
   <h3 class="j277-code-first-title"><img class="j277-code-first-logo" src="../../../assets/j277/code-first.svg" width="440" height="92" alt="CODE FIRST"></h3><p class="j277-code-topic">${escape(lesson.t)}</p>
   <div class="question-text"><div class="j277-code-content"><div class="j277-code-tasks">
   <p class="j277-code-start">One short task: begin on your mini-whiteboard, then test when appropriate.</p>
   <p><strong>YOUR TASK:</strong> ${escape(lesson.k.q)}</p>
   <pre class="arithmetic">${escape(lesson.k.code)}</pre>
   ${arr(lesson.k.p,(p,i)=>`<p><strong>${i===0?"Check":i===1?"Change":"Extend"}:</strong> ${escape(p)}</p>`)}
   
   </div></div></div></article>`;
  const paper=lesson.s.startsWith("1.1")?["qp11","ms11"]:lesson.s.startsWith("1.2")?["qp12","ms12"]:null;
  const exams=arr(lesson.e,([question],i)=>`<article class="exam-card youdo-question" hidden><span class="phase-tag">QUESTION ${i+2} · OCR J277 STYLE</span><h3>Exam practice</h3><div class="question-text"><p>${escape(question)}</p>${i===0?`<p class="source-note">Original OCR J277-style teaching question; not an official past-paper original. ${paper?`<a href="${PMT[paper[0]]}" target="_blank" rel="noopener">Related Paper 1 practice ↗</a>`:""}</p>`:""}</div></article>`);
  return `<section id="you-do" class="page phase-youdo" data-phase-time="Code first · then exam practice" data-window-size="3" data-coding-first="true"><div class="youdo-deck"><div class="youdo-rolling">${codeFirst}${exams}</div></div></section>`;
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
 .a1-scene{margin:9px auto;max-width:min(100%,540px);background:#f7fbf8;border-radius:12px}
 .a1-scene svg{display:block;width:100%;height:auto;max-height:min(35vh,220px)}
 .a1-we-hint{padding:15px;background:#eaf4ed;border-left:5px solid #3b8b5a;border-radius:7px;font-weight:700}
 .a1-scene text{font-family:Arial,Helvetica,sans-serif}
 .a1-source{font-size:14px}
 #you-do .source-note{font-size:clamp(12px,.9vw,15px);line-height:1.3}
 #i-do .ido-reference .a1-scene{max-width:490px}
 #we-do .wedo-reference .a1-scene{max-width:460px}
 #new-learning .nl-reference .a1-scene{max-width:460px}
 /* Lesson 011: use the height of the visual panel as well as its width. */
 #new-learning .nl-reference .a1-scene--cpu-performance{width:100%;max-width:560px;margin:12px auto}
 #new-learning .nl-reference .a1-scene--cpu-performance svg{width:100%;height:auto;max-height:none}
 #we-do .wedo-practice .wedo-step h2{font-size:clamp(19px,1.6vw,27px);line-height:1.35}
 #i-do .ido-method .ido-step h2{font-size:clamp(21px,1.75vw,30px);line-height:1.35}
 @media(max-height:740px) and (min-width:901px){.a1-scene svg{max-height:150px}#i-do .ido-reference .a1-scene{max-width:390px}}
 @media(max-width:900px){.a1-scene svg{max-height:none}#you-do .source-note{font-size:14px}}
 </style>`;
 const sharedHead=(number,title)=>`<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lesson ${number} · ${escape(title)}</title><meta name="description" content="OCR J277 Year 10 lesson ${number}: ${escape(title)}.">
 <link rel="stylesheet" href="../../../assets/h446-lesson/lesson-base.css?v=20261025-exit-unified1">
 <link rel="stylesheet" href="../../../assets/h446-lesson/lesson-classroom.css?v=20261215-exam-paper4">
 <link rel="stylesheet" href="../../../assets/h446-lesson/lesson-print.css?v=20260929-1815">
 <link rel="stylesheet" href="../../../assets/j277/code-first.css?v=20261013-logo1"><link rel="stylesheet" href="../../../assets/j277/classroom-polish.css?v=20261214-modelled-question11">${lessonStyles}<link rel="stylesheet" href="../../../assets/classroom-visual-zoom.css?v=20261213-dockedzoom1"></head>`;
 function renderLesson(number,lesson,rhsExistingPriorExam=null,centralInstructions=null){
  const nav=["do-now","overview","new-learning","i-do","we-do","you-do","vocabulary","exit"];
  const names=["Do Now","Objectives","New Learning","I Do","We Do","You Do","Key Vocabulary","Exit Ticket"];
  const parts=[doNow(lesson),objectives(lesson),newLearning(lesson),iDo(lesson),weDo(lesson,centralInstructions),youDo(lesson,number),vocabulary(lesson),exit(lesson)];
  // Existing Year 10 lesson prompts only: three exam questions plus one
  // authentic question from an earlier source lesson. No RHS draft override.
  const rhsSharedYouDoEnabled=String(number)!=="018" && !lesson.isAssessment &&
    Array.isArray(lesson.e)&&lesson.e.length===3 &&
    lesson.k&&lesson.k.q&&lesson.k.code&&lesson.k.a&&
    rhsExistingPriorExam&&rhsExistingPriorExam.q&&rhsExistingPriorExam.a;
  const rhsPreviewRequested=new URLSearchParams(location.search).get("youdo-trial")==="1";
  const rhsSharedYouDoData=rhsSharedYouDoEnabled?{
    lesson:String(number),code:lesson.k,
    priorExam:rhsExistingPriorExam,questions:lesson.e,preview:rhsPreviewRequested,
    visuals:(lesson.examVisuals||[]).map(v=>v?diagram(v):"")
  }:null;
  const rhsSharedYouDoHead=rhsSharedYouDoEnabled?
    '<link rel="stylesheet" href="../../../assets/rhs-youdo/youdo-presentation-20261122-compact.css?v=3760e602b5bb">'+(["004","006"].includes(String(number))&&new URLSearchParams(location.search).get("paper-reference")==="1"?'<link rel="stylesheet" href="../../../assets/rhs-youdo/j277-paper.css?v=2">':""):"";
  const rhsSharedYouDoSetup=rhsSharedYouDoEnabled?
    '<script src="../../../assets/h446-y13/h446-you-do.js?v=3760e602b5bb"></script><script src="../../../assets/rhs-youdo/youdo-presentation-20261122-compact.js?v=20261215-paper-pilot1"></script><script>window.RHSYouDoTrial.installJ277('+JSON.stringify(rhsSharedYouDoData).replace(/</g,"\\u003c")+');</script>':"";
  const weDoSkills={"007":{"id":"p1:utility","title":"Utility Software","url":"/exercise/paper1/?skill=utility","variant":"compression"},"008":{"id":"p1:memory","title":"Memory Explorer","url":"/exercise/paper1/?skill=memory","variant":"primary"},"009":{"id":"p1:storage","title":"Storage Selector","url":"/exercise/paper1/?skill=storage","variant":"devices"},"011":{"id":"p1:cpu","title":"CPU Performance & Embedded Systems","url":"/exercise/paper1/?skill=cpu","variant":"performance"},"012":{"id":"p2:thinking","title":"Computational Thinking","url":"/exercise/paper2/thinking/","variant":"abstraction-decomposition"},"016":{"id":"p2:variables","title":"Variables & Constants","url":"/exercise/paper2/variables/","variant":"assignment"},"017":{"id":"p2:validation","title":"Validation & Authentication","url":"/exercise/paper2/validation/","variant":"lesson064"},"004":{"id":"p1:ascii","title":"ASCII Code Builder","url":"/exercise/paper1/?skill=ascii","variant":"lesson004"},"005":{"id":"p1:image","title":"Image file sizes","url":"/exercise/paper1/?skill=image","variant":"lesson005"},"006":{"id":"p1:sound","title":"Sound file sizes","url":"/exercise/paper1/?skill=sound","variant":"lesson006"},"013":{"id":"p2:flowcharts","title":"Flowchart Builder","url":"/exercise/paper2/flowcharts/","preserve":true,"check":"Which flowchart shape represents a condition, and how many routes does it have?","answer":"A diamond represents a decision, usually with two labelled routes: Yes and No."},"014":{"id":"p2:linear-search","title":"Linear Search","url":"/exercise/paper2/linear-search/","preserve":true,"check":"When does a linear search stop?","answer":"When the target is found or the end of the list is reached without a match."},"015":{"id":"p2:bubble-sort","title":"Bubble Sort","url":"/exercise/paper2/bubble-sort/","preserve":true,"check":"What does bubble sort compare before deciding whether to swap?","answer":"It compares adjacent elements and swaps them if they are in the wrong order."},"010":{"id":"p1:cpu-cycle","title":"CPU Cycle Simulator","url":"/exercise/skills-review/?skill=cpu-cycle","preserve":true,"practiceNote":"Follow the role of the registers during fetch, decode and execute.","check":"Which register stores the address of the next instruction?","answer":"The program counter (PC)."}};
  const weDoSkill=!lesson.isAssessment&&new URLSearchParams(location.search).get("we-do")!=="original"?weDoSkills[String(number)]:null;
  const weDoHead=weDoSkill?'<link rel="stylesheet" href="/assets/j277/we-do-skills.css?v=20261124-pilot1">':"";
  const weDoSetup=weDoSkill?(weDoSkill.id.startsWith("p1:")?'<script src="/assets/j277-paper1-guided-demo.js?v=20261125-curriculum-focus"></script>':(weDoSkill.id==="p2:thinking"?'<script src="/exercise/paper2/thinking.js?v=20261115-thinking1"></script>':weDoSkill.id==="p2:validation"?'<script src="/exercise/paper2/validation-auth.js?v=20261116-validation1"></script>':"")+'<script src="/assets/j277-skills-guided-examples.js?v=20261115-loop-return1"></script>')+'<script src="/assets/j277/we-do-skills.js?v=20261125-pilot13"></script><script>window.J277WeDoSkills&&window.J277WeDoSkills.install('+JSON.stringify(weDoSkill)+');</script>':"";
  const html=sharedHead(number,lesson.t).replace("</head>",rhsSharedYouDoHead+weDoHead+"</head>")+`<body><a class="skip" href="#main">Skip to lesson</a><div class="navwrap">
   <a class="course-back" href="../../../j277-hub.html?year=10#lessons">← Year 10 lessons</a>
   <nav class="phase-nav" aria-label="Lesson phases">${arr(nav,(id,i)=>`<button type="button" data-page="${id}">${names[i]}</button>`)}</nav>
   <div class="nav-tools"><button id="advance" class="control-btn">Continue →</button><button id="previous" class="back-btn">← Previous</button><p id="page-count"></p></div></div>
   <div class="signal-wrap"><div class="signals" aria-label="Classroom routine"><span id="phase-logo" class="signal-tile signal-phase"></span><span id="behaviour-logo" class="signal-tile signal-routine"></span><span id="response-logo" class="signal-tile signal-response"></span></div><div class="signal-meta"><span id="phase-time" class="signal-phase-time"></span><span class="lesson-label">OCR J277 · Lesson ${number}<br>${escape(lesson.t)}</span></div></div>
   <main id="main">${parts.join("")}</main><div class="lesson-footer">Lesson ${number} · ${escape(lesson.t)} <span>Year 10 · OCR J277 · Original exam-style questions</span></div>
   ${rhsSharedYouDoSetup}${weDoSetup}<script src="../../../assets/h446-lesson/lesson.js?v=20261213-dockedzoom1"></script>${rhsSharedYouDoEnabled?"":'<script src="../../../assets/j277/youdo-grouped.js?v=20261024-adaptive1"></script>'}<script src="../../../assets/classroom-visual-zoom.js?v=20261213-dockedzoom1"></script></body></html>`;
  document.open();document.write(html);document.close();
 }
 function renderAnswers(number,lesson){
  const questions=[lesson.k.q,...lesson.e.map(a=>a[0])];
  const answers=[lesson.k.a,...lesson.e.map(a=>a[1])];
  const sections=arr(questions,(q,i)=>`<section class="answer-stage"${i?' hidden':''}><article class="solution-card"><span class="phase-tag">${i===0?"CODE FIRST · WORKED ANSWER":`QUESTION ${i+1} · EXAM-STYLE MODEL`}</span><h2>${i===0?"Code First · "+escape(lesson.t):"Answer and working"}</h2><p><strong>QUESTION:</strong> ${escape(q)}</p>${i===0?`<pre class="solution-code">${escape(lesson.k.code)}</pre>`:""}<div class="answer-heading">MODEL ANSWER</div><pre class="solution-code">${escape(answers[i])}</pre></article></section>`);
  const html=`<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lesson ${number} · Worked answers</title>
   <link rel="stylesheet" href="../../../assets/h446-lesson/lesson-base.css?v=20261025-exit-unified1"><link rel="stylesheet" href="../../../assets/h446-lesson/lesson-classroom.css?v=20261215-exam-paper4">
   <style>body.answer-page{height:100vh;overflow:hidden;background:var(--paper)}.answer-toolbar{height:56px;position:fixed;left:0;right:0;top:0;z-index:30;padding:0 3vw;display:flex;align-items:center;gap:18px;background:#fff;border-bottom:1px solid var(--line)}.answer-toolbar a{font-weight:850;text-decoration:none}.answer-counter{margin-left:auto;font-size:15px}.answer-stage[hidden]{display:none!important}main.answer-stage-wrap{height:100vh;margin:0;max-width:none;padding:72px 3vw 76px}.answer-stage{height:100%;display:flex;gap:14px}.solution-card{min-width:0;max-width:100%;overflow:auto;flex:1;border:1px solid var(--line);background:white;border-radius:12px;padding:20px}.solution-code{white-space:pre-wrap;line-height:1.5}.answer-controls{position:fixed;left:0;right:0;bottom:0;height:62px;padding:8px 3vw;display:flex;align-items:center;gap:12px;background:white;border-top:1px solid var(--line)}.answer-controls button,.answer-controls a{font:inherit;font-weight:800;border:1px solid var(--line);border-radius:9px;padding:9px 14px;background:white;cursor:pointer;text-decoration:none}.answer-controls #next-answer{margin-left:auto;background:var(--green);color:white}@media(max-width:900px){body.answer-page{height:auto;overflow:auto}.answer-toolbar{position:sticky;height:auto;min-height:56px;padding:10px 14px;flex-wrap:wrap}main.answer-stage-wrap{height:auto;padding:16px 12px 80px}.answer-stage{height:auto}.solution-card{overflow:visible}.answer-controls{position:sticky;bottom:0}}</style></head>
   <body class="answer-page"><header class="answer-toolbar"><a href="index.html#you-do">← Back to You Do</a><strong>LESSON ${number} · WORKED ANSWERS</strong><span class="answer-counter" id="answer-counter">Answer 1 of ${questions.length}</span></header>
   <main class="answer-stage-wrap">${sections}</main><div class="answer-controls"><button type="button" id="previous-answer" disabled>← Previous</button><a href="index.html#you-do">Return to lesson</a><button type="button" id="next-answer">Next answer →</button></div>
   <script>const stages=[...document.querySelectorAll('.answer-stage')],previous=document.getElementById('previous-answer'),next=document.getElementById('next-answer'),counter=document.getElementById('answer-counter');let current=0;function showAnswer(i){current=Math.max(0,Math.min(i,stages.length-1));stages.forEach((stage,k)=>stage.hidden=k!==current);previous.disabled=current===0;next.textContent=current===stages.length-1?'Return to lesson →':'Next answer →';counter.textContent='Answer '+(current+1)+' of '+stages.length}next.onclick=()=>current<stages.length-1?showAnswer(current+1):location.assign('index.html#you-do');previous.onclick=()=>showAnswer(current-1);document.addEventListener('keydown',e=>{if(e.key==='ArrowRight')next.click();if(e.key==='ArrowLeft')previous.click()});showAnswer(0);<\/script></body></html>`;
  document.open();document.write(html);document.close();
 }

 // J277-only Code First master: one task, with a model answer on the existing answers page.
 // Any lesson not in the bank is a reserved exception and retains its current content.
 async function applyCodeFirstMaster(lesson,number){
   try{
     const response=await fetch("../code-first-master-20261021.json?v=20261021-release1");
     if(!response.ok)throw Error("Code First bank unavailable");
     const entry=(await response.json()).lessons[String(number)];
     if(!entry)return;
     const paper=String(lesson.s||"").startsWith("2.")?String(entry.paper1||"").match(/^(1\.\d+(?:\.\d+)?)(?:\s+(.+))?$/):null;
     lesson.k={...lesson.k,q:entry.task,code:entry.starter,p:[],a:"MODEL "+entry.language+"\n"+entry.model+"\n\nEXPECTED RESULT\n"+entry.expected};
     if(paper){lesson.k.paper1Ref=paper[1];lesson.k.paper1Topic=paper[2]||"";}
     else{delete lesson.k.paper1Ref;delete lesson.k.paper1Topic;}
   }catch(error){console.error("J277 Code First: bank could not load; original task retained.",error);}
 }
 // Reuse the exact exam question and answer from the preceding ordinary
 // lesson as previous-learning practice. Lesson 004's predecessor 003 uses
 // the old standalone format, so its existing exam prompt is sourced as-is.
 async function rhsAutumn1Previous(number,lesson,all){
   const n=Number(number);
   if(n===4)return {
     q:"Explain why technicians may prefer hexadecimal to enter a long binary security code.",
     a:"It is shorter/easier to read and enter, reduces input errors, and converts directly to binary in 4-bit groups.",
      modelComplete:true, // Reviewed complete unmarked model; no credit values authored.
     from:"003"
   };
   const prev=String(n-1).padStart(3,"0");
   let earlier=all[prev];
   if(!earlier){
     const group=n-1<=8?"004-008":n-1<=13?"009-013":"014-018";
     try{
       const response=await fetch("../autumn1-"+group+".json?v=20261122-original-retrieval1",{cache:"no-store"});
       if(response.ok)earlier=(await response.json())[prev];
     }catch(e){console.warn("J277 previous exam source unavailable",prev);}
   }
   if(!earlier||!Array.isArray(earlier.e))return null;
   const originals=new Set(lesson.e.map(pair=>String(pair[0]||"").trim().toLowerCase()));
   const match=earlier.e.slice().reverse().find(pair=>Array.isArray(pair)&&
     typeof pair[0]==="string"&&typeof pair[1]==="string"&&pair[1].trim()&&
     !originals.has(pair[0].trim().toLowerCase()));
   return match?{q:match[0],a:match[1],from:prev}:null;
 }
 function load(number,mode){
  const n=Number(number),from=n<=8?"004-008":n<=13?"009-013":"014-018";
  fetch("../autumn1-"+from+".json?v=20261014-donow1",{cache:"no-store"}).then(r=>{if(!r.ok)throw Error("Cannot load lesson data");return r.json()}).then(async all=>{
   let data=all[String(number)],centralInstructions=null;if(!data)throw Error("Missing lesson "+number);
   await applyJ277Retrieval(data,number);
   await applyCodeFirstMaster(data,number);
   if(!Array.isArray(data.r)||data.r.length!==4||!Array.isArray(data.v)||data.v.length<3||!Array.isArray(data.e)||data.e.length<3)throw Error("Incomplete lesson "+number);
   if(mode!=="answers"&&new URLSearchParams(location.search).get("central-early-examples")==="1"){
    const adapter=await import("/data/database/central-j277-early-examples.mjs");
    const projected=await adapter.loadEarlyExamples(String(number),data,fetch);
    data=projected.data;centralInstructions=projected.instructions;
   }
   if(mode==="answers")renderAnswers(number,data);
   else renderLesson(number,data,Number(number)===18?null:await rhsAutumn1Previous(number,data,all),centralInstructions);
  }).catch(e=>{document.body.innerHTML='<p style="padding:24px;font:700 18px Arial,sans-serif">Lesson could not load: '+escape(e.message)+'</p>';});
 }
 window.J277Autumn1={render:load};
})();
