"""Extract the existing New Learning phase into a cross-course table; never edit lessons."""
import csv
import json
import subprocess
from collections import Counter, defaultdict
from pathlib import Path
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1]
DB = ROOT / "data/database"
FIELDS = ["course","lesson_id","content_order","content_type","title","content_text",
          "content_format","source_content","source_locator","status","source_path","source_blob_sha"]
def read_csv(p):
    with p.open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))
def blob(p):
    return subprocess.check_output(["git","hash-object",str(p)], cwd=ROOT, text=True).strip()
def compact(v):
    return json.dumps(v, ensure_ascii=False, separators=(",",":"))
def text_of(node):
    # Preserve code indentation and line breaks; remove only non-content UI labels from the text index.
    copy = BeautifulSoup(str(node), "html.parser")
    for n in copy.select("script,style,svg,.nl-stage-label,.nl-stage-count,.phase-tag"):
        n.decompose()
    return copy.get_text("\n", strip=False).strip()
def heading(node):
    n = node.select_one("h2,h3,h1")
    return n.get_text(" ",strip=True) if n else ""
def html_items(raw):
    soup = BeautifulSoup(raw,"html.parser")
    sections = soup.select('section#new-learning,section[data-label="New Learning"]')
    if not sections:
        return [], "no_new_learning_section"
    items = []
    for section_index, sec in enumerate(sections, 1):
        locator = f"New Learning section {section_index}"
        stages = sec.select(".nl-stage")
        if stages:
            # The remaining phase scaffold includes reference panels, SVGs, tables and code outside stages.
            residual = BeautifulSoup(str(sec),"html.parser")
            for stage in residual.select(".nl-stage"):
                stage.decompose()
            ref = residual.select_one(".nl-reference")
            items.append(("reference",heading(ref or residual),text_of(residual),"html",str(residual),locator+" / outside .nl-stage"))
            for i, stage in enumerate(stages,1):
                items.append(("stage",heading(stage),text_of(stage),"html",str(stage),locator+f" / .nl-stage[{i}]"))
        else:
            # Older authored layouts are preserved intact rather than inventing a stage structure.
            items.append(("section",heading(sec),text_of(sec),"html",str(sec),locator))
    return items, "extracted"
def json_items(raw,lid):
    obj = json.loads(raw).get(lid,{})
    stages = obj.get("c",[])
    if not isinstance(stages,list) or not stages or not all(isinstance(p,list) and len(p)==2 and all(isinstance(v,str) for v in p) for p in stages):
        return [],"unrecognised_json_new_learning"
    # These are the phase-specific reference inputs used by the J277 renderers.
    ref = {k:obj[k] for k in ("t","s","vis","visuals","teachingVisuals","memoryCue","visualAuditV3") if k in obj}
    items = [("reference",obj.get("t",""),obj.get("memoryCue",""),"json",compact(ref),f"{lid} / reference inputs")]
    for i,(title,body) in enumerate(stages):
        items.append(("stage",title,body,"json",compact(stages[i]),f"{lid}.c[{i}]"))
    return items,"extracted"

def main():
    lessons=read_csv(DB/"lessons.csv")
    objs=defaultdict(list)
    for row in read_csv(DB/"objectives.csv"):
        objs[(row["course"],row["lesson_id"])].append(row)
    rows=[]
    counts=Counter()
    for lesson in lessons:
        course,lid=lesson["course"],lesson["lesson_id"]
        if lesson["route_status"]=="protected_nea":
            counts["protected_nea_excluded"]+=1
            continue
        o=objs[(course,lid)]
        path=o[0]["source_path"] if course=="J277" and o else lesson["source_path"]
        p=ROOT/path
        items=[]
        sha=""
        if any(x["status"]=="protected_guided" for x in o):
            status="protected_guided"
            path=o[0]["source_path"]
            p=ROOT/path
            if p.is_file(): sha=blob(p)
        elif not p.is_file():
            status="missing_source"
        else:
            sha=blob(p)
            raw=p.read_text(encoding="utf-8")
            if p.suffix==".json":
                items,status=json_items(raw,lid)
            else:
                items,status=html_items(raw)
        counts[status]+=1
        base=dict(course=course,lesson_id=lid,status=status,source_path=path,source_blob_sha=sha)
        if items:
            for order,(kind,title,text,fmt,payload,locator) in enumerate(items,1):
                rows.append(dict(base,content_order=order,content_type=kind,title=title,content_text=text,content_format=fmt,source_content=payload,source_locator=locator))
        else:
            rows.append(dict(base,content_order="",content_type="",title="",content_text="",content_format="",source_content="",source_locator=""))
    keys=[(r["course"],r["lesson_id"],r["content_order"]) for r in rows]
    assert len(keys)==len(set(keys))
    assert len({k[:2] for k in keys})==sum(x["route_status"]!="protected_nea" for x in lessons)
    assert all(r["source_content"] and r["source_blob_sha"] for r in rows if r["status"]=="extracted")
    with (DB/"new_learning.csv").open("w",encoding="utf-8",newline="") as f:
        w=csv.DictWriter(f,fieldnames=FIELDS,quoting=csv.QUOTE_ALL,lineterminator="\n")
        w.writeheader()
        w.writerows(rows)
    print("Lesson statuses:",dict(counts))
    print("Content records:",dict(Counter((r["course"],r["content_type"]) for r in rows)))
    for r in rows:
        if r["status"] not in ("extracted","protected_guided"):
            print("REVIEW:",r["course"],r["lesson_id"],r["status"],r["source_path"])

if __name__=="__main__":
    main()
