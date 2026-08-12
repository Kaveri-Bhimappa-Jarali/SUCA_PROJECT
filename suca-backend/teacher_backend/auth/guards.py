# from fastapi import Depends, HTTPException, Request, status
# from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
# from firebase_admin import auth
# import jwt
# import os
# from pathlib import Path
# from dotenv import load_dotenv

# bearer_scheme = HTTPBearer(auto_error=False)

# # JWT configuration for admin tokens
# # Ensure we load the backend .env even if the server is started from another CWD.
# _DOTENV_PATH = Path(__file__).resolve().parents[2] / ".env"  # suca-backend/.env
# load_dotenv(dotenv_path=_DOTENV_PATH, override=False)

# JWT_SECRET = os.getenv("JWT_SECRET", "dev-secret")
# JWT_ALGORITHM = "HS256"
# LEGACY_JWT_SECRET = "CHANGE_THIS_SECRET"


# def _get_token_from_auth_header(creds: HTTPAuthorizationCredentials | None) -> str | None:
#     return creds.credentials if creds and creds.scheme.lower() == "bearer" else None


# def _verify_token_and_get_uid(id_token: str) -> tuple[str, str]:
#     """
#     Verify token and return (uid, role).
#     Tries Firebase first, then falls back to JWT (admin token).
#     """
#     # ---- Try Firebase token (students / teachers / parents) ----
#     try:
#         decoded = auth.verify_id_token(id_token, clock_skew_seconds=60)
#         uid = decoded.get("uid")
#         if not uid:
#             raise ValueError("uid missing in token")
#         # For Firebase tokens, role will be determined from MongoDB/Firestore
#         return uid, "firebase"
#     except Exception:
#         # ---- Fallback: JWT token (admin) ----
#         try:
#             try:
#                 payload = jwt.decode(id_token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
#             except Exception:
#                 payload = jwt.decode(id_token, LEGACY_JWT_SECRET, algorithms=[JWT_ALGORITHM])
#             uid = payload.get("uid") or payload.get("userId") or payload.get("username") or payload.get("email")
#             role = (payload.get("role") or "").strip().lower()
#             if not uid:
#                 raise ValueError("uid/userId missing in token")
#             if not role:
#                 raise ValueError("role missing in token")
#             return uid, role
#         except Exception as e:
#             raise HTTPException(
#                 status_code=status.HTTP_401_UNAUTHORIZED,
#                 detail="Invalid or expired token",
#                 headers={"WWW-Authenticate": "Bearer"},
#             ) from e


# def _get_user_role(uid: str, request: Request, token_role: str | None = None) -> str:
#     """
#     Get user role from MongoDB/Firestore, or use token_role if provided.
#     token_role is set when using JWT (admin) tokens.
#     """
#     # If we already have a role from JWT token, use it
#     if token_role and token_role != "firebase":
#         return token_role
    
#     mongo_users = request.app.state.mongo_users
#     fs_client = request.app.state.fs

#     udoc = mongo_users.find_one({"uid": uid}, {"role": 1})
#     if udoc and udoc.get("role"):
#         return (udoc["role"] or "").strip().lower()

#     # Firestore fallback (optional)
#     try:
#         fs_doc = fs_client.collection("users").document(uid).get()
#         return ((fs_doc.to_dict() or {}).get("role") or "").strip().lower()
#     except Exception:
#         return "unknown"



# def role_guard(allowed_roles: list[str]):
#     allowed = {r.strip().lower() for r in (allowed_roles or [])}

#     async def _dep(
#         request: Request,
#         creds: HTTPAuthorizationCredentials = Depends(bearer_scheme),  # noqa: B008
#     ):
#         token = _get_token_from_auth_header(creds)
#         if not token:
#             raise HTTPException(
#                 status_code=status.HTTP_401_UNAUTHORIZED,
#                 detail="Missing Bearer token",
#                 headers={"WWW-Authenticate": "Bearer"},
#             )

#         uid, token_role = _verify_token_and_get_uid(token)
#         role = _get_user_role(uid, request, token_role)

#         if role not in allowed:
#             raise HTTPException(
#                 status_code=status.HTTP_403_FORBIDDEN,
#                 detail=f"Role mismatch: need one of {sorted(allowed)}, got '{role or 'unknown'}'",
#             )

