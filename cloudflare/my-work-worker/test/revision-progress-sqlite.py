"""Offline regression of actual source query and pilot schema; no live D1 access."""
import pathlib
import sqlite3
import unittest
ROOT = pathlib.Path(__file__).resolve().parents[1]

class ProgressQueryTest(unittest.TestCase):
    def test_attempt_counts_marks_reviews_and_account_isolation(self):
        db = sqlite3.connect(":memory:")
        db.row_factory = sqlite3.Row
        db.execute("PRAGMA foreign_keys=ON")
        db.executescript("CREATE TABLE practice_codes(code TEXT PRIMARY KEY); INSERT INTO practice_codes VALUES('A'),('B');")
        db.executescript((ROOT / "pilots/revision-progress.sql").read_text())
        db.executemany("""INSERT INTO revision_progress_attempts
            (code,attempt_id,course,question_id,marking_kind,mark,max_mark,status,attempt_seconds,created_at)
            VALUES(?,?,?,?,?,?,?,?,?,?)""", [
            ("A","1","J277","Q1","self_marks",2,4,"marked",80,"2026-12-26T10:00:00Z"),
            ("A","2","J277","Q1","self_marks",4,4,"marked",100,"2026-12-26T10:01:00Z"),
            ("A","3","J277","Q1","self_marks",None,4,"reviewed",5,"2026-12-26T10:02:00Z"),
            ("B","4","J277","Q1","self_marks",0,4,"marked",10,"2026-12-26T10:03:00Z"),
            ("A","5","J277","Q2","self_marks",None,4,"attempted",50,"2026-12-26T10:04:00Z"),
            ("A","6","J277","Q3","self_marks",None,4,"reviewed",5,"2026-12-26T10:05:00Z"),
        ])
        source = (ROOT / "src/revision-progress.mjs").read_text()
        query = "WITH ranked AS (" + source.split("WITH ranked AS (",1)[1].split("`",1)[0]
        a = {r["questionId"]:dict(r) for r in db.execute(query,("A","J277"))}
        b = {r["questionId"]:dict(r) for r in db.execute(query,("B","J277"))}
        self.assertEqual((a["Q1"]["attempts"],a["Q1"]["reviews"],a["Q1"]["completions"]),(2,1,2))
        self.assertEqual((a["Q1"]["latestMark"],a["Q1"]["bestMark"]),(4,4))
        self.assertEqual(a["Q1"]["lastAttempt"],"2026-12-26T10:01:00Z")
        self.assertEqual(a["Q1"]["lastActivity"],"2026-12-26T10:02:00Z")
        self.assertEqual(a["Q2"]["attempts"],1)
        self.assertIsNone(a["Q2"]["latestMark"])
        self.assertEqual(a["Q3"]["attempts"],0)
        self.assertIsNone(a["Q3"]["lastAttempt"])
        self.assertEqual(b["Q1"]["latestMark"],0)
        self.assertEqual(b["Q1"]["attempts"],1)
        self.assertNotIn("attempt_seconds",a["Q1"])
        self.assertNotIn("attemptSeconds",a["Q1"])
        self.assertEqual(list(db.execute(query,("A","H446"))),[])
        db.close()

if __name__ == "__main__":
    unittest.main()
