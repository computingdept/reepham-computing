// Isolated pilot adapter. Does not change the shared CodeLab loader or registry.
export async function loadMazeRacer(readJSON){
  const check=(v,msg)=>{if(!v)throw Error('Maze Racer: '+msg);};
  const bank=await readJSON('index.json');
  check(bank.schema_version===1&&bank.bank_id==='h446-maze-racer'&&bank.curriculum_id==='h446'&&bank.language_id==='javascript','bank identity');
  check(bank.world.width===2400&&bank.world.height===1800,'world dimensions');
  check(bank.lessons.length===17,'lesson count');
  const seen=new Set(),records=[];
  for(let i=0;i<17;i++){
    const ref=bank.lessons[i],id=String(71+i).padStart(3,'0');
    check(ref.lesson_id===id&&ref.id==='h446-maze-racer-'+id&&!seen.has(ref.id)&&ref.path===`lesson-${id}.json`&&ref.source_path===`lessons/h446/lesson-${id}/index.html`,'invalid mapping '+id);
    check(ref.previous_challenge_id===(i?bank.lessons[i-1].id:null),'sequence '+id);seen.add(ref.id);
    const r=await readJSON(ref.path);
    check(r.id===ref.id&&r.lesson_id===id&&r.course==='H446'&&r.source_path===ref.source_path&&r.title===ref.title&&r.previous_challenge_id===ref.previous_challenge_id,'record mismatch '+id);
    check(r.quizSelection.length===3&&new Set(r.quizSelection).size===3&&r.quizSelection.every(i=>Number.isInteger(i)&&Array.isArray(r.questions[i])&&r.questions[i].length>=2),'mastery '+id);
    check(r.questions.every(q=>q.every(v=>typeof v.q==='string'&&typeof v.a==='string'&&Array.isArray(v.w)&&v.w.length>=2&&!v.w.includes(v.a))),'question variants '+id);
    check(r.introTitles.length===6&&r.modes.map(m=>m.id).join(',')==='phaser,three','mode metadata '+id);
    for(const m of r.modes){check(m.stages.length===8&&m.stages.every(p=>typeof p.html==='string'&&p.html.length>0),'stages '+id);check(m.guided.titles.length===3&&m.guided.bodies.length===3&&m.guided.bodies.every(s=>typeof s==='string'&&s.length),'guided '+id);}
    for(const k of ['intro2','intro3','code2','code3','solutions','guidedSolutions'])check(Array.isArray(r.code_arrays[k])&&r.code_arrays[k].every(x=>typeof x==='string'&&x.trim()),'code '+id+' '+k);
    check(r.code_arrays.solutions.length===2&&r.code_arrays.guidedSolutions.length===2,'models '+id);
    records.push(r);
  }
  return {bank,records};
}
