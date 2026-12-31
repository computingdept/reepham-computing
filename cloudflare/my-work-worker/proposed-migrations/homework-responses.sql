-- One additive table for assigned homework only. Apply to the school D1
-- database after tests and backup; never run implicitly from the Worker.
CREATE TABLE IF NOT EXISTS homework_pilot_responses (
 assignment_id TEXT NOT NULL,
 code TEXT NOT NULL,
 question_id TEXT NOT NULL,
 answer TEXT NOT NULL CHECK(length(answer)<=3000),
 max_mark INTEGER NOT NULL CHECK(max_mark>=1),
 status TEXT NOT NULL CHECK(status IN ('draft','submitted','marked')),
 mark INTEGER CHECK(mark>=0 AND mark<=max_mark),
 feedback TEXT NOT NULL DEFAULT '' CHECK(length(feedback)<=2000),
 version INTEGER NOT NULL CHECK(version>=1),
 created_at TEXT NOT NULL DEFAULT (datetime('now')),
 updated_at TEXT NOT NULL DEFAULT (datetime('now')),
 submitted_at TEXT,
 marked_at TEXT,
 PRIMARY KEY(assignment_id,code,question_id),
 FOREIGN KEY(assignment_id,code) REFERENCES homework_pilot_recipients(assignment_id,code),
 CHECK(
  (status='draft' AND submitted_at IS NULL AND marked_at IS NULL AND mark IS NULL AND feedback='') OR
  (status='submitted' AND submitted_at IS NOT NULL AND marked_at IS NULL AND mark IS NULL AND feedback='') OR
  (status='marked' AND submitted_at IS NOT NULL AND marked_at IS NOT NULL AND mark IS NOT NULL)
 )
);
