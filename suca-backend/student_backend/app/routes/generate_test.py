
# student_backend/app/routes/generate_test.py
import json
import os
from datetime import datetime, timedelta
from pathlib import Path
 
import google.generativeai as genai
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
 
# ----------------------------------------------------
# Router (NO extra prefix — main.py mounts at /api)
# ----------------------------------------------------
router = APIRouter()
 
# ----------------------------------------------------
# Locate topics.json (teacher writes here after upload)
# Path: student_backend/app/topics.json
# ----------------------------------------------------
HERE = Path(__file__).resolve()                     # .../student_backend/app/routes/generate_test.py
TOPICS_JSON_PATH = HERE.parent.parent / "app" / "topics.json"  # same folder as app/
# Fallback to sibling for older layouts (optional)
if not TOPICS_JSON_PATH.exists():
    alt = HERE.parent.parent / "topics.json"
    if alt.exists():
        TOPICS_JSON_PATH = alt
 
if not TOPICS_JSON_PATH.exists():
    raise RuntimeError(f"❌ topics.json not found at {TOPICS_JSON_PATH}")
 
# Hot-reload cache
_topics_cache = {"mtime": 0.0, "data": None}
 
def load_topics() -> dict:
    """Load topics.json if changed; return dict shaped like { 'subjects': [ {name, units}, ... ] }."""
    mtime = TOPICS_JSON_PATH.stat().st_mtime
    if _topics_cache["data"] is None or mtime > _topics_cache["mtime"]:
        with open(TOPICS_JSON_PATH, "r", encoding="utf-8") as f:
            _topics_cache["data"] = json.load(f)
        _topics_cache["mtime"] = mtime
    return _topics_cache["data"]
 
# Load once on import (fast fail if path wrong)
_ = load_topics()
 
# ----------------------------------------------------
# Gemini config (use ENV in production)
# ----------------------------------------------------
GENAI_KEY = os.getenv("GENAI_API_KEY", "AIzaSyBD-Rcgcsc4dFF7xIGvXzRDYawyBgxTE94")  # TODO: set ENV
genai.configure(api_key=GENAI_KEY)
 
# ----------------------------------------------------
# Request model
# ----------------------------------------------------
class QuestionRequest(BaseModel):
    student_id: str
    subject: str
    topic: str
    difficulty: str  # "Easy" | "Medium" | "Hard"
 
# ----------------------------------------------------
# Cache for generated questions (short-lived)
# ----------------------------------------------------
CACHE: dict[str, dict] = {}
CACHE_EXPIRY_MINUTES = 10
 
def _cap(s: str) -> str:
    return s[:1].upper() + s[1:].lower() if s else s
 
# ----------------------------------------------------
# GET /subjects  (for Take Test dropdowns)
# ----------------------------------------------------
@router.get("/subjects")
def get_subjects():
    """
    Returns { subjects: [ { name: str, units: [str, ...] }, ... ] }
    This hot-reloads topics.json automatically.
    """
    data = load_topics()
    # Normalize shapes: allow either top-level list or {"subjects": [...]}
    if isinstance(data, dict) and isinstance(data.get("subjects"), list):
        return {"subjects": data["subjects"]}
    if isinstance(data, list):
        return {"subjects": data}
    raise HTTPException(status_code=500, detail="Invalid topics.json structure")
 
# Optional: debug route to verify the file being read and first subject names
@router.get("/__debug/topics-meta")
def topics_meta():
    data = load_topics()
    subjects = data["subjects"] if isinstance(data, dict) else data
    names = [s.get("name") for s in subjects[:3] if isinstance(s, dict)]
    return {
        "path": str(TOPICS_JSON_PATH),
        "exists": TOPICS_JSON_PATH.exists(),
        "mtime": TOPICS_JSON_PATH.stat().st_mtime,
        "mtime_readable": datetime.fromtimestamp(TOPICS_JSON_PATH.stat().st_mtime).isoformat(),
        "subject_count": len(subjects),
        "first_three": names,
    }
 
# ----------------------------------------------------
# POST /generate-from-file  (MCQ generation)
# ----------------------------------------------------
@router.post("/generate-from-file")
def generate_from_file(req: QuestionRequest):
    # normalize for cache key
    subj = (req.subject or "").strip()
    topic = (req.topic or "").strip()
    # diff = _cap(req.difficulty or "Medium")
    diff = "Medium"
 
    cache_key = f"{subj}::{topic}::{diff}"
    now = datetime.now()
    hit = CACHE.get(cache_key)
    if hit and (now - hit["time"] < timedelta(minutes=CACHE_EXPIRY_MINUTES)):
        return {"questions": hit["data"], "cached": True}
 
    system_rules = (
        "You are an MCQ generator. Respond with ONLY valid JSON, no prose. "
        "Schema: {\"questions\": [{\"question\": str, \"options\": [str, str, str, str], \"answer_index\": 0-3}] }"
    )
 
    user_prompt = (
        f"Generate exactly 5 {diff} level MCQs for topic \"{topic}\" "
        f"in subject \"{subj}\". Each question must have four options and one correct answer. "
        "Return only JSON."
    )
 
    # Try flash, then pro
    model_names = ["gemini-2.5-flash", "gemini-2.5-pro"]
    last_err = None
    response = None
    for name in model_names:
        try:
            model = genai.GenerativeModel(name)
            response = model.generate_content(
                [system_rules, user_prompt],
                generation_config={"response_mime_type": "application/json"},
            )
            last_err = None
            break
        except Exception as e:
            last_err = e
 
    if last_err:
        raise HTTPException(status_code=500, detail=f"Gemini error: {last_err}")
 
    # Parse output safely
    raw_text = getattr(response, "text", None)
    if not raw_text and hasattr(response, "candidates"):
        try:
            raw_text = response.candidates[0].content.parts[0].text
        except Exception:
            raw_text = None
 
    if not raw_text:
        raise HTTPException(status_code=500, detail="No content from Gemini")
 
    try:
        data = json.loads(raw_text)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Invalid JSON from Gemini: {e}")
 
    # Normalize exactly 5 valid Qs
    qs = []
    for q in (data.get("questions") or [])[:5]:
        options = q.get("options") or []
        if len(options) != 4:
            continue
        idx = q.get("answer_index")
        if not isinstance(idx, int) or idx not in (0, 1, 2, 3):
            continue
        qs.append({
            "question": (q.get("question") or "").strip(),
            "options": [str(o).strip() for o in options],
            "answer": str(options[idx]).strip(),   # convenience for frontend
            "answerIndex": idx,                    # also provide index if your UI wants it
        })
 
    if len(qs) != 5:
        raise HTTPException(status_code=500, detail="Generated output did not contain 5 valid questions")
 
    CACHE[cache_key] = {"time": now, "data": qs}
    return {"questions": qs, "cached": False}
 
 