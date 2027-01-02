#!/usr/bin/env python3
"""Live marking test restricted to the two existing UX2 test assignments.
No new assignments, no database access, no printing of student answers or photos.
Leaves clearly labelled synthetic marks on the test assignments for UI inspection.
"""
import datetime as dt
import getpass
import json
import pathlib
from importlib.util import spec_from_file_location, module_from_spec
from urllib.parse import urlencode

spec = spec_from_file_location("paper_live_smoke", pathlib.Path(__file__).with_name("paper-live-smoke.py"))
helper = module_from_spec(spec)
spec.loader.exec_module(helper)
call, check = helper.call, helper.check
USERNAME, COHORT = "bouncybean", "Y10"
PLANS = {
    "c7542b36-b79e-42a8-b0a8-26e981e61e59": "Typed",
    "9078fe20-f0ed-4ce9-9d34-af1d12241fcd": "Paper",
}
STAMP = "20270101-171310"
MARKER = "Handwritten answer — see homework photographs."

def main():
    print("Synergy Computing — live teacher marking test")
    print("Only the two existing UX2 test assignments for bouncybean will be marked.")
    print("Leaves TEST ONLY feedback and synthetic marks on those assignments.")
    manifest = pathlib.Path.home() / "Downloads" / ("computing-homework-walkthrough-" + STAMP + ".json")
    saved = json.loads(manifest.read_text())
    check(saved.get("test_only") is True and saved.get("username") == USERNAME
          and saved.get("cohort") == COHORT and set(saved.get("assignment_ids", [])) == set(PLANS),
          "local test manifest matches exact authorised assignments")
    if input("Confirm these test submissions may be marked (type TEST): ").strip() != "TEST":
        print("Cancelled; nothing changed.")
        return
    teacher = student = None
    try:
        teacher = call("/login", body={"username": "teacher", "password": getpass.getpass("Teacher password: ")})["session"]
        check(teacher.startswith("T."), "teacher signed in")
        student = call("/login", body={"username": USERNAME, "password": getpass.getpass("Student PIN: ")})["session"]
        check(call("/learner/overview", student, {}).get("cohort") == COHORT, "correct test student year")
        teacher_path = "/teacher/homework-responses"
        def staff():
            report = call(teacher_path + "?cohort=" + COHORT, teacher)
            result = {}
            for pupil in report["students"]:
                for assignment in pupil["assignments"]:
                    if assignment["id"] in PLANS:
                        check(pupil["username"] == USERNAME and assignment["id"] not in result,
                              "test assignment has only the authorised recipient")
                        result[assignment["id"]] = assignment
            return result
        def learner(aid):
            return call("/learner/homework-responses?assignmentId=" + aid, student)
        def responses(data):
            return {r["questionId"]: r for r in data["responses"]}
        def photo_path(aid, role):
            query = {"assignmentId": aid}
            if role == "teacher":
                query.update(cohort=COHORT, username=USERNAME)
            return "/" + role + "/homework-photos?" + urlencode(query)
        def photos(aid):
            own = call(photo_path(aid, "learner"), student)
            staff_photo = call(photo_path(aid, "teacher"), teacher)
            check(own == staff_photo and not own.get("expired") and
                  len(own.get("photos", [])) == own.get("photoCount") and own["photoCount"] > 0,
                  "teacher and student retrieve identical retained photos")
            return own
        # All safety/availability checks before writing any marks.
        report = staff()
        check(set(report) == set(PLANS), "both existing assignments located")
        before = {}
        original_photos = None
        for aid, label in PLANS.items():
            current = learner(aid)
            a = current["assignment"]
            check(a["id"] == aid and a["title"] == "TEST ONLY UX2 " + label + " " + STAMP
                  and report[aid]["title"] == a["title"], label + ": exact test title")
            items = a["core"] + a["responsive"]
            rows = responses(current)
            check(len(items) == 5 and len(rows) == 5 and all(
                rows.get(q["questionId"], {}).get("status") in ("submitted", "marked")
                for q in items), label + ": all five original responses submitted")
            check(rows == responses(report[aid]), label + ": teacher sees persisted student evidence")
            written = [q for q in items if q["kind"] == "teacher_marked"]
            check(len(written) == 2 and all(rows[q["questionId"]]["maxMark"] == q["maxMark"] for q in written),
                  label + ": two written questions with correct tariffs")
            check(all((rows[q["questionId"]]["answer"] == MARKER) == (label == "Paper") for q in written),
                  label + ": original answer format correct")
            state = call("/learner/homework-paper?assignmentId=" + aid, student)
            check(state.get("mode") == label.lower(), label + ": correct submission method")
            if label == "Paper":
                original_photos = photos(aid)
                expiry = dt.datetime.fromisoformat(original_photos["expiresAt"].replace("Z", "+00:00"))
                submitted = dt.datetime.fromisoformat(state["submittedAt"].replace("Z", "+00:00"))
                check(expiry - submitted == dt.timedelta(days=21), "same 21-day photograph retention")
                call(photo_path(aid, "teacher"), student, expected=(401,))
                call(photo_path(aid, "learner"), expected=(401,))
                call(photo_path(aid, "learner"), teacher, expected=(403,))
                check(True, "photo endpoints reject unauthorised roles")
            before[aid] = (items, rows)
        for aid, label in PLANS.items():
            items, initial = before[aid]
            final = {}
            for q in items:
                if q["kind"] != "teacher_marked":
                    continue
                qid, limit = q["questionId"], q["maxMark"]
                original = initial[qid]
                base = dict(cohort=COHORT, username=USERNAME, assignmentId=aid,
                            questionId=qid, version=original["version"])
                invalid = dict(base, mark=limit + 1, feedback="TEST ONLY rejected mark")
                call(teacher_path, teacher, invalid, expected=(400,))
                call(teacher_path, student, invalid, expected=(401,))
                check(responses(learner(aid))[qid] == original, label + ": invalid mark and student marking rejected without changes")
                first = dict(base, mark=0, feedback="TEST ONLY automated first mark")
                one = call(teacher_path, teacher, first)["response"]
                check(one["status"] == "marked" and one["mark"] == 0 and
                      one["version"] == original["version"] + 1 and one["answer"] == original["answer"],
                      label + ": teacher mark saved; original unchanged")
                duplicate = call(teacher_path, teacher, first)
                check(duplicate.get("duplicate") is True and duplicate["response"] == one,
                      label + ": repeated save is idempotent")
                check(responses(learner(aid))[qid] == one, label + ": first mark visible to student")
                amend = dict(base, version=one["version"], mark=limit,
                             feedback="TEST ONLY automated marking verified — amended mark")
                two = call(teacher_path, teacher, amend)["response"]
                check(two["mark"] == limit and two["feedback"] == amend["feedback"] and
                      two["version"] == one["version"] + 1 and two["answer"] == original["answer"] and
                      two["submittedAt"] == original["submittedAt"],
                      label + ": amended mark and feedback saved; original locked")
                call(teacher_path, teacher, first, expected=(409,))
                call("/learner/homework-responses", student,
                     dict(assignmentId=aid, questionId=qid, action="submit",
                          answer="TEST ONLY attempted replacement", version=two["version"]), expected=(409,))
                check(responses(learner(aid))[qid] == two, label + ": stale marking and answer replacement rejected")
                final[qid] = two
            fresh = responses(learner(aid))
            check(all(fresh[qid] == r for qid, r in final.items()) and
                  all(fresh[q["questionId"]] == initial[q["questionId"]] for q in items if q["kind"] == "auto"),
                  label + ": final marks persisted, Quick Recall unchanged")
            check(responses(staff()[aid]) == fresh, label + ": fresh teacher and student reads agree")
            if label == "Paper":
                check(photos(aid) == original_photos, "paper photographs unchanged after marking")
        print("\nALL LIVE MARKING CHECKS PASSED.")
        print("No new assignments were created. TEST ONLY marks remain for visual inspection.")
        print("Open Previous homework to review both marked submissions.")
    finally:
        for token in (student, teacher):
            if token:
                try:
                    call("/logout", token, {})
                except Exception:
                    pass

if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print("STOPPED:", exc)
        print("No real assignments targeted. Any successful test marks remain saved; rerun after resolving the failure.")
        raise SystemExit(1)
