#!/usr/bin/env python3
"""Review-only L155 PDF proof using the shared Learn export and existing Gold renderer."""
import argparse
import copy
import hashlib
import json
from pathlib import Path

import fitz
from preview_j277_shared_retrieval import ROOT, gold, connect

def read(path):
    return json.loads(path.read_text(encoding="utf-8"))

def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--source",required=True,type=Path)
    parser.add_argument("--out",required=True,type=Path)
    args=parser.parse_args()
    out=args.out.resolve()
    assert out.is_relative_to(ROOT/"build"), "Review output only"
    out.mkdir(parents=True,exist_ok=True)
    n=155
    source=read(args.source/"j277-155.json")
    assert source["id"]=="j277-155" and source["status"]=="review_only"
    shared=source["shared_selection"]
    refs=shared["references"]
    assert refs["register"]=="data/database/catchup.csv"
    assert refs["lesson"]["course"]=="J277" and refs["lesson"]["lesson_id"]=="155"
    for p,h in source["sources"].items():
        assert digest(ROOT/p)==h,("Source changed since export",p)
    original=gold.source(n)
    baseline=copy.deepcopy(original)
    current=copy.deepcopy(original)
    used=connect(current,source,n,pilot_q3=True,pilot_q4=True)
    assert used==refs["retrieval"]["question_ids"]
    # Stable record relationships, not matching text. These are the selected
    # database-owned values from the same resolver as Lesson and Learn.
    for field,category in [("o","objectives"),("c","knowledge"),("v","vocabulary")]:
        assert len(shared[category])==len(refs[category]["orders"])
        current[field]=copy.deepcopy(shared[category])
    report={"mode":"stable_reference_selection","objectives":len(current["o"]),
            "knowledge":len(current["c"]),"vocabulary":len(current["v"]),
            "dependencies":shared["dependencies"],"unconnected":shared["unconnected"]}
    i,w=shared["examples"]["i_do"],shared["examples"]["we_do"]
    assert len(current["m"]["st"])==len(i["steps"])==4
    current["m"]["q"]=i["prompt"]
    current["m"]["st"]=[step["text"] for step in i["steps"]]
    current["w"]=[[w["prompt"],w["steps"][3]["text"]]]
    assessment=shared["assessment"]
    code=assessment["code"]
    current["printCode"]={"q":code["task"],"code":code["starter"],"model":code["model"],"expected":code["expected"]}
    current["e"]=[[q["prompt"].removesuffix(" ["+str(q["marks"])+"]")+" ["+str(q["marks"])+" marks]",q["points"]+"\n"+q["rule"]] for q in assessment["questions"]]
    current["centralAssessmentSchemes"]=[q["scheme"] for q in assessment["questions"]]
    permitted={"printDoNow","r","o","c","v","m","w","printCode","e","centralAssessmentSchemes"}
    assert {k:v for k,v in current.items() if k not in permitted}=={k:v for k,v in original.items() if k not in permitted}
    assert current["printDoNow"][3]["centralWorked"]["code"] in current["printDoNow"][3]["answer"]
    # Four-page renderer is unchanged. Retain both versions and full source
    # mismatch/overflow reports rather than silently reduce content or font.
    results={}
    for label,data in [("baseline",baseline),("central",current)]:
        issues=[]
        dest=out/f"J277_Lesson_155_{label}_REVIEW.pdf"
        with fitz.open(gold.MASTER) as pdf:
            assert len(pdf)==4
            for i,page in enumerate(pdf):
                gold.header(page,n,data)
                (gold.first,gold.second,gold.third,gold.fourth)[i](page,n,data,issues)
            pdf.set_metadata({"title":"J277 Lesson 155 - "+data["t"],
                "subject":"REVIEW ONLY: unpublished shared curriculum proof"})
            pdf.save(dest,garbage=4,deflate=True)
        gold.validate(dest,n,data,issues)
        with fitz.open(dest) as pdf:
            assert len(pdf)==4
            for i,page in enumerate(pdf,1):
                page.get_pixmap(matrix=fitz.Matrix(1.5,1.5),alpha=False).save(out/f"{label}-{i}.png")
        results[label]={"pdf":dest.name,"pages":4,"issues":issues}
    result={"status":"review_only","id":"j277-155","shared_retrieval":used,
        "learning_reconciliation":report,"source_hashes":source["sources"],
        "preserved_legacy_sections":["visuals"],"assessment":{"question_ids":[q["id"] for q in assessment["questions"]],"print_answer_format":"stored answer points and marking rules; full models remain in Lesson","learn_written_id":assessment["learnWrittenId"]},
        "existing_print_slot_limits":{"objectives":"all_selected_or_flag_overflow","knowledge":5,"vocabulary":4},
        "outputs":results,"visual_review_required":True}
    (out/"report.json").write_text(json.dumps(result,indent=2)+"\n",encoding="utf-8")
    print(json.dumps(result,indent=2))
    # A successful render is not a release gate. Report any layout/source
    # exceptions, including existing baseline exceptions, for teacher review.
if __name__=="__main__":
    main()
