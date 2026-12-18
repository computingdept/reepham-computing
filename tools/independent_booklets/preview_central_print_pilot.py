#!/usr/bin/env python3
"""Review-only L155 PDF proof using the shared Learn export and existing Gold renderer."""
import argparse
import copy
import hashlib
import json
from pathlib import Path

import fitz
from preview_j277_shared_retrieval import ROOT, gold, connect, reconcile_learning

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
    # Reuse existing exact-match reconciliation, supplying its input from the
    # shared selector's export instead of rereading/reselecting curriculum CSVs.
    key="155"
    register={key:{
        "preview_objective_orders":";".join(refs["objectives"]["orders"]),
        "preview_knowledge_orders":";".join(refs["knowledge"]["orders"]),
        "preview_vocabulary_pool_orders":";".join(refs["vocabulary"]["orders"])
    }}
    tables={}
    for filename,category,columns in [
        ("objectives.csv","objectives",("objective_text",)),
        ("new_learning.csv","knowledge",("stage_title","teaching_text")),
        ("vocabulary.csv","vocabulary",("term","definition"))
    ]:
        orders=refs[category]["orders"]
        values=shared[category]
        assert len(orders)==len(values) and len(set(orders))==len(orders)
        tables[filename]={(key,order):dict(zip(columns,[value] if len(columns)==1 else value))
                          for order,value in zip(orders,values)}
    original=gold.source(n)
    baseline=copy.deepcopy(original)
    current=copy.deepcopy(original)
    used=connect(current,source,n)
    assert used==refs["retrieval"]["question_ids"]
    report=reconcile_learning(current,source,n,(register,tables))
    permitted={"printDoNow","r","o","c","v"}
    assert {k:v for k,v in current.items() if k not in permitted}=={k:v for k,v in original.items() if k not in permitted}
    assert current["printDoNow"][3]==original["printDoNow"][3]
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
        "preserved_legacy_sections":["Code First","worked examples","guided and independent practice","visuals","marking guidance","Q4"],
        "existing_print_slot_limits":{"objectives":2,"knowledge":5,"vocabulary":4},
        "outputs":results,"visual_review_required":True}
    (out/"report.json").write_text(json.dumps(result,indent=2)+"\n",encoding="utf-8")
    print(json.dumps(result,indent=2))
    # A successful render is not a release gate. Report any layout/source
    # exceptions, including existing baseline exceptions, for teacher review.
if __name__=="__main__":
    main()
