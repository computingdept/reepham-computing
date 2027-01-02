-- Proposed pilot migration: apply only after explicit schema approval.
CREATE TABLE IF NOT EXISTS homework_pilot_assignments (
 id TEXT PRIMARY KEY, cohort TEXT NOT NULL CHECK(cohort IN ('Y10','Y11','Y12','Y13')),
 course TEXT NOT NULL CHECK(course IN ('J277','H446')), title TEXT NOT NULL,
 due_date TEXT NOT NULL, release_date TEXT, core_json TEXT NOT NULL,
 created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS homework_pilot_recipients (
 assignment_id TEXT NOT NULL REFERENCES homework_pilot_assignments(id),
 code TEXT NOT NULL REFERENCES practice_codes(code), responsive_json TEXT NOT NULL,
 PRIMARY KEY(assignment_id,code)
);
CREATE INDEX IF NOT EXISTS homework_pilot_recipient_lookup ON homework_pilot_recipients(code,assignment_id);
