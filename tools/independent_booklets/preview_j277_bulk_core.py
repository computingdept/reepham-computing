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
    # Inspect the actual existing editions before deciding whether a review
    # exception requires a new booklet. Never replace an existing live PDF.
    retained=[]
    exceptions=json.loads((ROOT/"data/database/j277-print-retained-editions.json").read_text(encoding="utf-8"))
    assert exceptions["course"]=="J277" and exceptions["scope"]=="retain_existing_print_editions_no_automatic_replacement"
    assert set(exceptions["placements"])=={r["id"] for r in records if r["status"]=="review_required"}
    for record in records:
        if record["status"]!="review_required":
            continue
        id=record["id"]
        entry=exceptions["placements"][id]
        assert entry["lesson_id"]==id and entry["database_regeneration"]=="not_approved"
        existing=ROOT/entry["path"]
        assert existing.is_file() and digest(existing)==entry["sha256"],(id,"retained edition changed; review explicitly")
        if not existing.is_file():
            retained.append({"id":id,"status":"existing_master_missing"})
            continue
        original=gold.source(int(id))
        def norm(value):
            return " ".join(gold.normal(value).split())
        with fitz.open(existing) as master:
            assert len(master)==4,(id,"existing master not four pages")
            pages=[page.get_text() for page in master]
            checks=[]
            for j,(question,answer) in enumerate(original["e"][:3],2):
                q=question.split("\n\nSource:")[0].strip()
                checks.append({"question":j,"question_present":norm(q) in norm(pages[2]),
                               "answer_present":norm(answer) in norm(pages[3]),
                               "question_lines_present":[norm(line) in norm(pages[2]) for line in q.splitlines() if line.strip()],
                               "answer_lines_present":[norm(line) in norm(pages[3]) for line in answer.splitlines() if line.strip()]})
            assert all(c["question_present"] and c["answer_present"] for c in checks)==(entry["classroom_exam_parity"]=="all_three_questions_and_answers_exact"),(id,"retained source relationship changed")
            model_checks=[{"stage":j,"text":step,"present":norm(step) in norm(pages[1])}
                          for j,step in enumerate(original["m"]["st"],1)]
            # Record the actual teaching and assessment pages, including
            # their layout, for review; no modification to the original.
            for i in (1,2,3):
                master[i].get_pixmap(matrix=fitz.Matrix(1.5,1.5)).save(out/f"existing_{id}_page_{i+1}.png")
            item={"id":id,"status":"existing_master_retained_review_only",
                  "sha256":digest(existing),"pages":4,"exam_checks":checks,
                  "model_checks":model_checks,"existing_page_text":pages[1:]}
            retained.append(item)
            record["existing_master_disposition"]="retain_original_print_specific_edition"
            record["replacement_blocked"]=True
            record["retention_reason"]=entry["reason"]
            print("PRINT_EXISTING_MASTER "+json.dumps({k:v for k,v in item.items() if k!="existing_page_text"},ensure_ascii=False))
            if id=="114":
                print("PRINT_114_EXISTING_EXAM_PAGES "+json.dumps(pages[2:],ensure_ascii=False))
    (out/"existing-master-review.json").write_text(json.dumps(retained,indent=2,ensure_ascii=False)+"\n",encoding="utf-8")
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
