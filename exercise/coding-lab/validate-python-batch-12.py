"""Run exact batch 12 Python programs against the central OCR ERL test records."""
from pathlib import Path
import json
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
variants = json.loads((ROOT / "data/database/coding_lab/implementations/python/python-pilot-batch-12.json").read_text())
sources = sum((json.loads((ROOT / "data/database/coding_lab/implementations" / name).read_text()) for name in ("250-280.json", "281-311.json", "312-341.json")), [])
source_by_id = {str(x["legacy_id"]): x["source_fields"] for x in sources}
passed = failed = 0
for variant in variants:
    ident = variant["challenge_id"].split("-")[-1]
    code = variant["code"]
    compile(code, ident, "exec")
    source = source_by_id[ident]
    trace = variant["trace"]
    assert len(trace["execution"]) == len(trace["rows"])
    assert all(1 <= line <= len(code.splitlines()) for line in trace["execution"])
    assert all(len(row) == len(trace["headers"]) - 1 for row in trace["rows"])
    for raw, expected, *_ in source["tests"]:
        expected = variant.get("expectedOutputOverrides", {}).get(raw, expected)
        values = raw.split(", ") if source["trace"].get("multipleInputs") else [raw]
        wrapper = "import builtins\n_values = iter(" + repr(values) + ")\nbuiltins.input = lambda prompt='': next(_values)\n" + code
        try:
            result = subprocess.run([sys.executable, "-c", wrapper], capture_output=True, text=True, timeout=3)
            ok = result.returncode == 0 and result.stdout.rstrip("\n") == expected
        except subprocess.TimeoutExpired:
            ok = False
        if ok:
            passed += 1
        else:
            failed += 1
            print(f"FAIL {ident}: {raw!r}")
print(f"{passed} passed, {failed} failed; {len(variants)} variants")
raise SystemExit(bool(failed))
