"""Refresh the central New Learning stage index without editing lessons.

Keep the established J277 schema and audit notes. Extract H446 from the
course manifest, explicitly accounting for guided and protected sessions.
"""
import csv
import json
import subprocess
from collections import Counter, defaultdict
from pathlib import Path
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1]
DB = ROOT / "data/database"
FIELDS = ["course","lesson_id","stage_order","stage_title","teaching_text",
          "worked_text_example","existing_highlight_labels","source_kind",
          "visual_dependency","source_path","source_blob_sha","source_note","status"]

def read_csv(p):
    with p.open(encoding="utf-8", newline="") as f:
        reader = csv.DictReader(f)
        return list(reader), reader.fieldnames

def blob(p):
    return subprocess.check_output(["git","hash-object",str(p)], cwd=ROOT, text=True).strip()

def clean(node, omit_code=False):
    copy = BeautifulSoup(str(node), "html.parser")
    selectors = "script,style,svg,.nl-stage-label,.nl-stage-count,.phase-tag,h1,h2,h3"
    if omit_code:
        selectors += ",pre"
    for n in copy.select(selectors):
        n.decompose()
    return " ".join(copy.stripped_strings)

def heading(node):
    h = node.select_one("h2,h3,h1")
    return h.get_text(" ", strip=True) if h else ""

def visual_kind(node):
    return "authored SVG" if node.select_one("svg") else "HTML visual or media" if node.select_one("img,canvas,video,table") else ""

def stage_row(course, lid, order, title, text, worked, marks, kind, visual, path, sha, note, status):
    return dict(zip(FIELDS, [course,lid,str(order),title,text,worked,marks,kind,visual,path,sha,note,status]))

def h446_rows(lesson, audited):
    lid = lesson["lesson_id"]
    path = lesson["source_path"]
    p = ROOT / path
    route = lesson["route_status"]
    if route == "protected_nea":
        return [stage_row("H446",lid,0,"Protected NEA","","","","protected_nea","","","","Protected project time; no standard lesson expected.","protected_nea")]
    if not p.is_file():
        return [stage_row("H446",lid,0,"","","","","missing_source","",path,"","Source missing; requires review.","missing_source")]
    sha = blob(p)
    if route == "guided":
        return [stage_row("H446",lid,0,lesson["hub_title"],"","","","protected_guided","",path,sha,"Guided revision; standard phase not expected.","protected_guided")]
    raw = p.read_text(encoding="utf-8")
    soup = BeautifulSoup(raw,"html.parser")
    sections = soup.select('section#new-learning,section[data-label="New Learning"]')
    if not sections:
        return [stage_row("H446",lid,0,"","","","","static_html","",path,sha,"No matching New Learning section; requires source review.","no_new_learning_section")]
    rows = []
    order = 0
    status = "source_extracted_audit_pending" if audited else "nonstandard_session_review_pending"
    def add(node, title, note, use_text=None):
        nonlocal order
        order += 1
        worked = "\n\n".join("\n".join(line.rstrip() for line in x.get_text("",strip=False).splitlines()).strip() for x in node.select("pre"))
        marks = "; ".join(dict.fromkeys(x.get_text(" ",strip=True) for x in node.select("mark.rhsc-keyword,mark.keyword,.rhsc-keyword")))
        rows.append(stage_row("H446",lid,order,title,clean(node,True) if use_text is None else use_text,worked,marks,"static_html",visual_kind(node),path,sha,note,status))
    for si, sec in enumerate(sections,1):
        stages = sec.select(".nl-stage")
        if not stages:
            add(sec,heading(sec),f"New Learning section {si}; authored layout retained.")
            continue
        residual = BeautifulSoup(str(sec),"html.parser")
        for stage in residual.select(".nl-stage"):
            stage.decompose()
        if clean(residual) or residual.select_one("svg,img,table,pre"):
            add(residual,heading(residual),f"New Learning section {si}; shared reference outside stages.")
        for idx, stage in enumerate(stages,1):
            explanation = stage.select_one(".nl-explanation")
            focus = explanation if explanation else stage
            add(stage,heading(focus),f"New Learning section {si}, stage {idx}; browser rendering not verified.")
    return rows

def main():
    previous, fields = read_csv(DB/"new_learning.csv")
    if fields != FIELDS:
        raise ValueError("Unexpected existing New Learning schema; refusing to overwrite.")
    lessons, _ = read_csv(DB/"lessons.csv")
    audits, _ = read_csv(DB/"objectives_audit.csv")
    audited = {(r["course"],r["lesson_id"]) for r in audits}
    j277 = [dict(r) for r in previous if r["course"]=="J277"]
    # Preserve reviewed text, protected records and established provenance. Update
    # the amended text and independent visual examples from their JSON sources.
    visual_refresh = {"100","101","102","108","109","110","111","112"}
    text_refresh = {"047","107","134","160","162"}
    refreshed = visual_refresh | text_refresh
    groups = defaultdict(list)
    for row in j277:
        if row["lesson_id"] in refreshed:
            groups[row["lesson_id"]].append(row)
    for lid, rows in groups.items():
        path = ROOT / rows[0]["source_path"]
        lesson = json.loads(path.read_text(encoding="utf-8"))[lid]
        sha = blob(path)
        assert len(rows) == len(lesson["c"]) == len(lesson["visuals"]), lid
        for row in rows:
            idx = int(row["stage_order"])-1
            title, text = lesson["c"][idx]
            visual = lesson["visuals"][idx]
            row["stage_title"],row["teaching_text"],row["source_blob_sha"] = title,text,sha
            if lid in text_refresh:
                note = " Objective coverage clarified; browser QA pending."
                if note not in row["source_note"]:
                    row["source_note"] += note
                if row["status"] != "visual_updated_browser_qa_pending":
                    row["status"] = "text_corrected_visual_qa_pending"
            if lid in visual_refresh and isinstance(visual,dict) and visual.get("y11") and not visual.get("approvedFlowchartSvg"):
                row["visual_dependency"] = "Existing Year 11 diagram renderer; independent concept illustration"
                note = " Visual example separated from I Do; browser QA pending."
                if note not in row["source_note"]:
                    row["source_note"] += note
                row["status"] = "visual_updated_browser_qa_pending"
    assert len({r["lesson_id"] for r in j277}) == len([r for r in lessons if r["course"]=="J277"])
    h446 = []
    for lesson in lessons:
        if lesson["course"]=="H446":
            h446.extend(h446_rows(lesson, ("H446",lesson["lesson_id"]) in audited))
    rows = j277 + h446
    keys = [(r["course"],r["lesson_id"],r["stage_order"]) for r in rows]
    assert len(keys) == len(set(keys))
    assert {(r["course"],r["lesson_id"]) for r in rows} == {(r["course"],r["lesson_id"]) for r in lessons}
    assert all(r["source_blob_sha"] for r in h446 if r["status"] not in {"protected_nea","missing_source"})
    with (DB/"new_learning.csv").open("w",encoding="utf-8",newline="") as f:
        writer=csv.DictWriter(f,fieldnames=FIELDS,quoting=csv.QUOTE_ALL,lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)
    print("Records by course:",dict(Counter(r["course"] for r in rows)))
    print("H446 lesson statuses:",dict(Counter(status for _, status in {(r["lesson_id"],r["status"]) for r in h446})))
    print("Unresolved source exceptions:",[(r["lesson_id"],r["status"]) for r in h446 if r["status"] in {"missing_source","no_new_learning_section"}])

if __name__=="__main__":
    main()
