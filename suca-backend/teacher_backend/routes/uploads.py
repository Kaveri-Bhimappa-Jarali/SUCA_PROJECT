from fastapi import APIRouter, UploadFile, File, Depends, HTTPException, Request
from fastapi.responses import JSONResponse
from pathlib import Path
import uuid
from teacher_backend.auth.guards import role_guard
router = APIRouter(prefix="/uploads", tags=["uploads"])
UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True) 

ALLOWED_TYPES = {
    "application/pdf",
    "image/png",
    "image/jpeg",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document", 
}

@router.post("")
 
async def upload_file(
    request: Request,
    file: UploadFile = File(...),
    auth=Depends(role_guard(["teacher", "admin", "administrator"])),
):
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=400, detail=f"Unsupported file type: {file.content_type}")
    ext = Path(file.filename).suffix.lower()
    filename = f"{uuid.uuid4().hex}{ext}"
    dest = UPLOAD_DIR / filename
    content = await file.read()
    dest.write_bytes(content)
    base = str(request.base_url).rstrip("/")  # http://localhost:8000
    return JSONResponse({
        "ok": True,
        "name": file.filename,
        "mimeType": file.content_type,
        "size": len(content),
        "url": f"{base}/uploads/{filename}",   # ✅ FULL URL (IMPORTANT)
    })
 