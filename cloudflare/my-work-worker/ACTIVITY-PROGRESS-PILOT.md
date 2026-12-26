# Revision and CodeLab — two-account pilot

Status: development branch only. Do not merge or deploy before reviewing the tests and confirming the spare account setup. Existing lesson presentation, assignment attempts and homework time windows are unchanged.

## Scope
- Existing My Work username/PIN and session; no new login.
- Two enabled spare accounts (one GCSE, one A Level), four activities.
- J277: `11-components`, `j277-01`; H446: `11-components`, `h446-pilot-001`.
- One new table, `student_activity_progress`, in existing D1. One row per learner/course/area/activity. Latest revision score, evidence-recorded CodeLab status, timestamp. No names, submitted code, PIN, email or school identifiers are accepted by the activity API.
- Only URLs explicitly opted in with `progressPilot=1` send pilot events; no login is required for normal practice.
- CodeLab is formative evidence, not secure verification of executed student code.
- Teacher enters anonymous usernames; real name mapping remains in protected school storage.

## Verification before deployment
Run `node --test test/activity-progress.test.mjs` and existing `node --test test/index.test.mjs` in this directory using Node 22.13+. Test in a browser with a staging Worker/database and both fictional accounts. Verify auth rejection, cross-course rejection, persistence across sessions and no changes to existing homework. Confirm existing login credentials remain valid.

## Enable only after approval
1. Back up existing D1; apply only the new `CREATE TABLE IF NOT EXISTS student_activity_progress` statement from schema.sql to the existing D1 database. Do not rerun unrelated migrations or delete data.
2. In the Worker settings, add secret `PROGRESS_PILOT_CODES` containing the two spare accounts' existing practice codes (not usernames or PINs), comma-separated. Never place the values in GitHub, chat, or a public page. Without two distinct codes the feature is disabled.
3. Deploy the reviewed Worker and website changes using the school's existing deployment process.
4. In one tab sign in with the J277 spare account, return to `/activity-progress-pilot.html`, complete the two J277 activities. Repeat with the H446 spare account. Use the teacher token only in the teacher page, enter anonymous usernames, and verify the four records.
5. Disable by removing the secret. Existing learner data is not deleted; coordinate any retention/removal through school policy.

The Worker and website must both be deployed before central recording can work. All student records remain pseudonymised rather than anonymous.
