from fastapi import APIRouter, status, Header, Depends
from fastapi.responses import JSONResponse
from app.schemas.users import RegisterRequest, LoginRequest
from app.services.service import register_user_logic, login_user_logic, logout_user_logic
from app.utils.security import get_current_user  # 导入终极保安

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
        user_payload: dict = Depends(get_current_user)  # 【核心所在】一行代码搞定拦截！
):
    """
    因为挂载了 Depends(get_current_user)，如果 Token 在黑名单里，
    程序会直接跳到 main.py 里的异常拦截器，不会执行到这里。
    """
    token = authorization.replace("Bearer ", "") if authorization.startswith("Bearer ") else authorization
    result = logout_user_logic(token)

    if result.get("code") == 401:
        return JSONResponse(status_code=status.HTTP_401_UNAUTHORIZED, content=result)

    return result