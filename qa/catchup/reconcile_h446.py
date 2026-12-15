"""Read-only reconciliation of all eligible authored H446 Catch Up routes."""
import csv
import json
import re
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DB = ROOT / "data/database"

def read_csv(name):
    with (DB / name).open(encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))

def clean(value):
    return " ".join(str(value or "").split())

def scoped(name, order, eligible):
    result = defaultdict(list)
    for row in read_csv(name):
        if row["course"] == "H446" and row["lesson_id"] in eligible:
            result[row["lesson_id"]].append(row)
    for lesson, rows in result.items():
        keys = [int(r[order]) for r in rows]
        if any(k < 1 for k in keys) or len(keys) != len(set(keys)):
            raise ValueError(f"Invalid {name} keys for {lesson}")
    return result

def main():
    register = [r for r in read_csv("catchup.csv") if r["course"] == "H446" and r["stage"] == "i_do"]
    assert len(register) == 300 and len({r["lesson_id"] for r in register}) == 300
    assert {r["lesson_id"] for r in register if r["protected"] == "yes"} == {"036", "037"}
    assert not any(161 <= int(r["lesson_id"]) <= 180 for r in register)
    eligible = {r["lesson_id"] for r in register if r["protected"] == "no"}
    assert len(eligible) == 298
    knowledge = scoped("new_learning.csv", "stage_order", eligible)
    vocabulary = scoped("vocabulary.csv", "term_order", eligible)
    result = []
    summary = Counter()
    for row in register:
        lesson = row["lesson_id"]
        if row["protected"] == "yes":
            continue
        path = f"data/catchup/h446-{lesson}.json"
        assert row["legacy_source"] == path
        config = json.loads((ROOT / path).read_text(encoding="utf-8"))
        assert config["id"] == f"h446-{lesson}" and int(config["pass_percent"]) == 80
        assert len(config["stages"]) == 5
        maps = {"lesson_id": lesson, "knowledge": [], "vocabulary": [], "examples": [], "visuals": [], "retained_blocks": []}
        for stage_i, stage in enumerate(config["stages"]):
            for block_i, block in enumerate(stage.get("blocks", [])):
                loc = f"{stage_i}.{block_i}"
                kind = block.get("type", "")
                maps["retained_blocks"].append(loc)
                if stage_i == 1 and kind == "paragraph":
                    matches = [k for k in knowledge[lesson] if clean(k["stage_title"]) == clean(block.get("title")) and clean(k["teaching_text"]) == clean(block.get("text")) and clean(k["teaching_text"])]
                    if len(matches) == 1:
                        maps["knowledge"].append(f'{loc}={matches[0]["stage_order"]}')
                if stage_i == 1 and kind == "facts":
                    for item_i, item in enumerate(block.get("items", [])):
                        m = re.fullmatch(r"(.+?)\s+[—–]\s+(.+)", item) if isinstance(item, str) else None
                        if not m:
                            continue
                        matches = [v for v in vocabulary[lesson] if clean(v["term"]).lower() == clean(m[1]).lower() and clean(v["definition"]) == clean(m[2])]
                        if len(matches) == 1:
                            maps["vocabulary"].append(f'{loc}.{item_i}={matches[0]["term_order"]}')
                if stage_i == 1 and kind in {"example", "model", "code", "prompt"}:
                    maps["examples"].append(loc)
                if kind not in {"paragraph", "facts", "example", "model", "code", "prompt", "hint"}:
                    maps["visuals"].append(loc + ":" + kind)
        for key in ("knowledge", "vocabulary", "examples", "visuals", "retained_blocks"):
            summary[key] += len(maps[key])
        summary["knowledge_lessons"] += bool(maps["knowledge"])
        summary["vocabulary_lessons"] += bool(maps["vocabulary"])
        result.append(maps)
        # Compact machine-readable lines permit review without copying teaching text.
        print("H446_MAP " + json.dumps(maps, ensure_ascii=False, separators=(",", ":")))
    assert len(result) == 298
    summary["lessons"] = len(result)
    report = {"summary": dict(summary), "mappings": result, "status": "exact_match_candidates_only", "protected": ["036", "037"]}
    (ROOT / "qa/catchup/h446-reconciliation-result.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("H446_SUMMARY " + json.dumps(dict(summary), sort_keys=True))

if __name__ == "__main__":
    main()
