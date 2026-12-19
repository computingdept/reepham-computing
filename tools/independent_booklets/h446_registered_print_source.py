"""Opt-in Print source overlay for existing exact H446 vocabulary placements.
No pupil layout changes and no edits to authored lessons or published PDFs.
Use the central definition for the existing print definition consumer, only
where the registered authored definition and recall wording agree.
"""
import csv, hashlib, json, re, zlib
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
DB=ROOT/"data/database"

def norm(s):
    return re.sub(r"\s+"," ",str(s or "")).strip()

def apply_registered_vocabulary(n,soup,authoring_path,database_dir=None):
    id_=f"{n:03d}"
    provenance=json.loads((DB/"h446-exact-placement-provenance.json").read_text())
    if id_ not in provenance["authoring_blob_sha"]:
        return {"connected":[],"retained":"protected_or_unregistered"}
    source=authoring_path.read_bytes()
    blob=hashlib.sha1(f"blob {len(source)}\0".encode()+source).hexdigest()
    if blob!=provenance["authoring_blob_sha"][id_]:
        raise ValueError("Registered Print authoring owner changed "+id_)
    register=json.loads(zlib.decompress((DB/"h446-exact-placement-register.deflate").read_bytes()))
    with (Path(database_dir or DB)/"vocabulary.csv").open(encoding="utf-8-sig",newline="") as file:
        rows={int(r["term_order"]):r for r in csv.DictReader(file) if r["course"]=="H446" and r["lesson_id"]==id_ and r["term_order"]}
    intro=soup.select("#overview .objective-vocab-stage")
    recall=soup.select("#vocabulary .vocab-stage")
    edits=[]
    for order in register[id_][1]:
        r=rows[order]
        if r["source_path"]!=f"lessons/h446/lesson-{id_}/index.html":
            raise ValueError("Vocabulary source identity changed")
        stage=recall[order-1]
        term=stage.select_one(".vocab-answer-value")
        clue=stage.select_one(".vocab-question")
        definition=intro[order-1].select_one("[data-objective-vocab-definition] p")
        if not term or not clue or not definition or norm(term.get_text())!=norm(r["term"]):
            raise ValueError("Registered vocabulary target changed")
        # Print source_vocabulary reads the recall clue as its definition.
        # If the old clue was genuinely a distinct prompt, do not conflate it.
        if norm(clue.get_text())!=norm(definition.get_text()) or clue.find(True):
            continue
        if not norm(r["definition"]):
            raise ValueError("Missing central definition")
        edits.append((order,clue,r["definition"]))
    for _,node,value in edits:
        if norm(node.get_text())!=norm(value):
            node.string=value
    return {"connected":[order for order,_,_ in edits],"retained":len(register[id_][1])-len(edits)}
