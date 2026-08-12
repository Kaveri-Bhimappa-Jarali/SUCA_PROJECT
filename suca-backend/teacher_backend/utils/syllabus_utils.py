# syllabus_utils.py
import json, os, re, shutil
from tempfile import NamedTemporaryFile
from datetime import datetime
from typing import Any, Dict, List
 
# --- cleaning/splitting ---
_SPLIT_CHARS = r"[,\n]+"             # split on commas/newlines
_AMPERSAND = re.compile(r"\s*&\s*")
 
def _clean(s: str) -> str:
    return re.sub(r"\s+", " ", (s or "").strip())
 
def _maybe_split_units(raw: str) -> List[str]:
    s = raw or ""
    parts = [p for p in re.split(_SPLIT_CHARS, s) if p and p.strip()]
    if not parts:
        parts = [s]
    out: List[str] = []
    for p in parts:
        p = _clean(p)
        amps = [x for x in _AMPERSAND.split(p) if x and x.strip()]
        if len(amps) >= 2 and all(len(x) >= 3 for x in amps):
            out.extend(_clean(x) for x in amps)
        else:
            out.append(p)
    # subject-level dedupe
    seen = set()
    dedup = []
    for x in out:
        k = x.lower()
        if len(x) >= 2 and k not in seen:
            seen.add(k)
            dedup.append(x)
    return dedup
 
def normalize_to_canonical(payload: Any) -> Dict[str, List[Dict[str, Any]]]:
    """
    Accepts:
      - {"subjects":[{name, units}]}
      - [{name, units}]
    Returns: {"subjects":[{name, units:[...]}]}
    """
    subjects_in: List[Dict[str, Any]] = []
    if isinstance(payload, dict) and isinstance(payload.get("subjects"), list):
        subjects_in = payload["subjects"]
    elif isinstance(payload, list):
        subjects_in = payload
 
    canonical = {"subjects": []}
    for s in subjects_in:
        if not isinstance(s, dict):
            continue
        name = _clean(s.get("name") or s.get("subject") or "")
        if not name:
            continue
        raw_units = s.get("units") or s.get("topics") or []
        units: List[str] = []
        if isinstance(raw_units, list):
            for u in raw_units:
                if isinstance(u, str):
                    units.extend(_maybe_split_units(u))
        elif isinstance(raw_units, str):
            units = _maybe_split_units(raw_units)
        # final unit dedupe
        seen = set()
        final_units = []
        for u in units:
            k = u.lower()
            if k not in seen:
                seen.add(k)
                final_units.append(u)
        canonical["subjects"].append({"name": name, "units": final_units})
    return canonical
 
def merge_canonical(current: Dict[str, Any], incoming: Dict[str, Any]) -> Dict[str, Any]:
    """
    Merge incoming into current (case-insensitive subjects/units).
    """
    out = {"subjects": []}
    by_name: Dict[str, Dict[str, Any]] = {}
 
    def ensure_subject(name: str):
        key = name.lower()
        if key not in by_name:
            slot = {"name": name, "units": []}
            by_name[key] = slot
            out["subjects"].append(slot)
        return by_name[key]
 
    # seed current
    for s in current.get("subjects", []):
        slot = ensure_subject(s["name"])
        seen = set()
        for u in s.get("units", []):
            k = u.lower()
            if k not in seen:
                slot["units"].append(u)
                seen.add(k)
 
    # merge incoming
    for s in incoming.get("subjects", []):
        slot = ensure_subject(s["name"])
        seen = set(u.lower() for u in slot["units"])
        for u in s.get("units", []):
            k = u.lower()
            if k not in seen:
                slot["units"].append(u)
                seen.add(k)
 
    out["subjects"].sort(key=lambda x: x["name"].lower())
    for s in out["subjects"]:
        s["units"].sort(key=lambda x: x.lower())
    return out
 
def safe_write_json(path: str, data: Any):
    """
    Timestamped backup + atomic write.
    """
    ts = datetime.utcnow().strftime("%Y%m%d-%H%M%S")
    if os.path.exists(path):
        backup = f"{path}.{ts}.bak.json"
        try:
            shutil.copy2(path, backup)
            print(f"[topics] backup -> {backup}")
        except Exception as e:
            print("[topics] backup failed:", e)
 
    with NamedTemporaryFile("w", delete=False, encoding="utf-8") as tmp:
        json.dump(data, tmp, indent=2, ensure_ascii=False)
        tmp.flush()
        tmp_name = tmp.name
    os.replace(tmp_name, path)
    print(f"[topics] wrote -> {path} (atomic)")