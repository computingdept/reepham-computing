"""Verify selected central teaching record flows through the full revision generator."""
import csv, io, json, os, subprocess, sys
from pathlib import Path
root=Path(sys.argv[1]); visual=Path(sys.argv[2]); teaching_sha=sys.argv[3]; visual_sha=sys.argv[4]
out=Path("qa-output/j277-compact-revision")
baseline=(out/"clean-build.html").read_text(encoding="utf8")
source=root/"data/database/command_words.csv"
original=source.read_bytes()
marker="REVISION_CASCADE_TEST_20261220"
rows=list(csv.DictReader(io.StringIO(original.decode("utf-8-sig"))))
record=next(r for r in rows if r["course"]=="J277" and r["status"]=="verified" and r["eligible_for_blue_brush"]=="true" and r["command_id"]=="J277-CMD-001")
prior=record["definition"]
assert prior and prior in baseline and marker not in baseline
record["definition"]=prior+" "+marker
try:
    with source.open("w",encoding="utf8",newline="") as fp:
        writer=csv.DictWriter(fp,fieldnames=list(rows[0]))
        writer.writeheader();writer.writerows(rows)
    changed=out/"cascade-test.html"
    subprocess.run(["node","tools/revision/preview-compact-j277.mjs",str(root),str(changed),str(out/"cascade-test-build.json"),teaching_sha,str(visual),visual_sha,*sys.argv[5:]],check=True)
    actual=changed.read_text(encoding="utf8")
    assert actual.count(marker)==1,"Central update not rendered exactly once"
    assert actual.replace(" "+marker,"")==baseline,"Unrelated HTML changed"
    (out/"cascade-audit.json").write_text(json.dumps({"status":"pass","source":"data/database/command_words.csv","record":record["command_id"],"changed_fields":["definition"],"marker_occurrences":1,"unrelated_html_unchanged":True,"scope":"disposable current main worktree" if len(sys.argv)>5 else "disposable historical teaching snapshot"},indent=2))
finally:
    source.write_bytes(original)
assert source.read_bytes()==original
changed.unlink()
(out/"cascade-test-build.json").unlink()
print("PASS: one central command word definition changed; all unrelated HTML identical; source restored")
