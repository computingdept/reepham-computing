import fs from "node:fs/promises";
import {derivePrintContent,printSources,serializePrintContent} from "./derive-print-content.mjs";
const sources=Object.fromEntries(await Promise.all(Object.entries(printSources).map(async ([k,p])=>[k,await fs.readFile(p,"utf8")])));
const rows=derivePrintContent(sources);
const output=serializePrintContent(rows);
const target="data/database/print_content_j277.csv";
if(process.argv.includes("--check")){
 const old=await fs.readFile(target,"utf8");
 if(old!==output)throw Error("Derived Print table stale; run node tools/independent_booklets/build-j277-print-content.mjs");
}else await fs.writeFile(target,output);
const counts=Object.fromEntries([...new Set(rows.map(r=>r.content_type))].sort().map(k=>[k,rows.filter(r=>r.content_type===k).length]));
console.log(JSON.stringify({lessons:new Set(rows.map(r=>r.lesson_id)).size,rows:rows.length,counts},null,2));
