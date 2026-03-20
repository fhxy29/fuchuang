from fastapi import APIRouter, Header, HTTPException
from app.schemas.users import RegisterRequest, LoginRequest
from app.services.service import register_user_logic, login_user_logic
from app.utils.security import decode_token
from app.utils.blacklist import add_token_to_blacklist, is_token_blacklisted
import datetime

router = APIRouter()

@router.post("/register")
def register(data: RegisterRequest):
    return register_user_logic(data)

@router.post("/login")
def login(data: LoginRequest):
    return login_user_logic(data)

@router.post("/logout")
def logout(authorization: str = Header(...)):
    token = authorization.replace("Bearer ", "")

    if is_token_blacklisted(token):
        return {"message": "already logged out"}

    payload = decode_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="invalid token")

    expire_time = datetime.datetime.fromtimestamp(payload["exp"])
    add_token_to_blacklist(token, expire_time)

    return {"message": "logout success"}