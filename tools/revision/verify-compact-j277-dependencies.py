"""Seven representative revision dependencies, on a disposable current-main worktree only."""
import csv, hashlib, html, io, json, re, subprocess, sys
from pathlib import Path
from urllib.parse import quote

root=Path(sys.argv[1]).resolve()
sha=sys.argv[2]
controls=Path(sys.argv[3]).resolve()
out=Path("qa-output/j277-compact-revision").resolve()
variant=out/"dependency-test"
variant.mkdir(exist_ok=False)
baseline=(out/"clean-build.html").read_text(encoding="utf8")
backups={}
report=[]
markers={}
def remember(rel):
    p=root/rel
    if p not in backups: backups[p]=p.read_bytes()
    return p
def edit_csv(rel,match,field,marker):
    p=remember(rel)
    rows=list(csv.DictReader(io.StringIO(p.read_text(encoding="utf-8-sig"))))
    chosen=[r for r in rows if all(r.get(k)==v for k,v in match.items())]
    assert len(chosen)==1,(rel,match,len(chosen))
    r=chosen[0]
    assert r[field] and marker not in baseline
    r[field]+=" "+marker
    with p.open("w",encoding="utf8",newline="") as fp:
        writer=csv.DictWriter(fp,fieldnames=list(rows[0]));writer.writeheader();writer.writerows(rows)
    return r
def build(name,expect=None):
    target=variant/(name+".html")
    audit=variant/(name+".json")
    run=subprocess.run(["node",str(root/"tools/revision/preview-compact-j277.mjs"),str(root),str(target),str(audit),sha,str(root),sha,"--refresh-reviewed-selection",str(controls)],capture_output=True,text=True)
    if expect:
        assert run.returncode!=0 and expect in run.stderr,(name,run.returncode,run.stderr[-2000:])
        assert not target.exists(),name
        report.append({"check":name,"status":"rejected_as_expected","reason":expect})
        return
    assert run.returncode==0,(name,run.stderr[-4000:])
    return target.read_text(encoding="utf8")
def fingerprint(r):
    fields=["rhs_question_id","marks","rhs_question_text","model_student_answer","rhs_verified_marking_rule"]
    s=json.dumps([r[k] for k in fields],ensure_ascii=False,separators=(",",":"))
    h=2166136261
    for c in s:
        code=ord(c)
        if code>65535:code=0xD800+((code-65536)>>10)
        h=((h^code)*16777619)&0xffffffff
    return f"{h:08x}"
try:
    cases=[
        ("vocabulary","data/database/vocabulary.csv",{"course":"J277","lesson_id":"010","term_order":"1"},"definition","QA_VOCAB_20261220"),
        ("essential_knowledge","data/database/new_learning.csv",{"course":"J277","lesson_id":"010","stage_order":"1"},"teaching_text","QA_KNOWLEDGE_20261220"),
        ("worked_example","data/database/i_do.csv",{"course":"J277","lesson_id":"010","example_order":"1","stage_order":"1"},"stage_text","QA_WORKED_20261220"),
        ("command_words","data/database/command_words.csv",{"course":"J277","command_id":"J277-CMD-001"},"definition","QA_COMMAND_20261220"),
    ]
    for name,rel,match,field,marker in cases:
        edit_csv(rel,match,field,marker);markers[name]=marker
    q=edit_csv("data/exam-questions/j277-rhs-practice-drafts.csv",{"rhs_question_id":"RHS-J277-137"},"rhs_question_text","QA_QUESTION_20261220")
    build("stale_marking","Model or marking rule changed; review annotations")
    mark_path=remember("data/exam-questions/exam-feedback-pilot.json")
    configs=json.loads(mark_path.read_text(encoding="utf8"))
    cfg=configs["RHS-J277-137"]
    cfg["fingerprint"]=fingerprint(q)
    assert len(cfg["groups"])==3 and q["marks"]=="2"
    cfg["groups"][2][0]+=" QA_MARKING_20261220"
    mark_path.write_text(json.dumps(configs,ensure_ascii=False,indent=2)+"\n",encoding="utf8")
    markers["exam_question"]="QA_QUESTION_20261220"
    markers["marking_guidance"]="QA_MARKING_20261220"
    # A question figure has no answer ticks; change only a temporary visible footer label.
    asset=remember("assets/j277/exam-figures/rhs-175-question.svg")
    orig=asset.read_text(encoding="utf8")
    assert orig.count("RHS J277 · 175 · QUESTION")==1
    changed=orig.replace("RHS J277 · 175 · QUESTION","QA_SVG_20261220")
    asset.write_text(changed,encoding="utf8")
    build("stale_svg","Exam figure source changed")
    manifest=remember("tools/revision/j277-exam-selection.json")
    data=json.loads(manifest.read_text(encoding="utf8"))
    entry=next(x for x in data["exam_visuals"] if x["id"]=="RHS-J277-175")["question"]
    raw=asset.read_bytes()
    entry["blob"]=hashlib.sha1(b"blob "+str(len(raw)).encode()+b"\0"+raw).hexdigest()
    manifest.write_text(json.dumps(data,ensure_ascii=False,indent=2)+"\n",encoding="utf8")
    markers["svg"]="QA_SVG_20261220"
    actual=build("candidate")
    for name,marker in markers.items():
        assert marker in actual and marker not in baseline,(name,"missing marker")
        report.append({"check":name,"status":"propagated_to_html","marker":marker,"occurrences":actual.count(marker)})
    # The seven expected changes are the only content changes.
    reverted=actual
    for name,marker in markers.items():
        if name=="svg":
            reverted=reverted.replace(marker,quote("RHS J277 · 175 · QUESTION",safe="~()*!.'-"))
        else:reverted=reverted.replace(" "+marker,"")
    assert reverted==baseline,"Unrelated generated HTML changed"
    (variant/"build-audit.json").write_text((variant/"candidate.json").read_text(encoding="utf8"),encoding="utf8")
    (out/"dependency-audit.json").write_text(json.dumps({"checks":report,"unrelated_html_identical":True,"temporary_records_only":True,"pdf_validation_pending":True},indent=2),encoding="utf8")
    print("PASS: all seven current-source dependencies in HTML; stale marking and SVG rejected; unrelated HTML identical")
finally:
    for p,raw in backups.items():p.write_bytes(raw)
    assert all(p.read_bytes()==raw for p,raw in backups.items())
print("PASS: all temporary source changes restored")
