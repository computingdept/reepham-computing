#!/usr/bin/env python3
"""Schedule the reviewed Year 10 Spring 1 plan through the existing teacher API."""
import getpass
import hashlib
import json
import pathlib
import subprocess
import uuid
from importlib.util import spec_from_file_location, module_from_spec

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[2]
spec = spec_from_file_location("homework_api", HERE / "paper-live-smoke.py")
helper = module_from_spec(spec)
spec.loader.exec_module(helper)
call, check = helper.call, helper.check
PLAN = ROOT / "review-output/2027-spring1/year-10-online-homework.json"
EXPECTED = 26
COUNTS = [26, 19, 23, 26, 22, 22]

def assignment_id(week):
    return str(uuid.UUID(bytes=hashlib.sha256(
        f"Synergy Computing:Y10:2027:Spring1:approved:week:{week}".encode()
    ).digest()[:16], version=4))

def main():
    data = json.loads(PLAN.read_text())
    plans = data["assignments"]
    check(data["cohort"] == "Y10" and [p["week"] for p in plans] == list(range(1,7)), "six reviewed Year 10 plans")
    check([len(p["coreQuestionIds"])+len(p["retrievalQuestionIds"]) for p in plans] == COUNTS, "reviewed question counts")
    subprocess.run(["node", "--input-type=module", "-e", """
import {readFile} from 'node:fs/promises';
import {loadHomeworkPool} from './assets/homework-question-pool.mjs';
globalThis.fetch=async p=>({ok:true,text:()=>readFile(String(p).startsWith('/')?String(p).slice(1):String(p),'utf8')});
const plan=JSON.parse(await readFile('review-output/2027-spring1/year-10-online-homework.json','utf8'));
const pool=new Map((await loadHomeworkPool('J277')).map(q=>[q.id,q]));
const used=new Set();
for(const p of plan.assignments){
 const taught=new Set([p.coreTopic,...p.taughtTopics]);
 for(const [ids,budget,core] of [[p.coreQuestionIds,p.coreMinutes,true],[p.retrievalQuestionIds,p.responsiveMinutes,false]]){
  let minutes=0;
  for(const id of ids){
   const q=pool.get(id);
   if(!q||used.has(id)||!q.refs.every(r=>taught.has(r))||(core&&!q.refs.includes(p.coreTopic)))throw Error('Invalid question: '+id);
   minutes+=q.minutes;used.add(id);
  }
  if(minutes>budget)throw Error('Plan over budget');
 }
}
if(used.size!==138)throw Error('Question count mismatch');
console.log('PASS: all 138 distinct questions available in current homework pool.');
"""],cwd=ROOT,check=True)
    teacher = None
    try:
        teacher=call("/login",body={"username":"teacher","password":getpass.getpass("Teacher password: ")})["session"]
        check(teacher.startswith("T."),"teacher signed in")
        ready=call("/teacher/homework-assignments",teacher)
        check(ready.get("enabled") is True and ready.get("scheduledRelease") is True and ready.get("pilotOnly") is False,"live cohort scheduling enabled")
        def report():
            r=call("/teacher/homework-responses?cohort=Y10",teacher)
            check(r.get("cohort")=="Y10","correct cohort")
            return r["students"]
        pupils=report()
        names=sorted(p["username"] for p in pupils)
        check(len(names)==EXPECTED and len(set(names))==EXPECTED,"exactly 26 authorised Year 10 recipients")
        ids={assignment_id(p["week"]):p for p in plans}
        titles={p["title"]:assignment_id(p["week"]) for p in plans}
        def verify_existing(rows,require_all=False):
            check(sorted(p["username"] for p in rows)==names,"authorised roster unchanged")
            for pupil in rows:
                found=set()
                for a in pupil["assignments"]:
                    aid=a["id"]
                    if a["title"] in titles and titles[a["title"]]!=aid:
                        raise RuntimeError("A different assignment already uses a planned title.")
                    if aid not in ids:
                        continue
                    p=ids[aid]
                    if aid in found or a["title"]!=p["title"] or a.get("releaseDate")!=p["releaseDate"] or a["dueDate"]!=p["dueDate"] or [q["questionId"] for q in a["core"]]!=p["coreQuestionIds"] or [q["questionId"] for q in a["responsive"]]!=p["retrievalQuestionIds"]:
                        raise RuntimeError("Existing assignment differs from approved plan.")
                    found.add(aid)
                if require_all and found!=set(ids):
                    raise RuntimeError("Missing assignment for an authorised pupil.")
        verify_existing(pupils)
        print("\nYear 10: six genuine assignments, 26 students, 156 allocations.")
        for p in plans:
            print(f"  {p['releaseDate']} -> {p['dueDate']} | {p['title']} | {COUNTS[p['week']-1]} questions")
        if input("Schedule all six for the genuine class? Type SCHEDULE: ").strip()!="SCHEDULE":
            print("Cancelled. No assignments created.")
            return
        for p in plans:
            body={k:v for k,v in p.items() if k not in ("week","retrievalQuestionIds")}
            aid=assignment_id(p["week"])
            body.update(requestId=aid,students=[{"username":n,"responsiveQuestionIds":p["retrievalQuestionIds"]} for n in names])
            r=call("/teacher/homework-assignments",teacher,body,expected=(200,201))
            check(r.get("id")==aid and r.get("recipientCount")==EXPECTED,f"Week {p['week']} scheduled for 26")
        verify_existing(report(),require_all=True)
        print("YEAR 10 SPRING 1 SCHEDULE VERIFIED: 6 assignments, 156 allocations.")
    finally:
        if teacher:
            try:
                call("/logout",teacher,{})
            except Exception:
                pass

if __name__=="__main__":
    try:
        main()
    except Exception as error:
        raise SystemExit("STOPPED: "+str(error)+"\nAny successful assignments remain saved. Same command is safe to retry before release; no duplicate IDs.")
