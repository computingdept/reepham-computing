"""Run batch 14 Python variants against unchanged central source tests."""
from pathlib import Path
import json
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[2]
variants = json.loads((ROOT / "data/database/coding_lab/implementations/python/python-pilot-batch-14.json").read_text())
sources = sum((json.loads((ROOT / "data/database/coding_lab/implementations" / name).read_text()) for name in ("371-396.json", "397-423.json", "424-453.json")), [])
source_by_id = {str(x["legacy_id"]): x["source_fields"] for x in sources}
passed = failed = smoke_passed = smoke_failed = 0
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
        if variant.get("randomTest") and raw.startswith("Repeated normal runs"):
            # Smoke check genuine randomness; this does not replace exact forced-draw tests.
            for seed in range(10):
                real = subprocess.run([sys.executable, "-c", "import random\nrandom.seed(" + str(seed) + ")\n" + code], capture_output=True, text=True, timeout=3)
                if real.returncode == 0 and real.stdout:
                    smoke_passed += 1
                else:
                    smoke_failed += 1
                    print(f"FAIL normal-run smoke {ident} seed {seed}")
            continue
        expected = variant.get("expectedOutputOverrides", {}).get(raw, expected)
        setup = variant.get("testSetups", {}).get(raw)
        values = setup["inputs"] if setup is not None else raw.split(", ") if source["trace"].get("multipleInputs") else [raw]
        wrapper = "import builtins\n_values = iter(" + repr(values) + ")\nbuiltins.input = lambda prompt='': next(_values)\n"
        if setup is not None and "draws" in setup:
            wrapper += "import random\n_draws = iter(" + repr(setup["draws"]) + ")\ndef _forced_randint(low, high):\n    value = next(_draws)\n    assert low <= value <= high\n    return value\nrandom.randint = _forced_randint\n"
        wrapper += code
        if setup is not None and "draws" in setup:
            wrapper += "\nassert next(_draws, None) is None\n"
        try:
            with tempfile.TemporaryDirectory() as directory:
                base = Path(directory)
                for filename, content in (setup or {}).get("files", {}).items():
                    (base / filename).write_text(content, encoding="utf-8")
                result = subprocess.run([sys.executable, "-c", wrapper], cwd=directory, capture_output=True, text=True, timeout=3)
                actual = result.stdout.removesuffix("\n")
                outputs = variant.get("outputFiles", [])
                if outputs:
                    parts = ["Screen: " + actual]
                    for filename in outputs:
                        path = base / filename
                        if not path.is_file():
                            parts.append(filename + ": Missing file")
                        else:
                            contents = path.read_text(encoding="utf-8")
                            parts.append(filename + ": " + (" / ".join(contents.splitlines()) if contents else "Empty file"))
                    actual = "\n".join(parts)
                elif result.stdout == "\n" and expected == "Blank line":
                    actual = "Blank line"
                inputs_unchanged = all((base / filename).read_text(encoding="utf-8") == content for filename, content in (setup or {}).get("files", {}).items())
                ok = result.returncode == 0 and actual == expected and inputs_unchanged
        except (subprocess.TimeoutExpired, OSError):
            ok = False
        if ok:
            passed += 1
        else:
            failed += 1
            print(f"FAIL {ident}: {raw!r}")
print(f"{passed} passed, {failed} failed; {len(variants)} variants")
print(f"{smoke_passed} genuine-random smoke runs passed, {smoke_failed} failed (not exact output validation)")
raise SystemExit(bool(failed or smoke_failed))
