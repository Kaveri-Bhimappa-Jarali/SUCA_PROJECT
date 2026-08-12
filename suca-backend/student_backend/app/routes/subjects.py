# student_backend/app/routes/subjects.py
from pathlib import Path
import json
from fastapi import APIRouter, HTTPException
 
router = APIRouter(tags=["Subjects"])
 
# ---------- locate topics.json ----------
HERE = Path(__file__).resolve()                   # .../student_backend/app/routes/subjects.py
CANDIDATES = [
    HERE.parent / "topics.json",                  # .../routes/topics.json
    HERE.parent.parent / "topics.json",           # .../app/topics.json
    HERE.parents[2] / "topics.json",              # .../student_backend/topics.json
]
TOPICS_JSON_PATH = None
for p in CANDIDATES:
    if p.exists():
        TOPICS_JSON_PATH = p
        break
 
if TOPICS_JSON_PATH is None:
    raise RuntimeError("topics.json not found in expected locations.")
 
# ---------- hot-reload cache ----------
_cache = {"mtime": 0.0, "data": None}
 
def _load_topics():
    mtime = TOPICS_JSON_PATH.stat().st_mtime
    if _cache["data"] is None or mtime > _cache["mtime"]:
        with open(TOPICS_JSON_PATH, encoding="utf-8") as f:
            data = json.load(f)
        # normalize: must be { "subjects": [ { "name":..., "units":[...] }, ... ] }
        subs = data.get("subjects") if isinstance(data, dict) else None
        if not isinstance(subs, list):
            raise HTTPException(status_code=500, detail="topics.json malformed (no 'subjects' list).")
        _cache["data"] = {"subjects": subs}
        _cache["mtime"] = mtime
    return _cache["data"]
 
# ---------- routes ----------
@router.get("/subjects")
def get_subjects():
    """Return ALL subjects from topics.json (no trimming)."""
    return _load_topics()
 
@router.get("/__debug/topics-meta")
def topics_meta():
    """Quick check to verify which file is served and its size."""
    data = _load_topics()
    return {
        "path": str(TOPICS_JSON_PATH),
        "exists": TOPICS_JSON_PATH.exists(),
        "mtime": TOPICS_JSON_PATH.stat().st_mtime,
        "subject_count": len(data["subjects"]),
        "first_three": [s.get("name") for s in data["subjects"][:3]],
    }
 