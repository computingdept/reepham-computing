#!/usr/bin/env python3
"""Batch review-only core Print projection. Preserve existing tasks and layout."""
import copy
import hashlib
import json
from pathlib import Path
import fitz
from preview_j277_shared_retrieval import ROOT, gold, connect

def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def main():
    source=json.loads((ROOT/"build/j277-core-print-source/register.json").read_text(encoding="utf-8"))
    assert source["status"]=="review_only"
    for p,h in source["sourceHashes"].items():
        assert digest(ROOT/p)==h,("Stale core source",p)
    out=ROOT/"build/j277-core-print-review"
    out.mkdir(parents=True,exist_ok=True)
    records=[]
    for record in source["records"]:
        id=record["id"];n=int(id)
        if record["printStatus"]!="review_only":
            records.append({"id":id,"status":"earlier_renderer_pending"})
            continue
        dest=out/f"J277_Lesson_{id}_CORE_REVIEW.pdf"
        issues=[]
        try:
            assert digest(ROOT/record["ownerPath"])==record["ownerHash"]
            data=gold.source(n)
            original=copy.deepcopy(data)
            owner=json.loads((ROOT/record["ownerPath"]).read_text(encoding="utf-8"))[id]
            assert data["o"]==owner["o"] and data["v"]==owner["v"]
            assert data["c"][:len(owner["c"])]==owner["c"]
            core=record["core"]
            data["o"]=core["objectives"]
            data["c"]=core["new_learning"]+data["c"][len(owner["c"]):]
            assert len(set(record["printVocabOrders"]))==len(record["printVocabOrders"])
            assert record["printVocabulary"]==original["v"][:4]
            data["v"]=copy.deepcopy(record["printVocabulary"])
            # Verify the selected rows are the same original positions and
            # content, not a new set chosen to fit the template.
            assert data["v"]==[core["vocabulary"][int(i)-1] for i in record["printVocabOrders"]]
            assert {k:v for k,v in data.items() if k not in ("o","c","v")}=={k:v for k,v in original.items() if k not in ("o","c","v")}
            # Only existing model/guided placements are updated. Preserve
            # all other source tasks, visual assets and page layout.
            example_fields=record["exampleFields"]
            if any(p["table"]=="i_do" for p in record["examplePlacements"]):
                assert data["m"]==owner["m"]
                data["m"]=copy.deepcopy(example_fields["m"])
            for p in record["examplePlacements"]:
                if p["table"]!="we_do": continue
                j=int(p["example_order"])-1
                assert data["w"][j]==owner["w"][j]
                data["w"][j]=copy.deepcopy(example_fields["w"][j])
                if "wSteps" in data:
                    data["wSteps"][j]=copy.deepcopy(example_fields["wSteps"][j])
            # Print retains the current Code First master and original exam
            # pairs. Verify full equality before using the explicit projection.
            assessment=record["assessment"]
            print_code={k:v for k,v in assessment["code"].items() if k!="reference"}
            assert data["printCode"]==print_code
            assert data["e"][:3]==[item["pair"] for item in assessment["written"]]
            data["printCode"]=copy.deepcopy(print_code)
            data["e"][:len(assessment["written"])]=[copy.deepcopy(item["pair"]) for item in assessment["written"]]
            refs=connect(data,record["retrieval"],n)
            assert refs==record["retrievalRefs"],("Retrieval identity mismatch",id)
            assert data["printDoNow"][3]==original["printDoNow"][3]
            # Compare the actual unchanged renderer with full vocabulary vs
            # the explicitly selected rows. Existing first-page layout, text
            # and other three pages must be pixel-identical.
            worked=record["printWorked"]
            full=copy.deepcopy(data)
            full["v"]=core["vocabulary"]
            if worked:
                assert worked["steps"]==data["m"]["st"][:5]
                data["m"]["st"]=copy.deepcopy(worked["steps"])
                if worked["knowledge"] is not None:
                    assert worked["knowledge"]==data["c"][:5]
                    data["c"]=copy.deepcopy(worked["knowledge"])
                # Preserve the original selection; distinguish layout parity
                # from whether a partial example answers the entire question.
                if id!="126":
                    issues.append({"type":"pedagogical-review","stage":"existing selected model is incomplete","detail":worked["review"]})
            if len(core["vocabulary"])>4 or worked:
                with fitz.open(gold.MASTER) as before, fitz.open(gold.MASTER) as after:
                    for i,(a,b) in enumerate(zip(before,after)):
                        render=(gold.first,gold.second,gold.third,gold.fourth)[i]
                        gold.header(a,n,full)
                        gold.header(b,n,data)
                        render(a,n,full,[])
                        render(b,n,data,[])
                        assert a.get_text()==b.get_text(),(id,"Print selection text parity",i)
                        assert a.get_pixmap().samples==b.get_pixmap().samples,(id,"Print selection pixel parity",i)
            with fitz.open(gold.MASTER) as pdf:
                assert len(pdf)==4
                for i,page in enumerate(pdf):
                    gold.header(page,n,data)
                    (gold.first,gold.second,gold.third,gold.fourth)[i](page,n,data,issues)
                pdf.set_metadata({"title":f"J277 Lesson {id} - {data['t']}","subject":"REVIEW ONLY: bulk core content"})
                pdf.save(dest,garbage=4,deflate=True)
            gold.validate(dest,n,data,issues)
            status="review_required" if issues else "automated_checks_passed_review_only"
            records.append({"id":id,"status":status,"pdf":dest.name,"retrieval_refs":refs,"print_vocabulary_orders":record["printVocabOrders"],"vocabulary_omitted_from_print_selection":len(core["vocabulary"])-len(data["v"]),"print_worked_orders":worked["orders"] if worked else None,"print_knowledge_orders":worked["knowledgeOrders"] if worked else None,"issues":issues})
        except Exception as e:
            dest.unlink(missing_ok=True)
            records.append({"id":id,"status":"generation_failed","error":str(e)})
    counts={}
    for r in records:
        counts[r["status"]]=counts.get(r["status"],0)+1
    (out/"manifest.json").write_text(json.dumps({"status":"review_only","counts":counts,"records":records},indent=2)+"\n",encoding="utf-8")
    print("CORE_PRINT_SUMMARY "+json.dumps(counts,sort_keys=True))
    print("CORE_PRINT_RETRIEVAL "+str(sum(len(r.get("retrieval_refs",[])) for r in records)))
    for r in records:
        if r["status"] in ("review_required","generation_failed"):
            print("CORE_PRINT_EXCEPTION "+json.dumps(r,ensure_ascii=False))
    assert len(records)==139 and counts.get("earlier_renderer_pending")==3
    assert not counts.get("generation_failed"),"Print generation failures require review"
if __name__=="__main__":
    main()
