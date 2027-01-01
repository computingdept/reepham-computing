// Read the actual checked-in question pool using the same loader as the browser.
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const root=new URL('../../../',import.meta.url);
globalThis.fetch=async path=>{try{return {ok:true,text:()=>readFile(new URL(String(path).replace(/^\//,''),root),'utf8')}}catch{return {ok:false}}};
const {loadHomeworkPool}=await import('../../../assets/homework-question-pool.mjs');
const pool=await loadHomeworkPool('J277');
for(const id of ['J277-R-2.5.2-001','J277-R-2.5.2-002','J277-R-2.5.2-003','J277-R-2.5.2-004','RHS-J277-204']){
 if(!pool.some(q=>q.id===id&&q.refs.includes('2.5.2')))throw Error('Unavailable homework question: '+id);
}
console.log('PASS: all five walkthrough questions in the actual teacher homework pool.');
