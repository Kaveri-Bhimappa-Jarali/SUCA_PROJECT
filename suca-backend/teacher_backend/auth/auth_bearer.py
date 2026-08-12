from fastapi import HTTPException, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from firebase_admin import auth as fb_auth


class JWTBearer(HTTPBearer):
    async def __call__(self, request: Request):
        credentials: HTTPAuthorizationCredentials = await super().__call__(request)
        if credentials is None or credentials.scheme.lower() != "bearer":
            raise HTTPException(status_code=403, detail="Not authenticated")
        token = credentials.credentials
        try:
            decoded = fb_auth.verify_id_token(token)   # verify Firebase ID token
            request.state.user = decoded               # optional: user info available to routes
            return decoded
        # except Exception:
        #     raise HTTPException(status_code=401, detail="Invalid or expired token")
        except Exception as e:
              raise HTTPException(status_code=401, detail="Invalid or expired token") from e
