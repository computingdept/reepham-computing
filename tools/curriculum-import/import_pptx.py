"""Read-only source ingestion for any curriculum. Never edits the original or publishes a lesson."""
import argparse
import hashlib
import json
import os
import posixpath
import re
import tempfile
import zipfile
from pathlib import Path
from xml.etree import ElementTree as ET

P = "{http://schemas.openxmlformats.org/presentationml/2006/main}"
A = "{http://schemas.openxmlformats.org/drawingml/2006/main}"
R = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}"
PR = "{http://schemas.openxmlformats.org/package/2006/relationships}"
M = "{http://schemas.openxmlformats.org/officeDocument/2006/math}"
IDENT = re.compile(r"[A-Za-z0-9][A-Za-z0-9_.-]{0,127}\Z")

def identifier(value):
    if not IDENT.fullmatch(value):
        raise ValueError("Invalid stable identifier")
    return value

def xml(z, name):
    data = z.read(name)
    if b"<!DOCTYPE" in data.upper() or b"<!ENTITY" in data.upper():
        raise ValueError("XML declarations not allowed")
    return ET.fromstring(data)

def relationships(z, part):
    path = posixpath.join(posixpath.dirname(part), "_rels", posixpath.basename(part)+".rels")
    if path not in z.namelist():
        return {}
    result = {}
    for r in xml(z, path):
        if r.tag != PR+"Relationship":
            continue
        rid = r.attrib["Id"]
        if rid in result:
            raise ValueError("Duplicate relationship")
        external = r.get("TargetMode") == "External"
        target = r.attrib["Target"]
        if not external:
            target = posixpath.normpath(target.lstrip("/") if target.startswith("/") else posixpath.join(posixpath.dirname(part), target))
            if target.startswith("../") or target == "..":
                raise ValueError("Invalid part path")
        result[rid] = {"type": r.attrib["Type"].rsplit("/",1)[-1], "target": target, "external": external}
    return result

def text_blocks(root):
    blocks = []
    for para in root.iter(A+"p"):
        parts = []
        for n in para.iter():
            if n.tag == A+"t":
                parts.append(n.text or "")
            elif n.tag == A+"br":
                parts.append("\n")
            elif n.tag == A+"tab":
                parts.append("\t")
        if parts:
            blocks.append("".join(parts))
    return blocks

def inspect_pptx(path, source_id, course_id, lesson_id, access):
    import io
    source_id, course_id, lesson_id = map(identifier, (source_id, course_id, lesson_id))
    if access not in {"restricted", "school", "public_approved"}:
        raise ValueError("Explicit access classification required")
    path = Path(path)
    if path.stat().st_size > 100_000_000:
        raise ValueError("Source exceeds pilot size limit")
    raw = path.read_bytes()
    digest = hashlib.sha256(raw).hexdigest()
    with zipfile.ZipFile(io.BytesIO(raw)) as z:
        infos = z.infolist()
        if len(infos) > 20000 or sum(i.file_size for i in infos) > 250_000_000 or len({i.filename for i in infos}) != len(infos):
            raise ValueError("Unsafe or oversized presentation archive")
        rels = relationships(z,"ppt/presentation.xml")
        presentation = xml(z,"ppt/presentation.xml")
        slides = presentation.find(P+"sldIdLst")
        if slides is None:
            raise ValueError("Slide order unavailable")
        units = []
        seen = set()
        for order, s in enumerate(slides, 1):
            slide_id = identifier(s.attrib["id"])
            rel = rels[s.attrib[R+"id"]]
            if slide_id in seen or rel["external"] or rel["type"] != "slide":
                raise ValueError("Invalid slide reference")
            seen.add(slide_id)
            root = xml(z,rel["target"])
            links = relationships(z,rel["target"])
            flags = []
            for tag, label in [(P+"pic","image"),(A+"tbl","table"),(P+"graphicFrame","graphic_frame"),(P+"timing","animation"),(M+"oMath","equation"),(P+"grpSp","grouped_shapes"),(P+"cxnSp","connector")]:
                if any(True for _ in root.iter(tag)):
                    flags.append(label)
            if len(list(root.iter(P+"sp"))) > 1:
                flags.append("layout_or_diagram_review")
            if root.get("show") == "0":
                flags.append("hidden_slide")
            if any(r["type"] not in {"slideLayout","notesSlide","hyperlink"} for r in links.values()):
                flags.append("related_asset_review")
            notes = []
            for r in links.values():
                if r["type"] == "notesSlide" and not r["external"]:
                    notes_root = xml(z,r["target"])
                    for shape in notes_root.iter(P+"sp"):
                        placeholder = shape.find(".//"+P+"ph")
                        if placeholder is not None and placeholder.get("type") == "body":
                            notes.extend(text_blocks(shape))
                    flags.append("speaker_notes")
            units.append({
                "unit_id": source_id+":slide:"+slide_id, "order": order,
                "provenance": {"source_id":source_id,"source_sha256":digest,"part":rel["target"],"slide_number":order,"native_slide_id":slide_id},
                "text_blocks":text_blocks(root), "speaker_notes":notes,
                "related_parts":[{"relationship_id":k,**v} for k,v in links.items()],
                "review_flags":sorted(set(flags)),
                "review_status":"unreviewed", "role":None,
            })
        if not units:
            raise ValueError("No slides found")
    return {
        "schema_version":1,"kind":"source_capture","release_status":"unpublished",
        "source":{"source_id":source_id,"filename":path.name,"format":"pptx","sha256":digest,"access":access,"authority":"original_resource"},
        "lesson_ref":{"course_id":course_id,"lesson_id":lesson_id},
        "units":units,
        "mapping_status":"unmapped",
        "limitations":["Text extraction is not a faithful rendered copy; use original for layout and non-text content.",
                       "Notes and relationships are captured for review, not automatically student-facing.",
                       "No learning objectives, answers, phases or curriculum links are inferred."],
    }

