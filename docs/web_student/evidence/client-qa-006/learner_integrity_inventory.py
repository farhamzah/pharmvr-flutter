"""Read-only synthetic learner fingerprints; stdin identity is never emitted."""
import hashlib
import json
import sqlite3
import sys

email = sys.stdin.readline().strip()
if not email:
    raise SystemExit("Synthetic identity required")
c = sqlite3.connect("file:E:/PharmVR-QA/PHVR-QA-BE-001/data/phvr_qa_be_001.sqlite?mode=ro", uri=True)
c.execute("PRAGMA query_only=ON")
c.execute("BEGIN")
user = c.execute("SELECT id FROM users WHERE email=?", (email,)).fetchone()
if user is None:
    raise SystemExit("Synthetic identity unavailable")
uid = user[0]
queries = {
    "attempts": "SELECT * FROM assessment_attempts WHERE user_id=? ORDER BY id",
    "answers": "SELECT a.* FROM user_answers a JOIN assessment_attempts t ON t.id=a.assessment_attempt_id WHERE t.user_id=? ORDER BY a.id",
    "snapshots": "SELECT s.* FROM assessment_question_snapshots s JOIN assessment_attempts t ON t.id=s.assessment_attempt_id WHERE t.user_id=? ORDER BY s.id",
    "progress": "SELECT * FROM user_training_progress WHERE user_id=? ORDER BY id",
    "vr_sessions": "SELECT * FROM vr_sessions WHERE user_id=? ORDER BY id",
    "handoffs": "SELECT * FROM webxr_handoff_tokens WHERE user_id=? ORDER BY id",
}
output = {}
for name, query in queries.items():
    rows = c.execute(query, (uid,)).fetchall()
    output[name] = {"count": len(rows), "sha256": hashlib.sha256(json.dumps(rows, ensure_ascii=True, default=str).encode()).hexdigest()}
output["temporary_auth_tokens"] = c.execute("SELECT COUNT(*) FROM personal_access_tokens WHERE tokenable_id=? AND tokenable_type=?", (uid, "App\\Models\\User")).fetchone()[0]
c.rollback()
c.close()
print(json.dumps(output, sort_keys=True))
