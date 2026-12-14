"""Merge a complete sharded visual inventory. Retain out-of-scope and stale evidence."""
import csv, glob, json, os, collections
from pathlib import Path
BASE=Path("data/database")
cfg=json.loads((BASE/"visual_assets_scope.json").read_text())
fields="asset_id course lesson_id phase phase_name example_order stage_order stage_locator asset_type label locator parent_widget source_kind source_path linked_asset source_commit animation_mechanism classification_evidence fingerprint fingerprint_type reuse_candidate_count qa_status".split()
coverage_fields="course lesson_id phase source_path source_commit status asset_count retained_count reason".split()
def read(path):
    if not path.exists(): return []
    with path.open(encoding="utf-8",newline="") as f: return list(csv.DictReader(f))
def write(path,columns,rows):
    with path.open("w",encoding="utf-8",newline="") as f:
        w=csv.DictWriter(f,fieldnames=columns,quoting=csv.QUOTE_ALL,lineterminator="\n")
        w.writeheader()
        w.writerows({k:r.get(k,"") for k in columns} for r in rows)
def key(r):return (r["course"],r["lesson_id"],r["phase"])
manifest=read(BASE/"lessons.csv")
expected={(r["course"],r["lesson_id"],p) for r in manifest for p in cfg["scope"].get(r["course"],[])}
reports=[json.loads(Path(p).read_text()) for p in sorted(glob.glob("qa-output/visual-assets-*.json"))]
assert reports and len(reports)==reports[0]["shards"],"Incomplete shards"
assert {r["shard"] for r in reports}==set(range(reports[0]["shards"]))
sha=os.environ["GITHUB_SHA"]
assert all(r["sha"]==sha for r in reports),"Mixed source commits"
old=read(BASE/"visual_assets.csv")
old_by_key=collections.defaultdict(list)
for a in old:old_by_key[key(a)].append(a)
old_id={a["asset_id"]:a for a in old}
assets=[a for a in old if key(a) not in expected]
coverage=[r for r in read(BASE/"visual_assets_coverage.csv") if key(r) not in expected]
seen=set()
for report in reports:
    for lesson in report["results"]:
        for phase in lesson["phases"]:
            k=(lesson["course"],lesson["lesson_id"],phase["phase"])
            assert k in expected and k not in seen,k
            seen.add(k)
            rows=phase["assets"]
            retained=[]
            if phase["status"]=="captured_dom":
                for a in rows:
                    previous=old_id.get(a["asset_id"],{})
                    # Approval applies only to identical captured inline markup.
                    # A linked path alone cannot establish unchanged image bytes.
                    if a["fingerprint_type"]=="rendered_markup" and previous.get("fingerprint")==a["fingerprint"]:
                        a["qa_status"]=previous.get("qa_status","review_pending")
                assets.extend(rows)
            elif phase["status"] in ("capture_failed","phase_missing"):
                retained=old_by_key.get(k,[])
                assets.extend(retained)
            coverage.append(dict(course=k[0],lesson_id=k[1],phase=k[2],source_path=lesson["source_path"],source_commit=sha,status=phase["status"],asset_count=len(rows),retained_count=len(retained),reason=phase["reason"]))
assert seen==expected, f"Missing phase records: {expected-seen}"
assert len({a["asset_id"] for a in assets})==len(assets),"Duplicate asset usage ID"
counts=collections.Counter((a["fingerprint_type"],a["fingerprint"]) for a in assets)
for a in assets:a["reuse_candidate_count"]=counts[a["fingerprint_type"],a["fingerprint"]]
write(BASE/"visual_assets.csv",fields,sorted(assets,key=lambda a:(key(a),a["locator"],a["asset_type"])))
write(BASE/"visual_assets_coverage.csv",coverage_fields,sorted(coverage,key=key))
print("Asset usages:",len(assets),"phase coverage:",len(coverage),"statuses:",dict(collections.Counter(r["status"] for r in coverage)))
