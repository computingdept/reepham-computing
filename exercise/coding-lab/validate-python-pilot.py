"""Read-only CPython audit of the complete opt-in J277 Python bank.

Reports exact source tests, reference fixtures, random smoke checks and
manual-only cases separately. Never rewrites the source or pilot data.
"""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import argparse
import json
import re
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[2]
LAB = ROOT / "exercise/coding-lab"
DB = ROOT / "data/database/coding_lab"
parser = argparse.ArgumentParser()
parser.add_argument("--shard", type=int, default=0)
parser.add_argument("--shards", type=int, default=1)
args = parser.parse_args()
assert 0 <= args.shard < args.shards
manifest = json.loads((DB / "manifest.json").read_text())
sources = {}
for name in manifest["tables"]["implementations"]:
    for record in json.loads((DB / name).read_text()):
        ident = int(record["legacy_id"])
        assert ident not in sources
        sources[ident] = record["source_fields"]
variants = {}
for path in (DB / name for name in manifest["optional_implementations"]["python"]["files"]):
    for v in json.loads(path.read_text()):
        if v.get("language_id") != "python":
            continue
        ident = int(v["challenge_id"].split("-")[-1])
        assert ident not in variants, ("duplicate", ident)
        variants[ident] = v
assert set(variants) == set(sources) == set(range(1, 516))

def execute(code, setup, partial=False, seed=None):
    # Each test is a new interpreter and a new working directory.
    values = setup.get("inputs", [])
    draws = setup.get("draws")
    prefix = "import builtins, random\n_values = iter(" + repr(values) + ")\n"
    prefix += "class TraceComplete(Exception): pass\n"
    prefix += "def _read(prompt=''):\n    try: return next(_values)\n    except StopIteration: raise TraceComplete()\n"
    prefix += "builtins.input = _read\n"
    if seed is not None:
        prefix += "random.seed(" + repr(seed) + ")\n"
    if draws is not None:
        prefix += "_draws = iter(" + repr(draws) + ")\ndef _forced(low, high):\n    value = next(_draws)\n    assert low <= value <= high\n    return value\nrandom.randint = _forced\n"
    if partial:
        wrapper = prefix + "try:\n" + "\n".join("    " + line for line in code.splitlines()) + "\nexcept TraceComplete:\n    pass\nelse:\n    raise AssertionError('expected partial trace')\n"
    else:
        wrapper = prefix + code + "\nassert next(_values, None) is None, 'unused input'\n"
    if draws is not None:
        wrapper += "\nassert next(_draws, None) is None, 'unused draws'\n"
    try:
        with tempfile.TemporaryDirectory() as directory:
            base = Path(directory)
            for filename, content in setup.get("files", {}).items():
                (base / filename).write_text(content, encoding="utf-8")
            result = subprocess.run([sys.executable, "-c", wrapper], cwd=directory, capture_output=True, text=True, timeout=3)
            files = {str(path.relative_to(base)):path.read_text(encoding="utf-8") for path in base.iterdir() if path.is_file()}
            unchanged = all(files.get(k) == v for k,v in setup.get("files", {}).items())
            return result.returncode, result.stdout.removesuffix("\n"), files, unchanged, result.stderr[-500:]
    except (OSError, subprocess.TimeoutExpired) as e:
        return -1, "", {}, False, str(e)

def exact_setup(ident, v, source, raw, expected):
    if raw in v.get("testSetups", {}):
        return v["testSetups"][raw], expected
    if 37 <= ident <= 39:
        if raw != "Run program":
            return None, expected
        return {"inputs":[]}, expected.replace(" (one per line)","").replace(", ","\n")
    if 40 <= ident <= 42:
        if raw != "Whole program":
            return None, expected
        pair = source["tests"][0][1].split(" / ")
        return {"inputs":[]}, "\n".join(pair * 2)
    if 43 <= ident <= 45:
        labels, total = expected.split("; total ")
        labels = [labels[4:].capitalize()] * 5 if labels.startswith("All ") else labels.split(", ")
        return {"inputs":raw.split(", ")}, "\n".join(labels + [total])
    if ident in (52,60,67):
        filename = v["files"][0]["name"]
        if raw == "Empty file":
            content = ""
            expected = ""
        else:
            content = raw.split(": ",1)[1].replace(" / ","\n") + "\n"
        return {"inputs":[],"files":{filename:content}}, expected
    if ident == 61 and raw.startswith("Temporary test"):
        return {"inputs":[],"draws":[int(re.search(r"with (\d+)", raw).group(1))]}, expected
    values = raw.split(", ") if source.get("trace",{}).get("multipleInputs") else [raw]
    return {"inputs":values}, expected

