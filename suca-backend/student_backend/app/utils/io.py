# student_backend/app/utils/io.py
import json
from pathlib import Path

# Points to the backend root (folder that has main.py).
BASE_DIR = Path(__file__).resolve().parents[3]

def safe_load_json(rel_path: str, default):
    try:
        p = (BASE_DIR / rel_path).resolve()
        if p.exists():
            with p.open("r", encoding="utf-8") as f:
                return json.load(f)
    except Exception:
        pass
    return default

def safe_write_json(rel_path: str, data) -> None:
    p = (BASE_DIR / rel_path).resolve()
    p.parent.mkdir(parents=True, exist_ok=True)
    with p.open("w", encoding="utf-8") as f:
        json.dump(data, f, indent=4, ensure_ascii=False)
