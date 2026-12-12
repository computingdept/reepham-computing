#!/usr/bin/env python3
"""Local teacher-only database comparison tool. No lesson or database writes."""
import argparse
import csv
import hashlib
import json
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

ROOT = Path(__file__).resolve().parents[1]
DB = ROOT / "data" / "database"
csv.field_size_limit(2**31 - 1)
PHASES = {
    "new-learning": ("New Learning", "new_learning.csv"),
    "objectives": ("Objectives", "objectives.csv"),
    "vocabulary": ("Key Vocabulary", "vocabulary.csv"),
    "exit": ("Exit Ticket", "exit_tickets.csv"),
    "i-do": ("I Do", "i_do.csv"),
    "we-do": ("We Do", "we_do.csv"),
    "you-do": ("You Do", "you_do.csv"),
}
def rows(name):
    with (DB / name).open(encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))
def lesson_index():
    return rows("lessons.csv")
def phase_record(course, lesson, phase):
    if phase not in PHASES:
        raise ValueError("Unknown phase")
    entry = next((r for r in lesson_index() if r["course"] == course and r["lesson_id"] == lesson), None)
    if entry is None:
        raise ValueError("Unknown lesson")
    label, filename = PHASES[phase]
    path = DB / filename
    result = {"lesson": entry, "phase": phase, "label": label, "table": filename,
              "available": path.is_file(), "records": [], "signature": ""}
    if path.is_file():
        data = [r for r in rows(filename) if r["course"] == course and r["lesson_id"] == lesson]
        result["records"] = data
        versions = {}
        for record in data:
            source = record.get("source_path", "")
            expected = record.get("source_blob_sha", "")
            if not source or not expected or source in versions:
                continue
            local = (ROOT / source).resolve()
            actual = ""
            if local.is_relative_to(ROOT) and local.is_file():
                payload = local.read_bytes()
                actual = hashlib.sha1(f"blob {len(payload)}\0".encode("ascii") + payload).hexdigest()
            versions[source] = {"expected": expected, "actual": actual, "matches": expected == actual}
        result["source_versions"] = versions
        # A changed extracted record or master route invalidates earlier approval.
        fingerprint = json.dumps([entry, data, versions], ensure_ascii=False, sort_keys=True).encode("utf-8")
        result["signature"] = hashlib.sha256(fingerprint).hexdigest()
    return result

