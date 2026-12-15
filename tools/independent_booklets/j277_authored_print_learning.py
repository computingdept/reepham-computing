"""Exact-match learning reconciliation for authored J277 Print editions.

Use shared selected objective records and authoritative knowledge/glossary
rows; never substitute a nonidentical authored teaching explanation.
"""
import copy
import csv
from functools import lru_cache
from pathlib import Path

ROOT=Path(__file__).resolve().parents[2]

@lru_cache(maxsize=None)
def rows(name,lesson):
    with (ROOT/"data/database"/name).open(encoding="utf-8-sig",newline="") as f:
        return [r for r in csv.DictReader(f) if r["course"]=="J277" and r["lesson_id"]==lesson]

def norm(value):
    return " ".join(str(value).split())

def reconcile(data,source,n):
    lesson=f"{n:03d}"
    register=[r for r in rows("catchup.csv",lesson) if r["stage"]=="i_do"]
    assert len(register)==1 and register[0]["protected"]=="no"
    refs=register[0]["preview_objective_orders"].split(";")
    objectives={r["objective_order"]:r["objective_text"] for r in rows("objectives.csv",lesson)}
    selected=[objectives[k] for k in refs]
    assert selected==source["objectives"]
    report={"matched_objectives":0,"matched_knowledge":0,"matched_vocabulary":0,"retained_unmatched":[],"references":[]}
    def replace(key,category,records,order,fields):
        if key not in data:
            report["retained_unmatched"].append({"category":category,"reason":"embedded authored text; no structured renderer field"})
            return
        lookup={}
        for r in records:
            canonical=tuple(r[f] for f in fields)
            identity=tuple(norm(v) for v in canonical)
            if identity in lookup:
                lookup[identity]=None
            else:
                lookup[identity]=(r[order],canonical)
        values=[]
        for i,item in enumerate(data[key]):
            identity=(norm(item),) if len(fields)==1 else tuple(norm(v) for v in item)
            match=lookup.get(identity)
            if match is None:
                values.append(item)
                report["retained_unmatched"].append({"category":category,"slot":i+1})
            else:
                ref,canonical=match
                values.append(canonical[0] if len(fields)==1 else list(canonical))
                report["matched_"+category]+=1
                report["references"].append({"category":category,"slot":i+1,"order":ref})
        data[key]=values
    if "o" in data:
        replace("o","objectives",[{"objective_order":k,"objective_text":objectives[k]} for k in refs],"objective_order",("objective_text",))
    elif "goal" in data:
        # A custom goal is intentionally retained unless its full text exactly
        # matches one canonical objective or the existing two-objective summary.
        candidates=[(k,objectives[k]) for k in refs]
        if len(refs)>=2:
            candidates.append((";".join(refs[:2])," ".join(selected[:2])))
        matches=[(k,v) for k,v in candidates if norm(v)==norm(data["goal"])]
        if len(matches)==1:
            ref,value=matches[0]
            data["goal"]=value
            report["matched_objectives"]+=len(ref.split(";"))
            report["references"].append({"category":"objectives","slot":"goal","order":ref})
        else:
            report["retained_unmatched"].append({"category":"objectives","slot":"goal"})
    replace("c","knowledge",rows("new_learning.csv",lesson),"stage_order",("stage_title","teaching_text"))
    replace("v" if "v" in data else "vocab","vocabulary",rows("vocabulary.csv",lesson),"term_order",("term","definition"))
    return report
