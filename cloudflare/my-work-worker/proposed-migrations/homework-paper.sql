-- Apply explicitly, after backup and quota check. No changes to existing rows.
CREATE TABLE IF NOT EXISTS homework_paper_modes (
 assignment_id TEXT NOT NULL, code TEXT NOT NULL, mode TEXT NOT NULL CHECK(mode IN ('typed','paper')),
 answered_json TEXT NOT NULL DEFAULT '[]' CHECK(json_valid(answered_json)), version INTEGER NOT NULL DEFAULT 1,
 submitted_at TEXT, request_id TEXT, photo_count INTEGER NOT NULL DEFAULT 0 CHECK(photo_count BETWEEN 0 AND 8), expires_at TEXT,
 PRIMARY KEY(assignment_id,code), FOREIGN KEY(assignment_id,code) REFERENCES homework_pilot_recipients(assignment_id,code),
 CHECK((submitted_at IS NULL AND request_id IS NULL AND photo_count=0 AND expires_at IS NULL)
 OR (mode='paper' AND submitted_at IS NOT NULL AND request_id IS NOT NULL AND photo_count>=1 AND expires_at IS NOT NULL))
);
CREATE TABLE IF NOT EXISTS homework_paper_photos (
 assignment_id TEXT NOT NULL, code TEXT NOT NULL, position INTEGER NOT NULL CHECK(position BETWEEN 1 AND 8),
 jpeg TEXT NOT NULL CHECK(length(jpeg) BETWEEN 16 AND 180000), expires_at TEXT NOT NULL,
 PRIMARY KEY(assignment_id,code,position), FOREIGN KEY(assignment_id,code) REFERENCES homework_paper_modes(assignment_id,code)
);
CREATE INDEX IF NOT EXISTS homework_paper_expiry ON homework_paper_photos(expires_at);
CREATE TRIGGER IF NOT EXISTS homework_paper_no_mixed_mode
BEFORE INSERT ON homework_paper_modes WHEN NEW.mode='paper' AND EXISTS(
 SELECT 1 FROM homework_pilot_responses r JOIN homework_pilot_assignments a ON a.id=r.assignment_id
 JOIN homework_pilot_recipients p ON p.assignment_id=r.assignment_id AND p.code=r.code
 WHERE r.assignment_id=NEW.assignment_id AND r.code=NEW.code AND (
 EXISTS(SELECT 1 FROM json_each(a.core_json) j WHERE json_extract(j.value,'$.questionId')=r.question_id AND json_extract(j.value,'$.kind')='teacher_marked')
 OR EXISTS(SELECT 1 FROM json_each(p.responsive_json) j WHERE json_extract(j.value,'$.questionId')=r.question_id AND json_extract(j.value,'$.kind')='teacher_marked')))
BEGIN SELECT RAISE(ABORT,'Written answers already started'); END;
CREATE TRIGGER IF NOT EXISTS homework_paper_no_typed_insert
BEFORE INSERT ON homework_pilot_responses WHEN EXISTS(
 SELECT 1 FROM homework_paper_modes m JOIN homework_pilot_assignments a ON a.id=m.assignment_id
 JOIN homework_pilot_recipients p ON p.assignment_id=m.assignment_id AND p.code=m.code
 WHERE m.assignment_id=NEW.assignment_id AND m.code=NEW.code AND m.mode='paper' AND (
 EXISTS(SELECT 1 FROM json_each(a.core_json) j WHERE json_extract(j.value,'$.questionId')=NEW.question_id AND json_extract(j.value,'$.kind')='teacher_marked')
 OR EXISTS(SELECT 1 FROM json_each(p.responsive_json) j WHERE json_extract(j.value,'$.questionId')=NEW.question_id AND json_extract(j.value,'$.kind')='teacher_marked'))
 AND NOT(m.submitted_at IS NOT NULL AND NEW.answer='Handwritten answer — see homework photographs.' AND NEW.status='submitted'))
BEGIN SELECT RAISE(ABORT,'Paper mode selected'); END;
