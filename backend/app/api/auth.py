from fastapi import APIRouter, status, Header, Depends
from fastapi.responses import JSONResponse
from app.schemas.users import RegisterRequest, LoginRequest
from app.services.service import register_user_logic, login_user_logic, logout_user_logic
from app.utils.security import get_current_user

router = APIRouter()


@router.post("/register")
async def register(data: RegisterRequest):
    result = register_user_logic(data)
    if result["code"] == 400:
        return JSONResponse(status_code=status.HTTP_400_BAD_REQUEST, content=result)
    return result


@router.post("/login")
async def login(data: LoginRequest):
    result = login_user_logic(data)
    if result["code"] == 401:
        return JSONResponse(status_code=status.HTTP_401_UNAUTHORIZED, content=result)
    return result


@router.post("/logout")
async def logout(
        authorization: str = Header(...),
        user_payload: dict = Depends(get_current_user)
):

    token = authorization.replace("Bearer ", "") if authorization.startswith("Bearer ") else authorization
    result = logout_user_logic(token)

    if result.get("code") == 401:
        return JSONResponse(status_code=status.HTTP_401_UNAUTHORIZED, content=result)

    return result