def changes(previous, current):
    if previous["source"]["source_id"] != current["source"]["source_id"] or previous["lesson_ref"] != current["lesson_ref"]:
        raise ValueError("Cannot compare unrelated sources")
    a = {u["unit_id"]:u for u in previous["units"]}
    b = {u["unit_id"]:u for u in current["units"]}
    # Ignore revision provenance but preserve semantic payload, order and relationship references.
    def payload(u):
        return {k:v for k,v in u.items() if k not in {"provenance","review_status","role"}}
    return {"added":sorted(b.keys()-a.keys()),"removed":sorted(a.keys()-b.keys()),
            "changed":sorted(k for k in a.keys()&b.keys() if payload(a[k])!=payload(b[k])),
            "source_revision_changed":previous["source"]["sha256"]!=current["source"]["sha256"],
            "review_required":previous["source"]["sha256"]!=current["source"]["sha256"] or previous["source"]["access"]!=current["source"]["access"]}

def write_capture(output, capture):
    output = Path(output)
    content = json.dumps(capture, ensure_ascii=False, indent=2)+"\n"
    if output.exists():
        if output.read_text(encoding="utf-8") == content:
            return "unchanged"
        raise ValueError("Capture already exists; use a new revision output path")
    output.parent.mkdir(parents=True,exist_ok=True)
    # Exclusive creation prevents accidental overwriting of an approved or existing capture.
    with output.open("x",encoding="utf-8") as f:
        f.write(content)
    return "created"

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("source",type=Path)
    p.add_argument("--source-id",required=True)
    p.add_argument("--course-id",required=True)
    p.add_argument("--lesson-id",required=True)
    p.add_argument("--access",choices=["restricted","school","public_approved"],default="restricted")
    p.add_argument("--output",type=Path,required=True)
    p.add_argument("--previous",type=Path)
    a = p.parse_args()
    capture = inspect_pptx(a.source,a.source_id,a.course_id,a.lesson_id,a.access)
    # Keep captures outside the repository's live data and web directories by default.
    repo = Path(__file__).resolve().parents[2]
    if a.output.resolve().is_relative_to(repo):
        p.error("Unreviewed captures must be outside the repository")
    if a.previous:
        print(json.dumps(changes(json.loads(a.previous.read_text(encoding="utf-8")),capture),indent=2))
    print(write_capture(a.output,capture),capture["source"]["sha256"],len(capture["units"]),"slides; unpublished")

if __name__ == "__main__":
    main()
