# backend/auth.py
from fastapi import Depends, HTTPException, Header
from firebase_admin import auth as fb_auth, credentials, initialize_app
import os

# Initialize Firebase admin SDK
if not len(initialize_app._apps if hasattr(initialize_app, "_apps") else []):
    cred = credentials.Certificate(os.getenv("GOOGLE_APPLICATION_CREDENTIALS"))
    initialize_app(cred)

async def get_current_user(authorization: str = Header(...)):
    if not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid Authorization header")

    token = authorization.split(" ")[1]
    try:
        decoded = fb_auth.verify_id_token(token)
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    return {"uid": decoded.get("uid"), "email": decoded.get("email")}
