// Only applied by the explicit progress pilot launcher. Existing lesson and engine templates remain unchanged.
export function attachMazeProgress(template,id){
 const replace=(old,next)=>{if(template.split(old).length!==2)throw Error("Unexpected progress anchor "+id+": "+old);template=template.replace(old,()=>next);};
 if(!/^0(?:7[1-9]|8[0-7])$/.test(id))throw Error("Unknown Maze Racer lesson");
 const modern=["072","073","074","075"].includes(id);
 if(modern){
  replace("const MAZE_DATA=/*__MAZE_DATA__*/null;","const MAZE_DATA=/*__MAZE_DATA__*/null;\nlet mazeProgressCore=null;");
  replace("if(d.pass)recordPass(mode,lastRunCode,d.text);","if(d.pass){recordPass(mode,lastRunCode,d.text);if(!teacher&&mode===0&&phase===7&&completed[0].every(v=>v===true)&&$('engine').textContent==='Phaser 3 · live')mazeProgressCore=passedEvidence[0];}");
  replace("try{await navigator.clipboard.writeText(t);$('status').textContent='Copied — paste into OneNote'}","const recordProgress=!teacher&&core&&core===mazeProgressCore&&core.stages.every(v=>v===true)?parent.prepareMazeProgress(window,MAZE_DATA.id,$('status')):null;try{await navigator.clipboard.writeText(t);$('status').textContent='Copied — paste into OneNote';if(recordProgress)void recordProgress();}");
 }else{
  replace("try{await navigator.clipboard.writeText(t);$('status').textContent='Copied'}","const recordProgress=!teacher&&mode===0&&phase===7&&completed[0].every(v=>v===true)&&$('code').value===lastRunCode&&$('results').classList.contains('good')&&$('results').textContent.trim()&&$('engine').textContent==='Phaser 3 · live'?parent.prepareMazeProgress(window,MAZE_DATA.id,$('status')):null;try{await navigator.clipboard.writeText(t);$('status').textContent='Copied';if(recordProgress)void recordProgress();}");
 }
 return template;
}
