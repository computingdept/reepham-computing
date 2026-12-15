#!/usr/bin/env python3
"""Review-only adapter for original J277 Gold Standard renderers 003–020."""
import argparse
import copy
import json
import re
import sys
import traceback
from pathlib import Path
import fitz
from j277_authored_print_learning import reconcile as reconcile_authored_learning

ROOT=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(ROOT/"tools/revision"))
import build_j277_gold_batch_003_005 as a
import build_j277_gold_batch_006_008 as b
import build_j277_gold_batch_009_010 as c
import build_j277_gold_batch_011_015 as d
import build_j277_gold_batch_016_020 as e
import build_j277_remaining_gold as gold
from preview_j277_shared_retrieval import connect as connect_gold

def read(path):
    return json.loads(path.read_text(encoding="utf-8"))

def norm(value):
    return re.sub(r"\s+"," ",str(value)).strip().replace("’","'").replace("−","-").replace("–","-").replace("—","-")

def connect(original,source,n,inline):
    tasks=copy.deepcopy(original)
    stage=source["stages"][0]
    references=[]
    for i,(q,answer) in enumerate(zip(stage["questions"],stage["answers"])):
        if i==3 or (i==2 and q["kind"]!="selfcheck"):
            continue
        ref=f"J277-L{n:03d}-Q{i+1}"
        assert q["source_question_id"]==ref and q["id"]==answer["id"]
        assert q["kind"]==("truefalse","choice","selfcheck")[i]
        prompt=q["prompt"]
        if i==1 and inline:
            prompt+="  "+" / ".join(q["options"])
        tasks[i]=(prompt,answer["answer"])
        references.append(ref)
    assert len(tasks)==4 and tasks[3]==original[3]
    assert len(references) in (2,3)
    return tasks,references

def render(n,source,dest):
    issues=[]
    if n in (19,20):
        # The old 016–020 script hard-codes CPU performance and embedded
        # systems, but 019/020 now teach programming. Use current classroom
        # JSON and the existing general Gold Standard renderer instead.
        data=gold.source(n)
        refs=connect_gold(data,source,n)
        learning=reconcile_authored_learning(data,source,n)
        tasks=[(q["question"],q["answer"]) for q in data["printDoNow"]]
        with fitz.open(gold.MASTER) as pdf:
            for i,p in enumerate(pdf):
                gold.header(p,n,data)
                (gold.first,gold.second,gold.third,gold.fourth)[i](p,n,data,issues)
            pdf.set_metadata({"subject":"Review only; current lesson content with shared retrieval"})
            pdf.save(dest,garbage=4,deflate=True)
        gold.validate(dest,n,data,issues)
    elif n<=10:
        module=a if n<=5 else b if n<=8 else c
        data=copy.deepcopy((module.DATA if n>=9 else module.D)[n])
        data["retrieval"],refs=connect(data["retrieval"],source,n,True)
        tasks=data["retrieval"]
        learning=reconcile_authored_learning(data,source,n)
        with fitz.open(module.MASTER) as pdf:
            for i,p in enumerate(pdf):
                if n>=9:
                    c.G.header(p,n)
                    (lambda:c.G.p1(p,data),lambda:c.new_learning(p,n,data),lambda:c.code_page(p,n,data),lambda:c.answers_page(p,n,data))[i]()
                else:
                    module.header(p,n)
                    (lambda:module.p1(p,data),lambda:module.p2(p,n,data),lambda:module.p3(p,n,data),lambda:module.p4(p,n,data))[i]()
            pdf.set_metadata({"subject":"Review only; shared retrieval integration"})
            pdf.save(dest,garbage=4,deflate=True)
    elif n<=15:
        data,paper,guide=d.source(n)
        data["r"],refs=connect(data["r"],source,n,True)
        tasks=data["r"]
        learning=reconcile_authored_learning(data,source,n)
        with fitz.open(d.MASTER) as pdf:
            for i,p in enumerate(pdf):
                d.label_page(p,n,data,paper,guide)
                (lambda:d.page_one(p,data,paper,guide),lambda:d.page_two(p,n,data,paper,guide),lambda:d.page_three(p,n,data),lambda:d.page_four(p,n,data))[i]()
            pdf.set_metadata({"subject":"Review only; shared retrieval integration"})
            pdf.save(dest,garbage=4,deflate=True)
    else:
        data,note=e.topic(n)
        data["r"],refs=connect(data["r"],source,n,n==16)
        tasks=data["r"]
        learning=reconcile_authored_learning(data,source,n)
        if n>=17:
            for i,ref in enumerate(refs):
                q=source["stages"][0]["questions"][i]
                ans=source["stages"][0]["answers"][i]
                row=data["print_retrieval"][i]
                row.update(question=q["prompt"],answer=ans["answer"])
                if i==1:row["options"]=q["options"]
        with fitz.open(e.MASTER) as pdf:
            for i,p in enumerate(pdf):
                e.header(p,n,data,note)
                (e.p1,e.p2,e.p3,e.p4)[i](p,n,data)
            pdf.set_metadata({"subject":"Review only; shared retrieval integration"})
            pdf.save(dest,garbage=4,deflate=True)
    with fitz.open(dest) as pdf:
        assert len(pdf)==4 and all(round(p.rect.width)==595 and round(p.rect.height)==842 for p in pdf)
        pupil=norm(pdf[0].get_text())
        model=norm(pdf[3].get_text())
        for i,(q,answer) in enumerate(tasks,1):
            if norm(q) not in pupil:
                issues.append({"type":"retrieval_prompt_fit_or_extraction","question":i})
            if norm(answer) not in model:
                issues.append({"type":"retrieval_answer_fit_or_extraction","question":i})
        for i,opt in enumerate(source["stages"][0]["questions"][1]["options"]):
            if norm(opt) not in pupil:
                issues.append({"type":"retrieval_choice_fit_or_extraction","option":i+1})
    return refs,issues,learning

def main():
    p=argparse.ArgumentParser()
    p.add_argument("--source",required=True,type=Path)
    p.add_argument("--out",required=True,type=Path)
    args=p.parse_args()
    out=args.out.resolve()
    assert out.is_relative_to(ROOT/"build")
    out.mkdir(parents=True,exist_ok=True)
    rows=[]
    for n in range(1,21):
        key=f"j277-{n:03d}"
        if n in (1,2,18):
            rows.append({"id":key,"status":"protected" if n==18 else "bespoke_master_pending"})
            continue
        source=read(args.source/(key+".json"))
        dest=out/(key+"_SHARED_RETRIEVAL_REVIEW.pdf")
        try:
            refs,issues,learning=render(n,source,dest)
            row={"id":key,"status":"review_required" if issues else "retrieval_text_checks_passed_review_only","references":refs,"learning_reconciliation":learning,"issues":issues,"pdf":dest.name}
        except Exception as exc:
            dest.unlink(missing_ok=True)
            row={"id":key,"status":"generation_failed","error":str(exc),"traceback":traceback.format_exc()}
        rows.append(row)
        print("EARLY_J277_PRINT "+json.dumps(row,ensure_ascii=False))
    counts={}
    for row in rows:counts[row["status"]]=counts.get(row["status"],0)+1
    (out/"manifest.json").write_text(json.dumps({"status":"review_only","counts":counts,"records":rows},indent=2)+"\n",encoding="utf-8")
    print("EARLY_J277_SUMMARY "+json.dumps(counts,sort_keys=True))
    assert len(rows)==20 and counts.get("generation_failed",0)==0

if __name__=="__main__":main()
