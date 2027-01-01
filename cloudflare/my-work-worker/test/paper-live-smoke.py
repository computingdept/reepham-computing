#!/usr/bin/env python3
"""Live homework-photo smoke test. Credentials never leave the local test process except for login."""
import base64, datetime as dt, getpass, json, pathlib, struct, subprocess, tempfile, uuid, zlib
from urllib.parse import urlencode
API="https://rhsccs-my-work-api.jeromedthompson.workers.dev/v1"
AUTO="J277-R-2.5.2-001"
EXAM="J277-R-2.5.2-004"

def call(path, token=None, body=None, expected=(200,)):
    cfg=["url = "+json.dumps(API+path),'header = "Content-Type: application/json"']
    if token:
        cfg.append("header = "+json.dumps("Authorization: Bearer "+token))
    if body is not None:
        cfg.append("data-binary = "+json.dumps(json.dumps(body,ensure_ascii=False),ensure_ascii=False))
    p=subprocess.run(["curl","-sS","--max-time","65","--config","-","--write-out","\\n%{http_code}"],input="\n".join(cfg)+"\n",text=True,capture_output=True)
    if p.returncode:
        raise RuntimeError("Network request failed: "+p.stderr.strip())
    raw,status=p.stdout.rsplit("\n",1)
    try:
        result=json.loads(raw)
    except ValueError:
        result={}
    if int(status) not in expected:
        raise RuntimeError(f"{path}: HTTP {status}: {result.get('error','Unexpected response')}")
    return result

def check(condition,label):
    if not condition:
        raise RuntimeError("FAIL: "+label)
    print("PASS:",label,flush=True)

def synthetic_photo():
    # Generate a fictional lined page, not an actual pupil's work.
    w,h=480,640
    rows=bytearray()
    for y in range(h):
        rows.append(0)
        for x in range(w):
            shade=30 if 50<x<430 and any(abs(y-line)<3 for line in [100,145,190,235,280]) else 245
            rows.extend((shade,shade,shade))
    def chunk(name,data):
        return struct.pack(">I",len(data))+name+data+struct.pack(">I",zlib.crc32(name+data)&0xffffffff)
    with tempfile.TemporaryDirectory() as tmp:
        source,output=pathlib.Path(tmp)/"test.png",pathlib.Path(tmp)/"test.jpg"
        source.write_bytes(b"\x89PNG\r\n\x1a\n"+chunk(b"IHDR",struct.pack(">IIBBBBB",w,h,8,2,0,0,0))+chunk(b"IDAT",zlib.compress(rows))+chunk(b"IEND",b""))
        subprocess.run(["sips","-s","format","jpeg",str(source),"--out",str(output)],check=True,capture_output=True)
        jpeg=base64.b64encode(output.read_bytes()).decode()
        check(len(jpeg)<=180000,"generated JPEG fits upload limit")
        return jpeg

