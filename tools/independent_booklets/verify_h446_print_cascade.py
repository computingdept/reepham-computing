#!/usr/bin/env python3
"""Review-only H446 053 Print cascade using the existing linked-edition renderer.
No change to publishing, layout, lesson source, catalogue, or other questions.
"""
import csv
import hashlib
import json
import os
import subprocess
from pathlib import Path

import fitz
from bs4 import BeautifulSoup
import publish_h446_wedo_alternate as renderer
from source_model import h446_source, clean
from publish_h446_year12_011_015 import objectives

ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/"build/h446-print-cascade"
SOURCE=ROOT/"data/database/objectives.csv"
N=53
ID="053"
HTML=ROOT/"lessons/h446/lesson-053/index.html"
CAT=ROOT/"offline/booklets/catalogue.json"
OLD="Represent undirected graphs using adjacency lists."
NEW="Represent undirected graphs with adjacency lists."
def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()
def export(label):
    rel="build/h446-print-cascade/"+label
    subprocess.run(["node","tools/independent_booklets/export_catchup_source.cjs","--out",rel,"--h446-central"],cwd=ROOT,check=True)
    return json.loads((ROOT/rel/"h446-053.json").read_text())
def load_source():
    raw=HTML.read_bytes()
    provenance=json.loads((ROOT/"data/database/h446-exact-placement-provenance.json").read_text())
    expected=provenance["authoring_blob_sha"][ID]
    assert hashlib.sha1(b"blob "+str(len(raw)).encode()+b"\0"+raw).hexdigest()==expected,"Authored lesson identity changed"
    return BeautifulSoup(raw,"html.parser")
def connect(soup,payload):
    assert payload["id"]=="h446-053" and payload["status"]=="review_only"
    goals=payload["objectives"]
    assert goals==payload["provenance"]["objectives"] and len(goals)==3
    nodes=soup.select("#overview .objectives li")
    assert len(nodes)==3 and all(not n.find(True) for n in nodes)
    assert objectives(soup)==[OLD,"Trace BFS using a queue.","Explain discovered/visited tracking and compare traversal orders."]
    assert all(isinstance(g,str) and g.strip() for g in goals)
    for node,value in zip(nodes,goals):
        if clean(node.get_text())!=clean(value):
            node.string=value
    assert objectives(soup)==goals
def build(label,payload=None):
    dest=OUT/label
    dest.mkdir(parents=True,exist_ok=True)
    renderer.DEST=dest
    renderer.SELECT[N]=None
    lesson=h446_source(N)
    assert not lesson.is_assessment
    soup=load_source()
    if payload is not None:
        connect(soup,payload)
    diagrams=renderer.source_diagrams(N)
    assert len(diagrams)==lesson.visual_count
    files=renderer.make_one(N,"bw",lesson,soup,diagrams)
    return ROOT/files["a4"],ROOT/files["a3"]
def norm(s):
    return " ".join(s.split())
def compare(a,b):
    with fitz.open(a) as x,fitz.open(b) as y:
        assert len(x)==len(y)
        return [i+1 for i,(p,q) in enumerate(zip(x,y)) if p.get_pixmap(alpha=False).samples!=q.get_pixmap(alpha=False).samples]
def main():
    assert os.environ.get("GITHUB_ACTIONS")=="true"
    assert os.environ.get("GITHUB_REF")=="refs/heads/central-h446-source-connection-2026-12-19"
    OUT.mkdir(parents=True,exist_ok=True)
    entry=json.loads(CAT.read_text())["lessons"]["h446"]["53"]
    assert not entry.get("teacher_approved") and "WEDO_ALTERNATE_" in entry["print_bw"]
    tracked=[CAT,HTML]+[ROOT/entry[k] for k in ("print_bw","learn_colour","booklet_bw","booklet_colour")]
    hashes={str(p):digest(p) for p in tracked}
    original=SOURCE.read_bytes()
    key=('\"H446\",\"053\",\"1\",\"'+OLD+'\"').encode()
    replacement=('\"H446\",\"053\",\"1\",\"'+NEW+'\"').encode()
    assert original.count(key)==1
    before=export("original-source")
    assert before["objectives"][0]==OLD
    legacy,legacy_a3=build("legacy")
    baseline,baseline_a3=build("baseline",before)
    assert compare(legacy,baseline)==[], "Central input changed original rendering"
    assert compare(legacy_a3,baseline_a3)==[]
    try:
        SOURCE.write_bytes(original.replace(key,replacement,1))
        after=export("changed-source")
        assert after["objectives"]==[NEW,*before["objectives"][1:]]
        updated,updated_a3=build("changed",after)
        with fitz.open(baseline) as a,fitz.open(updated) as b:
            assert len(a)==len(b)==entry["a4_pages"]
            pages=[i+1 for i,p in enumerate(a) if OLD in norm(p.get_text())]
            assert len(pages)==1
            page=pages[0]
            assert NEW in norm(b[page-1].get_text()) and OLD not in norm(b[page-1].get_text())
            changes=compare(baseline,updated)
            assert changes==pages,(changes,pages)
            for name,doc in (("before",a),("after",b)):
                doc[page-1].get_pixmap(matrix=fitz.Matrix(2,2),alpha=False).save(OUT/(name+"-objective-page.png"))
        a3changes=compare(baseline_a3,updated_a3)
        assert len(a3changes)==1
    finally:
        SOURCE.write_bytes(original)
    assert SOURCE.read_bytes()==original
    assert {str(p):digest(p) for p in tracked}==hashes
    report={"lesson":ID,"record":"objectives.csv#H446:053:1","renderer":"existing WEDO_ALTERNATE","review_only":True,
        "pages":entry["a4_pages"],"baseline_parity":True,"changed_a4_pages":changes,"changed_a3_sides":a3changes,
        "published_files_unchanged":True,"source_restored":True,"original":OLD,"test_value":NEW}
    (OUT/"report.json").write_text(json.dumps(report,indent=2)+"\n")
    print("H446_ACTUAL_PDF_CASCADE "+json.dumps(report))
if __name__=="__main__":
    main()
