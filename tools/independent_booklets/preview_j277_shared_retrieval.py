#!/usr/bin/env python3
"""Review-only first J277 Print connection to the shared Catch Up export.

Reuse the existing Gold Standard renderer for its supported generated routes.
Only registered retrieval slots are replaced. Original classroom Q4, Code
First, worked examples, exam questions, visuals and marking guidance remain.
Earlier authored editions need their own renderer adapters. Never publish.
"""
import argparse
import copy
import json
import sys
from pathlib import Path

import fitz

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools/revision"))
import build_j277_remaining_gold as gold


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def connect(data, source, lesson):
    original = copy.deepcopy(data)
    assert source["id"] == f"j277-{lesson:03d}"
    assert source["provenance"]["reference_register"] == "data/database/catchup.csv"
    retrieval = source["stages"][0]
    questions, answers = retrieval["questions"], retrieval["answers"]
    assert len(questions) == len(answers) == len(data["printDoNow"]) == 4
    refs = []
    for i, (q, a) in enumerate(zip(questions, answers)):
        ref = q.get("source_question_id")
        # Q4 and unregistered Q3 remain the classroom print task, rather than
        # replacing a richer written challenge with a digital fallback.
        expected = f"J277-L{lesson:03d}-Q{i+1}"
        if i == 3 or (i == 2 and q["kind"] != "selfcheck"):
            continue
        assert ref == expected and q["id"] == a["id"]
        assert q["kind"] == ("truefalse", "choice", "selfcheck")[i]
        assert isinstance(a["answer"], str) and a["answer"].strip()
        record = dict(data["printDoNow"][i])
        record.update(question=q["prompt"], answer=a["answer"])
        if i == 1:
            assert len(q["options"]) == 4 and a["answer"] in q["options"]
            record["options"] = q["options"]
        else:
            record.pop("options", None)
        data["printDoNow"][i] = record
        refs.append(ref)
    data["r"] = [(q["question"], q["answer"]) for q in data["printDoNow"]]
    assert len(refs) in (2, 3)
    assert data["printDoNow"][3] == original["printDoNow"][3]
    assert {k:v for k,v in data.items() if k not in ("printDoNow", "r")} == {
        k:v for k,v in original.items() if k not in ("printDoNow", "r")}
    return refs


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--source", required=True, type=Path)
    parser.add_argument("--out", required=True, type=Path)
    args = parser.parse_args()
    out = args.out.resolve()
    assert out.is_relative_to(ROOT / "build"), "Only review output under build/ is permitted"
    out.mkdir(parents=True, exist_ok=True)
    manifest = read(args.source / "manifest.json")
    rows = []
    for record in manifest["records"]:
        key = record["id"]
        if not key.startswith("j277-"):
            continue
        n = int(key.rsplit("-", 1)[1])
        if record["status"] != "exported_review_only":
            rows.append({"id":key,"status":"protected_existing_print_unchanged"})
            continue
        if n < 31:
            rows.append({"id":key,"status":"earlier_authored_renderer_pending"})
            continue
        issues = []
        dest = out / f"J277_Lesson_{n:03d}_SHARED_RETRIEVAL_REVIEW.pdf"
        try:
            source = read(args.source / record["file"])
            d = gold.source(n)
            refs = connect(d, source, n)
            with fitz.open(gold.MASTER) as pdf:
                assert len(pdf) == 4
                for i,page in enumerate(pdf):
                    gold.header(page,n,d)
                    (gold.first,gold.second,gold.third,gold.fourth)[i](page,n,d,issues)
                pdf.set_metadata({"title":f"J277 Lesson {n:03d} - {d['t']}",
                    "subject":"REVIEW ONLY: shared retrieval source; not approved for publication"})
                pdf.save(dest,garbage=4,deflate=True)
            gold.validate(dest,n,d,issues)
            # Existing renderer may truncate content and flag issues. Such
            # drafts are not certified as complete and must not be published.
            status = "review_required" if issues else "automated_checks_passed_review_only"
            rows.append({"id":key,"status":status,"pdf":dest.name,"references":refs,"issues":issues})
        except Exception as exc:
            dest.unlink(missing_ok=True)
            rows.append({"id":key,"status":"generation_failed","error":str(exc)})
    assert len(rows)==164
    counts = {}
    for row in rows:
        counts[row["status"]]=counts.get(row["status"],0)+1
    assert counts.get("protected_existing_print_unchanged")==9
    assert counts.get("earlier_authored_renderer_pending")==29
    (out/"manifest.json").write_text(json.dumps({"status":"review_only","counts":counts,"records":rows},indent=2)+"\n",encoding="utf-8")
    print("J277_PRINT_RETRIEVAL_SUMMARY "+json.dumps(counts,sort_keys=True))
    assert counts.get("automated_checks_passed_review_only",0)+counts.get("review_required",0)>0


if __name__ == "__main__":
    main()
