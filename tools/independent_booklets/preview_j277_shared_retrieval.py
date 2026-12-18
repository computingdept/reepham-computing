#!/usr/bin/env python3
"""Review-only first J277 Print connection to the shared Catch Up export.

Reuse the existing Gold Standard renderer for its supported 021–164 routes.
Only registered retrieval slots are replaced. Original classroom Q4, Code
First, worked examples, exam questions, visuals and marking guidance remain.
Earlier authored editions need their own renderer adapters. Never publish.
"""
import argparse
import copy
import csv
import json
import sys
from pathlib import Path

import fitz
from j277_authored_print_learning import reconcile as reconcile_authored_learning

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools/revision"))
import build_j277_remaining_gold as gold


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def connect(data, source, lesson, pilot_q3=False, pilot_q4=False):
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
        if (i == 3 and not pilot_q4) or (i == 2 and q["kind"] != "selfcheck" and not pilot_q3):
            continue
        assert ref == expected and q["id"] == a["id"]
        assert q["kind"] == ("choice" if i == 2 and pilot_q3 else ("truefalse", "choice", "selfcheck", "selfcheck")[i])
        assert isinstance(a["answer"], str) and a["answer"].strip()
        record = dict(data["printDoNow"][i])
        record.update(question=q["prompt"], answer=a["answer"])
        if i == 1:
            assert len(q["options"]) == 4 and a["answer"] in q["options"]
            record["options"] = q["options"]
        else:
            record.pop("options", None)
        if i == 3:
            model = a["centralWorked"]
            assert a["answer"] == model["code"]+"\n"+model["note"]
            record["centralWorked"] = model
        data["printDoNow"][i] = record
        refs.append(ref)
    data["r"] = [(q["question"], q["answer"]) for q in data["printDoNow"]]
    assert len(refs) in ((4,) if pilot_q4 else (2, 3))
    if not pilot_q4: assert data["printDoNow"][3] == original["printDoNow"][3]
    assert {k:v for k,v in data.items() if k not in ("printDoNow", "r")} == {
        k:v for k,v in original.items() if k not in ("printDoNow", "r")}
    return refs


def shared_learning_sources():
    def rows(name):
        with (ROOT / "data/database" / name).open(encoding="utf-8-sig", newline="") as f:
            return [r for r in csv.DictReader(f) if r["course"] == "J277"]
    register = {r["lesson_id"]: r for r in rows("catchup.csv") if r["stage"] == "i_do" and r["protected"] == "no" and int(r["lesson_id"]) >= 31}
    assert len(register) == 126
    tables = {}
    for name, key in (("objectives.csv", "objective_order"), ("new_learning.csv", "stage_order"), ("vocabulary.csv", "term_order")):
        index = {}
        for row in rows(name):
            if row["lesson_id"] not in register:
                continue
            identity = (row["lesson_id"], row[key])
            assert identity not in index, (name, identity)
            index[identity] = row
        tables[name] = index
    return register, tables


