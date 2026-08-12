from fastapi import APIRouter
from teacher_backend.db.mongodb import db

router = APIRouter(prefix="/debug", tags=["debug"])

@router.get("/admins")
def list_admins():
    admins = list(db["users"].find({"role": "admin"}, {"_id": 0, "username": 1, "name": 1, "email": 1, "role": 1, "userId": 1}))
    return {"count": len(admins), "admins": admins}
