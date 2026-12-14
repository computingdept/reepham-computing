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

# Consolidate from fresh rendered evidence; preserve existing J277 rows.
db=Path("data/database")
dbfields="course lesson_id example_order stage_order prompt reference_code reference_visuals stage_text stage_code stage_visuals example_kind status source_path authoring_source_paths source_commit".split()
for phase, filename in (("iDo","i_do.csv"),("weDo","we_do.csv")):
    table=db/filename
    retained=[]
    if table.exists():
        with table.open(encoding="utf-8",newline="") as f:
            previous=csv.DictReader(f)
            assert previous.fieldnames==dbfields, "Unexpected shared phase schema"
            retained=[r for r in previous if r["course"]!="H446"]
    entries=[]
    for r in rows:
        status={"protected":"protected","capture_failed":"source_review_required","review_candidate":"review_candidate"}.get(r["status"],"rendered_review_pending")
        base=dict(course="H446",lesson_id=r["id"],status=status,source_path=r["source"],authoring_source_paths=encode([r["source"]] if r["source"] else []),source_commit=sha)
        examples=r["phases"].get(phase,{}).get("examples",[])
        if not examples:
            entries.append(dict(base,example_order="0",stage_order="0",prompt="",reference_code="[]",reference_visuals="[]",stage_text="",stage_code="[]",stage_visuals="[]",example_kind="protected" if status=="protected" else "missing"))
            continue
        for i,e in enumerate(examples,1):
            ref=dict(base,example_order=str(i),prompt=e.get("promptProse",e.get("prompt","")),reference_code=encode(e.get("referenceCode",[])),reference_visuals=encode(e.get("referenceVisuals",[])),example_kind="interactive_board" if e.get("interactiveBoard") else "model" if phase=="iDo" else "guided")
            stages=e.get("steps",[])
            for j,s in enumerate(stages or [{}],1 if stages else 0):
                c=list(dict.fromkeys(e.get("persistentCode",[])+s.get("code",[])))
                vis=e.get("persistentVisuals",[])+s.get("visuals",[])
                entries.append(dict(ref,stage_order=str(j),stage_text=s.get("text",""),stage_code=encode(c),stage_visuals=encode(vis)))
    assert {r["lesson_id"] for r in entries}=={f"{i:03}" for i in range(1,321)}
    assert len({(r["lesson_id"],r["example_order"],r["stage_order"]) for r in entries})==len(entries)
    with table.open("w",encoding="utf-8",newline="") as f:
        w=csv.DictWriter(f,fieldnames=dbfields,quoting=csv.QUOTE_ALL,lineterminator="\n")
        w.writeheader()
        w.writerows(sorted(retained+entries,key=lambda x:(x["course"],x["lesson_id"],int(x["example_order"]),int(x["stage_order"]))))
    print(filename,len(entries),"H446 records;",len(retained),"retained non-H446 records")
