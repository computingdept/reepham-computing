"""Extract authored lesson vocabulary without modifying lessons or shared assets."""
import csv
import json
import subprocess
from collections import Counter, defaultdict
from pathlib import Path
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1]
DB = ROOT / "data/database"
def read_csv(path):
    with path.open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))
def txt(node):
    return " ".join(node.stripped_strings) if node else ""
def blob(path):
    return subprocess.check_output(["git", "hash-object", str(path)], cwd=ROOT, text=True).strip()

def html_terms(raw):
    soup = BeautifulSoup(raw, "html.parser")
    sec = soup.select_one('#vocabulary, section[data-label="Key Vocabulary"], #vocab, section.phase-vocab')
    if not sec:
        return [], "no_vocabulary_section"
    cards = sec.select(".vocab-stage")
    result = []
    if cards:
        for card in cards:
            answer = card.select_one(".vocab-answer-value")
            if answer:
                prompt = txt(card.select_one(".vocab-question"))
                definition = txt(card.select_one(".vocab-answer p"))
                # J277 definition-first cards have no extra answer explanation.
                label = txt(card.select_one(".vocab-prompt .vocab-test-label")).lower()
                if not definition and label.startswith("definition"):
                    definition = prompt
                result.append((txt(answer), definition, prompt))
            else:
                result.append((txt(card.select_one("h2")), txt(card.select_one("p")), ""))
    else:
        cards = sec.select(".vocab-card")
        for card in cards:
            term = card.select_one(".term")
            children = card.find_all(recursive=False)
            definition = next((txt(x) for x in children if x != term), "")
            result.append((txt(term), definition, ""))
    if not cards:
        return [], "unrecognised_vocabulary_layout"
    if any(not term or not (definition or prompt) for term, definition, prompt in result):
        return [], "unrecognised_vocabulary_card"
    return result, "extracted"

def main():
    lessons = read_csv(DB / "lessons.csv")
    objectives = defaultdict(list)
    for obj in read_csv(DB / "objectives.csv"):
        objectives[(obj["course"], obj["lesson_id"])].append(obj)
    fieldnames = ["course", "lesson_id", "term_order", "term", "definition", "retrieval_prompt",
                  "status", "source_path", "source_blob_sha"]
    rows, lesson_status = [], Counter()
    for lesson in lessons:
        course, lid = lesson["course"], lesson["lesson_id"]
        if lesson["route_status"] == "protected_nea":
            lesson_status["protected_nea_excluded"] += 1
            continue
        objs = objectives[(course, lid)]
        path = lesson["source_path"]
        if course == "J277" and objs:
            path = objs[0]["source_path"]
        p = ROOT / path
        terms, status, sha = [], "", ""
        if not p.is_file():
            status = "missing_source"
        else:
            sha = blob(p)
            raw = p.read_text(encoding="utf-8")
            if any(o["status"] == "protected_guided" for o in objs):
                status = "protected_guided"
            elif p.suffix == ".json":
                pairs = json.loads(raw).get(lid, {}).get("v", [])
                if pairs and all(isinstance(x, list) and len(x) == 2 and all(isinstance(y, str) and y.strip() for y in x) for x in pairs):
                    terms = [(a, b, "") for a, b in pairs]
                    status = "extracted"
                else:
                    status = "unrecognised_json_vocabulary"
            else:
                terms, status = html_terms(raw)
        lesson_status[status] += 1
        base = dict(course=course, lesson_id=lid, status=status, source_path=path, source_blob_sha=sha)
        if terms:
            for order, (term, definition, prompt) in enumerate(terms, 1):
                rows.append(dict(base, term_order=order, term=term, definition=definition, retrieval_prompt=prompt))
        else:
            rows.append(dict(base, term_order="", term="", definition="", retrieval_prompt=""))
    keys = [(r["course"],r["lesson_id"],r["term_order"]) for r in rows]
    assert len(keys) == len(set(keys)), "Duplicate vocabulary primary key"
    assert len({k[:2] for k in keys}) == sum(x["route_status"] != "protected_nea" for x in lessons)
    assert all(r["term"] and (r["definition"] or r["retrieval_prompt"]) for r in rows if r["status"] == "extracted")
    with (DB / "vocabulary.csv").open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames, quoting=csv.QUOTE_ALL, lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)
    print("Lesson statuses:", dict(lesson_status))
    print("Extracted terms:", dict(Counter(r["course"] for r in rows if r["status"] == "extracted")))
    for r in rows:
        if r["status"] not in ("extracted", "protected_guided"):
            print("REVIEW:", r["course"], r["lesson_id"], r["status"], r["source_path"])

if __name__ == "__main__":
    main()
