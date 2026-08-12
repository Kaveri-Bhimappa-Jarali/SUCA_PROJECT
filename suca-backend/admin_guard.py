from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
import jwt
import os
from pathlib import Path
from dotenv import load_dotenv

bearer = HTTPBearer(auto_error=False)

# ✅ MUST match main.py JWT_SECRET
load_dotenv(dotenv_path=Path(__file__).resolve().with_name(".env"), override=False)

JWT_SECRET = os.getenv("JWT_SECRET", "dev-secret")
JWT_ALGORITHM = "HS256"

# Legacy secret kept for backward compatibility with older tokens.
LEGACY_JWT_SECRET = "CHANGE_THIS_SECRET"


def admin_jwt_guard(credentials: HTTPAuthorizationCredentials = Depends(bearer)):
    if not credentials:
        raise HTTPException(status_code=401, detail="Missing token")

    token = credentials.credentials
    try:
        try:
            payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        except Exception:
            payload = jwt.decode(token, LEGACY_JWT_SECRET, algorithms=[JWT_ALGORITHM])
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    role = payload.get("role")
    # Accept both 'admin' and 'administrator' roles
    if role not in ("admin", "administrator"):
        raise HTTPException(status_code=403, detail="Admin token required")

    return {
        "role": "admin",
        "uid": payload.get("uid") or payload.get("username"),
        "userId": payload.get("userId"),
        "email": payload.get("email") or payload.get("username"),
    }
