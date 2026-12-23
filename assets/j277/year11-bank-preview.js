/* J277 Year 11 mapped exam bank: retain original Code First/check;
 * replace only archived older exam questions with mapped RHS bank Q&A.
 * Original seven You Do stages become Code First, one or more question pages,
 * and one marking screen per mapped question. Never add a lesson phase.
 */
(function(){
  "use strict";
  var match=location.pathname.match(/^\/lessons\/j277\/lesson-(\d{3})\/(?:index\.html)?$/);
  var lessonId=match&&match[1];
  var allowlist=["096","097","098","099","100","101","102","103","104","105","106","107","108","109","110","111","112","114","115","116","117","118","119","122","123","124","125","126","127","128","129","130","131","132","133","134","135","136","137","138","139","140","141","142","145","146","147","148","149","150","151","152","153","154","155","158","159","160","161","162","163","164"]; // Mapped Year 11 lessons only; protected timed lessons unchanged.
  if(!lessonId || allowlist.indexOf(lessonId)<0)return;
  var h446Preview=["096","100","109","110","118","137"].includes(lessonId)&&new URLSearchParams(location.search).get("youdo-style")==="h446"&&!!window.RHSYouDoLayout;

  // Approved annotation records are active by default; explicit 0 retains plain answers.
  var feedbackEnabled=new URLSearchParams(location.search).get("exam-feedback")!=="0";
  var sharedPresentation=!!window.RHSYouDoLayout;
  var specialistPaper=["106","107","115"].includes(lessonId)&&new URLSearchParams(location.search).get("paper-reference")==="1";
  // Explicit four-card comparison is limited to L096; normal adaptive grouping remains unchanged.
  var fourPreview=h446Preview&&lessonId==="096"&&new URLSearchParams(location.search).get("youdo-layout")==="4";
  var fourQuestionReview=lessonId==="129"&&new URLSearchParams(location.search).get("youdo-review")==="4";
  var host=document.getElementById("you-do");
  var rolling=host&&host.querySelector(".youdo-rolling.rhs-y-rolling");
  if(!host || host.dataset.rhsYoudoTrial!=="true" || !rolling ||
     rolling.querySelectorAll(":scope > .rhs-y-stage").length!==7)return;
  function esc(s){
    return String(s==null?"":s).replace(/[&<>"']/g,function(c){
      return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];
    });
  }
  function parseCsv(s){
    var rows=[],row=[],cell="",inQuotes=false;
    for(var i=0;i<s.length;i++){
      var c=s[i];
      if(c==='"'){
        if(inQuotes && s[i+1]==='"'){cell+='"';i++;}
        else inQuotes=!inQuotes;
      }else if(c==="," && !inQuotes){row.push(cell);cell="";}
      else if((c==="\n" || c==="\r") && !inQuotes){
        if(c==="\r" && s[i+1]==="\n")i++;
        row.push(cell);
        if(row.some(function(x){return x!=="";}))rows.push(row);
        row=[];cell="";
      }else cell+=c;
    }
    if(inQuotes)throw new Error("Unclosed CSV quote");
    if(row.length||cell){row.push(cell);rows.push(row);}
    var headers=rows.shift();
    if(!headers || headers.indexOf("rhs_question_id")<0)throw new Error("Invalid bank CSV headers");
    return rows.map(function(values){
      var record={};
      headers.forEach(function(header,i){record[header]=values[i]||"";});
      return record;
    });
  }
  function originalQuestion(s){
    return String(s||"").replace(/\s*\[\d+(?:\s*marks?)?\]\s*$/i,"").trim();
  }
  function lineBreaks(s){return esc(s).replace(/\r\n?|\n/g,"<br>");}
  function questionLines(s){
    if(sharedPresentation&&window.RHSYouDoLayout?.commandRanges){
      var raw=String(s||""),out="",last=0;
      var ranges=window.RHSYouDoLayout.commandRanges(raw).sort(function(a,b){return a.start-b.start;});
      ranges.forEach(function(r){
        if(r.start<last)return;
        out+=esc(raw.slice(last,r.start))+'<mark class="rhs-j277-command h446-youdo-command">'+esc(raw.slice(r.start,r.start+r.length))+'</mark>';
        last=r.start+r.length;
      });
      return (out+esc(raw.slice(last))).replace(/\r\n?|\n/g,"<br>");
    }
    return (window.RHSYouDoTrial?.commandWords?.(s)||esc(s)).replace(/\r\n?|\n/g,"<br>");
  }
  // Distinguish an existing scenario paragraph from a command-led task.
  // Keep every word and only split where the authored paragraph boundary is explicit.
  function questionCardText(s){
    var raw=originalQuestion(s);
    if(sharedPresentation&&window.RHSYouDoLayout?.commandRanges){
      var first=window.RHSYouDoLayout.commandRanges(raw)[0];
      if(first&&first.start>0){
        var before=raw.slice(0,first.start);
        var boundary=before.match(/\r?\n[\t ]*\r?\n\s*$/);
        if(boundary&&before.slice(0,boundary.index).trim()){
          return '<span class="rhs-bank-context">'+questionLines(before.slice(0,boundary.index))+'</span>'+
            '<span class="rhs-bank-task">'+questionLines(raw.slice(first.start))+'</span>';
        }
      }
    }
    return questionLines(raw);
  }
  // Pilot only: the four authored trace questions in Lesson 107.
  function traceParts(q){
    if(lessonId!=="107" || !q.figure || !q.answerFigure ||
      !["RHS-J277-039","RHS-J277-091","RHS-J277-163","RHS-J277-222"].includes(q.id))return null;
    var lines=originalQuestion(q.question).split(/\r?\n/);
    var start=lines.findIndex(function(l){return /^\d{2}[ \t]/.test(l);});
    if(start<0)return null;
    var end=start;
    while(end<lines.length&&/^\d{2}[ \t]/.test(lines[end]))end++;
    if(end-start<2 || lines.slice(end).some(function(l){return /^\d{2}[ \t]/.test(l);}))return null;
    function prose(chunk,task){
      return chunk.join("\n").trim().split(/\n\s*\n/).filter(Boolean).map(function(p){
        var isTask=task||/^(Trace|Complete)\b/i.test(p);
        return '<p class="'+(isTask?'rhs-trace-task':'rhs-trace-prose')+'">'+questionLines(p)+'</p>';
      }).join("");
    }
    var code='<pre class="rhs-trace-code"><code>'+lines.slice(start,end).map(function(line){
      return '<span class="rhs-trace-code-line"><span class="rhs-trace-line-number">'+esc(line.slice(0,2))+'</span><span class="rhs-trace-code-text">'+esc(line.slice(3))+'</span></span>';
    }).join("")+'</code></pre>';
    return {before:prose(lines.slice(0,start),false),code:code,after:prose(lines.slice(end),true)};
  }
  // Use exactly the same geometry for the blank and worked trace table.
  function traceCard(q,trace,index,total,reveal){
    var image='<img class="rhs-trace-figure" src="'+esc(reveal?q.answerFigure:q.figure)+'" alt="'+esc(reveal?q.answer:"Blank trace table")+'" loading="eager">';
    return '<section class="rhs-bank-card rhs-bank-trace-pilot">'+
      '<div class="rhs-bank-card-head"><span>'+(reveal?'QUESTION '+(index+1)+' OF '+total:'Q'+(index+1))+'</span><span>'+q.marks+' MARK'+(q.marks===1?'':'S')+'</span></div>'+
      trace.before+'<div class="rhs-trace-body">'+trace.code+image+
      (reveal?'<div class="rhs-trace-fallback" hidden>'+lineBreaks(q.answer)+'</div>':"")+
      '</div>'+trace.after+
      (reveal?'<p class="rhs-trace-marking"><strong>Marking guidance:</strong> '+lineBreaks(q.rule)+'</p>':"")+
      '<span class="rhs-bank-source">'+esc(q.reference)+'</span></section>';
  }
  // Lesson 115: paired wide table/code artwork, using the tested flow-card geometry.
  function wideCard(q,index,total,reveal){
    if(lessonId!=="115" || !q.figure || !q.answerFigure ||
      !["RHS-J277-115","RHS-J277-161"].includes(q.id))return null;
    var raw=originalQuestion(q.question);
    var split=raw.match(/\n\s*\n(?=(?:Write|Choose)\b)/);
    var context=split?raw.slice(0,split.index):"";
    var task=split?raw.slice(split.index+split[0].length):raw;
    return '<section class="rhs-bank-card rhs-bank-flow-pilot">'+
      '<div class="rhs-bank-card-head"><span>'+(reveal?'QUESTION '+(index+1)+' OF '+total:'Q'+(index+1))+'</span><span>'+q.marks+' MARK'+(q.marks===1?'':'S')+'</span></div>'+
      '<div class="rhs-flow-body"><div class="rhs-flow-copy">'+
      (context?'<p class="rhs-flow-context">'+questionLines(context)+'</p>':"")+
      '<p class="rhs-flow-task">'+questionLines(task)+'</p>'+
      (reveal?'<p class="rhs-flow-marking"><strong>Marking guidance:</strong> '+lineBreaks(q.rule)+'</p>':"")+
      '</div><div class="rhs-flow-art">'+
      '<img class="rhs-flow-figure" src="'+esc(reveal?q.answerFigure:q.figure)+'" alt="'+esc(reveal?q.answer:"Question illustration")+'" loading="eager">'+
      (reveal?'<div class="rhs-flow-fallback" hidden>'+lineBreaks(q.answer)+'</div>':"")+
      '</div></div><span class="rhs-bank-source">'+esc(q.reference)+'</span></section>';
  }
  // Reuse the approved specialist card for other illustrated bank records.
  // Preserve both authored question and answer text until the individual SVG
  // has been checked for completeness. A question-only diagram stays available
  // on the answer screen; an answer-only diagram never appears on a question.
  function graphicCard(q,index,total,reveal){
    var art=reveal?(q.answerFigure||q.figure):q.figure;
    if(!art)return null;
    var raw=originalQuestion(q.question);
    var split=raw.match(/\n\s*\n(?=(?:Analyse|Calculate|Choose|Classify|Complete|Correct|Decide|Describe|Determine|Draw|Explain|For each|Give|Identify|Match|Name|Provide|Rewrite|Select|Show|State|Supply|Trace|Use|Work out|Write)\b)/i);
    var context=split?raw.slice(0,split.index):"";
    var task=split?raw.slice(split.index+split[0].length):raw;
    function renderText(value,cls){
      if(!value)return "";
      // Preserve numbered code as code, including indentation and line numbers.
      var lines=value.split(/\r?\n/),out="",prose=[],code=[];
      function flushProse(){
        if(prose.length&&prose.join("\n").trim())out+='<p class="'+cls+'">'+questionLines(prose.join("\n").trim())+'</p>';
        prose=[];
      }
      function flushCode(){
        if(code.length)out+='<pre class="rhs-graphic-code"><code>'+esc(code.join("\n"))+'</code></pre>';
        code=[];
      }
      lines.forEach(function(line){
        if(/^\d{2}[ \t]/.test(line)){flushProse();code.push(line);}
        else{flushCode();prose.push(line);}
      });
      flushCode();flushProse();return out;
    }
    var worked=reveal&&!!q.answerFigure;
    return '<section class="rhs-bank-card rhs-bank-flow-pilot rhs-bank-graphic-card">'+
      '<div class="rhs-bank-card-head"><span>'+(reveal?'QUESTION '+(index+1)+' OF '+total:'Q'+(index+1))+'</span><span>'+q.marks+' MARK'+(q.marks===1?'':'S')+'</span></div>'+
      '<div class="rhs-flow-body"><div class="rhs-flow-copy">'+
      renderText(context,"rhs-flow-context")+renderText(task,"rhs-flow-task")+
      (reveal?'<p class="rhs-graphic-answer">'+lineBreaks(q.answer)+'</p><p class="rhs-flow-marking"><strong>Marking guidance:</strong> '+lineBreaks(q.rule)+'</p>':"")+
      '</div><div class="rhs-flow-art">'+
      '<img class="rhs-flow-figure" src="'+esc(art)+'" alt="'+esc(worked?q.answer:"Question illustration")+'" loading="eager">'+
      (reveal?'<div class="rhs-flow-fallback" hidden>Diagram unavailable. The answer text and marking guidance remain available.</div>':"")+
      '</div></div><span class="rhs-bank-source">'+esc(q.reference)+'</span></section>';
  }

  // Use authored working only where it matches the verified bank answer.
  // Keep the original mark rule visible. Do not infer credit from semicolons.
  function workedAnswerMarkup(q){
    var w=q.workedAnswer;
    if(!w||w.expected!==q.answer||!Array.isArray(w.lines)||!w.lines.length)return "";
    var grid="";
    if(w.headers||w.rows){
      if(!Array.isArray(w.headers)||!w.headers.length||
         !Array.isArray(w.rows)||!w.rows.every(function(r){return Array.isArray(r)&&r.length===w.headers.length;})||
         (w.rowLabels&&(!Array.isArray(w.rowLabels)||w.rowLabels.length!==w.rows.length)))return "";
      grid='<table aria-label="'+esc(w.title)+' working grid"><thead><tr>'+
        (w.rowLabels?'<th scope="col">Step</th>':"")+
        w.headers.map(function(h){return '<th scope="col">'+esc(h)+'</th>';}).join("")+'</tr></thead><tbody>'+
        w.rows.map(function(row,i){return '<tr>'+(w.rowLabels?'<th scope="row">'+esc(w.rowLabels[i])+'</th>':"")+
          row.map(function(v){return '<td>'+esc(v)+'</td>';}).join("")+'</tr>';}).join("")+'</tbody></table>';
    }
    return '<div class="rhs-binary-worked" data-example-count="1"><div class="rhs-binary-example"><div class="rhs-binary-title">'+esc(w.title)+'</div>'+grid+
      w.lines.map(function(line,i){return '<div class="rhs-binary-line"><span>'+esc(line)+'</span>'+
        (i===w.lines.length-1?'<span class="rhs-teacher-tick" aria-label="Correct complete response">✓</span>':"")+'</div>';}).join("")+'</div></div>';
  }
  function bankModelAnswer(q){
    if(q.studentModelMarkup)return q.studentModelMarkup;
    var worked=workedAnswerMarkup(q);
    if(worked)return worked;
    // Explicitly authored one-mark, single-answer rules may receive one tick.
    // Keep multi-mark, alternative and specialist schemes unchanged.
    var one=q.marks===1&&/^(?:1|one) correct (?:answer|option|selection)\.?$/i.test(String(q.rule||"").trim())&&
      !/[;\r\n]/.test(q.answer)&&!/(?:\bor\b|\bany\b|\baccept\b)/i.test(q.answer);
    return one?'<div class="rhs-marked-script"><div class="rhs-marked-response"><span class="rhs-response-text">'+esc(q.answer)+'</span><span class="rhs-teacher-tick" aria-label="Correct complete response">✓</span></div></div>':answerParts(q.answer);
  }
  function answerParts(s){
    // Semicolons in the already-authored answer are presentation separators,
    // not automatically separate credited marks. The marking rule controls credit.
    var parts=String(s||"").split(/;\s*|\r?\n+/).map(function(x){return x.trim();}).filter(Boolean);
    return parts.map(function(text){
      return '<p class="rhs-bank-answer-point">'+esc(text)+'</p>';
    }).join("");
  }
  function header(name,detail){
    return '<div class="rhs-bank-head"><span>'+esc(name)+'</span><span>'+esc(detail)+'</span></div>';
  }
  // Until the classroom screen is measurable, use safe single-question pages.
  // Once active, the shared fit check chooses 4, 3, 2 or 1 based only on
  // available space, never on question type, length or lesson number.
  function questionGroups(items){
    return items.map(function(q){return [q];});
  }
  function intro(items,start,totalCount,totalMarks,pageIndex,pageCount){
    var last=start+items.length;
    var range="Q"+(start+1)+(items.length>1?"–"+last:"")+" OF "+totalCount;
    return '<article class="exam-card youdo-question rhs-y-stage rhs-bank-stage rhs-bank-question-stage" data-rhs-question-page="'+(pageIndex+1)+'" hidden>'+
      header("ADDITIONAL EXAM PRACTICE · "+range,
        totalCount+" QUESTIONS · "+totalMarks+" MARKS")+
      '<div class="rhs-bank-grid" data-count="'+items.length+'">'+items.map(function(q,i){
        var wide=items.length===1?wideCard(q,start+i,totalCount,false):null;
        if(wide)return wide;
        var trace=items.length===1?traceParts(q):null;
        if(trace)return traceCard(q,trace,start+i,totalCount,false);
        var graphic=items.length===1?graphicCard(q,start+i,totalCount,false):null;
        if(graphic)return graphic;
        return '<section class="rhs-bank-card">'+
          '<div class="rhs-bank-card-head"><span>Q'+(start+i+1)+'</span><span>'+q.marks+' MARK'+(q.marks===1?'':'S')+'</span></div>'+
          '<p class="rhs-bank-prompt">'+(h446Preview||items.length===4?questionCardText(q.question):questionLines(originalQuestion(q.question)))+'</p>'+
          (q.figure?'<img class="rhs-bank-question-figure" src="'+esc(q.figure)+'" alt="Question diagram">':"")+
          '<span class="rhs-bank-source">'+esc(q.reference)+'</span></section>';
      }).join("")+'</div></article>';
  }
  function questionPageMarkup(groups,questions){
    var start=0,totalMarks=questions.reduce(function(sum,q){return sum+q.marks;},0);
    return groups.map(function(group,i){
      var page=intro(group,start,questions.length,totalMarks,i,groups.length);
      start+=group.length;
      return page;
    }).join("");
  }
  function overflows(stage){
    // Measure while invisible but laid out; never expose a temporary question.
    stage.style.visibility="hidden";
    stage.hidden=false;
    var nodes=[stage].concat(Array.from(stage.querySelectorAll(".rhs-bank-grid,.rhs-bank-card")));
    var result=nodes.some(function(node){
      return node.clientHeight>0 && node.scrollHeight>node.clientHeight+3;
    });
    stage.hidden=true;
    stage.style.visibility="";
    return result;
  }
  // Only these two worked flowcharts need the tall-art answer layout.
  function flowScreen(q,index,total){
    if(lessonId!=="106" || q.figure || !q.answerFigure ||
      !["RHS-J277-036","RHS-J277-145"].includes(q.id))return null;
    var raw=originalQuestion(q.question);
    var split=raw.match(/\.\s+(?=(?:Design|Draw)\b)/);
    var context=split?raw.slice(0,split.index+1):"";
    var task=split?raw.slice(split.index+split[0].length):raw;
    return '<article class="exam-card youdo-question rhs-y-stage rhs-bank-stage rhs-bank-review-stage rhs-flow-review" hidden>'+
      '<div class="rhs-bank-grid" data-count="1"><section class="rhs-bank-card rhs-bank-flow-pilot">'+
      '<div class="rhs-bank-card-head"><span>QUESTION '+(index+1)+' OF '+total+'</span><span>'+q.marks+' MARK'+(q.marks===1?'':'S')+'</span></div>'+
      '<div class="rhs-flow-body"><div class="rhs-flow-copy">'+
      (context?'<p class="rhs-flow-context">'+questionLines(context)+'</p>':"")+
      '<p class="rhs-flow-task">'+questionLines(task)+'</p>'+
      '<p class="rhs-flow-marking"><strong>Marking guidance:</strong> '+lineBreaks(q.rule)+'</p>'+
      '</div><div class="rhs-flow-art">'+
      '<img class="rhs-flow-figure" src="'+esc(q.answerFigure)+'" alt="'+esc(q.answer)+'" loading="eager">'+
      '<div class="rhs-flow-fallback" hidden>'+lineBreaks(q.answer)+'</div></div></div>'+
      '<span class="rhs-bank-source">'+esc(q.reference)+'</span></section></div></article>';
  }
  // The reference component owns the responsive layout; authored question,
  // answer, figures, marking guidance and source remain authoritative.
  function specialistPaperScreen(q,index,total){
    if(!q.answerFigure)return null;
    var trace=traceParts(q);
    var question=trace?trace.before+trace.code.replace('class="rhs-trace-code"','class="rhs-trace-code rhs-paper-code"')+trace.after:
      '<div class="rhs-paper-question">'+questionLines(originalQuestion(q.question))+'</div>';
    if(q.figure)question+='<img class="rhs-paper-figure" src="'+esc(q.figure)+'" alt="Question illustration" loading="eager">';
    var answer='<span class="rhs-paper-label">MODEL ANSWER</span>'+
      '<img class="rhs-paper-figure rhs-flow-figure" src="'+esc(q.answerFigure)+'" alt="'+esc(q.answer)+'" loading="eager">'+
      '<div class="rhs-flow-fallback" hidden>Diagram unavailable. The authored answer and marking guidance are shown below.</div>'+
      '<div class="rhs-paper-guidance"><strong>Acceptable answer points:</strong> '+lineBreaks(q.answer)+'</div>'+
      '<div class="rhs-paper-guidance"><strong>Marking guidance:</strong> '+lineBreaks(q.rule)+'</div>'+
      '<div class="rhs-paper-note">'+esc(q.reference)+'</div>';
    return '<article class="exam-card youdo-question rhs-y-stage rhs-bank-stage rhs-bank-review-stage rhs-flow-review rhs-paper-pilot-stage" hidden>'+
      header("SELF-MARK · QUESTION "+(index+1)+" OF "+total,q.marks+" MARK"+(q.marks===1?"":"S"))+
      '<div class="rhs-paper"><div class="rhs-paper-pair"><div class="rhs-paper-panel">'+question+
      '</div><div class="rhs-paper-panel">'+answer+'</div></div></div></article>';
  }
  function markScreen(q,index,total){
    var paper=specialistPaper?specialistPaperScreen(q,index,total):null;
    if(paper)return paper;
    var wide=wideCard(q,index,total,true);
    if(wide)return '<article class="exam-card youdo-question rhs-y-stage rhs-bank-stage rhs-bank-review-stage rhs-flow-review" hidden>'+
      '<div class="rhs-bank-grid" data-count="1">'+wide+'</div></article>';
    var flow=flowScreen(q,index,total);
    if(flow)return flow;
    var trace=traceParts(q);
    if(trace)return '<article class="exam-card youdo-question rhs-y-stage rhs-bank-stage rhs-bank-review-stage rhs-trace-review" hidden>'+
      '<div class="rhs-bank-grid" data-count="1">'+traceCard(q,trace,index,total,true)+'</div></article>';
    var graphic=graphicCard(q,index,total,true);
    if(graphic)return '<article class="exam-card youdo-question rhs-y-stage rhs-bank-stage rhs-bank-review-stage rhs-flow-review" hidden>'+
      '<div class="rhs-bank-grid" data-count="1">'+graphic+'</div></article>';
    return '<article class="exam-card youdo-question rhs-y-stage rhs-bank-stage rhs-bank-review-stage" hidden>'+
      header((sharedPresentation?"QUESTION ":"SELF-MARK · QUESTION ")+(index+1)+" OF "+total,
        q.marks+" MARK"+(q.marks===1?'':'S'))+
      '<div class="rhs-j277-answer-layout"><div class="rhs-bank-review-question">'+
      (sharedPresentation?'':'<span class="rhs-bank-label">QUESTION · '+esc(q.id)+'</span>')+
      '<p>'+(sharedPresentation?questionCardText(q.question):questionLines(originalQuestion(q.question)))+'</p>'+
      (q.figure?'<img class="rhs-bank-question-figure" src="'+esc(q.figure)+'" alt="Question diagram">':"")+
      '</div>'+
      '<div class="rhs-bank-answer-area'+(q.answerFigure?' rhs-bank-answer-area--with-figure':'')+'">'+
      (q.answerFigure?'<figure class="rhs-bank-answer-figure"><img src="'+esc(q.answerFigure)+'" alt="Worked answer diagram" loading="eager"></figure>':"")+
      '<div class="rhs-bank-answer-content">'+
      '<span class="rhs-bank-label">'+(q.studentModelMarkup?'STUDENT MODEL ANSWER · PREVIEW':'ACCEPTABLE ANSWER POINTS')+'</span>'+
      '<div class="rhs-bank-answer-list">'+bankModelAnswer(q)+'</div>'+
      '<div class="rhs-bank-scoring">'+(q.bandedModel?'':'<span class="rhs-bank-label">HOW TO AWARD MARKS</span><p>'+lineBreaks(q.rule)+'</p>')+(q.studentModelMarkup?'<details><summary>Teacher answer points</summary><p>'+lineBreaks(q.answer)+'</p></details>':"")+(q.studentModelWorking?'<details><summary>Database student working</summary><pre style="white-space:pre-wrap">'+esc(q.studentModelWorking)+'</pre></details>':"")+'</div>'+
      '<div class="rhs-bank-source">'+esc(q.reference)+'</div>'+
      '</div></div></div></article>';
  }
  async function load(){
    var urls=[
      "/data/exam-questions/j277-youdo-lesson-map.json?v=20261122-y11-artwork-b2",
      "/data/exam-questions/j277-rhs-practice-drafts.csv?v=20261122-y11-artwork-b2"
    ];
    var results=await Promise.all(urls.map(function(url){
      return fetch(url,{cache:"no-store"}).then(function(response){
        if(!response.ok)throw new Error("Question source unavailable ("+response.status+")");
        return response.text();
      });
    }));
    var map=JSON.parse(results[0]);
    var row=(map.lessons||[]).find(function(v){return v.lesson_id===lessonId;});
    if(!row || !Array.isArray(row.additional_exam_practice))
      throw new Error("Expected mapped Year 11 questions for lesson "+lessonId);
    var assignment=row.additional_exam_practice||[];
    if(assignment.length<1 || assignment.length>6)throw new Error("Expected one to six mapped exam questions for lesson "+lessonId);
    var studentPilot=["096","100","129"].includes(lessonId)&&new URLSearchParams(location.search).get("student-answer")==="1";
    var studentRenderer=studentPilot?await import("/assets/rhs-youdo/student-answer-pilot.mjs?v=20261216-student-pilot2"):null;
    var studentBank=studentRenderer?studentRenderer.parseBank(results[1]):null;
    var centralStudent=null;
    if(studentPilot&&new URLSearchParams(location.search).get("central-question")==="1"){
      try{
        var central=await import("/data/database/central-specialist-preview.mjs");
        centralStudent=await central.openSpecialistPreview(results[1],"J277",lessonId);
      }catch(error){console.warn("J277 central student preview: existing route retained",error);}
    }
    function studentOutput(slot,format){
      var record=studentBank.get(slot.rhs_question_id);
      var answer=studentRenderer.selectModel(record,slot.rhs_question_id,slot.marks);
      var legacy=format==="working"?answer:studentRenderer.modelMarkup(answer,format);
      if(centralStudent){
        try{
          var candidate=centralStudent(slot.rhs_question_id,slot.marks,format);
          if(JSON.stringify(candidate.record)!==JSON.stringify(record)||candidate.output!==legacy)throw Error("Central student answer differs from original");
          return candidate.output;
        }catch(error){console.warn("J277 central student preview: existing answer retained",slot.rhs_question_id,error);}
      }
      return legacy;
    }
    var records=parseCsv(results[1]);
    var bank=new Map(records.map(function(item){return [item.rhs_question_id,item];}));
    var ids=new Set();
    var mapped=assignment.map(function(slot){
      var src=bank.get(slot.rhs_question_id);
      if(!src || ids.has(slot.rhs_question_id))throw new Error("Missing or duplicate mapped question");
      ids.add(slot.rhs_question_id);
      if(src.ocr_reference!==slot.ocr_reference ||
         Number(src.marks)!==slot.marks ||
         !src.rhs_question_text || !src.rhs_verified_answer_points ||
         !src.rhs_verified_marking_rule ||
         slot.editorial_status!=="candidate_pending_final_approval" ||
         !["no_visual_needed","requires_source_figure_review"].includes(slot.visual_decision) ||
         ((src.visual_status==="not_required") !== (slot.visual_decision==="no_visual_needed")))
        throw new Error("Question metadata needs additional review: "+slot.rhs_question_id);
      return {
        id:slot.rhs_question_id,marks:slot.marks,reference:src.ocr_reference,
        question:src.rhs_question_text,answer:src.rhs_verified_answer_points,
        rule:src.rhs_verified_marking_rule,workedAnswer:slot.worked_answer,
        studentModelMarkup:studentRenderer&&slot.visual_decision==="no_visual_needed"&&!slot.worked_answer?studentOutput(slot,["RHS-J277-220","RHS-J277-221"].includes(slot.rhs_question_id)?"code":"prose"):"",
        studentModelWorking:studentRenderer&&slot.rhs_question_id==="RHS-J277-002"&&slot.worked_answer?studentOutput(slot,"working"):"",
        // Question and worked-answer SVGs remain separate.
        // Internal review statuses never appear on lesson screens.
        figure:/^\/assets\/j277\/exam-figures\/[\w-]+\.svg$/.test(src.rhs_visual_question_svg||"")
          ?src.rhs_visual_question_svg:"",
        answerFigure:/^\/assets\/j277\/exam-figures\/[\w-]+\.svg$/.test(src.rhs_visual_answer_svg||"")
          ?src.rhs_visual_answer_svg:"",
        visualPending:slot.visual_decision==="requires_source_figure_review"
      };
    });
    // Only explicitly reviewed, mapped non-specialist answers; preserve all guards.
    if(feedbackEnabled){
      try{
        var approved=new Set(["RHS-J277-118","RHS-J277-133","RHS-J277-135","RHS-J277-141","RHS-J277-142","RHS-J277-143","RHS-J277-026","RHS-J277-027","RHS-J277-028","RHS-J277-029","RHS-J277-077","RHS-J277-058","RHS-J277-059","RHS-J277-005","RHS-J277-061","RHS-J277-022","RHS-J277-023","RHS-J277-071","RHS-J277-019","RHS-J277-024","RHS-J277-214","RHS-J277-110","RHS-J277-114","RHS-J277-132","RHS-J277-148","RHS-J277-149","RHS-J277-150","RHS-J277-156","RHS-J277-160","RHS-J277-167","RHS-J277-168","RHS-J277-205","RHS-J277-207","RHS-J277-208","RHS-J277-025","RHS-J277-032","RHS-J277-037","RHS-J277-042","RHS-J277-041","RHS-J277-096","RHS-J277-097","RHS-J277-094","RHS-J277-095","RHS-J277-052","RHS-J277-053","RHS-J277-100","RHS-J277-103","RHS-J277-104","RHS-J277-113","RHS-J277-152","RHS-J277-159","RHS-J277-164","RHS-J277-209","RHS-J277-050","RHS-J277-043","RHS-J277-092","RHS-J277-093","RHS-J277-108","RHS-J277-137","RHS-J277-139","RHS-J277-140","RHS-J277-210","RHS-J277-220","RHS-J277-221","RHS-J277-224","RHS-J277-085","RHS-J277-046","RHS-J277-090","RHS-J277-031","RHS-J277-109","RHS-J277-111","RHS-J277-126","RHS-J277-127","RHS-J277-151","RHS-J277-179","RHS-J277-180","RHS-J277-185","RHS-J277-199","RHS-J277-200","RHS-J277-038","RHS-J277-064","RHS-J277-080","RHS-J277-081","RHS-J277-012","RHS-J277-011","RHS-J277-014","RHS-J277-063","RHS-J277-008","RHS-J277-009","RHS-J277-065","RHS-J277-066","RHS-J277-075","RHS-J277-013","RHS-J277-157","RHS-J277-158","RHS-J277-176","RHS-J277-177","RHS-J277-204","RHS-J277-016","RHS-J277-017","RHS-J277-045","RHS-J277-079","RHS-J277-119","RHS-J277-121","RHS-J277-122","RHS-J277-123","RHS-J277-124","RHS-J277-131","RHS-J277-134","RHS-J277-034","RHS-J277-035","RHS-J277-056","RHS-J277-070","RHS-J277-072","RHS-J277-073","RHS-J277-076","RHS-J277-082","RHS-J277-083","RHS-J277-087","RHS-J277-088","RHS-J277-089","RHS-J277-106","RHS-J277-146","RHS-J277-147","RHS-J277-170","RHS-J277-171","RHS-J277-173","RHS-J277-174","RHS-J277-181","RHS-J277-182","RHS-J277-184","RHS-J277-187","RHS-J277-188","RHS-J277-189","RHS-J277-192","RHS-J277-193","RHS-J277-195","RHS-J277-198","RHS-J277-202","RHS-J277-203","RHS-J277-215","RHS-J277-216","RHS-J277-223","RHS-J277-004","RHS-J277-006","RHS-J277-067"]);
        var candidates=mapped.filter(q=>approved.has(q.id)&&!q.figure&&!q.answerFigure&&!q.workedAnswer&&!q.visualPending);
        if(candidates.length){
          var feedback=await import("/assets/rhs-youdo/exam-feedback-preview.mjs?v=20261216-feedback13");
          var configResponse=await fetch("/data/exam-questions/exam-feedback-pilot.json",{cache:"no-store"});
          if(!configResponse.ok)throw Error("Feedback configuration unavailable");
          var pointText=await configResponse.text(),configs=JSON.parse(pointText),rendered=[];
          var centralPoint=null;
          if(new URLSearchParams(location.search).get("central-question")==="1"){
            var central=await import("/data/database/central-j277-preview.mjs");
            centralPoint=await central.openJ277Preview(results[1],pointText,"point");
          }
          for(var q of candidates){
            try{
              var src=bank.get(q.id);
              if(!src||src.visual_status!=="not_required"||Number(src.marks)!==q.marks)throw Error("Mapping changed");
              var model=feedback.groupModel(src,configs[q.id]);
              if(model.max!==q.marks||model.groups.filter(g=>g.credited).length!==q.marks)throw Error("Incorrect award groups");
              var template=document.createElement("template");
              // New annotations are local marking-rule checks only; do not display
              // unconfirmed OCR commentary on these additional classroom previews.
              var legacyMarkup=feedback.feedbackMarkup(src,configs[q.id],{includeFeedback:q.id==="RHS-J277-214"});
              var chosenMarkup=legacyMarkup;
              if(centralPoint){
                var candidate=centralPoint(q.id,q.marks);
                if(JSON.stringify(candidate.record)!==JSON.stringify(src)||candidate.markup!==legacyMarkup)
                  throw Error("Central point preview differs from original");
                chosenMarkup=candidate.markup;
              }
              template.innerHTML=chosenMarkup;
              if(template.content.querySelectorAll(".rhs-award-tick").length!==q.marks)throw Error("Incorrect tick count");
              template.content.querySelector(".rhs-feedback-total")?.remove();
              rendered.push([q,template.innerHTML]);
            }catch(error){console.warn("J277 feedback pilot: existing answer retained",q.id,error);}
          }
          if(rendered.length){
            var sheet=document.createElement("link");
            sheet.rel="stylesheet";
            sheet.href="/assets/rhs-youdo/exam-feedback-preview.css?v=20261218-float1";
            await new Promise((resolve,reject)=>{sheet.onload=resolve;sheet.onerror=()=>{sheet.remove();reject(Error("Feedback stylesheet unavailable"));};document.head.append(sheet);});
            rendered.forEach(([q,html])=>q.studentModelMarkup=html);
          }
        }
      }catch(error){console.warn("J277 feedback pilot: existing answer retained",error);}
    }
    // PEE: exact mapped IDs with stored band guidance.
    // RHS-J277-015 remains held for its existing wording review.
    var peeIds=lessonId==="141"?["RHS-J277-084","RHS-J277-178"]:lessonId==="155"?["RHS-J277-130"]:[];
    if(peeIds.length&&feedbackEnabled){
      try{
        var [banded,bandResponse]=await Promise.all([
          import("/assets/rhs-youdo/banded-response-preview.mjs?v=20261218-float1"),
          fetch("/data/exam-questions/banded-response-preview.json",{cache:"no-store"})
        ]);
        if(!bandResponse.ok)throw Error("Banded response configuration unavailable");
        var bandText=await bandResponse.text(),bandConfigs=JSON.parse(bandText),peePlans=[];
        var centralBand=null;
        if(new URLSearchParams(location.search).get("central-question")==="1"){
          var central=await import("/data/database/central-j277-preview.mjs");
          centralBand=await central.openJ277Preview(results[1],bandText,"banded");
        }
        for(var id of peeIds){
          try{
            var matches=mapped.filter(q=>q.id===id),target=matches[0],record=bank.get(id);
            if(matches.length!==1||!record||target.marks!==8||Number(record.marks)!==8||record.visual_status!=="not_required"||
               target.figure||target.answerFigure||target.workedAnswer||target.visualPending||
               target.question!==record.rhs_question_text||target.answer!==record.rhs_verified_answer_points||target.rule!==record.rhs_verified_marking_rule)
              throw Error("Banded response mapping changed");
            var bandConfig=bandConfigs[id];
            if(bandConfig?.range_status!=="stored_guidance"||bandConfig?.teaching_annotations?.kind!=="PEE")
              throw Error("Banded response configuration requires review");
            var bandTemplate=document.createElement("template");
            var legacyBandMarkup=banded.bandedResponseMarkup(record,bandConfig);
            var chosenBandMarkup=legacyBandMarkup;
            if(centralBand){
              var candidate=centralBand(id,target.marks);
              if(JSON.stringify(candidate.record)!==JSON.stringify(record)||candidate.markup!==legacyBandMarkup)throw Error("Central banded preview differs from original");
              chosenBandMarkup=candidate.markup;
            }
            bandTemplate.innerHTML=chosenBandMarkup;
            if(!bandTemplate.content.querySelector(".rhs-banded-response")||
               !bandTemplate.content.querySelector(".rhs-band-teaching-legend")||
               bandTemplate.content.querySelectorAll(".rhs-band-teaching-target").length!==bandConfig.teaching_annotations.labels.length||
               bandTemplate.content.querySelector(".rhs-award-tick"))
              throw Error("Banded response presentation requires review");
            if(new URLSearchParams(location.search).get("assessment-variants")==="1"){
              var sharedBank=await import("/assets/rhs-youdo/assessment-bank-host.mjs");
              var stages=await sharedBank.prepareBankResponse(record);
              if(stages){target.responseStages=stages;target.mountResponse=sharedBank.mountBankResponse;}
            }
            peePlans.push([target,bandTemplate.innerHTML]);
          }catch(error){console.warn("J277 PEE preview: existing answer retained",id,error);}
        }
        if(peePlans.length){
          var bandSheets=["unannotated-model-answer.css?v=20261216-model1","banded-response-preview.css?v=20261218-float1"].map(url=>{
            var sheet=document.createElement("link");
            sheet.rel="stylesheet";
            sheet.href="/assets/rhs-youdo/"+url;
            return sheet;
          });
          try{
            await Promise.all(bandSheets.map(sheet=>new Promise((resolve,reject)=>{
              sheet.onload=resolve;sheet.onerror=()=>reject(Error("Banded stylesheet unavailable"));
              document.head.append(sheet);
            })));
          }catch(error){bandSheets.forEach(sheet=>sheet.remove());throw error;}
          peePlans.forEach(([target,markup])=>{target.studentModelMarkup=markup;target.bandedModel=true;});
        }
      }catch(error){console.warn("J277 banded feedback pilot: existing answer retained",error);}
    }
    // Teacher opt-in: one existing linked programming alternative, no new answers.
    if(lessonId==="162"&&feedbackEnabled){
      try{
        var target=mapped.find(q=>q.id==="RHS-J277-214");
        var record=bank.get("RHS-J277-214");
        if(!target?.studentModelMarkup||!record||target.marks!==6||record.visual_status!=="not_required"||
           target.figure||target.answerFigure||target.workedAnswer||target.visualPending||
           target.question!==record.rhs_question_text||target.rule!==record.rhs_verified_marking_rule)
          throw Error("Alternative answer mapping changed");
        var [solutions,alternatives,response]=await Promise.all([
          import("/data/exam-questions/answer-solutions-loader.mjs"),
          import("/assets/rhs-youdo/alternative-programming-preview.mjs"),
          fetch("/data/exam-questions/alternative-programming-solutions.json",{cache:"no-store"})
        ]);
        if(!response.ok)throw Error("Alternative answer database unavailable");
        var altText=await response.text(),raw=JSON.parse(altText);
        var index=solutions.loadAnswerSolutions(bank,{[target.id]:raw[target.id]});
        var choices=solutions.answerChoices(record,index);
        if(index.rejected.length||choices.length<2)throw Error("Alternative answer requires review");
        var centralChoices=null;
        if(new URLSearchParams(location.search).get("central-question")==="1"){
          var central=await import("/data/database/central-alternative-preview.mjs");
          var candidate=await central.renderAlternativePreview(results[1],altText);
          if(JSON.stringify(candidate.record)!==JSON.stringify(record)||candidate.choices.length!==choices.length)
            throw Error("Central alternative preview differs from original");
          centralChoices=candidate.choices;
        }
        var models=choices.map((choice,i)=>{
          var template=document.createElement("template");
          var legacyMarkup=choice.solution?alternatives.alternativeMarkup(record,choice.solution):target.studentModelMarkup;
          var chosenMarkup=legacyMarkup;
          if(centralChoices){
            var c=centralChoices[i];
            if(!c||c.number!==choice.number||c.label!==choice.label||
               (choice.solution?(c.answer_id!==choice.solution.solution_id||c.markup!==legacyMarkup):
               (c.answer_id!==target.id+"-PRIMARY"||c.markup!==null)))
              throw Error("Central alternative choice differs from original");
            if(choice.solution)chosenMarkup=c.markup;
          }
          template.innerHTML=chosenMarkup;
          if(template.content.querySelectorAll(".rhs-award-tick").length!==target.marks)
            throw Error("Incorrect alternative mark count");
          template.content.querySelector(".rhs-feedback-total")?.remove();
          return {number:choice.number,label:choice.label,html:template.innerHTML};
        });
        target.answerChoices=models;
      }catch(error){console.warn("J277 alternative pilot: primary retained",error);}
    }
    // Shared progressive reveal for existing point-marked and PEE records.
    // Only exact registered bank bindings qualify; specialist layouts and
    // alternative programming choices retain their existing presentation.
    if(feedbackEnabled&&new URLSearchParams(location.search).get("assessment-variants")==="1"){
      try{
        var sharedBank=await import("/assets/rhs-youdo/assessment-bank-host.mjs");
        for(var q of mapped){
          if(q.responseStages||!q.studentModelMarkup||q.answerChoices||q.id==="RHS-J277-214"||q.figure||q.answerFigure||q.workedAnswer||q.visualPending)continue;
          var rec=bank.get(q.id);
          if(!rec||rec.visual_status!=="not_required"||Number(rec.marks)!==q.marks||q.question!==rec.rhs_question_text||q.answer!==rec.rhs_verified_answer_points||q.rule!==rec.rhs_verified_marking_rule)continue;
          try{var stages=await sharedBank.prepareBankResponse(rec);if(stages){q.responseStages=stages;q.mountResponse=sharedBank.mountBankResponse;}}
          catch(error){console.warn("J277 progressive preview: original marking retained",q.id,error);}
        }
      }catch(error){console.warn("J277 progressive preview unavailable",error);}
    }
    if(!fourQuestionReview)return mapped;
    var review=row.four_question_review;
    if(!review||review.status!=="teacher_review_pending"||review.questions.length!==2||
      JSON.stringify(review.retain_bank_ids)!==JSON.stringify(mapped.map(function(q){return q.id;})))
      throw new Error("Four-question review mapping unavailable");
    var archiveResponse=await fetch("/"+review.archive_source,{cache:"no-store"});
    if(!archiveResponse.ok)throw new Error("Archived question source unavailable");
    var archive=await archiveResponse.json();
    var extra=review.questions.map(function(q){
      if(!archive.original_exam_questions[q.original_source_index]||q.marks!==2||!q.question||!q.answer||!q.rule)
        throw new Error("Unverified original question reference");
      return {id:"RHS-review-129-"+q.original_source_index,marks:q.marks,reference:q.reference,
        question:q.question,answer:q.answer,rule:q.rule,figure:"",answerFigure:"",visualPending:false};
    });
    return extra.concat(mapped);
  }
  function replaceArchivedYouDo(questions){
    // Preserve the original Code First stages verbatim and fail closed if the
    // expected seven-stage original is absent or the bank mapping is invalid.
    if(rolling.querySelectorAll(":scope > .rhs-y-stage").length!==7)
      throw new Error("Original seven You Do screens changed; bank questions not applied");
    var oldScreens=Array.from(rolling.querySelectorAll(":scope > .rhs-y-stage"));
    if(!oldScreens[0].classList.contains("rhs-y-code-first") ||
       !oldScreens[1].classList.contains("rhs-y-code-check"))
      throw new Error("Cannot verify original Code First/answer sequence");
    var codeScreens=oldScreens.slice(0,2);
    // Before the You Do phase is visible, use a safe initial arrangement.
    // The actual screen is measured before students leave Code First.
    var groups=(fourPreview||fourQuestionReview)&&questions.length===4&&!matchMedia("(max-width:900px)").matches?[questions]:questionGroups(questions);
    host.dataset.rhsBankPreview="true";
    if(h446Preview)host.dataset.rhsH446Preview="true";
    if(sharedPresentation)host.dataset.rhsBankShared="true";
    function render(){
      var source=document.createElement("div");
      source.innerHTML=questionPageMarkup(groups,questions)+
        questions.map(function(q,i){return markScreen(q,i,questions.length);}).join("");
      var slides=Array.from(source.children);
      if(slides.length!==groups.length+questions.length ||
         slides.some(function(node){return !node.matches(".rhs-bank-stage.youdo-question");}))
        throw new Error("Unexpected exam-bank screen structure");
      // Attach controls only to eligible marking screens. The answer panel is
      // the only content replaced; the question, navigation and marking rule stay fixed.
      slides.slice(groups.length).forEach(function(stage,i){
        var q=questions[i];
        if(q?.responseStages){
          var panel=stage.querySelector(".rhs-bank-answer-area");
          if(!panel||!stage.querySelector(".rhs-bank-review-question"))throw Error("Unexpected PEE card layout");
          var mounted=q.mountResponse(stage,panel,q.responseStages,{j277:true});
          stage.dataset.assessmentQuestionId=q.id;
          if(q.id==="RHS-J277-084")window.AssessmentPEEPreview={id:q.id,stages:mounted.stages};
          return;
        }
        var choices=questions[i]?.answerChoices;
        if(!choices||choices.length<2)return;
        var answer=stage.querySelector(".rhs-bank-answer-list");
        if(!answer)return;
        var picker=document.createElement("div");
        picker.setAttribute("role","group");
        picker.setAttribute("aria-label","Answer options");
        picker.style.cssText="display:flex;gap:6px;margin:6px 0;align-items:center";
        function select(choice){
          answer.innerHTML=choice.html;
          picker.querySelectorAll("button").forEach(function(b){
            var active=Number(b.dataset.answerNumber)===choice.number;
            b.setAttribute("aria-pressed",String(active));
            b.style.background=active?"#222":"#fff";
            b.style.color=active?"#fff":"#111";
          });
        }
        choices.forEach(function(choice){
          var button=document.createElement("button");
          button.type="button";
          button.dataset.answerNumber=String(choice.number);
          button.textContent=String(choice.number);
          button.title=choice.label;
          button.setAttribute("aria-label","Answer "+choice.number+": "+choice.label);
          button.style.cssText="min-width:2.4rem;min-height:2.2rem;border:1px solid #aaa;border-radius:5px;font:inherit;cursor:pointer";
          button.addEventListener("click",function(event){event.stopPropagation();select(choice);});
          button.addEventListener("keydown",function(event){if(event.key==="Enter"||event.key===" ")event.stopPropagation();});
          picker.append(button);
        });
        answer.before(picker);
        select(choices[0]);
      });
      slides.forEach(function(node){node.hidden=true;});
      rolling.replaceChildren.apply(rolling,codeScreens.concat(slides));
      // Keep the verified answer text available if a worked SVG fails to load.
      rolling.querySelectorAll(".rhs-trace-review .rhs-trace-figure,.rhs-flow-review .rhs-flow-figure").forEach(function(img){
        function fallback(){
          var text=img.parentElement.querySelector(".rhs-trace-fallback,.rhs-flow-fallback");
          if(text){img.hidden=true;text.hidden=false;}
        }
        img.addEventListener("error",fallback,{once:true});
        if(img.complete&&!img.naturalWidth)fallback();
      });
      return slides;
    }
    var slides=render();
    // New bank stages are not the original renderer's observed nodes.
    // Reset scroll when a new marking slide becomes visible, without altering navigation.
    if(sharedPresentation){
      var lastVisible=null;
      var resetReviewScroll=function(){
        var visible=rolling.querySelector(":scope > .rhs-bank-review-stage:not([hidden])");
        if(visible===lastVisible)return;
        lastVisible=visible;
        if(!visible)return;
        host.scrollTop=0;rolling.scrollTop=0;visible.scrollTop=0;
        visible.querySelectorAll(".rhs-bank-review-question,.rhs-bank-answer-area,.rhs-bank-trace-pilot,.rhs-bank-flow-pilot").forEach(function(panel){panel.scrollTop=0;});
      };
      var reviewObserver=new MutationObserver(resetReviewScroll);
      reviewObserver.observe(rolling,{subtree:true,attributes:true,attributeFilter:["hidden"],childList:true});
    }
    codeScreens[0].hidden=false;
    codeScreens[1].hidden=true;
    host.dataset.rhsBankStart="2";
    host.dataset.rhsBankCount=String(questions.length);
    host.dataset.rhsBankQuestionPages=String(groups.length);
    host.dataset.j277ReviewStart=String(2+groups.length);
    host.dataset.windowStart="0";
    host.dataset.windowSize="1";
    host.dataset.workMode="independent";
    host.dataset.codingFirst="true";
    var progress=host.querySelector(".youdo-window-progress");
    if(progress)progress.textContent="CODE FIRST · PREDICT";
    window.H446OptionalBridge?.refresh?.();
    var shared=window.RHSYouDoTrial;
    if(shared?.onExamLayoutReady && shared?.selectExamGroups && shared?.measureExamStage){
      shared.onExamLayoutReady(host,rolling,function(){
        try{
          var totalMarks=questions.reduce(function(sum,q){return sum+q.marks;},0);
          function fits(part,start){
            if(part.length>1&&part.some(function(q){return !!q.figure;}))return false;
            var tmp=document.createElement("div");
            tmp.innerHTML=intro(part,start,questions.length,totalMarks,0,2);
            var stage=tmp.firstElementChild;
            // Until a diagram has loaded, use the safe full-screen fallback.
            if(sharedPresentation&&Array.from(stage.querySelectorAll("img")).some(function(img){return !img.complete||!img.naturalWidth;}))return false;
            return shared.measureExamStage(host,rolling,stage);
          }
          var narrow=matchMedia("(max-width:900px)").matches;
          var chosen=fourPreview&&questions.length===4&&!narrow?[questions]:sharedPresentation
            ?window.RHSYouDoLayout.selectGroups(questions.length,function(start,size){return fits(questions.slice(start,start+size),start);},narrow).map(function(g){return questions.slice(g.start,g.end);})
            :shared.selectExamGroups(questions,fits,narrow);
          // Only replace question pages. Both code nodes and all marking
          // pages survive unchanged, including their SVGs.
          var newPages=document.createElement("div");
          newPages.innerHTML=questionPageMarkup(chosen,questions);
          var newSlides=Array.from(newPages.children);
          if(newSlides.length!==chosen.length)throw Error("Invalid grouped question pages");
          var oldPages=Array.from(rolling.querySelectorAll(":scope > .rhs-bank-question-stage"));
          oldPages[0].replaceWith.apply(oldPages[0],newSlides);
          oldPages.slice(1).forEach(function(node){node.remove();});
          host.dataset.rhsBankQuestionPages=String(chosen.length);
          host.dataset.j277ReviewStart=String(2+chosen.length);
          if(typeof updateControl==="function")updateControl();
        }catch(error){console.warn("J277 bank layout fallback: original pages retained",error);}
      });
    }
  }
  load().then(function(questions){
    replaceArchivedYouDo(questions);
  }).catch(function(err){
    // Invalid mappings fail closed; the original lesson stays available.
    delete host.dataset.rhsBankPreview;
    delete host.dataset.rhsH446Preview;
    delete host.dataset.rhsBankShared;
    console.error("J277 bank loading failed; original You Do retained:",err);
  });
})();