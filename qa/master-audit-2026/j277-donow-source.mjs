import assert from "node:assert/strict";
import fs from "node:fs";
import {parseCurriculumCsv} from "../../data/database/curriculum-csv.mjs";
import {eligibleJ277DoNow,j277DoNowBanks,synchronizeJ277DoNowRecord} from "../../data/database/central-j277-donow-connection.mjs";
const csv=fs.readFileSync("data/database/do_now.csv","utf8"),rows=parseCurriculumCsv(csv,[]),head=Object.keys(rows[0]),quoted=v=>'"'+String(v??"").replaceAll('"','""')+'"',serialize=rs=>[head,...rs.map(r=>head.map(k=>r[k]))].map(row=>row.map(quoted).join(",")).join("\n")+"\n";
const published={q1:JSON.parse(fs.readFileSync("data/do-now/q1-published/j277.json","utf8")),q2:JSON.parse(fs.readFileSync("data/do-now/q2-published/j277.json","utf8")),q34:JSON.parse(fs.readFileSync("data/do-now/j277-q34-sources.json","utf8"))};
let linked=0,authored=0,mutations=0;const byQuestion={};
for(let n=1;n<=164;n++){
 const id=String(n).padStart(3,"0");if(!eligibleJ277DoNow(id))continue;
 const result=j277DoNowBanks(csv,id);linked+=result.connected.length;authored+=result.authored.length;
 for(const k of ["q1","q2","q34"]){
  const a=result.banks[k].lessons[id],b=published[k].lessons[id];
  if(k!=="q34")assert.deepEqual(a,b,id+" "+k+" bank parity");
  else for(const q of ["q3","q4"])if(a[q]!==undefined)assert.deepEqual(a[q],b[q],id+" "+q+" bank parity");
 }
 for(const qid of result.connected){
  const r=rows.find(r=>r.question_id===qid),record=JSON.parse(r.source_record_json),q=Number(r.question_number),changed=structuredClone(record);
  if(q===1)changed.statement+=" [TEST ONLY]";else if(q===2)changed.question+=" [TEST ONLY]";else changed.replacement.question+=" [TEST ONLY]";
  const replacement=synchronizeJ277DoNowRecord(r,changed);
  const next=j277DoNowBanks(serialize(rows.map(x=>x===r?replacement:x)),id),expected=structuredClone(result);
  if(q<=2)expected.banks["q"+q].lessons[id]=changed;else expected.banks.q34.lessons[id]["q"+q]=changed;
  assert.deepEqual(next,expected,qid+" isolated edit");mutations++;byQuestion[q]=(byQuestion[q]||0)+1;
 }
}
assert.equal(linked,569);assert.equal(authored,51);assert.equal(mutations,569);
console.log("J277_DONOW_SOURCE "+JSON.stringify({linked,authored,mutations,byQuestion,protected:36}));
