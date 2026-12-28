import {readFile,mkdir,writeFile} from "node:fs/promises";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";
import {renderHomework} from "./renderer.mjs";
const root=new URL("../../data/database/coding_lab/",import.meta.url);
const read=async p=>JSON.parse(await readFile(new URL(p,root),"utf8"));
export async function generate(output,{release=false}={}){
 const rendered=await renderHomework(read,{release});
 await mkdir(output,{recursive:true});
 const report=[];
 for(const {html,...entry} of rendered){await writeFile(resolve(output,entry.file),html);report.push(entry);}
 await writeFile(resolve(output,"page-map.json"),JSON.stringify(report,null,2)+"\n");return report;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){if(!process.argv[2])throw Error("Specify output directory");if(process.argv.slice(3).some(x=>x!=="--release"))throw Error("Unknown generator flag");await generate(resolve(process.argv[2]),{release:process.argv.includes("--release")});}
