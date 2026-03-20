from app.models.user import create_user_and_profile, get_user_by_name
from app.utils.security import hash_password, verify_password, create_token

# 实现注册返回信息
def register_user_logic(data):
    if get_user_by_name(data.username):
        return {"error": "user exists"}

    hashed = hash_password(data.password)
    create_user_and_profile(data.username, hashed)
    return {"message": "register success"}

#实现登录返回信息
def login_user_logic(data):
    user = get_user_by_name(data.username)
    if not user or not verify_password(data.password, user['password_hash']):
        return {"error": "credentials invalid"}

    token = create_token({"sub": str(user['id'])})
    return {"token": token, "has_resume": bool(user['has_resume'])}