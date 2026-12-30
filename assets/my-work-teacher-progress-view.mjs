const CLASSES=['Y10','Y11','Y12','Y13'];
    function progressNode(tag,text,className){
      const n=document.createElement(tag);if(text!==undefined)n.textContent=String(text);if(className)n.className=className;return n;
    }
    function progressTable(headers,rows){
      const wrap=progressNode('div',undefined,'results-scroll'),table=progressNode('table',undefined,'results-table');
      const head=progressNode('thead'),tr=progressNode('tr');
      for(const label of headers){const th=progressNode('th',label);th.scope='col';tr.append(th);}
      head.append(tr);table.append(head);
      const body=progressNode('tbody');
      for(const row of rows){const line=progressNode('tr');for(const cell of row)line.append(progressNode('td',cell));body.append(line);}
      if(!rows.length){const line=progressNode('tr'),td=progressNode('td','No recorded results.');td.colSpan=headers.length;line.append(td);body.append(line);}
      table.append(body);wrap.append(table);return wrap;
    }
    const fraction=(a,b)=>b>0?a+'/'+b:'—';
    const achievement=s=>s.examMaximum?s.examEarned+'/'+s.examMaximum+' ('+Math.round(100*s.examEarned/s.examMaximum)+'%)':'—';
    export function renderRevisionReport(container,report,model){
      const summary=model.summariseReport(report),s=summary.total,totals=report.inventory.totals;
      const section=progressNode('section',undefined,'pupil-progress');
      section.append(progressNode('h3',report.username+' · Year '+report.cohort.slice(1)+' · '+report.course));
      const cards=progressNode('div',undefined,'score-line');
      for(const [label,value] of [
       ['Quick Recall attempted',fraction(s.autoAttempted,totals.auto)],['Quick Recall latest correct',fraction(s.autoCorrect,s.autoAttempted)],
       ['Exam attempted',fraction(s.examAttempted,totals.self_marks)],['Exam self-marked',fraction(s.examMarked,totals.self_marks)],
       ['Latest self-awarded marks',achievement(s)],['Written self-checked',fraction(s.writtenCompleted,totals.self_check)],
       ['CodeLab completed (connected banks)',fraction(s.codeCompleted,totals.codelab)],['Answer reviews (events)',s.reviews]
      ]){const card=progressNode('span',label);card.append(progressNode('strong',value));cards.append(card);}
      section.append(cards,progressNode('p','Counts are unique activities; marks use the latest marked attempt per question. Reviews do not erase earlier marks. Multi-mapped questions count once overall.','sub'));
      section.append(progressNode('h3','Specification coverage'));
      const rows=Object.entries(report.inventory.bySpec).sort(([a],[b])=>a.localeCompare(b,undefined,{numeric:true})).map(([spec,d])=>{
        const v=summary.bySpec[spec];return [spec,fraction(v.autoAttempted,d.auto),fraction(v.autoCorrect,v.autoAttempted),fraction(v.examAttempted,d.self_marks),fraction(v.examMarked,d.self_marks),achievement(v),fraction(v.writtenCompleted,d.self_check),fraction(v.codeCompleted,d.codelab)];
      });
      section.append(progressTable(['Spec point','Recall attempted','Recall correct','Exam attempted','Exam self-marked','Exam marks','Written checked','CodeLab'],rows));
      const detail=progressNode('details',undefined,'roster-entry');
      detail.append(progressNode('summary','Individual activity records (marks and seconds)'));
      const label={auto:'Quick Recall',self_marks:'Exam',self_check:'Written',codelab:'CodeLab'};
      const state={marked:'Marked',attempted:'Attempted',reviewed:'Reviewed only',self_checked:'Self-checked',trace_checked:'Trace checked',verified:'Automatic checks passed'};
      detail.append(progressTable(['Activity ID','Spec point','Type','Result','Marks','Seconds','Recorded (UTC)'],[...report.records].reverse().map(row=>[row.questionId,row.specificationRefs?.join(', ')||'Unmapped',label[row.kind]||row.kind,state[row.status]||row.status,Number.isInteger(row.mark)?row.mark+'/'+row.maxMark:'—',Number.isInteger(row.attemptSeconds)?row.attemptSeconds:'—',row.recordedAt])));
      section.append(detail);container.append(section);
    }
    export function renderPilotOverview(container,reports,model,{demo=false}={}){
      const wrap=progressNode('section',undefined,'pupil-progress');
      wrap.append(progressNode('h3',demo?'Year group overview — simulated accounts':'Year group overview — loaded pilot accounts only'),progressNode('p','Not a class roster or weekly report. No extrapolation from missing accounts.','sub'));
      const controls=progressNode('div',undefined,'connection');
      const label=progressNode('label','Year group');label.htmlFor='progress-pilot-year';
      const select=progressNode('select');select.id='progress-pilot-year';
      for(const cohort of CLASSES){const option=progressNode('option','Year '+cohort.slice(1));option.value=cohort;select.append(option);}
      select.value=reports[0].cohort;
      controls.append(label,select);wrap.append(controls);
      const content=progressNode('div');wrap.append(content);container.append(wrap);
      const pct=v=>v===null?'—':v+'%';
      const duration=seconds=>seconds===null?'—':Math.floor(seconds/3600)+'h '+Math.floor(seconds%3600/60)+'m '+seconds%60+'s';
      function paint(){
        content.replaceChildren();
        const cohort=select.value, selected=reports.filter(r=>r.cohort===cohort), overview=model.cohortOverview(reports,cohort);
        if(!selected.length){content.append(progressNode('p',demo?'No simulated accounts for this year group.':'No loaded pilot accounts for this year group.','sub'));return;}
        const cards=progressNode('div',undefined,'score-line');
        for(const [name,value] of [['Loaded accounts',overview.students.length],['Accounts with recorded attempts',overview.active],['Mean latest Recall mark',pct(overview.recallMean)],['Mean latest self-awarded exam mark',pct(overview.examMean)],['Recorded CodeLab completions',overview.codeCompleted],['Accounts with timed records',overview.timedStudents]]){
          const card=progressNode('span',name);card.append(progressNode('strong',value));cards.append(card);
        }
        content.append(cards,progressNode('p','Marks are averages of students with marked evidence; missing marks are not zero. Timing is recorded foreground time for saved non-review activities, not total weekly study or effort.','sub'));
        content.append(progressNode('h3','Student comparison'));
        content.append(progressTable(['Anonymous username','Recall latest correct','Exam marks (self-awarded)','CodeLab completed','Attempts','Recorded time'],overview.students.map(s=>[s.username,fraction(s.total.autoCorrect,s.total.autoAttempted),achievement(s.total),fraction(s.total.codeCompleted,s.labAvailable),s.attempts,duration(s.seconds)])));
        const individual=progressNode('details',undefined,'roster-entry');individual.append(progressNode('summary','Individual student breakdown'));
        for(const report of selected){const item=progressNode('details',undefined,'roster-entry');item.append(progressNode('summary',report.username));renderRevisionReport(item,report,model);individual.append(item);}
        const spec=progressNode('details',undefined,'roster-entry');spec.append(progressNode('summary','Specification analysis'));
        spec.append(progressNode('p','Evidence only, not automatic knowledge-gap diagnoses. Multi-mapped activities may appear in multiple rows.','sub'),progressTable(['Spec point','Accounts with marked evidence','Recall correct','Exam marks','CodeLab completed'],overview.specRows.map(s=>[s.spec,s.studentsWithMarks,fraction(s.recallCorrect,s.recallAttempted),fraction(s.examEarned,s.examMaximum),s.codeCompleted])));
        const challenge=progressNode('details',undefined,'roster-entry');challenge.append(progressNode('summary','CodeLab difficulty evidence'));
        challenge.append(progressNode('p','First recorded completion per student and challenge. Timed sample size is shown; the pilot cannot establish class-wide difficulty.','sub'),progressTable(['Challenge','Spec point','Completed','Timed n','Median seconds'],model.challengeStats(selected).map(r=>[r.id,r.spec.join(', ')||'Unmapped',r.completed,r.n,r.median??'—'])));
        content.append(individual,spec,challenge);
        if(demo){
          const block=progressNode('section',undefined,'roster-entry');
          block.append(progressNode('h3','Future homework recommendation — illustration'),progressNode('p',cohort==='Y11'?'40 minutes weekly · online by default. Example focus: networks and protocols.':'5 hours weekly total · printed theory by default. Include NEA within that allowance when active in Year 12. Example focus: data exchange.','sub'),progressNode('p','Illustrative recommendation only; no homework has been generated or assigned.','sub'));
          content.append(block);
        }
      }
      select.addEventListener('change',paint);paint();
    }
