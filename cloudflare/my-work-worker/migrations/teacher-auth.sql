-- Approved additive teacher-auth storage only. Apply explicitly to the existing D1 database.
-- No student or historical progress table changes.
CREATE TABLE IF NOT EXISTS teacher_auth (
  id TEXT PRIMARY KEY,
  expires_at INTEGER NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0 CHECK (attempts BETWEEN 0 AND 6)
);
