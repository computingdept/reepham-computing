/* RHSC shared marker highlighting — common to KS3, J277 and H446.
   Vocabulary is sourced from the lesson's existing, teacher-authored term chips. */
(function(){
'use strict';
if(!/^\/lessons\/(?:j277|h446|year[789])\/lesson-\d{3}(?:\/|\.html|$)/i.test(location.pathname))return;
if(document.documentElement.hasAttribute('data-rhsc-marker-ready'))return;
document.documentElement.setAttribute('data-rhsc-marker-ready','20261026');
var link=document.createElement('link');
link.rel='stylesheet';
link.href='../../../assets/h446-lesson/keyword-highlighter.css?v='+(
  /^\/lessons\/(?:j277|h446)\//i.test(location.pathname)
    ? '20261215-phasepolicy1' : '20261114-objectives2'
);
document.head.appendChild(link);

var excluded='script,style,pre,code,kbd,samp,svg,math,button,a,mark,.vocab-tip,.vocab-answer,.youdo-solution,.wedo-answer,.model-answer,.solution-card,.answer-panel,.j277-sm-review,.phase-tag,[hidden],[aria-hidden="true"],[data-vocab-answer]';
var chips=[...document.querySelectorAll('#overview .vocab-intro-list > span')];
// Older H446 lessons use plain chips; some later lessons show a glossary as
// Key vocabulary paragraphs instead. Read ONLY terms visibly authored in Overview.
document.querySelectorAll('#overview h2').forEach(function(heading){
  if(!/^key vocabulary/i.test(heading.textContent.trim()))return;
  heading.parentElement.querySelectorAll(':scope > p > strong,:scope > ul > li > strong').forEach(function(el){
    chips.push(el);
  });
});
chips.forEach(function(chip){chip.classList.add('rhsc-preview-term')});
var vocabulary=[];
chips.forEach(function(chip){
  var full=chip.textContent.replace(/\s+/g,' ').trim();
  (full.includes(' / ')?full.split(/\s+\/\s+/):[full]).forEach(function(word){
    word=word.trim();
    if(word.length<3||word.length>45||!/[a-z]/i.test(word))return;
    if(!vocabulary.some(function(v){return v.toLowerCase()===word.toLowerCase()}))vocabulary.push(word);
  });
});
vocabulary.sort(function(a,b){return b.length-a.length});
vocabulary=vocabulary.slice(0,20);

function textNodes(root,blocked=excluded){
  var walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes=[],node;
  while((node=walk.nextNode())){
    if(!node.nodeValue.trim()||!node.parentElement||node.parentElement.closest(blocked))continue;
    nodes.push(node);
  }
  return nodes;
}
function wrap(node,start,length,cls){
  var part=node.splitText(start);
  part.splitText(length);
  var mark=document.createElement('mark');
  mark.className=cls;
  mark.textContent=part.nodeValue;
  part.replaceWith(mark);
}
function matchTerm(text,term){
  var escaped=term.replace(/[-/\\^$*+?.()|[\]{}]/g,'\\$&');
  var found=new RegExp('(^|[^A-Za-z0-9_])('+escaped+')(?=$|[^A-Za-z0-9_])','i').exec(text);
  return found?{start:found.index+found[1].length,length:found[2].length}:null;
}
// Manual vocabulary markings in Lesson 002 remain authoritative.
function markVocabulary(){
  if(!vocabulary.length||document.querySelector('mark.rhsc-keyword'))return;
  ['new-learning','i-do','we-do'].forEach(function(id){
    var page=document.getElementById(id);
    if(!page)return;
    var used=new Set(),count=0;
    // H446 New Learning stages are authored teaching text, not hidden answers.
    // Mark later steps before they are revealed; preserve all other phase rules.
    var blocked=id==='new-learning'&&/^\/lessons\/h446\//i.test(location.pathname)
      ?excluded.replace('[hidden]','[hidden]:not(.nl-stage):not(#new-learning)')
      :excluded;
    page.querySelectorAll('h2,h3,p,li').forEach(function(block){
      if(count>=6||block.closest(blocked)||block.querySelector('mark'))return;
      var nodes=textNodes(block,blocked);
      for(var i=0;i<vocabulary.length;i++){
        var term=vocabulary[i];
        if(used.has(term.toLowerCase()))continue;
        var found=null;
        for(var j=0;j<nodes.length;j++){
          var pos=matchTerm(nodes[j].nodeValue,term);
          if(pos){found={node:nodes[j],pos:pos};break;}
        }
        if(found){
          wrap(found.node,found.pos.start,found.pos.length,'rhsc-shared-keyword');
          used.add(term.toLowerCase());count++;
          break;
        }
      }
    });
  });
}
var commandWords=/\b(?:Add|Analyse|Annotate|Calculate|Compare|Complete|Convert|Define|Describe|Design|Discuss|Draw|Evaluate|Explain|Give|Identify|Justify|Label|List|Order|Outline|Refine|Show|Solve|State|Tick|Write)\b/gi;
function markCommands(){
  document.querySelectorAll('#you-do .question-text,#you-do .youdo-question-prompt h2,#you-do .j277-sm-question').forEach(function(block){
    if(block.hasAttribute('data-rhsc-command-ready'))return;
    if(block.closest('.j277-code-first,.j277-code-first-preview,.youdo-solution,.j277-sm-review,[data-answer-mode="true"]'))return;
    block.setAttribute('data-rhsc-command-ready','true');
    if(block.querySelector('mark.j277-sm-command,mark.rhsc-shared-command'))return;
    var count=0;
    textNodes(block).forEach(function(node){
      if(count>=2)return;
      commandWords.lastIndex=0;
      var matches=[...node.nodeValue.matchAll(commandWords)].slice(0,2-count);
      // Work right to left so two command words in one question stay intact.
      matches.reverse().forEach(function(match){
        wrap(node,match.index,match[0].length,'rhsc-shared-command');
        count++;
      });
    });
  });
}

function parseDictionaryCSV(text){
  var rows=[],row=[],field='',quoted=false;
  for(var i=0;i<text.length;i++){
    var ch=text[i];
    if(ch==='"'){if(quoted&&text[i+1]==='"'){field+='"';i++;}else quoted=!quoted;}
    else if(!quoted&&ch===','){row.push(field);field='';}
    else if(!quoted&&(ch==='\n'||ch==='\r')){if(ch==='\r'&&text[i+1]==='\n')i++;row.push(field);if(row.some(Boolean))rows.push(row);row=[];field='';}
    else field+=ch;
  }
  if(field||row.length){row.push(field);rows.push(row);}
  var header=rows.shift()||[];
  return rows.map(function(r){return Object.fromEntries(header.map(function(k,i){return [k,r[i]||'']}));});
}

/* J277/H446: first occurrence per visible teaching screen. */
function installNumberedMarkers(){
  document.documentElement.setAttribute('data-rhsc-page-markers','true');
  var ids='do-now overview new-learning i-do we-do you-do vocabulary exit'.split(' ');
  var phaseSelector=ids.map(function(id){return '#'+id}).join(',');
  var markers='mark.rhsc-keyword,mark.rhsc-shared-keyword,mark.rhsc-shared-command,mark.j277-sm-command,mark.h446-youdo-command,mark.rhs-j277-command,.rhsc-preview-term,.vocab-answer-value';
  var commands='mark.rhsc-shared-command,mark.j277-sm-command,mark.h446-youdo-command,mark.rhs-j277-command';
  var blocked='script,style,pre,code,kbd,samp,svg,math,button,a,input,textarea,select,.phase-tag,.source-note,.donow-review-answer,.stage-count,.vocab-stage-count,.focus-code,.j277-model-code,.rhs-y-editor,.j277-u-editor,.handwriting,.student-ink,.exam-ink,[data-student-ink],.youdo-solution,.wedo-answer,.model-answer,.solution-card,.answer-panel,.j277-sm-review,.rhs-bank-answer-area,.rhs-graphic-answer,.rhs-flow-marking,.rhs-trace-marking,.rhs-flow-fallback,.rhs-trace-fallback,.rhs-y-review-body,.j277-u-answer-content';
  var questions='#do-now .donow-question p,#do-now .review-question,#do-now .donow-review-question p,#i-do .ido-reference :is(h2,h3,p),#i-do .prompt-panel :is(h2,h3,p),#we-do .wedo-reference :is(h2,h3,p),#we-do .wedo-question .question-text,#we-do .j277-rhs-question-text,#new-learning .question-text,#you-do :is(.question-text,.j277-sm-question,.rhs-bank-prompt,.rhs-bank-task,.rhs-flow-task,.rhs-trace-task,.j277-rhs-question-text,.rhs-bank-review-question>p,.rhs-y-question>p,.rhs-y-task,.rhs-y-challenge-card>p,.j277-u-prompt,.j277-u-batch-prompt,.youdo-question-prompt h2,.youdo-question-prompt h3,.rhs-y13-task,.y13-rhs-task)';
  var prose='h1,h2,h3,h4,p,li,dt,dd,.question-text,.review-question,.rhs-bank-prompt,.rhs-bank-task,.rhs-flow-task,.rhs-trace-task,.j277-rhs-question-text,.rhs-y-task,.j277-u-prompt,.j277-u-batch-prompt,.rhs-y13-task,.y13-rhs-task,.vocab-question,.vocab-answer-value';
  var course=location.pathname.split('/')[2].toUpperCase();
  var lesson=location.pathname.match(/lesson-(\d{3})/i)[1];
  var words='';
  var commandDefinitions=new Map(),subjectDefinitions=new Map(),databaseTerms=[];
  var commandReady=false;
  var base=new URL('../../../data/database/',location.href);
  function loadTable(file){return fetch(new URL(file,base)).then(function(r){if(!r.ok)throw Error(file+' '+r.status);return r.text()}).then(parseDictionaryCSV)}
  loadTable('command_words.csv').then(function(rows){
    rows.filter(function(r){return r.course===course&&r.eligible_for_blue_brush==='true'}).forEach(function(r){
      commandDefinitions.set(r.command_word.toLowerCase(),r.definition);
    });
    if(!commandDefinitions.size)throw Error('No eligible commands for '+course);
    words=Array.from(commandDefinitions.keys()).filter(function(w){return /^[a-z]+$/.test(w)}).join('|');
    commandReady=true;document.documentElement.dataset.rhscCommandDictionary='ready';schedule();
  }).catch(function(error){document.documentElement.dataset.rhscCommandDictionary='unavailable';console.warn('Command dictionary unavailable; authored command presentation retained',error)});
  loadTable('vocabulary.csv').then(function(rows){
    rows.filter(function(r){return r.course===course&&r.lesson_id===lesson&&r.term&&r.definition}).forEach(function(r){
      [r.term].concat(r.term.split(/\s+\/\s+/)).forEach(function(term){
        var key=norm(term);if(key.length<2||subjectDefinitions.has(key))return;
        subjectDefinitions.set(key,r.definition);databaseTerms.push(term);
      });
    });
    document.documentElement.dataset.rhscSubjectDictionary='ready';schedule();
  }).catch(function(error){document.documentElement.dataset.rhscSubjectDictionary='unavailable';console.warn('Subject dictionary unavailable; existing lesson vocabulary retained',error)});
  var norm=function(s){return s.replace(/\s+/g,' ').trim().toLowerCase()};
  function visible(el){
    if(!el||el.closest('[hidden],[aria-hidden="true"]')||!el.getClientRects().length)return false;
    var style=getComputedStyle(el);
    return style.visibility!=='hidden'&&style.visibility!=='collapse'&&style.display!=='none';
  }
  function wrapPage(node,start,length,cls,scopeId){
    var part=node.splitText(start);part.splitText(length);
    var mark=document.createElement('mark');mark.className=cls;
    mark.setAttribute('data-rhsc-page-generated','true');
    if(scopeId)mark.dataset.rhscCommandScope=scopeId;
    mark.textContent=part.nodeValue;
    var definition=(cls==='rhsc-shared-command'?commandDefinitions:subjectDefinitions).get(norm(mark.textContent));
    if(definition)mark.title=definition;
    part.replaceWith(mark);
  }
  function refresh(){
    observer.disconnect();
    try{
      var page=document.querySelector('section.page.active');
      if(!page||!ids.includes(page.id))page=ids.map(function(id){return document.getElementById(id)}).find(visible);
      if(!page)return;
      page.querySelectorAll('[data-rhsc-page-generated]').forEach(function(mark){
        var parent=mark.parentNode;mark.replaceWith(document.createTextNode(mark.textContent));parent.normalize();
      });
      page.querySelectorAll('.rhsc-page-repeat').forEach(function(el){el.classList.remove('rhsc-page-repeat')});
      page.querySelectorAll('.rhsc-policy-command').forEach(function(el){el.classList.remove('rhsc-policy-command')});
      var yellow=['overview','new-learning','i-do','we-do','vocabulary'].includes(page.id);
      var blue=['i-do','we-do','you-do'].includes(page.id);
      if(!yellow&&!blue){page.querySelectorAll(markers).forEach(function(el){el.classList.add('rhsc-page-repeat')});return;}
      var usedKeywords=new Set(),handled=new Set(),scopes=new Map();
      var questionCards='.j277-u-batch-card,.j277-u-question,.rhs-bank-card,.rhs-y-challenge-card,.j277-rhs-question-card,.j277-sm-card,.h446-youdo-question,.rhs-y-question,.youdo-question-prompt,.ido-reference,.wedo-reference,.prompt-panel,.wedo-question';
      function scopeFor(el){
        var root=el.closest(questionCards)||el.closest(questions)||el;
        if(!scopes.has(root))scopes.set(root,{id:String(scopes.size+1),used:new Set()});
        return scopes.get(root);
      }
      function startsDemand(el,question,key){
        if(!question||!commandReady||!commandDefinitions.has(key))return false;
        var range=document.createRange();range.selectNodeContents(question);range.setEndBefore(el);
        return /(?:^|[.!?;:]\s+)\s*$/.test(range.toString());
      }
      var terms=Array.from(new Set(databaseTerms.concat(vocabulary)));
      document.querySelectorAll('#overview .vocab-intro-list > span,#overview .rhsc-preview-term').forEach(function(el){
        el.textContent.split(/\s+\/\s+/).forEach(function(term){
          term=term.replace(/\s+/g,' ').trim();
          if(term.length>=3&&term.length<=45&&/[a-z]/i.test(term)&&!terms.some(function(t){return norm(t)===norm(term)}))terms.push(term);
        });
      });
      terms.sort(function(a,b){return b.length-a.length});
      var walk=document.createTreeWalker(page,NodeFilter.SHOW_TEXT),nodes=[],node;
      while((node=walk.nextNode()))nodes.push(node);
      nodes.forEach(function(node){
        var el=node.parentElement;
        if(!el||!node.nodeValue.trim()||!visible(el)||el.closest(blocked))return;
        var question=el.closest(questions),existing=el.closest(markers);
        if(existing){
          if(handled.has(existing))return;handled.add(existing);
          var key=norm(existing.textContent),isCommand=existing.matches(commands);
          if(!isCommand&&blue&&existing.matches('mark')&&startsDemand(existing,question,key)){
            existing.classList.add('rhsc-policy-command');isCommand=true;
          }
          if((isCommand&&!blue)||(!isCommand&&!yellow)||(isCommand&&commandReady&&!commandDefinitions.has(key))){existing.classList.add('rhsc-page-repeat');return;}
          var scope=isCommand?scopeFor(existing):null,used=scope?scope.used:usedKeywords;
          if(scope)existing.dataset.rhscCommandScope=scope.id;
          var definition=(isCommand?commandDefinitions:subjectDefinitions).get(key);
          if(used.has(key))existing.classList.add('rhsc-page-repeat');else {used.add(key);if(definition)existing.title=definition;}
          return;
        }
        if(!el.closest(prose)||el.closest('mark,.vocab-answer,[data-vocab-answer]'))return;
        var value=node.nodeValue,chosen=[];
        if(blue&&commandReady&&words&&question&&!el.closest('.j277-code-first,.j277-code-first-preview,.j277-u-code-first')){
          // Limit inferred commands to the beginning of an actual question or sentence.
          var scope=scopeFor(el),usedCommands=scope.used;
          var range=document.createRange();range.selectNodeContents(question);range.setEnd(node,0);
          var prefix=range.toString(),full=prefix+value;
          var re=new RegExp('(?:^|[.!?;:]\\s+)\\s*('+words+')\\b','gi'),m;
          while((m=re.exec(full))){
            var start=m.index+m[0].lastIndexOf(m[1])-prefix.length,k=norm(m[1]);
            if(start<0||usedCommands.has(k))continue;
            usedCommands.add(k);chosen.push({start:start,length:m[1].length,cls:'rhsc-shared-command',scopeId:scope.id});
          }
        }
        for(var offset=0;yellow&&offset<value.length;){
          var best=null;
          terms.forEach(function(term){
            var key=norm(term);if(usedKeywords.has(key))return;
            var escaped=term.replace(/[-/\\^$*+?.()|[\]{}]/g,'\\$&');
            var re=new RegExp('(^|[^A-Za-z0-9_])('+escaped+')(?=$|[^A-Za-z0-9_])','gi');
            re.lastIndex=Math.max(0,offset-1);var m;
            while((m=re.exec(value))){
              var start=m.index+m[1].length,end=start+m[2].length;
              if(start<offset||chosen.some(function(x){return start<x.start+x.length&&end>x.start}))continue;
              if(!best||start<best.start||(start===best.start&&m[2].length>best.length))best={start:start,length:m[2].length,key:key,cls:'rhsc-shared-keyword'};
              break;
            }
          });
          if(!best)break;
          usedKeywords.add(best.key);chosen.push(best);offset=best.start+best.length;
        }
        chosen.sort(function(a,b){return b.start-a.start}).forEach(function(m){wrapPage(node,m.start,m.length,m.cls,m.scopeId)});
      });
    }finally{
      observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden','aria-hidden','class','style','data-answer-mode']});
    }
  }
  var pending=false;
  function schedule(){if(pending)return;pending=true;requestAnimationFrame(function(){pending=false;refresh()})}
  var observer=new MutationObserver(function(records){
    if(records.some(function(r){
      var el=r.target.nodeType===1?r.target:r.target.parentElement;
      if(!el)return false;
      if(el.closest('svg,pre,code'))return false;
      return !!el.closest(phaseSelector)||r.type==='childList'&&Array.from(r.addedNodes).some(function(n){return n.nodeType===1&&(n.matches(phaseSelector)||n.querySelector(phaseSelector))});
    }))schedule();
  });
  window.addEventListener('hashchange',schedule);
  schedule();
}
if(/^\/lessons\/(?:j277|h446)\//i.test(location.pathname)&&typeof MutationObserver!=='undefined'){
  installNumberedMarkers();return;
}

markVocabulary();
markCommands();
// J277 exam questions may load from JSON after the main lesson finishes.
var youDo=document.getElementById('you-do');
if(youDo&&typeof MutationObserver!=='undefined'){
  var pending=false;
  var observer=new MutationObserver(function(changes){
    if(pending||!changes.some(function(change){return change.addedNodes.length>0}))return;
    pending=true;
    requestAnimationFrame(function(){pending=false;markCommands()});
  });
  observer.observe(youDo,{subtree:true,childList:true});
}
})();