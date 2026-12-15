#!/usr/bin/env python3
"""Read-only audit of the two bespoke J277 Gold Standard PDF editions.

Identify exact retrieval placement and existing source text before any change
to the approved master. No PDF is created, edited or published.
"""
import argparse
import json
import re
from pathlib import Path
import fitz

ROOT=Path(__file__).resolve().parents[2]

def norm(s):
    return " ".join(str(s).split()).casefold()

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--source",type=Path,required=True)
    parser.add_argument("--out",type=Path,required=True)
    args=parser.parse_args()
    out=args.out.resolve()
    assert out.is_relative_to(ROOT/"build")
    out.mkdir(parents=True,exist_ok=True)
    results=[]
    for n in (1,2):
        lesson=f"{n:03d}"
        source=json.loads((args.source/f"j277-{lesson}.json").read_text())
        path=ROOT/f"offline/booklets/j277/J277_Lesson_{lesson}_Gold_Standard_4_Page.pdf"
        with fitz.open(path) as pdf:
            assert len(pdf)==4
            page_records=[]
            for i in (0,3):
                page=pdf[i]
                lines=[]
                for block in page.get_text("dict")["blocks"]:
                    for line in block.get("lines",[]):
                        text="".join(span["text"] for span in line["spans"])
                        if text.strip():
                            lines.append({"bbox":[round(v,2) for v in line["bbox"]],"text":text})
                page_records.append({"page":i+1,"lines":lines})
            q=source["stages"][0]["questions"]
            a=source["stages"][0]["answers"]
            checks=[]
            for idx in range(3):
                if idx==2 and q[idx]["kind"]!="selfcheck":
                    continue
                checks.append({"ref":q[idx]["source_question_id"],"prompt":q[idx]["prompt"],
                               "answer":a[idx]["answer"],
                               "prompt_present":norm(q[idx]["prompt"]) in norm(pdf[0].get_text()),
                               "answer_present":norm(a[idx]["answer"]) in norm(pdf[3].get_text()),
                               "options":q[idx].get("options",[])})
            result={"lesson":lesson,"status":"read_only_master_preflight","checks":checks,"pages":page_records}
        results.append(result)
        print("BESPOKE_J277_CHECK "+json.dumps({"lesson":lesson,"checks":checks},ensure_ascii=False))
        for p in page_records:
            # Limit console output to the top half where retrieval sits. Full
            # line coordinates remain available in the review artifact.
            print("BESPOKE_J277_PAGE "+json.dumps({"lesson":lesson,"page":p["page"],"lines":[line for line in p["lines"] if 110<=line["bbox"][1]<=425]},ensure_ascii=False))
    (out/"manifest.json").write_text(json.dumps(results,indent=2,ensure_ascii=False)+"\n",encoding="utf-8")
    print("BESPOKE_J277_SUMMARY "+json.dumps({"checked":len(results),"pdfs_changed":0}))

if __name__=="__main__":
    main()
