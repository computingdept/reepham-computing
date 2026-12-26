-- Explicit additive migration for the two-account Revision pilot.
-- No names, usernames, passwords, submitted text or code.
CREATE TABLE IF NOT EXISTS revision_progress_attempts (
  code TEXT NOT NULL REFERENCES practice_codes(code),
  attempt_id TEXT NOT NULL,
  course TEXT NOT NULL CHECK(course IN ('J277','H446')),
  question_id TEXT NOT NULL,
  marking_kind TEXT NOT NULL CHECK(marking_kind IN ('auto','self_marks','self_check','codelab')),
  mark INTEGER,
  max_mark INTEGER,
  status TEXT NOT NULL CHECK(status IN ('attempted','reviewed','marked','self_checked','trace_checked','verified')),
  attempt_seconds INTEGER CHECK(attempt_seconds IS NULL OR (typeof(attempt_seconds)='integer' AND attempt_seconds BETWEEN 0 AND 28800)),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  PRIMARY KEY(code,attempt_id),
  CHECK((marking_kind='auto' AND status='marked' AND max_mark IS 1 AND mark IS NOT NULL AND mark IN (0,1)) OR
        (marking_kind='self_marks' AND status='marked' AND max_mark IS NOT NULL AND max_mark>0 AND mark IS NOT NULL AND mark BETWEEN 0 AND max_mark) OR
        (marking_kind='self_check' AND status='self_checked' AND mark IS NULL AND max_mark IS NULL) OR
        (marking_kind='self_marks' AND status IN ('attempted','reviewed') AND mark IS NULL AND max_mark IS NOT NULL AND max_mark>0) OR
        (marking_kind='self_check' AND status IN ('attempted','reviewed') AND mark IS NULL AND max_mark IS NULL) OR
        (marking_kind='codelab' AND status IN ('self_checked','trace_checked','verified') AND mark IS NULL AND max_mark IS NULL))
);
CREATE INDEX IF NOT EXISTS revision_progress_by_question ON revision_progress_attempts(code,course,question_id);
CREATE UNIQUE INDEX IF NOT EXISTS codelab_unique_completion ON revision_progress_attempts(code,course,question_id) WHERE marking_kind='codelab';
