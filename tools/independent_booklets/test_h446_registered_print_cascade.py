"""Actual rendered eight-page cascade, existing renderer only.
All test PDF outputs go under qa-output, never the catalogue.
"""
import csv, hashlib, json, tempfile, subprocess
from pathlib import Path
import fitz
from generate_h446_eight_page import source_html,h446_source,extract_prompts,build_student,inspect_pdf
from h446_registered_print_source import apply_registered_vocabulary,DB
ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/"qa-output/h446-print-cascade"
OUT.mkdir(parents=True,exist_ok=True)
N=1
lesson=h446_source(N)
base=source_html(N)
questions=extract_prompts(base,lesson)
indices=[0,len(questions)-1] if len(questions)>3 else list(range(len(questions)))
selected=[questions[i] for i in indices]
def render(name,soup):
    path=OUT/(name+".pdf")
    figures=build_student(N,"bw",lesson,soup,selected,path)
    inspect_pdf(N,path,selected,figures)
    with fitz.open(path) as pdf:
        assert len(pdf)==8
        result=[]
        for i,page in enumerate(pdf,1):
            pix=page.get_pixmap(matrix=fitz.Matrix(1.5,1.5),alpha=False)
            if name=="changed" and i==3:pix.save(OUT/"changed-page-3.png")
            if name=="baseline" and i==3:pix.save(OUT/"baseline-page-3.png")
            result.append({"text":page.get_text(),"pixels":hashlib.sha256(pix.samples).hexdigest()})
        return result
before=render("baseline",base)
central=source_html(N,central_vocabulary=True)
same=render("central",central)
assert same==before,"Unchanged database altered existing draft rendering"
with tempfile.TemporaryDirectory() as folder:
    copy=Path(folder)/"vocabulary.csv"
    with (DB/"vocabulary.csv").open(encoding="utf-8-sig",newline="") as f:
        reader=csv.DictReader(f);fields=reader.fieldnames;rows=list(reader)
    row=next(r for r in rows if r["course"]=="H446" and r["lesson_id"]=="001" and r["term_order"]=="1")
    original=row["definition"]
    assert original==row["retrieval_prompt"],"Pilot must be a shared definition"
    row["definition"]="TEST ONLY: "+original
    with copy.open("w",encoding="utf-8",newline="") as f:
        writer=csv.DictWriter(f,fieldnames=fields);writer.writeheader();writer.writerows(rows)
    changed=render("changed",source_html(N,central_vocabulary=True,database_dir=folder))
    assert "TEST ONLY:" in changed[2]["text"]
    differences=[i+1 for i,(a,b) in enumerate(zip(before,changed)) if a!=b]
    assert differences==[3],differences
assert subprocess.check_output(["git","diff","--","offline/booklets","lessons/h446","data/database/vocabulary.csv"],cwd=ROOT)==b""
report={"lesson":"001","unchanged_baseline":True,"changed_pages":differences,"page_count":8,"status":"review_only_existing_draft_renderer"}
(OUT/"report.json").write_text(json.dumps(report,indent=2)+"\n")
print("H446_PRINT_CASCADE "+json.dumps(report))
print("PASS: registered central vocabulary definition changes only page 3 of the actual eight-page draft; existing links and files unchanged.")
