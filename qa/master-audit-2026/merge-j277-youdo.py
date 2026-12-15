import csv, glob, json, os, collections
from pathlib import Path
p=Path("qa/master-audit-2026")
reports=[json.loads(Path(x).read_text()) for x in sorted(glob.glob("qa-output/j277-youdo-*.json"))]
assert reports and len(reports)==reports[0]["shards"]
assert {r["shard"] for r in reports}==set(range(reports[0]["shards"]))
sha=os.environ["GITHUB_SHA"]
assert all(r["sha"]==sha for r in reports)
rows=sorted((r for p in reports for r in p["records"]),key=lambda r:r["id"])
assert [r["id"] for r in rows]==[f"{i:03}" for i in range(1,165)]
def enc(v):return json.dumps(v,ensure_ascii=False,separators=(",",":"))
fields="lesson_id title specification_reference source_path route_status objectives code_first_bank rendered_stages answer_resource automated_classification automated_flags semantic_status source_commit".split()
with (p/"j277-youdo-review.csv").open("w",encoding="utf-8",newline="") as f:
    w=csv.DictWriter(f,fieldnames=fields,quoting=csv.QUOTE_ALL,lineterminator="\n");w.writeheader()
    for r in rows:
        w.writerow(dict(lesson_id=r["id"],title=r["title"],specification_reference=r["spec"],source_path=r["source"],route_status=r["route"],objectives=enc(r["objectives"]),code_first_bank=enc(r["codeBank"]),rendered_stages=enc(r["rendered"]),answer_resource=enc(r["answerResource"]),automated_classification=r["status"],automated_flags=enc(r["flags"]),semantic_status="protected" if r["status"]=="protected" else "review_pending",source_commit=sha))
summary={"source_commit":sha,"slots":len(rows),"status_counts":dict(collections.Counter(r["status"] for r in rows)),"flag_counts":dict(collections.Counter(x["type"] for r in rows for x in r["flags"])),"code_first_bank_entries":sum(r["codeBank"] is not None for r in rows),"limitations":"Rendered stage baseline and independent source answer resource only. No inferred question-to-answer alignment, marking accuracy or teacher approval. Classroom fit across all reveals remains separate."}
(p/"j277-youdo-summary.json").write_text(json.dumps(summary,indent=2)+"\n",encoding="utf-8")
print(json.dumps(summary,indent=2))
