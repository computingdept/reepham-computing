/* Authoritative specification-led revision build. Run from repository root. */
import {readFileSync} from "node:fs";
import {spawnSync} from "node:child_process";
const courses={
 j277:["1.1","1.2","1.3","1.4","1.5","1.6","2.1","2.2","2.3","2.4","2.5"],
 h446:["1.1.1","1.1.2","1.1.3","1.2.1","1.2.2","1.2.3","1.2.4","1.3.1","1.3.2","1.3.3","1.3.4","1.4.1","1.4.2","1.4.3","1.5.1","1.5.2","2.1.1","2.1.2","2.1.3","2.1.4","2.1.5","2.2.1","2.2.2","2.3.1"]
};
const arg=process.argv[2]||"all";
if(!["all",...Object.keys(courses)].includes(arg)||process.argv.length>3)throw Error("Usage: node tools/revision/build-spec-led.mjs [all|j277|h446]");
const selected=arg==="all"?Object.keys(courses):[arg];
for(const course of selected){
 const units=courses[course];
 const wrapper=readFileSync("docs/audits/"+course+"-spec-led-full-preview.html","utf8");
 const links=[...wrapper.matchAll(/<iframe\b[^>]*\bsrc="([^"]+)"/g)].map(m=>m[1]);
 const expected=units.map(u=>course+"-spec-led-"+u+".html");
 if(JSON.stringify(links)!==JSON.stringify(expected))throw Error("Full preview unit order mismatch: "+course);
 for(const unit of units){
  const manifest=JSON.parse(readFileSync("tools/revision/"+course+"-spec-led-"+unit+".json","utf8"));
  if(manifest.unit!==unit||manifest.course!==course.toUpperCase())throw Error("Manifest mismatch "+course+" "+unit);
  const result=spawnSync(process.execPath,["tools/revision/build-"+course+"-spec-led.mjs",unit],{stdio:"inherit"});
  if(result.error||result.status!==0)throw Error("Build failed: "+course+" "+unit,{cause:result.error});
  const output=readFileSync("docs/audits/"+course+"-spec-led-"+unit+".html","utf8");
  if(!output.startsWith("<!doctype html>")||!output.includes("</html>")||!output.includes("<h1>"+unit+" "))throw Error("Unexpected output "+course+" "+unit);
 }
 console.log(course.toUpperCase()+": "+units.length+" sections regenerated; full preview references verified.");
}
