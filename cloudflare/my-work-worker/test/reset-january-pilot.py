#!/usr/bin/env python3
"""One-off, explicitly authorised January 2027 school Computing pilot reset.

Only the named school account and pinned D1 database may be targeted.
No schema, account, credential, roster, or curriculum changes.
"""
import argparse
import json
import os
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1]
DATABASE = "rhsccs-my-work"
DATABASE_ID = "7e8191c8-2344-42b0-86e1-636268b7b110"
# Child tables precede parents; optional historical pilot tables are included
# only when they actually exist. No dynamically discovered name is deleted.
WORK = (
    "homework_paper_photos", "homework_paper_modes",
    "homework_pilot_responses", "homework_pilot_recipients",
    "homework_pilot_assignments", "revision_progress_attempts",
    "synoptic_responses", "synoptic_releases", "synoptic_questions",
    "synoptic_homework", "attempts", "student_assignments",
    "work_set_items", "work_sets", "assignments",
)
REQUIRED = set(WORK[:6]) | {"practice_codes", "login_profiles"}
IDENTITY = {"practice_codes", "login_profiles", "login_sessions",
            "teacher_auth", "teacher_sessions", "teacher_login_sessions"}

def run_cli(args, env=None):
    return subprocess.run(
        ["npx", "--yes", "wrangler", *args], cwd=ROOT,
        env=env, text=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
        check=False,
    )

def failure(args, proc):
    # Wrangler can write errors to stdout, including JSON error messages.
    # Only expose a small diagnostic tail, never authentication credentials.
    details = (proc.stderr.strip() + "\n" + proc.stdout.strip()).strip()
    details = re.sub(r"\x1b\[[0-9;]*[A-Za-z]", "", details)
    details = re.sub(r"(?i)(bearer\s+|(?:access_token|refresh_token|api_token|authorization)\s*[:=]\s*)[^\s,]+", r"\1[redacted]", details)
    return RuntimeError("Wrangler " + " ".join(args[:2]) +
                        f" failed (exit {proc.returncode}): " +
                        (details[-1800:] or "No diagnostic output."))

def wrangler(args, env=None):
    proc = run_cli([*args, "--json"], env)
    if proc.returncode:
        raise failure(args, proc)
    try:
        return json.loads(proc.stdout)
    except ValueError:
        raise RuntimeError("Wrangler " + " ".join(args[:2]) +
                           " did not return valid JSON; no success assumed.")

def school_account():
    def normal(s):
        return re.sub(r"[\s\u2013\u2014-]+", " ", str(s)).strip().casefold()
    expected = "jerome thompson cloudflare"
    print("Checking Cloudflare login and school account...", flush=True)
    try:
        info = wrangler(["whoami"])
        accounts = [a for a in info.get("accounts", [])
                    if normal(a.get("name")) == expected]
        if len(accounts) == 1 and re.fullmatch(r"[a-fA-F0-9]{32}", accounts[0].get("id", "")):
            return accounts[0]["id"]
    except (RuntimeError, AttributeError, TypeError):
        pass
    # Compatibility fallback: older CLI versions and some auth profiles
    # expose the account list only in the standard whoami table.
    proc = run_cli(["whoami"])
    if proc.returncode:
        raise failure(["whoami"], proc)
    account_ids = set()
    clean = re.sub(r"\x1b\[[0-9;]*[A-Za-z]", "", proc.stdout)
    for line in clean.splitlines():
        fields = [x.strip() for x in re.split(r"[│|]", line)]
        if any(normal(x) == expected for x in fields):
            account_ids.update(x for x in fields if re.fullmatch(r"[a-fA-F0-9]{32}", x))
    if len(account_ids) != 1:
        raise RuntimeError("Cannot identify the school account from Wrangler login. Run npx wrangler whoami in the Worker directory to check your existing login. No reset attempted.")
    return account_ids.pop()

def query(sql, env):
    data = wrangler(["d1", "execute", DATABASE, "--remote", "--command", sql], env)
    if not isinstance(data, list) or not data or any(
        not isinstance(x, dict) or x.get("success") is not True for x in data
    ):
        raise RuntimeError("D1 did not confirm every statement.")
    return [row for result in data for row in result.get("results", [])]

def counts(tables, env):
    # D1 restricts compound SELECTs. Each count is a simple statement.
    result = {}
    for t in tables:
        if t not in WORK:
            raise RuntimeError("Unexpected count target.")
        rows = query('SELECT COUNT(*) AS n FROM "' + t + '"', env)
        if len(rows) != 1 or not isinstance(rows[0].get("n"), int):
            raise RuntimeError("Incomplete row count for " + t)
        result[t] = rows[0]["n"]
    return result

def roster(env):
    return query(
        "SELECT p.cohort, COUNT(DISTINCT p.code) AS codes, "
        "COUNT(l.username_key) AS logins FROM practice_codes p "
        "LEFT JOIN login_profiles l ON l.code=p.code "
        "GROUP BY p.cohort ORDER BY p.cohort", env)

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--apply", action="store_true",
                        help="Explicitly erase all school pilot work and results")
    args = parser.parse_args()
    print("Synergy Computing — January clean slate", flush=True)
    # Select the previously confirmed school account without touching Loom.
    env = dict(os.environ, CLOUDFLARE_ACCOUNT_ID=school_account())
    print("Verifying the pinned school database...", flush=True)
    databases = wrangler(["d1", "list"], env)
    if not isinstance(databases, list) or not any(
        d.get("name") == DATABASE and d.get("uuid") == DATABASE_ID for d in databases
    ):
        raise RuntimeError("Pinned school database not found in the school account.")
    tables = {r["name"] for r in query(
        "SELECT name FROM sqlite_schema WHERE type='table'", env)}
    if not REQUIRED <= tables:
        raise RuntimeError("Expected school tables missing: " + ", ".join(sorted(REQUIRED-tables)))
    unknown = sorted(t for t in tables - set(WORK) - IDENTITY
                     if not t.startswith(("sqlite_", "_cf_")))
    if unknown:
        raise RuntimeError("Unrecognised tables left untouched: " + ", ".join(unknown))
    targets = [t for t in WORK if t in tables]
    before = counts(targets, env)
    identity_before = roster(env)
    if not identity_before:
        raise RuntimeError("School roster unexpectedly empty.")
    print("School account and database verified. Before reset:", flush=True)
    for t, n in before.items():
        print(f"  {t}: {n}", flush=True)
    if not args.apply:
        print("Read-only preview. No data deleted.")
        return
    print("Clearing authorised pilot records (accounts excluded)...", flush=True)
    # Execute individual statements in dependency order, avoiding D1 batch
    # statement limits. A stopped reset can be safely rerun before new work.
    for t in targets:
        if before[t]:
            query('DELETE FROM "' + t + '"', env)
            print("  Cleared " + t, flush=True)
    after = counts(targets, env)
    identity_after = roster(env)
    if any(after.values()) or identity_before != identity_after:
        raise RuntimeError("Reset verification failed. Do not schedule homework yet.")
    print("All assignment, submission and progress tables: 0 rows.")
    print("Class and login counts unchanged:")
    for row in identity_after:
        print(f"  {row['cohort']}: {row['codes']} practice codes, {row['logins']} logins")
    print("CLEAN SLATE VERIFIED. Accounts, classes, names and PINs preserved.")

if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        raise SystemExit("STOPPED: " + str(error))
