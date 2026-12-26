#!/usr/bin/env python3
"""Explicit, disposable-account J277 API smoke test. No third-party packages.
Writes synthetic pilot progress to the REAL D1 database after confirmation.
Never run with a real pupil account. No credentials are written or printed.
Does not exercise the browser UI or the CodeLab clipboard/runtime.
"""
import getpass
import json
import sys
import uuid
from urllib.error import HTTPError, URLError
from urllib.request import Request, build_opener, HTTPRedirectHandler

API = "https://rhsccs-my-work-api.jeromedthompson.workers.dev"
ORIGIN = "http://localhost:8000"
PROGRESS = "/v1/learner/revision-progress"
AUTO = "J277-L001-Q1"
EXAM = "RHS-J277-001"
WRITTEN = "J277-L002-Q4"
CODE = "j277-01"

class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None

opener = build_opener(NoRedirect())
results = []
token = ""

def req(path, method="GET", body=None, auth="", origin=ORIGIN, extra=None):
    headers = {"Origin": origin, "Accept": "application/json"}
    if auth:
        headers["Authorization"] = "Bearer " + auth
    if body is not None:
        headers["Content-Type"] = "application/json"
    headers.update(extra or {})
    data = json.dumps(body).encode() if body is not None else None
    try:
        with opener.open(Request(API + path, data=data, headers=headers, method=method), timeout=20) as response:
            raw = response.read()
            return response.status, json.loads(raw) if raw else {}, response.headers
    except HTTPError as e:
        return e.code, {}, e.headers
    except (URLError, TimeoutError, OSError):
        raise RuntimeError("Network connection failed") from None

def expect(condition, message):
    if not condition:
        raise RuntimeError(message)

def status(response, wanted=200):
    expect(response[0] == wanted, f"Expected HTTP {wanted}; received {response[0]}")
    return response[1]

def new_id():
    return str(uuid.uuid4())

def attempt(question, mark, state, seconds, aid=None):
    return dict(questionId=question, attemptId=aid or new_id(), mark=mark,
                status=state, attemptSeconds=seconds)

def save(payload):
    return status(req(PROGRESS, "POST", payload, token))

def read():
    data = status(req(PROGRESS, auth=token))
    expect(data.get("course") == "J277", "Not a J277 progress response")
    return {row["questionId"]: row for row in data["progress"]}

def count(rows, question, field="attempts"):
    return rows.get(question, {}).get(field, 0)

def passed(label):
    results.append(("PASS", label))
    print(f"PASS {len(results):02d} {label}", flush=True)

def login(username, pin):
    data = status(req("/v1/login", "POST", {"username":username,"password":pin}))
    session = data.get("session")
    expect(isinstance(session, str) and bool(session), "No session returned")
    return session

def logout(session):
    status(req("/v1/logout", "POST", {}, session))