#         return {"uid": uid, "role": role}

#     return _dep

from fastapi import Depends, HTTPException, Request, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from firebase_admin import auth
import jwt
import os
from pathlib import Path
from dotenv import load_dotenv

bearer_scheme = HTTPBearer(auto_error=False)

# ✅ Load backend .env correctly
_DOTENV_PATH = Path(__file__).resolve().parents[2] / ".env"  # suca-backend/.env
load_dotenv(dotenv_path=_DOTENV_PATH, override=False)

JWT_SECRET = os.getenv("JWT_SECRET", "dev-secret")
JWT_ALGORITHM = "HS256"

# Legacy secret kept for backward compatibility
LEGACY_JWT_SECRET = "CHANGE_THIS_SECRET"


def _get_token_from_auth_header(creds: HTTPAuthorizationCredentials | None) -> str | None:
    return creds.credentials if creds and creds.scheme.lower() == "bearer" else None


def _verify_token_and_get_identity(id_token: str) -> tuple[str, str, str]:
    """
    Verify token and return (uid, role, userId).

    ✅ Firebase token → returns (firebase_uid, "firebase", "")
    ✅ Admin JWT token → returns (uid_or_userId, role, userId)
    """
    # ---- Try Firebase token (students / teachers / parents) ----
    try:
        decoded = auth.verify_id_token(id_token, clock_skew_seconds=60)
        uid = (decoded.get("uid") or "").strip()
        if not uid:
            raise ValueError("uid missing in firebase token")
        return uid, "firebase", ""
    except Exception:
        # ---- Fallback: JWT token (admin) ----
        try:
            try:
                payload = jwt.decode(id_token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
            except Exception:
                payload = jwt.decode(id_token, LEGACY_JWT_SECRET, algorithms=[JWT_ALGORITHM])

            token_user_id = (payload.get("userId") or "").strip()
            token_uid = (payload.get("uid") or "").strip()
            token_role = (payload.get("role") or "").strip().lower()

            # ✅ If uid missing in JWT, use userId (A002) as uid
            final_uid = token_uid or token_user_id or (payload.get("email") or payload.get("username") or "").strip()

            if not final_uid:
                raise ValueError("uid/userId missing in token")
            if not token_role:
                raise ValueError("role missing in token")

            return final_uid, token_role, token_user_id

        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired token",
                headers={"WWW-Authenticate": "Bearer"},
            ) from e


def _get_user_role(uid: str, request: Request, token_role: str | None = None) -> str:
    """
    Get user role from MongoDB/Firestore, or use token_role if provided.
    token_role is set when using JWT (admin) tokens.
    """
    # ✅ If role is coming from JWT, trust it
    if token_role and token_role != "firebase":
        # normalize administrator -> admin
        return "admin" if token_role in ("administrator", "admin") else token_role

    mongo_users = request.app.state.mongo_users
    fs_client = request.app.state.fs

    # Mongo lookup
    udoc = mongo_users.find_one({"uid": uid}, {"role": 1})
    if udoc and udoc.get("role"):
        return (udoc["role"] or "").strip().lower()

    # Firestore fallback
    try:
        fs_doc = fs_client.collection("users").document(uid).get()
        return ((fs_doc.to_dict() or {}).get("role") or "").strip().lower()
    except Exception:
        return "unknown"


def role_guard(allowed_roles: list[str]):
    allowed = {r.strip().lower() for r in (allowed_roles or [])}

    async def _dep(
        request: Request,
        creds: HTTPAuthorizationCredentials = Depends(bearer_scheme),  # noqa: B008
    ):
        token = _get_token_from_auth_header(creds)
        if not token:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Missing Bearer token",
                headers={"WWW-Authenticate": "Bearer"},
            )

        uid, token_role, user_id = _verify_token_and_get_identity(token)
        role = _get_user_role(uid, request, token_role)

        # ✅ normalize allowed roles too
        role_norm = "admin" if role in ("administrator", "admin") else role

        if role_norm not in allowed:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Role mismatch: need one of {sorted(allowed)}, got '{role_norm or 'unknown'}'",
            )

        # ✅ IMPORTANT: return userId also
        # return {"uid": uid, "role": role_norm, "userId": user_id}
        return {"uid": uid, "role": role, "userId": user_id}

    return _dep
