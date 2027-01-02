-- Existing school D1 only. Apply once before scheduling-aware Worker deployment.
-- NULL retains immediate access; no assignments or accounts changed.
ALTER TABLE homework_pilot_assignments ADD COLUMN release_date TEXT;
