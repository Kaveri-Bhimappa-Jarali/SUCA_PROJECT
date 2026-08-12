from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
import jwt
import os
from pathlib import Path
from dotenv import load_dotenv

bearer = HTTPBearer(auto_error=False)

# Must match main.py JWT_SECRET to keep all admin JWTs compatible.
_DOTENV_PATH = Path(__file__).resolve().parents[2] / ".env"  # suca-backend/.env
load_dotenv(dotenv_path=_DOTENV_PATH, override=False)

JWT_SECRET = os.getenv("JWT_SECRET", "dev-secret")
JWT_ALGORITHM = "HS256"

# Legacy secret kept for backward compatibility with older tokens.
LEGACY_SECRET = "CHANGE_THIS_SECRET"

def admin_jwt_guard(credentials: HTTPAuthorizationCredentials = Depends(bearer)):
    if not credentials or credentials.scheme.lower() != "bearer":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing Bearer token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    token = credentials.credentials
    payload = None
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    except Exception:
        try:
            payload = jwt.decode(token, LEGACY_SECRET, algorithms=[JWT_ALGORITHM])
        except Exception:
            payload = None

    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    role = (payload.get("role") or "").strip().lower()
    if role not in ("admin", "administrator"):
        raise HTTPException(status_code=403, detail="Admin token required")

    # Return auth object like role_guard does
    return {
        "uid": payload.get("uid") or payload.get("userId") or payload.get("sub") or payload.get("username"),
        "role": role,
        "email": payload.get("email") or payload.get("sub") or payload.get("username"),
        "userId": payload.get("userId") or payload.get("uid"),
    }
