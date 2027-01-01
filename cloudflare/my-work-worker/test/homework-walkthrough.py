#!/usr/bin/env python3
"""Create two untouched, single-recipient homework assignments for a manual UX walkthrough."""
import datetime as dt
import getpass
import json
import pathlib
import uuid
import subprocess
from importlib.util import spec_from_file_location, module_from_spec

spec=spec_from_file_location("paper_live_smoke", pathlib.Path(__file__).with_name("paper-live-smoke.py"))
helper=module_from_spec(spec)
spec.loader.exec_module(helper)
call=helper.call
check=helper.check

def main():
    print("Synergy Computing — manual homework walkthrough")
    print("Use only an authorised GCSE test account. Creates two TEST ONLY assignments, one recipient each.")
    username=input("Test student username: ").strip().lower()
    if not username or input("Confirm this is an authorised test account (type TEST): ").strip()!="TEST":
        print("Cancelled; nothing created.")
        return
    # Check the exact same browser-side pool as the teacher planner before any live writes.
    try:
        subprocess.run(['node', str(pathlib.Path(__file__).with_name('homework-walkthrough-pool.mjs'))], check=True)
    except (FileNotFoundError, subprocess.CalledProcessError):
        print('Question-pool preflight failed. No assignments created. Node.js is required for this check.')
        return
    teacher=student=None
    manifest=None
    try:
        teacher=call("/login",body={"username":"teacher","password":getpass.getpass("Teacher password: ")})["session"]
        check(teacher.startswith("T."),"teacher sign-in")
        student=call("/login",body={"username":username,"password":getpass.getpass("Student PIN: ")})["session"]
        cohort=call("/learner/overview",student,{}).get("cohort")
        check(cohort in ("Y10","Y11"),"GCSE test account")
        check(call("/teacher/homework-assignments",teacher).get("enabled"),"homework enabled")
        stamp=dt.datetime.now().strftime("%Y%m%d-%H%M%S")
        plans=[(str(uuid.uuid4()),"Typed"),(str(uuid.uuid4()),"Paper")]
        manifest=pathlib.Path.home()/"Downloads"/("computing-homework-walkthrough-"+stamp+".json")
        manifest.parent.mkdir(parents=True,exist_ok=True)
        manifest.write_text(json.dumps({"test_only":True,"assignment_ids":[a for a,_ in plans],"username":username,"cohort":cohort},indent=2))
        for aid,label in plans:
            result=call("/teacher/homework-assignments",teacher,{
                "requestId":aid,"cohort":cohort,"title":"TEST ONLY UX2 "+label+" "+stamp,
                "dueDate":(dt.date.today()+dt.timedelta(days=7)).isoformat(),
                "coreTopic":"2.5.2","taughtTopics":["2.5.2"],"coreMinutes":25,"responsiveMinutes":15,
                "coreQuestionIds":["J277-R-2.5.2-001","J277-R-2.5.2-002","J277-R-2.5.2-003"],
                "students":[{"username":username,"responsiveQuestionIds":["J277-R-2.5.2-004","RHS-J277-204"]}]
            },expected=(200,201))
            check(result.get("id")==aid and result.get("recipientCount")==1,label+" assigned to one test account only")
            data=call("/learner/homework-responses?assignmentId="+aid,student)
            check(data.get("responses")==[],label+" has no submissions")
            state=call("/learner/homework-paper?assignmentId="+aid,student)
            check(state.get("mode") is None,label+" method not chosen")
        print("\nBoth assignments are ready for YOU to complete.")
        print("Log in as the same test student and open Homework:")
        print("http://localhost:8000/j277-hub.html?year="+cohort[1:]+"#myhomework")
        for aid,label in plans:
            print(label+": http://localhost:8000/homework.html?course=J277&year="+cohort[1:]+"&assignmentId="+aid)
    finally:
        if manifest: print("Exact test assignment IDs recorded in:",manifest)
        for token in (student,teacher):
            if token:
                try: call("/logout",token,{})
                except Exception: pass

if __name__=="__main__":
    try: main()
    except Exception as exc:
        print("STOPPED:",exc)
        raise SystemExit(1)