PAGE = r"""<!doctype html>
<html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Curriculum database validation</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f5f6f5;color:#17211c;font:15px system-ui,sans-serif}header{padding:18px 24px 12px;background:white;border-bottom:1px solid #dce0dc}h1{font-size:23px;margin:0 0 5px}h2{font-size:17px;margin:0}h3{font-size:16px;margin:0 0 8px}p{margin:8px 0;line-height:1.5}.muted{color:#65716a;font-size:13px}.toolbar{display:flex;gap:12px;flex-wrap:wrap;align-items:end;margin-top:15px}label{display:grid;gap:4px;font-size:13px;font-weight:600}select,button,textarea{font:inherit;border:1px solid #cbd2cd;border-radius:7px;background:white;padding:9px 12px;color:inherit}button{cursor:pointer}button:disabled{opacity:.45;cursor:default}button.primary{background:#214f3b;color:white;border-color:#214f3b}#lesson{max-width:min(550px,90vw)}.review{background:white;padding:12px 24px;display:flex;flex-wrap:wrap;align-items:center;gap:8px;border-bottom:1px solid #dce0dc}.review textarea{min-height:41px;flex:1;min-width:230px;resize:vertical}.review strong{min-width:115px}main{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px;padding:12px 20px}.pane{background:white;border:1px solid #dce0dc;border-radius:9px;min-width:0;overflow:hidden}.pane-head{padding:13px 16px;border-bottom:1px solid #e1e5e2;display:flex;justify-content:space-between;align-items:center;gap:10px}.pane-head a{color:#245740;font-size:13px}#original{display:block;width:100%;height:72vh;border:0}#extracted{padding:14px;max-height:72vh;overflow:auto}.record{border:1px solid #dce0dc;border-radius:8px;margin:0 0 12px;padding:13px}.tag{font-size:11px;color:#65716a;text-transform:uppercase;letter-spacing:.04em;margin-bottom:5px}.body{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.5}pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#f5f6f5;padding:12px;border-radius:6px;font-size:12px}details{margin-top:10px}summary{cursor:pointer;color:#385746;font-size:13px}.fragment{width:100%;height:270px;border:1px solid #e0e3e0;border-radius:6px;margin-top:8px}.status{font-weight:650}.approved{color:#21623d}.issue{color:#9d4a19}.notice{padding:12px;background:#f5f6f5;border-radius:6px}.kv{margin:0 0 9px}.kv b{display:block;font-size:12px;color:#65716a}footer{padding:0 24px 16px}.checklist{font-size:13px;color:#65716a}@media(max-width:900px){main{grid-template-columns:1fr}#original,#extracted{height:auto;max-height:none}#original{height:65vh}}
</style></head><body>
<header><h1>Curriculum database validation</h1><div class="muted">Local teacher review · original lesson versus extracted records · no website changes</div>
<div class="toolbar">
<label>Course<select id="course"><option>J277</option><option>H446</option></select></label>
<label>Phase<select id="phase"></select></label>
<label>Lesson<select id="lesson"></select></label>
<button id="prev">Previous</button><button id="next">Next</button><button id="refresh">Refresh data</button>
<button id="export">Export reviews (CSV)</button>
</div><p class="muted" id="progress"></p></header>
<div class="review"><strong id="status" class="status">Not reviewed</strong><textarea id="note" placeholder="Issue or review note (optional)"></textarea><button class="primary" id="approve">Approve</button><button id="issue">Needs review</button><button id="clear">Clear review</button></div>
<main>
<section class="pane"><div class="pane-head"><h2>Original lesson</h2><a id="openOriginal" target="_blank" rel="noopener">Open full lesson ↗</a></div><iframe id="original" title="Original lesson"></iframe></section>
<section class="pane"><div class="pane-head"><h2>Extracted database</h2><span class="muted" id="recordCount"></span></div><div id="extracted" aria-live="polite"></div></section>
</main><footer class="checklist">Check: content and stage order · wording · code and diagrams · missing or duplicated content. Extracted HTML previews are static; use the original lesson to test animations. Reviews are stored in this browser, not GitHub; export them before clearing browser data.</footer>
<script>
"use strict";
const $=id=>document.getElementById(id), storageKey="rhsc-db-validation-v1";
let index=[], phases=[], current=null, request=0;
let reviews={};try{reviews=JSON.parse(localStorage.getItem(storageKey)||"{}")||{}}catch(e){}
const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
function save(){try{localStorage.setItem(storageKey,JSON.stringify(reviews))}catch(e){alert("Browser storage unavailable. Export the reviews now to retain them.")}}
function key(){return [$("course").value,$("lesson").value,$("phase").value].join(":")}
function statusFor(){const r=reviews[key()];if(!r)return "Not reviewed";if(!current||r.signature!==current.signature)return "Source changed — review again";return r.status==="approved"?"Approved":"Needs review"}
function updateReview(){const status=statusFor();$("status").textContent=status;$("status").className="status "+(status==="Approved"?"approved":status==="Needs review"||status.startsWith("Source changed")?"issue":"");$("note").value=reviews[key()]?.note||"";const can=!!(current?.available&&current.records.length&&current.records.every(r=>!r.status||["extracted","retained","proposed"].includes(r.status))&&Object.values(current.source_versions||{}).every(v=>v.matches));$("approve").disabled=!can;$("issue").disabled=!current?.available;$("clear").disabled=!reviews[key()];const total=index.filter(l=>l.course===$("course").value&&l.route_status!=="protected_nea").length;const approved=Object.values(reviews).filter(r=>r.course===$("course").value&&r.phase===$("phase").value&&r.status==="approved").length;$("progress").textContent=approved+" saved approvals / "+total+" mapped lessons for this course and phase (recheck changed sources)."}
function setReview(status){if(!current||!current.available)return;reviews[key()]={course:$("course").value,lesson_id:$("lesson").value,phase:$("phase").value,status,note:$("note").value,signature:current.signature,reviewed_at:new Date().toISOString()};save();updateReview()}
function selectLessons(preferred){const list=index.filter(l=>l.course===$("course").value);$("lesson").replaceChildren(...list.map(l=>{const opt=node("option",l.lesson_id+" · "+l.hub_title+(l.route_status==="protected_nea"?" [NEA]":""));opt.value=l.lesson_id;return opt}));if(list.some(l=>l.lesson_id===preferred))$("lesson").value=preferred}
function detail(parent,label,value){if(value===undefined||value===null||value==="")return;const d=node("div",undefined,"kv");d.append(node("b",label),node("div",String(value),"body"));parent.append(d)}
function sourcePreview(parent,html,path){const d=node("details");d.append(node("summary","Static visual / HTML preview"));const f=node("iframe",undefined,"fragment");f.setAttribute("sandbox","");f.title="Static extracted source preview";d.append(f);let loaded=false;d.addEventListener("toggle",()=>{if(!d.open||loaded)return;loaded=true;const doc=document.implementation.createHTMLDocument("");const base=doc.createElement("base");base.href=new URL("/"+path,location.origin).href;doc.head.append(base);const meta=doc.createElement("meta");meta.httpEquiv="Content-Security-Policy";meta.content="default-src 'none'; img-src http: https: data:; style-src 'unsafe-inline' http: https:; font-src http: https: data:; script-src 'none'; form-action 'none'; base-uri http: https:";doc.head.prepend(meta);const css=doc.createElement("style");css.textContent="body{font:15px system-ui;padding:12px;color:#17211c}svg,img{max-width:100%;height:auto}pre{white-space:pre-wrap}table{border-collapse:collapse}td,th{border:1px solid #ddd;padding:5px}";doc.head.append(css);doc.body.innerHTML=html;doc.querySelectorAll("script,iframe,object,embed,form,body base,meta[http-equiv]").forEach(e=>{if(e!==meta)e.remove()});doc.body.querySelectorAll("[hidden]").forEach(e=>e.removeAttribute("hidden"));f.srcdoc="<!doctype html>"+doc.documentElement.outerHTML});parent.append(d)}
function findVisuals(v,out){if(!v||typeof v!=="object")return;for(const [k,x] of Object.entries(v)){if(typeof x==="string"&&/<svg\b/i.test(x))out.push(x);else if(x&&typeof x==="object")findVisuals(x,out)}}
function show(data){const dest=$("extracted");dest.replaceChildren();$("recordCount").textContent=data.available?data.records.length+" records":data.table+" not available";if(!data.available){dest.append(node("div","This table has not been generated in your local checkout yet. Pull the latest repository changes and refresh.","notice"));return}if(Object.values(data.source_versions||{}).some(v=>!v.matches))dest.append(node("div","Source version differs from the extracted record. Rebuild the table before approving.","notice"));if(!data.records.length){dest.append(node("div",data.lesson.route_status==="protected_nea"?"Protected NEA slot — no extraction expected.":"No records found for this lesson.","notice"));return}for(const r of data.records){const card=node("article",undefined,"record");let order=r.content_order||r.term_order||r.objective_order||"";card.append(node("div",[order&&"Record "+order,r.content_type,r.status].filter(Boolean).join(" · "),"tag"));if(r.title||r.term)card.append(node("h3",r.title||r.term));if(data.phase==="new-learning"){detail(card,"Teaching content",r.content_text);if(r.source_content){if(r.content_format==="html")sourcePreview(card,r.source_content,r.source_path);else if(r.content_format==="json"){try{const obj=JSON.parse(r.source_content),visuals=[];findVisuals(obj,visuals);if(visuals.length)sourcePreview(card,visuals.join("\n"),r.source_path)}catch(e){}}const raw=node("details");raw.append(node("summary","Exact extracted source"),node("pre",r.source_content));card.append(raw)}}else if(data.phase==="objectives"){detail(card,"Objective",r.objective_text)}else if(data.phase==="vocabulary"){detail(card,"Definition",r.definition);detail(card,"Retrieval prompt",r.retrieval_prompt)}else if(data.phase==="exit"){for(let i=1;i<=3;i++)detail(card,"Today we learned",r["summary_"+i]);const next=index.find(l=>l.course===r.course&&l.lesson_id===r.next_lesson_id);detail(card,"Next lesson",next?next.hub_title:r.next_lesson_id);detail(card,"Preview",r.next_preview_override);detail(card,"Notes",r.notes)}else{for(const [k,v] of Object.entries(r))if(!["course","lesson_id","source_path","source_blob_sha","status","content_order","term_order","objective_order","title","content_type"].includes(k))detail(card,k.replaceAll("_"," "),v)}const src=node("details");src.append(node("summary","Source and provenance"));detail(src,"Source path",r.source_path);detail(src,"Source locator",r.source_locator);detail(src,"Source version",r.source_blob_sha);card.append(src);dest.append(card)}}
async function load(){const n=++request;current=null;updateReview();$("extracted").replaceChildren(node("p","Loading extracted records…"));try{const params=new URLSearchParams({course:$("course").value,lesson:$("lesson").value,phase:$("phase").value});const response=await fetch("/__database_validation__/api/lesson?"+params,{cache:"no-store"});const data=await response.json();if(n!==request)return;if(!response.ok)throw Error(data.error||"Unable to load");current=data;const route="/"+data.lesson.source_path+"#"+data.phase;$("original").src=route;$("openOriginal").href=route;show(data);updateReview();$("prev").disabled=$("lesson").selectedIndex<=0;$("next").disabled=$("lesson").selectedIndex>=$("lesson").options.length-1}catch(e){if(n===request)$("extracted").replaceChildren(node("p",e.message,"notice"))}}
function move(delta){const s=$("lesson");const n=s.selectedIndex+delta;if(n>=0&&n<s.options.length){s.selectedIndex=n;load()}}
function exportReviews(){const headers=["course","lesson_id","phase","status","note","signature","reviewed_at"];const q=v=>'"'+String(v??"").replaceAll('"','""')+'"';const csv=[headers.map(q).join(","),...Object.values(reviews).map(r=>headers.map(k=>q(r[k])).join(","))].join("\r\n");const url=URL.createObjectURL(new Blob(["\uFEFF",csv],{type:"text/csv;charset=utf-8"}));const a=node("a");a.href=url;a.download="curriculum-validation-reviews.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
async function initialise(){try{const res=await fetch("/__database_validation__/api/index",{cache:"no-store"});if(!res.ok)throw Error("Unable to load master table");const data=await res.json();index=data.lessons;phases=data.phases;for(const [id,p] of Object.entries(phases)){const o=node("option",p.label);o.value=id;$("phase").append(o)}$("phase").value="new-learning";selectLessons("001");load()}catch(e){$("extracted").replaceChildren(node("p",e.message,"notice"))}}
$("course").onchange=()=>{selectLessons("001");load()};$("phase").onchange=load;$("lesson").onchange=load;$("prev").onclick=()=>move(-1);$("next").onclick=()=>move(1);$("refresh").onclick=load;$("approve").onclick=()=>setReview("approved");$("issue").onclick=()=>setReview("needs_review");$("clear").onclick=()=>{delete reviews[key()];save();updateReview()};$("export").onclick=exportReviews;initialise();
</script></body></html>"""

