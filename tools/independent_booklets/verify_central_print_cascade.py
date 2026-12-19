#!/usr/bin/env python3
"""Exercise actual Print generation after a one-record database edit in disposable CI.

No published output or tracked curriculum content is committed by this test.
"""
import hashlib
import json
import os
import subprocess
import sys
from pathlib import Path
import fitz

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "build/central-print-cascade"
ORIGINAL = ROOT / "build/central-print-pilot/J277_Lesson_155_central_REVIEW.pdf"
OBJECTIVES = ROOT / "data/database/objectives.csv"
OLD = "Apply relevant legislation and software licensing knowledge to scenarios."
NEW = "TEST ONLY: Apply legislation and software licensing to a scenario."
def run(*args):
    subprocess.run(args, cwd=ROOT, check=True)
def normalized(text):
    return " ".join(text.split())
def main():
    assert os.environ.get("GITHUB_ACTIONS") == "true"
    assert os.environ.get("GITHUB_REF") == "refs/heads/central-delivery-j277-rollout-2026-12-19"
    before = OBJECTIVES.read_bytes()
    old = ('"J277","155","3","'+OLD+'"').encode()
    new = ('"J277","155","3","'+NEW+'"').encode()
    assert before.count(old) == 1, "Expected exact stable record"
    assert ORIGINAL.is_file()
    OUT.mkdir(parents=True,exist_ok=True)
    try:
        OBJECTIVES.write_bytes(before.replace(old,new,1))
        run("node","tools/independent_booklets/export_catchup_source.cjs","--out","build/central-print-cascade/source","--central-pilot")
        run(sys.executable,"tools/independent_booklets/preview_central_print_pilot.py","--source","build/central-print-cascade/source","--out","build/central-print-cascade/render")
        payload=json.loads((OUT/"source/j277-155.json").read_text())
        assert payload["shared_selection"]["objectives"][2] == NEW
        report=json.loads((OUT/"render/report.json").read_text())
        assert not report["outputs"]["central"]["issues"], report["outputs"]["central"]["issues"]
        with fitz.open(ORIGINAL) as prior, fitz.open(OUT/"render/J277_Lesson_155_central_REVIEW.pdf") as changed:
            assert len(prior)==len(changed)==4
            assert OLD in normalized(prior[0].get_text())
            assert NEW in normalized(changed[0].get_text())
            assert OLD not in normalized(changed[0].get_text())
            differences=[]
            for i in range(4):
                a=prior[i].get_pixmap(alpha=False)
                b=changed[i].get_pixmap(alpha=False)
                if a.samples!=b.samples:
                    differences.append(i+1)
            assert differences==[1], differences
        result={"record":"objectives.csv#J277:155:3","previous":OLD,"current":NEW,"affected":["lesson","learn","print"],"pdf_changed_pages":differences,"pages":4,"issues":[],"test_only":True}
    finally:
        OBJECTIVES.write_bytes(before)
    assert OBJECTIVES.read_bytes()==before
    result["source_restored"]=True
    result["source_sha256"]=hashlib.sha256(before).hexdigest()
    (OUT/"cascade-report.json").write_text(json.dumps(result,indent=2)+"\n")
    print(json.dumps(result,indent=2))
    verify_example()
    verify_code_first()
def verify_example():
    source=ROOT/"data/database/i_do.csv"
    before=source.read_bytes()
    old=b"Understand the problemOff-site backups can support data recovery."
    new=b"Understand the problemTEST ONLY: Off-site backups support recovery."
    rows=before.splitlines(keepends=True)
    matches=[r for r in rows if r.startswith(b'"J277","155","1","1",') and old in r]
    assert len(matches)==1
    try:
        source.write_bytes(before.replace(matches[0],matches[0].replace(old,new),1))
        run("node","tools/independent_booklets/export_catchup_source.cjs","--out","build/central-print-cascade/example-source","--central-pilot")
        run(sys.executable,"tools/independent_booklets/preview_central_print_pilot.py","--source","build/central-print-cascade/example-source","--out","build/central-print-cascade/example-render")
        report=json.loads((OUT/"example-render/report.json").read_text())
        assert not report["outputs"]["central"]["issues"],report["outputs"]["central"]["issues"]
        with fitz.open(ORIGINAL) as prior,fitz.open(OUT/"example-render/J277_Lesson_155_central_REVIEW.pdf") as changed:
            assert len(prior)==len(changed)==4
            assert "TEST ONLY: Off-site backups support recovery." in normalized(changed[1].get_text())
            differences=[i+1 for i in range(4) if prior[i].get_pixmap(alpha=False).samples!=changed[i].get_pixmap(alpha=False).samples]
            assert differences==[2],differences
    finally:
        source.write_bytes(before)
    assert source.read_bytes()==before
    (OUT/"example-cascade-report.json").write_text(json.dumps({"record":"i_do.csv#J277:155:1:1:stage_text","pdf_changed_pages":differences,"source_restored":True},indent=2)+"\n")
def verify_code_first():
    source=ROOT/"lessons/j277/code-first-master-20261021.json"
    before=source.read_bytes()
    data=json.loads(before)
    new="TEST ONLY: "+data["lessons"]["155"]["task"]
    data["lessons"]["155"]["task"]=new
    try:
        source.write_text(json.dumps(data,ensure_ascii=False),encoding="utf-8")
        run("node","tools/independent_booklets/export_catchup_source.cjs","--out","build/central-print-cascade/assessment-source","--central-pilot")
        run(sys.executable,"tools/independent_booklets/preview_central_print_pilot.py","--source","build/central-print-cascade/assessment-source","--out","build/central-print-cascade/assessment-render")
        report=json.loads((OUT/"assessment-render/report.json").read_text())
        assert not report["outputs"]["central"]["issues"],report["outputs"]["central"]["issues"]
        with fitz.open(ORIGINAL) as prior,fitz.open(OUT/"assessment-render/J277_Lesson_155_central_REVIEW.pdf") as changed:
            assert len(prior)==len(changed)==4
            assert new in normalized(changed[2].get_text())
            differences=[i+1 for i in range(4) if prior[i].get_pixmap(alpha=False).samples!=changed[i].get_pixmap(alpha=False).samples]
            assert differences==[3],differences
    finally:
        source.write_bytes(before)
    assert source.read_bytes()==before
    (OUT/"assessment-cascade-report.json").write_text(json.dumps({"record":"code-first-master#155:task","pdf_changed_pages":differences,"source_restored":True},indent=2)+"\n")
if __name__=="__main__":
    main()