def main():
    print("Synergy Computing — automated live paper homework test")
    print("Creates ONE TEST ONLY assignment for a selected GCSE test account. Existing assignments are not edited.")
    username=input("Test student username [bouncybean]: ").strip() or "bouncybean"
    if input(f"Confirm {username} is an authorised test account (type TEST): ").strip()!="TEST":
        print("Cancelled; no records created.")
        return
    teacher=student=None
    manifest=None
    try:
        teacher=call("/login",body={"username":"teacher","password":getpass.getpass("Teacher password: ")})["session"]
        check(teacher.startswith("T."),"teacher sign-in")
        student=call("/login",body={"username":username,"password":getpass.getpass("Student PIN: ")})["session"]
        cohort=call("/learner/overview",student,{}).get("cohort")
        check(cohort in ("Y10","Y11"),"selected test account is GCSE")
        check(call("/teacher/homework-assignments",teacher).get("enabled"),"homework service enabled")
        probe=call("/learner/homework-paper?assignmentId=00000000-0000-4000-8000-000000000000",student,expected=(404,))
        check(probe.get("error")=="Homework not available.","paper endpoint deployed and enabled")
        photo=synthetic_photo()
        aid=str(uuid.uuid4())
        stamp=dt.datetime.now().strftime("%Y%m%d-%H%M%S")
        manifest=pathlib.Path.home()/"Downloads"/("computing-paper-test-"+stamp+".json")
        manifest.write_text(json.dumps({"test_only":True,"assignment_ids":[aid],"username":username,"cohort":cohort},indent=2))
        issued=call("/teacher/homework-assignments",teacher,{"requestId":aid,"cohort":cohort,"title":"TEST ONLY PAPER "+stamp,
          "dueDate":(dt.date.today()+dt.timedelta(days=7)).isoformat(),"coreTopic":"2.5.2","taughtTopics":["2.5.2"],"coreMinutes":25,
          "responsiveMinutes":15,"coreQuestionIds":[AUTO],"students":[{"username":username,"responsiveQuestionIds":[EXAM]}]},expected=(200,201))
        check(issued.get("id")==aid and issued.get("recipientCount")==1,"only one test recipient")
        query="?assignmentId="+aid
        def state(): return call("/learner/homework-paper"+query,student)
        def responses(): return call("/learner/homework-responses"+query,student)["responses"]
        def paper(action,expected=(200,),**kwargs): return call("/learner/homework-paper",student,{"assignmentId":aid,"action":action,**kwargs},expected=expected)
        check(state().get("mode") is None,"method chooser ready")
        mode=paper("choose",mode="paper")
        check(mode["mode"]=="paper","paper mode saved")
        paper("choose",expected=(409,),mode="typed")
        check(True,"mixed mode rejected")
        mode=paper("tick",questionId=EXAM,checked=True,version=mode["version"])
        check(state()["answered"]==[EXAM] and responses()==[],"tick saved but not counted as submitted")
        submission={"version":mode["version"],"requestId":str(uuid.uuid4()),"photos":[photo,photo]}
        paper("submit",expected=(400,),**submission)
        check(True,"submission blocked until Quick Recall is done")
        recall=call("/learner/homework-responses",student,{"assignmentId":aid,"questionId":AUTO,"answer":"Compiler or interpreter","action":"submit","version":0})["response"]
        check(recall["status"]=="marked" and recall["mark"]==1,"Quick Recall marked")
        paper("submit",expected=(400,),**{**submission,"photos":[]})
        check(True,"no-photo submission rejected")
        raw=base64.b64decode(photo)
        # Preserve JPEG signature but exceed the server's encoded-size limit.
        oversized=base64.b64encode(raw[:-2]+b"X"*140000+raw[-2:]).decode()
        check(len(oversized)>180000,"oversized upload fixture")
        invalid_cases=[
            ("oversized JPEG", [oversized]),
            ("PNG instead of compressed JPEG", [base64.b64encode(b"\\x89PNG\\r\\n\\x1a\\n"+b"test"*8).decode()]),
            ("video instead of photograph", [base64.b64encode(b"\\x00\\x00\\x00\\x18ftypmp42"+b"test"*8).decode()]),
            ("SVG instead of photograph", [base64.b64encode(b"<svg xmlns='http://www.w3.org/2000/svg'></svg>").decode()]),
            ("corrupt JPEG", [base64.b64encode(raw[:-2]).decode()]),
            ("invalid base64", ["not a valid photo!"]),
            ("nine attachments", [photo]*9),
            ("mixed valid and invalid attachments", [photo,"not a valid photo!"]),
        ]
        for label,images in invalid_cases:
            paper("submit",expected=(400,),**{**submission,"photos":images})
            check(True,label+" rejected")
        check(state()["submittedAt"] is None and len(responses())==1,
              "rejected uploads did not submit any written answers")
        sent=paper("submit",**submission)
        check(sent["photoCount"]==2 and bool(sent["submittedAt"]),"two photos and written evidence submitted")
        check(paper("submit",**submission)["photoCount"]==2,"retry safe")
        written=next(r for r in responses() if r["questionId"]==EXAM)
        check(written["status"]=="submitted","written evidence persisted and locked")
        path="/teacher/homework-photos?"+urlencode({"cohort":cohort,"username":username,"assignmentId":aid})
        call(path,expected=(401,))
        call(path,student,expected=(401,))
        check(True,"photo access restricted to teacher")
        result=call(path,teacher)
        check([r["jpeg"] for r in result["photos"]]==[photo,photo],"teacher retrieved both exact photos")
        expiry=dt.datetime.fromisoformat(result["expiresAt"].replace("Z","+00:00"))
        saved=dt.datetime.fromisoformat(sent["submittedAt"].replace("Z","+00:00"))
        check(expiry-saved==dt.timedelta(days=21),"21-day expiry recorded")
        mark=call("/teacher/homework-responses",teacher,{"cohort":cohort,"username":username,"assignmentId":aid,"questionId":EXAM,"version":written["version"],"mark":1,"feedback":"TEST ONLY synthetic feedback"})["response"]
        check(mark["status"]=="marked" and mark["mark"]==1,"teacher mark saved")
        check(next(r for r in responses() if r["questionId"]==EXAM)["feedback"]=="TEST ONLY synthetic feedback","student receives teacher feedback")
        print("\nALL LIVE API CHECKS PASSED.")
    finally:
        if manifest: print("Exact test assignment ID recorded in:",manifest)
        for token in (student,teacher):
            if token:
                try: call("/logout",token,{})
                except Exception: pass

if __name__=="__main__":
    try: main()
    except Exception as e:
        print("\nSTOPPED:",e)
        raise SystemExit(1)