def main():
    global token
    print("J277 disposable-account pilot — writes synthetic test attempts to production D1.")
    print("Only use your authorised disposable J277 test account. Results must be cleaned up later.")
    username = input("Disposable J277 username: ").strip()
    pin = getpass.getpass("Disposable account PIN (hidden): ")
    teacher = getpass.getpass("Teacher token (hidden; Enter to skip teacher check): ").strip()
    if not username or not (len(pin) == 4 and pin.isascii() and pin.isdigit()):
        print("Invalid username/PIN format; nothing written.")
        return 1
    if input("Type TEST to confirm this is a disposable test account: ") != "TEST":
        print("Cancelled; nothing written.")
        return 1
    try:
        # 01: both origins remain usable; unrelated origins refused.
        for origin in (ORIGIN, "https://rhsccs.org"):
            r = req("/v1/login", "OPTIONS", origin=origin, extra={
                "Access-Control-Request-Method":"POST",
                "Access-Control-Request-Headers":"content-type,authorization"})
            expect(r[0] == 204 and r[2].get("Access-Control-Allow-Origin") == origin,
                   "CORS preflight failed for an approved origin")
        expect(req("/v1/login","OPTIONS",origin="https://example.invalid")[0] == 403,
               "Unexpected origin accepted")
        passed("Local and live CORS; unrelated origin rejected")
        # 02: fail closed before any progress write for a non-J277 account.
        token = login(username, pin)
        cohort = status(req("/v1/learner/overview","POST",{},token)).get("cohort")
        expect(cohort in ("Y10","Y11"), "Account is not J277; no progress written")
        passed("Authentication and J277 cohort")
        # 03: no guest recording; pilot allowlist must accept this session.
        expect(req(PROGRESS)[0] == 401, "Guest could read progress")
        guest = attempt(AUTO,1,"marked",8)
        expect(req(PROGRESS,"POST",guest)[0] == 401, "Guest write not refused")
        before = read()
        expect(req(PROGRESS,"POST",attempt("H446-L001-Q1",1,"marked",8),token)[0] == 400,
               "Cross-course write not refused")
        passed("Guest and wrong-course access blocked; pilot authorised")
        # 04: separate independent attempts, including legitimate zero.
        wrong = attempt(AUTO,0,"marked",11)
        right = attempt(AUTO,1,"marked",17)
        expect(save(wrong).get("saved"), "Zero mark not saved")
        row = read()[AUTO]
        expect(row["latestMark"] == 0 and row["attempts"] == count(before,AUTO)+1,
               "Zero mark or first attempt count incorrect")
        expect(save(right).get("saved"), "Correct mark not saved")
        row = read()[AUTO]
        expect(row["attempts"] == count(before,AUTO)+2 and row["latestMark"] == 1
               and row["bestMark"] == 1, "Reattempt/latest/best incorrect")
        passed("Incorrect and correct Recall attempts; latest/best/count")
        # 05: idempotent retry and collision rejection.
        expect(save(right).get("duplicate") is True, "Retry not identified")
        altered = dict(right, mark=0)
        expect(req(PROGRESS,"POST",altered,token)[0] == 409, "Conflicting UUID not refused")
        expect(read()[AUTO]["attempts"] == count(before,AUTO)+2, "Duplicate inflated count")
        passed("Duplicate retry and conflicting attempt ID")
        # 06: declare then self-mark the same attempt; review must preserve it.
        draft = attempt(EXAM,None,"attempted",23)
        expect(save(draft).get("saved"), "Exam declaration not saved")
        expect(save(dict(draft,mark=2,status="marked")).get("saved"), "Exam self-mark not saved")
        expect(save(attempt(EXAM,None,"reviewed",5)).get("saved"), "Review not saved")
        row = read()[EXAM]
        expect(row["latestMark"] == 2 and row["attempts"] == count(before,EXAM)+1
               and row["reviews"] == count(before,EXAM,"reviews")+1
               and row["bestMark"] == max(2,before.get(EXAM,{}).get("bestMark") or 0),
               "Review changed attainment or attempts")
        passed("Exam self-mark and review preserves marks")
        # 07: unmarked written self-check.
        written = attempt(WRITTEN,None,"attempted",19)
        expect(save(written).get("saved"), "Written declaration not saved")
        expect(save(dict(written,status="self_checked")).get("saved"), "Written check not saved")
        row = read()[WRITTEN]
        expect(row["attempts"] == count(before,WRITTEN)+1 and row["latestMark"] is None
               and row["status"] == "self_checked", "Written check incorrectly scored")
        passed("Written self-check without invented marks")
        # 08: registered CodeLab completion and re-copy (not a browser exercise).
        expect(save(attempt(CODE,None,"self_checked",31)).get("saved"), "CodeLab completion not saved")
        expect(save(attempt(CODE,None,"trace_checked",42)).get("saved"), "Trace upgrade not saved")
        row = read()[CODE]
        expect(row["attempts"] == 1 and row["completions"] == 1
               and row["status"] == "trace_checked" and row["latestMark"] is None,
               "CodeLab duplicate or trace status incorrect")
        passed("CodeLab single completion and trace upgrade")
        # 09: learner never sees duration; teacher gets synthetic timings.
        rows = read()
        expect(all("attemptSeconds" not in row for row in rows.values()), "Learner sees timing")
        if teacher:
            report = status(req("/v1/teacher/revision-progress","POST",{"username":username},teacher))
            expect(report.get("course") == "J277", "Wrong teacher report course")
            records = report.get("records",[])
            expect(any(r.get("questionId")==AUTO and r.get("mark")==0 and r.get("attemptSeconds")==11 for r in records)
               and any(r.get("questionId")==AUTO and r.get("mark")==1 and r.get("attemptSeconds")==17 for r in records)
               and any(r.get("questionId")==EXAM and r.get("mark")==2 and r.get("attemptSeconds")==23 for r in records),
               "Expected teacher timing or marks missing")
            passed("Private teacher marks and duration report")
        else:
            results.append(("SKIP","Teacher token not supplied; learner timing privacy checked"))
            print("SKIP 09 Teacher report (no token); learner timing privacy passed")
        # 10: revoke old session, sign in again, and verify persisted results.
        old = token
        logout(old)
        token = ""
        expect(req(PROGRESS,auth=old)[0] == 401, "Old session still works after logout")
        token = login(username,pin)
        after = read()
        expect(all(after.get(q)==rows.get(q) for q in (AUTO,EXAM,WRITTEN,CODE)),
               "Progress changed after logout/login")
        passed("Logout revocation and persistence after new login")
    except (RuntimeError, ValueError, KeyError, TypeError, IndexError) as exc:
        # Do not print a raw response, traceback, username or token.
        print(f"FAIL {len(results)+1:02d}: {exc if isinstance(exc,RuntimeError) else 'Unexpected response structure'}")
        print("Stopped at first failure; remaining tests NOT RUN.")
        return 1
    finally:
        if token:
            try:
                logout(token)
            except (RuntimeError,ValueError,KeyError):
                print("WARNING: automatic test-session logout could not be confirmed.")
        print(f"Summary: {sum(s=='PASS' for s,_ in results)} passed, {sum(s=='SKIP' for s,_ in results)} skipped, out of 10.")
        print("Synthetic pilot records remain in D1. Remove with the disposable account after testing.")
    return 0 if len(results)==10 and all(s=="PASS" for s,_ in results) else 1

if __name__ == "__main__":
    sys.exit(main())