def audit(item):
    ident, v = item
    source = sources[ident]
    code = v["code"]
    rows = []
    def record(kind, case, status, detail=""):
        rows.append({"id":ident,"kind":kind,"case":case,"status":status,"detail":detail})
    try:
        compile(code, str(ident), "exec")
        compile(v["starter"], str(ident)+" starter", "exec")
        record("compile","solution and starter","pass")
    except SyntaxError as e:
        record("compile","solution and starter","fail",str(e))
        return rows
    t = v.get("trace")
    if t:
        headers = t.get("headers",source["trace"]["headers"])
        valid = len(t["execution"]) == len(t["rows"]) and all(1 <= n <= len(code.splitlines()) for n in t["execution"]) and all(len(r) == len(headers)-1 for r in t["rows"])
        record("trace structure","line bounds and row widths","pass" if valid else "fail")
    else:
        record("trace structure","runtime-generated trace","manual","requires loader check")
    record("scaffold","requirement/hint count","pass" if len(v["hints"]) == len(source["req"]) else "fail")
    if "referenceCase" in v:
        case = v["referenceCase"]
        setup = {k:case[k] for k in ("inputs","files","draws") if k in case}
        if not setup.get("draws"):
            setup.pop("draws",None)
        rc,out,files,unchanged,err = execute(code,setup,case.get("partial",False))
        ok = rc == 0 and out == case["expectedScreen"] and unchanged and all(files.get(k)==val for k,val in case.get("expectedFiles",{}).items())
        record("reference fixture","partial" if case.get("partial") else "complete","pass" if ok else "fail", "" if ok else repr((out,case["expectedScreen"],err))[:700])
    for raw, expected, *_ in source["tests"]:
        if 4 <= ident <= 27:
            record("source test",raw,"manual","narrative project test")
            continue
        if (ident in (53,68) or ident == 61 and raw.startswith("Repeated runs") or v.get("randomTest") and raw.startswith("Repeated normal runs")):
            for seed in range(5):
                rc,out,files,unchanged,err=execute(code,{"inputs":[]},seed=seed)
                ok=rc==0 and bool(out) and unchanged
                kind="random smoke"
                if ident in (53,61,68):
                    vals=out.splitlines()
                    try:
                        if ident==53: ok=ok and len(vals)==1 and 1<=int(vals[0])<=6
                        elif ident==68: ok=ok and len(vals)==3 and all(1<=int(x)<=6 for x in vals)
                        else: ok=ok and len(vals)==2 and 1<=int(vals[0])<=6 and vals[1]==("Bonus" if int(vals[0])==6 else "No bonus")
                    except (ValueError,IndexError): ok=False
                    kind="random invariant"
                record(kind,raw+" seed "+str(seed),"pass" if ok else "fail", "" if ok else repr((out,err)))
            continue
        expected=v.get("expectedOutputOverrides",{}).get(raw,expected)
        if v.get("booleanOutput"):
            expected=re.sub(r"\b(true|false)\b",lambda m:m[0].capitalize(),expected)
        setup,expected=exact_setup(ident,v,source,raw,expected)
        if setup is None:
            record("source test",raw,"manual","partial descriptive output")
            continue
        rc,out,files,unchanged,err=execute(code,setup)
        if expected=="Runtime error: index out of range":
            ok=rc!=0 and "IndexError" in err
        else:
            outputs=v.get("outputFiles",[])
            if outputs:
                out="\n".join(["Screen: "+out]+[name+": "+("Missing file" if name not in files else " / ".join(files[name].splitlines()) if files[name] else "Empty file") for name in outputs])
            elif expected=="Blank line" and out=="" and rc==0:
                out="Blank line"
            ok=rc==0 and unchanged and out==expected
        record("source test",raw,"pass" if ok else "fail","" if ok else repr({"actual":out,"expected":expected,"error":err})[:700])
    return rows

items=[(i,v) for i,v in sorted(variants.items()) if (i-1)%args.shards==args.shard]
with ThreadPoolExecutor(max_workers=4) as pool:
    rows=[r for group in pool.map(audit,items) for r in group]
summary={}
for r in rows:
    bucket=summary.setdefault(r["kind"],{"pass":0,"fail":0,"manual":0})
    bucket[r["status"]]+=1
    if r["status"]=="fail":
        print("FAIL",r["id"],r["kind"],repr(r["case"]),r["detail"],flush=True)
print("AUDIT SUMMARY",json.dumps({"shard":args.shard,"challenges":len(items),"counts":summary},sort_keys=True),flush=True)
report=ROOT / ("python-pilot-audit-"+str(args.shard)+".json")
report.write_text(json.dumps({"summary":summary,"rows":rows},indent=2)+"\n")
raise SystemExit(any(r["status"]=="fail" for r in rows))
