#!/usr/bin/env python3
"""Disposable CI: one real source edit at a time, same existing renderers."""
import csv, io, json, os, subprocess, sys, hashlib
from pathlib import Path
import fitz
root=Path.cwd()
assert os.environ.get("GITHUB_ACTIONS")=="true"
assert os.environ.get("GITHUB_REF")=="refs/heads/j277-final-cascade-proof-2026-12-21"
source=root/"data/database/new_learning.csv"
before=source.read_bytes()
out=root/"qa-output/j277-final-cascade"
out.mkdir(parents=True,exist_ok=True)
def run(*args):
    subprocess.run(args,cwd=root,check=True)
def render(name):
    path="build/final-cascade/"+name
    run("node","tools/independent_booklets/export_catchup_source.cjs","--out",path+"/source","--central-pilot")
    run(sys.executable,"tools/independent_booklets/preview_central_print_pilot.py","--source",path+"/source","--out",path+"/render")
    report=json.loads((root/path/"render/report.json").read_text())
    assert not report["outputs"]["central"]["issues"],report["outputs"]["central"]["issues"]
    return root/path/"render/J277_Lesson_155_central_REVIEW.pdf"
def get(mode):
    return json.loads((out/(mode+".json")).read_text())
def norm(t):
    return " ".join(t.split())
def changed_pdf(a,b):
    with fitz.open(a) as x,fitz.open(b) as y:
        assert len(x)==len(y)==4
        return [i+1 for i in range(4) if x[i].get_pixmap(alpha=False).samples!=y[i].get_pixmap(alpha=False).samples]
def replace_row(id,order,change):
    rows=list(csv.DictReader(io.StringIO(before.decode("utf-8-sig"))))
    matches=[r for r in rows if r["course"]=="J277" and r["lesson_id"]==id and r["stage_order"]==order]
    assert len(matches)==1
    r=matches[0]
    old=r["teaching_text"]
    new=change(old)
    assert old!=new
    r["teaching_text"]=new
    with source.open("w",encoding="utf-8",newline="") as f:
        w=csv.DictWriter(f,fieldnames=list(rows[0]),quoting=csv.QUOTE_ALL,lineterminator="\n")
        w.writeheader();w.writerows(rows)
    return old,new
try:
    run("node","qa/master-audit-2026/j277-final-cascade-browser.cjs","baseline")
    baseline_pdf=render("baseline")
    old,new=replace_row("155","1",lambda old: "Manage memory, files, tasks and devices.")
    run("node","qa/master-audit-2026/j277-final-cascade-browser.cjs","changed155")
    changed=render("changed155")
    a,b=get("baseline"),get("changed155")
    assert a["154"]==b["154"] and a["010"]==b["010"],"Unrelated classroom lessons changed"
    assert a["155"]["media"]==b["155"]["media"],"Existing media changed"
    assert a["155"]["classroom"].replace(norm(old),norm(new))==b["155"]["classroom"],"Incidental classroom change"
    assert norm(new) in b["155"]["learn"] and norm(old) not in b["155"]["learn"]
    with fitz.open(baseline_pdf) as x,fitz.open(changed) as y:
        # The existing four-page renderer places New Learning on page 2
        # and repeats this same statement in a retrieval check on page 3.
        # Actual first-run PDF evidence (artifact 17477268769) confirms these
        # two dependencies. Require exact text parity outside the edited field.
        for i in range(4):
            prior=norm(x[i].get_text())
            current=norm(y[i].get_text())
            if i in (1,2):
                assert prior.count(norm(old))==1, (i+1, "missing unique original")
                assert current.count(norm(new))==1, (i+1, "missing unique update")
                assert prior.replace(norm(old),norm(new))==current,(i+1,"incidental text change")
            else:
                assert prior==current,(i+1,"unrelated page text change")
    differences=changed_pdf(baseline_pdf,changed)
    assert differences==[2,3],differences
    print("J277_L155_CASCADE "+json.dumps({"record":"new_learning.csv#J277:155:1","classroom":True,"learn":True,"review_pdf_changed_pages":differences,"unrelated_classrooms":2,"media_unchanged":True}),flush=True)
finally:
    source.write_bytes(before)
assert source.read_bytes()==before
run("node","qa/master-audit-2026/j277-final-cascade-browser.cjs","restored155")
assert get("baseline")==get("restored155")
restored_pdf=render("restored155")
assert changed_pdf(baseline_pdf,restored_pdf)==[]
print("J277_L155_RESTORATION_PASS",flush=True)
# Use the actual revision manifest's selected source (L010/1), rather than
# invent a dependency from the end-of-course review lesson 155.
run("node","tools/revision/verify-spec-led-cascade.mjs")
try:
    old,new=replace_row("010","1",lambda old:old+" ZXREVISIONCASCADEJ277ZX")
    run("node","qa/master-audit-2026/j277-final-cascade-browser.cjs","changed010")
    a,b=get("baseline"),get("changed010")
    assert a["155"]==b["155"] and a["154"]==b["154"]
    assert a["010"]["media"]==b["010"]["media"]
    assert a["010"]["classroom"].replace(norm(old),norm(new))==b["010"]["classroom"]
    print("J277_L010_CLASSROOM_REVISION_SOURCE_PASS",flush=True)
finally:
    source.write_bytes(before)
run("node","qa/master-audit-2026/j277-final-cascade-browser.cjs","restored010")
assert get("baseline")==get("restored010")
assert source.read_bytes()==before
print("J277_FINAL_CASCADE_PASS "+json.dumps({"source_restored":True,"sha256":hashlib.sha256(before).hexdigest(),"scope":"L155 classroom + normal Learn + review PDF; L010 classroom + existing specification revision cascade; not full Print publication or recall"}),flush=True)
