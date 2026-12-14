import csv, glob, json, os, collections
from pathlib import Path
p=Path("qa/master-audit-2026")
reports=[json.loads(Path(x).read_text()) for x in sorted(glob.glob("qa-output/h446-modelled-guided-*.json"))]
assert reports and len(reports)==reports[0]["shards"]
assert {r["shard"] for r in reports}==set(range(reports[0]["shards"]))
sha=os.environ["GITHUB_SHA"]
assert all(r["sha"]==sha for r in reports)
rows=sorted((r for p in reports for r in p["records"]),key=lambda r:r["id"])
assert [r["id"] for r in rows]==[f"{i:03}" for i in range(1,321)]
def encode(x):return json.dumps(x,ensure_ascii=False,separators=(",",":"))
fields="lesson_id year_group title specification_reference route_status source_path objectives do_now i_do we_do automated_classification automated_flags semantic_status audit_source_commit".split()
with (p/"h446-modelled-guided-review.csv").open("w",encoding="utf-8",newline="") as f:
    w=csv.DictWriter(f,fieldnames=fields,quoting=csv.QUOTE_ALL,lineterminator="\n");w.writeheader()
    for r in rows:
        v=r["phases"]
        w.writerow(dict(lesson_id=r["id"],year_group=r["year"],title=r["title"],specification_reference=r["spec"],route_status=r["route"],source_path=r["source"],objectives=encode(r["objectives"]),do_now=encode(v.get("doNow",{})),i_do=encode(v.get("iDo",{})),we_do=encode(v.get("weDo",{})),automated_classification=r["status"],automated_flags=encode(r["issues"]),semantic_status="protected" if r["status"]=="protected" else "review_pending",audit_source_commit=sha))
counts=collections.Counter(r["status"] for r in rows)
flags=collections.Counter(i["type"] for r in rows for i in r["issues"])
summary={"source_commit":sha,"slots":len(rows),"status_counts":dict(counts),"flag_counts":dict(flags),"years":{y:dict(collections.Counter(r["status"] for r in rows if r["year"]==y)) for y in ("12","13")},"limitations":"Entry-state browser metrics only. Semantic and full-stage classroom review pending. Flags are review candidates, not automatic content errors."}
(p/"h446-modelled-guided-summary.json").write_text(json.dumps(summary,indent=2)+"\n",encoding="utf-8")
print(json.dumps(summary,indent=2))
