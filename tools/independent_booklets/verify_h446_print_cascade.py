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
    report={"lesson":ID,"record":"objectives.csv#H446:053:1","renderer":"existing WEDO_ALTERNATE","review_only":True,
        "catalogue_pages":entry["a4_pages"],"legacy_central_baseline_parity":True,
        "original":OLD,"test_value":NEW}
    def page_info(path):
        with fitz.open(path) as pdf:
            return [{"page":i+1,"text_start":norm(p.get_text())[:240],
                     "objective_old":OLD in norm(p.get_text()),"objective_new":NEW in norm(p.get_text()),
                     "images":len(p.get_images(full=True))} for i,p in enumerate(pdf)]
    try:
        SOURCE.write_bytes(original.replace(key,replacement,1))
        after=export("changed-source")
        assert after["objectives"]==[NEW,*before["objectives"][1:]]
        updated,updated_a3=build("changed",after)
        published=ROOT/entry["print_bw"]
        report["page_inventory"]={name:page_info(path) for name,path in
             (("published",published),("legacy_regenerated",legacy),("central_baseline",baseline),("central_changed",updated))}
        counts={k:len(v) for k,v in report["page_inventory"].items()}
        report["page_counts"]=counts
        report["published_count_matches_regeneration"]=counts["published"]==counts["central_baseline"]==entry["a4_pages"]
        report["published_pixel_parity"]=counts["published"]==counts["central_baseline"] and compare(published,baseline)==[]
        print("H446_PRINT_PAGE_DIAGNOSTICS "+json.dumps({"counts":counts,"catalogue":entry["a4_pages"],"published_pixel_parity":report["published_pixel_parity"],"pages":{k:[x["text_start"][:100] for x in v] for k,v in report["page_inventory"].items()}}),flush=True)
        pages=[x["page"] for x in report["page_inventory"]["central_baseline"] if x["objective_old"]]
        new_pages=[x["page"] for x in report["page_inventory"]["central_changed"] if x["objective_new"]]
        report["changed_a4_pages"]=compare(baseline,updated) if counts["central_baseline"]==counts["central_changed"] else None
        with fitz.open(baseline_a3) as x,fitz.open(updated_a3) as y:
            report["changed_a3_sides"]=compare(baseline_a3,updated_a3) if len(x)==len(y) else None
        report["isolated_objective_cascade"]=(len(pages)==1 and pages==new_pages==report["changed_a4_pages"] and not any(x["objective_old"] for x in report["page_inventory"]["central_changed"]) and len(report["changed_a3_sides"] or [])==1)
        if len(pages)==1 and pages==new_pages:
            for name,path in (("before",baseline),("after",updated)):
                with fitz.open(path) as pdf:
                    pdf[pages[0]-1].get_pixmap(matrix=fitz.Matrix(2,2),alpha=False).save(OUT/(name+"-objective-page.png"))
    finally:
        SOURCE.write_bytes(original)
    assert SOURCE.read_bytes()==original
    assert {str(p):digest(p) for p in tracked}==hashes
    report.update({"published_files_unchanged":True,"source_restored":True,
        "release_gate":"held_pending_historical_edition_comparison" if not report["published_pixel_parity"] else "historical_edition_matches"})
    (OUT/"report.json").write_text(json.dumps(report,indent=2)+"\n")
    print("H446_ACTUAL_PDF_CASCADE "+json.dumps({k:v for k,v in report.items() if k!="page_inventory"}),flush=True)
    assert report["isolated_objective_cascade"],"One-record PDF cascade failed"
    assert report["published_count_matches_regeneration"] and report["published_pixel_parity"],"Historical linked Print differs from regeneration; release held"

def review_selection():
    """Build an unapproved three-diagram edition; never replace historical Print."""
    assert os.environ.get("GITHUB_ACTIONS")=="true"
    assert os.environ.get("GITHUB_REF")=="refs/heads/central-h446-source-connection-2026-12-19"
    policy=json.loads((ROOT/"data/database/h446-print-visual-selection-053.json").read_text())
    assert policy["status"]=="proposed_review_only"
    assert policy["lesson_id"]==ID
    provenance=json.loads((ROOT/"data/database/h446-exact-placement-provenance.json").read_text())
    assert policy["authored_blob_sha"]==provenance["authoring_blob_sha"][ID]
    entry=json.loads(CAT.read_text())["lessons"]["h446"]["53"]
    tracked=[CAT,HTML,SOURCE]+[ROOT/entry[k] for k in ("print_bw","learn_colour","booklet_bw","booklet_colour")]
    hashes={str(p):digest(p) for p in tracked}
    payload=export("selection-source")
    dest=OUT/"selection-review"
    dest.mkdir(parents=True,exist_ok=True)
    renderer.DEST=dest
    renderer.SELECT[N]=None
    lesson=h446_source(N)
    soup=load_source()
    connect(soup,payload)
    diagrams=renderer.source_diagrams(N)
    from collections import Counter
    assert dict(Counter(x["stage"] for x in diagrams))==policy["available_by_phase"]
    selected=[]
    for item in policy["selected"]:
        matches=[x for x in diagrams if x["stage"]==item["stage"] and x["label"]==item["label"]]
        assert len(matches)==1,(item,matches)
        selected.append(matches[0])
    for item in policy["required_before_release"]:
        assert sum(x["stage"]==item["stage"] and x["label"]==item["label"] for x in diagrams)==1
    files=renderer.make_one(N,"bw",lesson,soup,selected)
    with fitz.open(ROOT/files["a4"]) as pdf:
        text=[p.get_text() for p in pdf]
        images=[i+1 for i,p in enumerate(pdf) if p.get_images(full=True)]
        assert len(images)==3
        exit_page=next(i+1 for i,t in enumerate(text) if "EXIT TICKET / REFLECTION" in t)
        assert images[-1]>exit_page
        for i in images:
            pdf[i-1].get_pixmap(matrix=fitz.Matrix(1.5,1.5),alpha=False).save(dest/f"diagram-page-{i}.png")
        pages=len(pdf)
    assert {str(p):digest(p) for p in tracked}==hashes
    report={"lesson":ID,"review_only":True,"selected_diagrams":len(selected),
      "available_diagrams":len(diagrams),"candidate_a4_pages":pages,"historical_a4_pages":entry["a4_pages"],
      "diagram_pages":images,"we_do_result_after_exit":True,
      "release_gate":"held_guided_prompt_graph_and_visual_review","published_files_unchanged":True,
      "required_before_release":policy["required_before_release"]}
    (dest/"report.json").write_text(json.dumps(report,indent=2)+"\n")
    print("H446_PRINT_SELECTION_REVIEW "+json.dumps(report),flush=True)

if __name__=="__main__":
    import sys
    if sys.argv[1:]==["--review-selection"]:
        review_selection()
    else:
        main()