def reconcile_learning(data, source, n, shared):
    """Exact replacements only; retain nonmatching classroom teaching."""
    register, tables = shared
    lesson = f"{n:03d}"
    row = register[lesson]
    def selected(table, field):
        refs = row[field].split(";")
        assert all(refs) and len(refs) == len(set(refs)), (lesson, field)
        return [tables[table][(lesson, ref)] for ref in refs]
    objectives = [r["objective_text"] for r in selected("objectives.csv", "preview_objective_orders")]
    assert objectives == source["objectives"], (lesson, "objective source parity")
    knowledge = [(r["stage_title"], r["teaching_text"]) for r in selected("new_learning.csv", "preview_knowledge_orders")]
    vocabulary = [(r["term"], r["definition"]) for r in selected("vocabulary.csv", "preview_vocabulary_pool_orders")]
    def norm(s):
        return " ".join(str(s).split())
    facts = [b["items"] for b in source["stages"][1]["blocks"] if b.get("type") == "facts" and b.get("title") == "Essential knowledge"]
    assert len(facts) == 1 and facts[0] == [norm(t)+" — "+norm(v) for t,v in knowledge], (lesson,"knowledge source parity")
    report = {"objective_refs":len(objectives),"knowledge_refs":len(knowledge),"vocabulary_refs":len(vocabulary),
              "objectives_matched":0,"knowledge_matched":0,"vocabulary_matched":0,
              "retained_nonmatching_objectives":0,"retained_nonmatching_knowledge":0,"retained_nonmatching_vocabulary":0}
    def exact_replace(original, canonical, category, key):
        index = {}
        for v in canonical:
            k = key(v)
            assert k not in index, (lesson,category,"ambiguous exact match")
            index[k] = v
        values = []
        for v in original:
            k = key(v)
            if k in index:
                values.append(copy.deepcopy(index[k]))
                report[category+"_matched"] += 1
            else:
                values.append(v)
                report["retained_nonmatching_"+category] += 1
        return values
    pairkey = lambda x: (norm(x[0]),norm(x[1]))
    data["o"] = exact_replace(data.get("o", []),objectives,"objectives",norm)
    data["c"] = exact_replace(data["c"],knowledge,"knowledge",pairkey)
    data["v"] = exact_replace(data["v"],vocabulary,"vocabulary",pairkey)
    # Existing page capacity and classroom-only material must not be silently changed.
    report["objectives_not_in_current_print_source"] = sum(norm(v) not in {norm(x) for x in data["o"]} for v in objectives)
    report["knowledge_not_in_current_print_source"] = sum(pairkey(v) not in {pairkey(x) for x in data["c"]} for v in knowledge)
    report["vocabulary_not_in_current_print_source"] = sum(pairkey(v) not in {pairkey(x) for x in data["v"]} for v in vocabulary)
    report["existing_print_slot_limits"] = {"objectives":2,"knowledge":5,"vocabulary":4}
    return report


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--source", required=True, type=Path)
    parser.add_argument("--out", required=True, type=Path)
    parser.add_argument("--shared-learning", action="store_true", help="Reconcile exact objective, knowledge and vocabulary text matches")
    args = parser.parse_args()
    shared = shared_learning_sources() if args.shared_learning else None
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
        if n < 21:
            rows.append({"id":key,"status":"earlier_authored_renderer_pending"})
            continue
        issues = []
        dest = out / f"J277_Lesson_{n:03d}_SHARED_RETRIEVAL_REVIEW.pdf"
        try:
            source = read(args.source / record["file"])
            d = gold.source(n)
            refs = connect(d, source, n)
            learning = reconcile_learning(d, source, n, shared) if shared and n >= 31 else None
            authored_learning = reconcile_authored_learning(d, source, n) if shared and n < 31 else None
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
            rows.append({"id":key,"status":status,"pdf":dest.name,"references":refs,"learning_reconciliation":learning,"authored_learning_reconciliation":authored_learning,"issues":issues})
        except Exception as exc:
            dest.unlink(missing_ok=True)
            rows.append({"id":key,"status":"generation_failed","error":str(exc)})
    assert len(rows)==164
    counts = {}
    for row in rows:
        counts[row["status"]]=counts.get(row["status"],0)+1
    assert counts.get("protected_existing_print_unchanged")==9
    assert counts.get("earlier_authored_renderer_pending")==19
    (out/"manifest.json").write_text(json.dumps({"status":"review_only","counts":counts,"records":rows},indent=2)+"\n",encoding="utf-8")
    print("J277_PRINT_RETRIEVAL_SUMMARY "+json.dumps(counts,sort_keys=True))
    for row in rows:
        if row["status"] in ("review_required", "generation_failed"):
            print("J277_PRINT_EXCEPTION "+json.dumps({"id":row["id"],"status":row["status"],"issues":row.get("issues",[]),"error":row.get("error")},ensure_ascii=False))
    assert counts.get("generation_failed",0)==0, "One or more eligible booklets failed"
    assert counts.get("automated_checks_passed_review_only",0)+counts.get("review_required",0)==136, "Incomplete Gold Standard renderer review coverage"
    if shared:
        reports=[r["learning_reconciliation"] for r in rows if r.get("learning_reconciliation")]
        totals={k:sum(r[k] for r in reports) for k in reports[0] if isinstance(reports[0][k],int)} if reports else {}
        print("J277_PRINT_LEARNING_SUMMARY "+json.dumps({"lessons":len(reports),**totals},sort_keys=True))
        for row in rows:
            report=row.get("learning_reconciliation")
            if not report:
                continue
            missing={k:v for k,v in report.items() if k.endswith("_not_in_current_print_source") and v}
            if missing:
                print("J277_PRINT_STALE_REFERENCE "+json.dumps({"id":row["id"],"missing":missing},sort_keys=True))
        assert len(reports)==126
        assert not any(v for k,v in totals.items() if k.endswith("_not_in_current_print_source")), "Selected learning reference changed; review required before Print publication"
    assert counts.get("automated_checks_passed_review_only",0)+counts.get("review_required",0)>0


if __name__ == "__main__":
    main()
