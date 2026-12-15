#!/usr/bin/env python3
"""Audit and review-only retrieval previews for the two bespoke J277 Gold Standard PDF editions.

Identify exact retrieval placement and existing source text before any change
to the approved master. Only review copies are created; never modify published masters.
"""
import argparse
import json
import re
from pathlib import Path
import fitz

ROOT=Path(__file__).resolve().parents[2]

def norm(s):
    return " ".join(str(s).split()).casefold()

# Measured from the read-only audit of the two actual approved editions.
# Text-only redaction leaves the original rules, diagrams and page design intact.
SLOTS={
    1:{"question_rects":[(44,155,550,170),(44,214,550,229)],
       "answer_rects":[(129,157,545,170),(129,173,545,186)],
       "old_questions":["Which two digits are used in binary?","How many bits make one byte?"],
       "old_answers":["0 and 1","8 bits in one byte"]},
    2:{"question_rects":[(44,146,550,158),(44,219,550,244)],
       "answer_rects":[(126,139,545,150),(126,159,545,170)],
       "old_questions":["Convert 00101101 to denary.","Why do computers use binary?"],
       "old_answers":["45 · 32 + 8 + 4 + 1 = 45","two reliable states"]}
}

def review_master(path,out,n,source):
    slots=SLOTS[n]
    stage=source["stages"][0]
    qs,answers=stage["questions"],stage["answers"]
    assert [q["source_question_id"] for q in qs[:2]]==[f"J277-L{n:03d}-Q1",f"J277-L{n:03d}-Q2"]
    assert [q["kind"] for q in qs[:2]]==["truefalse","choice"]
    assert len(qs[1]["options"])==4
    assert qs[2]["kind"]!="selfcheck", "Additional retrieval reference requires separate review"
    dest=out/f"j277-{n:03d}_BESPOKE_RETRIEVAL_REVIEW.pdf"
    with fitz.open(path) as pdf:
        for page_idx,rects,old,values in [
          (0,slots["question_rects"],slots["old_questions"],
           ["1. "+qs[0]["prompt"],"2. "+qs[1]["prompt"]+"   "+" / ".join(qs[1]["options"])]),
          (3,slots["answer_rects"],slots["old_answers"],[a["answer"] for a in answers[:2]])]:
            page=pdf[page_idx]
            # Verify the old exact region instead of assuming whole-page text
            # hits imply the corresponding answer is correct.
            for coords,expected in zip(rects,old):
                rect=fitz.Rect(coords)
                assert norm(expected) in norm(page.get_textbox(rect)),(n,page_idx,expected)
                page.add_redact_annot(rect,fill=False)
            page.apply_redactions(images=0,graphics=0,text=0)
            for coords,value in zip(rects,values):
                rect=fitz.Rect(coords)
                size=8.0 if page_idx==0 else 7.3
                if n==2 and (page_idx==3 or coords==rects[0]):
                    # Measured master slots are single lines (11–12pt tall).
                    # Place using the original line baseline rather than a
                    # textbox whose padding needs more vertical room.
                    assert fitz.get_text_length(value,fontname="helv",fontsize=size)<=rect.width-1
                    baseline=rect.y0+size*1.1
                    assert baseline+size*.30<=rect.y1
                    page.insert_text(fitz.Point(rect.x0+1,baseline),value,fontsize=size,fontname="helv",color=(.10,.24,.27))
                else:
                    result=page.insert_textbox(rect,value,fontsize=size,fontname="helv",color=(.10,.24,.27))
                    assert result>=0,(n,page_idx,"text fit",value)
                assert norm(value) in norm(page.get_textbox(rect)),(n,page_idx,"replacement text",value)
        pdf.set_metadata({"subject":"REVIEW ONLY: shared retrieval; visual approval required"})
        pdf.save(dest,garbage=4,deflate=True)
    with fitz.open(path) as original,fitz.open(dest) as edited:
        assert len(edited)==4
        # Unchanged teaching and practice pages must render pixel-identically.
        for i in (1,2):
            assert original[i].get_pixmap().samples==edited[i].get_pixmap().samples,(n,i,"unexpected change")
        for i,rects in [(0,slots["question_rects"]),(3,slots["answer_rects"])]:
            before=original[i].get_text("words")
            after=edited[i].get_text("words")
            def unaffected(words):
                return [w[4] for w in words if not any(fitz.Rect(w[:4]).intersects(fitz.Rect(r)) for r in rects)]
            assert sorted(unaffected(before))==sorted(unaffected(after)),(n,i,"unrelated text changed")
        for i in range(4):
            edited[i].get_pixmap(matrix=fitz.Matrix(1.5,1.5)).save(out/f"j277-{n:03d}-review-page-{i+1}.png")
    return dest.name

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
        try:
            result["review_pdf"]=review_master(path,out,n,source)
            result["review_status"]="generated_review_only"
        except Exception as exc:
            (out/f"j277-{n:03d}_BESPOKE_RETRIEVAL_REVIEW.pdf").unlink(missing_ok=True)
            result["review_status"]="review_generation_failed"
            result["review_error"]=repr(exc)
        print("BESPOKE_J277_REVIEW "+json.dumps({k:result[k] for k in result if k.startswith("review")}|{"lesson":lesson},ensure_ascii=False))
        results.append(result)
        print("BESPOKE_J277_CHECK "+json.dumps({"lesson":lesson,"checks":checks},ensure_ascii=False))
        for p in page_records:
            # Limit console output to the top half where retrieval sits. Full
            # line coordinates remain available in the review artifact.
            print("BESPOKE_J277_PAGE "+json.dumps({"lesson":lesson,"page":p["page"],"lines":[line for line in p["lines"] if 110<=line["bbox"][1]<=425]},ensure_ascii=False))
    (out/"manifest.json").write_text(json.dumps(results,indent=2,ensure_ascii=False)+"\n",encoding="utf-8")
    print("BESPOKE_J277_SUMMARY "+json.dumps({"checked":len(results),"published_pdfs_changed":0,"review_generated":sum(r["review_status"]=="generated_review_only" for r in results)}))
    assert all(r["review_status"]=="generated_review_only" for r in results)

if __name__=="__main__":
    main()
