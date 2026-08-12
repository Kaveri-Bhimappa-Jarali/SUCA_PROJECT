# from fastapi import APIRouter, HTTPException
# from pydantic import BaseModel
# from datetime import datetime, timedelta, timezone
# import jwt

# from teacher_backend.db.mongodb import db

# # ✅ MUST match admin_guard.py
# SECRET = "CHANGE_THIS_SECRET"
# ALGO = "HS256"
# TOKEN_EXPIRE_MINUTES = 60 * 24  # 1 day

# router = APIRouter(prefix="/admin-auth", tags=["admin-auth"])


# class AdminLogin(BaseModel):
#     username: str
#     password: str


# def create_access_token(data: dict, expires_minutes: int = TOKEN_EXPIRE_MINUTES) -> str:
#     to_encode = dict(data)
#     expire = datetime.now(timezone.utc) + timedelta(minutes=expires_minutes)
#     to_encode.update({"exp": expire})
#     return jwt.encode(to_encode, SECRET, algorithm=ALGO)


# @router.post("/login")
# def admin_login(payload: AdminLogin):
#     # ✅ Find admin user in MongoDB (users collection)
#     u = db["users"].find_one({"username": payload.username, "role": "admin"}, {"_id": 0})
#     if not u:
#         raise HTTPException(status_code=401, detail="Invalid username/password")

#     # ✅ plain password compare (because your DB currently stores plain password)
#     # If you store bcrypt hash, I will give you that version too.
#     if (u.get("password") or "") != payload.password:
#         raise HTTPException(status_code=401, detail="Invalid username/password")

#     token = create_access_token(
#         {
#             "sub": payload.username,
#             "role": "admin",
#             "userId": u.get("userId") or u.get("adminId") or payload.username,
#         }
#     )

#     return {"access_token": token, "token_type": "bearer"}



from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from datetime import datetime, timedelta, timezone
import jwt
from passlib.context import CryptContext
import os

from teacher_backend.db.mongodb import db

# Keep JWT signing consistent across the whole backend.
SECRET = os.getenv("JWT_SECRET", "dev-secret")
ALGO = "HS256"
TOKEN_EXPIRE_MINUTES = 60 * 24  # 1 day

router = APIRouter(prefix="/admin-auth", tags=["admin-auth"])
pwd = CryptContext(schemes=["bcrypt"], deprecated="auto")


class AdminLogin(BaseModel):
    username: str   # can be username OR email
    password: str


def create_access_token(data: dict, expires_minutes: int = TOKEN_EXPIRE_MINUTES) -> str:
    to_encode = dict(data)
    expire = datetime.now(timezone.utc) + timedelta(minutes=expires_minutes)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET, algorithm=ALGO)


@router.post("/login")
def admin_login(payload: AdminLogin):
    ident = payload.username.strip()

    # ✅ accept username OR email/name field
    u = db["users"].find_one(
        {
            "role": "admin",
            "$or": [
                {"username": ident},
                {"email": ident},
                {"name": ident},   # if you stored email inside "name"
            ],
        },
        {"_id": 0},
    )

    if not u:
        raise HTTPException(status_code=401, detail="Invalid username/password")

    stored = (u.get("password") or "").strip()
    if not stored:
        raise HTTPException(status_code=401, detail="Invalid username/password")

    # ✅ bcrypt verify
    # (If stored password is plain text, this will fail — so don’t mix formats.)
    if not pwd.verify(payload.password, stored):
        raise HTTPException(status_code=401, detail="Invalid username/password")

    token = create_access_token(
        {
            "sub": u.get("username") or ident,
            "role": "admin",
            "userId": u.get("userId") or u.get("adminId") or u.get("username") or ident,
        }
    )

    return {"access_token": token, "token_type": "bearer"}
