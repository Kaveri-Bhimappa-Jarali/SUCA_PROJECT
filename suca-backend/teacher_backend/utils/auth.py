# from fastapi import Depends, HTTPException, status
# from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
# from firebase_admin import auth

# security = HTTPBearer()

# async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
#     if not credentials:
#         raise HTTPException(
#             status_code=status.HTTP_401_UNAUTHORIZED,
#             detail="Missing authorization token",
#             headers={"WWW-Authenticate": "Bearer"},
#         )
#     try:
#         decoded_token = auth.verify_id_token(credentials.credentials)
#         return {
#             "uid": decoded_token["uid"],
#             "email": decoded_token.get("email"),
#             "name": decoded_token.get("name", ""),
#         }
#     except Exception as e:
#         raise HTTPException(
#             status_code=status.HTTP_401_UNAUTHORIZED,
#             detail=f"Invalid or expired token: {str(e)}",
#             headers={"WWW-Authenticate": "Bearer"},
#         )

# teacher_backend/utils/auth.py

import firebase_admin
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from firebase_admin import auth as fb_auth
from firebase_admin import credentials

# Don't auto-raise so we can give a clearer error if header is missing/wrong
security = HTTPBearer(auto_error=False)

def _init_firebase():
    """Initialize Firebase Admin exactly once."""
    if not firebase_admin._apps:
        # ⚠️ Put the correct path to your service account file here
        cred = credentials.Certificate("serviceAccountKey.json")
        firebase_admin.initialize_app(cred)

def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),  # noqa: B008
):

    _init_firebase()

    # Must be: Authorization: Bearer <ID_TOKEN>
    if credentials is None or (credentials.scheme or "").lower() != "bearer":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing Authorization header. Use: Bearer <Firebase ID token>",
            headers={"WWW-Authenticate": "Bearer"},
        )

    try:
        decoded = fb_auth.verify_id_token(credentials.credentials)
    except Exception as e:
        # raise HTTPException(
        #     status_code=status.HTTP_401_UNAUTHORIZED,
        #     detail=f"Invalid or expired token: {e}",
        #     headers={"WWW-Authenticate": "Bearer"},
        # )
        raise HTTPException(
    status_code=status.HTTP_401_UNAUTHORIZED,
    detail=f"Invalid or expired token: {e}",
    headers={"WWW-Authenticate": "Bearer"},
) from e


    return {
        "uid": decoded["uid"],
        "email": decoded.get("email"),
        "name": decoded.get("name", ""),
    }
