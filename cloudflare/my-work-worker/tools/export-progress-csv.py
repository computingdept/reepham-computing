#!/usr/bin/env python3
"""Read-only teacher export of the two-account Revision/CodeLab pilot.
Run from any directory. Requires Python 3 and curl. No third-party packages.
The existing teacher token is prompted privately and never saved.
"""
import csv
import getpass
import io
import json
import os
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

API = "https://rhsccs-my-work-api.jeromedthompson.workers.dev/v1/teacher/revision-progress"
FIELDS = [
    "username", "course", "year_group", "activity_id", "activity_type",
    "specification_refs", "status", "mark", "max_mark", "attempt_seconds",
    "recorded_at_utc", "activity_attempts", "activity_reviews",
    "activity_latest_mark", "activity_best_mark"
]

def text_cell(value):
    """Keep text inert when opened in a spreadsheet."""
    value = "" if value is None else str(value)
    if value.lstrip().startswith(("=", "+", "-", "@")) or value.startswith(("\t", "\r", "\n")):
        return "'" + value
    return value

def rows(report):
    if report.get("course") not in ("J277", "H446") or report.get("cohort") not in ("Y10","Y11","Y12","Y13"):
        raise ValueError("Unexpected course/year in teacher response")
    summary = {p["questionId"]: p for p in report["progress"]}
    for record in report["records"]:
        s = summary[record["questionId"]]
        yield {
            "username": text_cell(report["username"]),
            "course": report["course"],
            "year_group": report["cohort"],
            "activity_id": text_cell(record["questionId"]),
            "activity_type": text_cell(record["kind"]),
            "specification_refs": text_cell("; ".join(record["specificationRefs"])),
            "status": text_cell(record["status"]),
            "mark": record["mark"],
            "max_mark": record["maxMark"],
            "attempt_seconds": record["attemptSeconds"],
            "recorded_at_utc": text_cell(record["recordedAt"]),
            "activity_attempts": s["attempts"],
            "activity_reviews": s["reviews"],
            "activity_latest_mark": s["latestMark"],
            "activity_best_mark": s["bestMark"],
        }

def fetch(username, token):
    # Send the token and JSON body to curl through stdin, not process arguments.
    # No redirects, retries, verbose output or credential logging.
    settings = [
        "url = " + json.dumps(API),
        'request = "POST"',
        "max-time = 20",
        "silent",
        "show-error",
        'header = "Origin: https://rhsccs.org"',
        'header = "Content-Type: application/json"',
        "header = " + json.dumps("Authorization: Bearer " + token),
        "data-binary = " + json.dumps(json.dumps({"username": username})),
        'write-out = "\\n%{http_code}"',
    ]
    result = subprocess.run(
        ["curl", "--disable", "--config", "-"],
        input="\n".join(settings) + "\n",
        capture_output=True, text=True, timeout=25,
    )
    if result.returncode:
        raise RuntimeError("Cloudflare connection failed")
    body, _, code = result.stdout.rpartition("\n")
    if code != "200":
        raise RuntimeError("Teacher API returned HTTP " + (code if code.isdigit() else "unknown"))
    return json.loads(body)

def write_csv(reports, stream):
    writer = csv.DictWriter(stream, fieldnames=FIELDS)
    writer.writeheader()
    n = 0
    for report in reports:
        for row in rows(report):
            writer.writerow(row)
            n += 1
    return n

def self_test():
    report = {
        "username":"fictional","course":"J277","cohort":"Y11",
        "progress":[{"questionId":"q","attempts":2,"reviews":1,"latestMark":0,"bestMark":1}],
        "records":[
            {"questionId":"q","kind":"auto","specificationRefs":["1.1"],"status":"marked",
             "mark":0,"maxMark":1,"attemptSeconds":0,"recordedAt":"2026-12-26T00:00:00Z"},
            {"questionId":"q","kind":"auto","specificationRefs":["1.1"],"status":"marked",
             "mark":1,"maxMark":1,"attemptSeconds":None,"recordedAt":"2026-12-26T00:01:00Z"}
        ]
    }
    out = io.StringIO()
    assert write_csv([report], out) == 2
    result = list(csv.DictReader(io.StringIO(out.getvalue())))
    assert result[0]["mark"] == "0" and result[0]["attempt_seconds"] == "0"
    assert result[1]["attempt_seconds"] == "" and result[0]["activity_best_mark"] == "1"
    assert text_cell("=1+1") == "'=1+1"
    assert text_cell("  @SUM(A1)") == "'  @SUM(A1)"
    print("CSV formatting self-test passed (synthetic data only).")

def main():
    if sys.argv[1:] == ["--self-test"]:
        self_test()
        return 0
    print("Private teacher export — Revision and CodeLab pilot only.")
    names = list(dict.fromkeys(s.strip().lower() for s in input(
        "One or two disposable usernames (comma separated): ").split(",") if s.strip()))
    if not 1 <= len(names) <= 2:
        print("Enter one or two anonymous test usernames. No requests sent.")
        return 1
    token = getpass.getpass("Existing teacher token (hidden): ").strip()
    if not token or any(c in token for c in "\r\n"):
        print("No valid teacher token entered. No requests sent.")
        return 1
    try:
        reports = [fetch(name, token) for name in names]
        # Validate and format every row before creating the destination file.
        stream = io.StringIO(newline="")
        n = write_csv(reports, stream)
        folder = Path.home() / "Downloads"
        if not folder.is_dir():
            raise RuntimeError("Downloads folder not found; nothing exported")
        stamp = datetime.now(timezone.utc).strftime("%Y%m%d-%H%M%S-%f")
        destination = folder / ("computing-progress-" + stamp + ".csv")
        fd = os.open(destination, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
        try:
            with os.fdopen(fd, "w", encoding="utf-8-sig", newline="") as f:
                f.write(stream.getvalue())
        except BaseException:
            destination.unlink(missing_ok=True)
            raise
        print(f"Saved {n} records from {len(reports)} pilot account(s):")
        print(destination)
        print("Activity totals repeat on each record; do not sum the totals column.")
        print("Keep this pseudonymous report private; delete pilot data after testing.")
        return 0
    except (RuntimeError, OSError, ValueError, KeyError, TypeError, subprocess.TimeoutExpired) as e:
        print("Export stopped. " + (str(e) if isinstance(e, RuntimeError) else "Could not retrieve or format the report."))
        return 1

if __name__ == "__main__":
    sys.exit(main())
