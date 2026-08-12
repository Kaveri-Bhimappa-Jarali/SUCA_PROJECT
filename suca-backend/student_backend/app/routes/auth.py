# from fastapi import APIRouter, HTTPException, Request
# from pydantic import BaseModel
 
# router = APIRouter()
 
# class LoginPayload(BaseModel):
#     email: str
#     password: str
#     clientRole: str  # "student" | "teacher" | "admin"
 
# @router.post("/login")  # <-- route path INSIDE the router
# def login(payload: LoginPayload, request: Request):
#     # Minimal stub (replace with your real logic)
#     if not payload.email:
#         raise HTTPException(status_code=400, detail="email required")
#     return {"ok": True, "role": payload.clientRole}

# student_backend/app/routes/auth.py
from fastapi import APIRouter
 
router = APIRouter()
 
@router.post("/login")
def login_stub():
    # temporary stub so we can verify the route exists
    return {"ok": True, "where": "/api/login"}