class Handler(SimpleHTTPRequestHandler):
    def send_data(self, data, kind="application/json; charset=utf-8", status=200):
        raw = data.encode("utf-8") if isinstance(data, str) else json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", kind)
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)
    def do_GET(self):
        url = urlsplit(self.path)
        try:
            if url.path == "/__database_validation__/":
                return self.send_data(PAGE, "text/html; charset=utf-8")
            if url.path == "/__database_validation__/api/index":
                return self.send_data({"lessons":lesson_index(),"phases":{k:{"label":v[0],"available":(DB/v[1]).is_file()} for k,v in PHASES.items()}})
            if url.path == "/__database_validation__/api/lesson":
                q=parse_qs(url.query)
                return self.send_data(phase_record(*(q.get(k,[""])[0] for k in ("course","lesson","phase"))))
        except (ValueError, OSError, csv.Error) as e:
            return self.send_data({"error":str(e)},status=400)
        # Serve original lesson assets from the same local checkout only.
        p=Path(self.translate_path(self.path)).resolve()
        if not p.is_relative_to(ROOT) or any(x.startswith(".") for x in p.relative_to(ROOT).parts):
            return self.send_error(403)
        return super().do_GET()
    def list_directory(self, path):
        self.send_error(403, "Directory browsing disabled")
        return None

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port",type=int,default=8765)
    args=parser.parse_args()
    server=ThreadingHTTPServer(("127.0.0.1",args.port),partial(Handler,directory=str(ROOT)))
    print(f"Teacher validation: http://127.0.0.1:{args.port}/__database_validation__/",flush=True)
    try: server.serve_forever()
    except KeyboardInterrupt: pass
    finally: server.server_close()

if __name__=="__main__":
    main()
