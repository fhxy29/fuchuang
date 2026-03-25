import uuid
import datetime
from app.models.user import create_user_and_profile, get_user_by_name
from app.utils.security import hash_password, verify_password, create_token, decode_token
from app.utils.blacklist import add_token_to_blacklist  # 调用你上传的 blacklist.py


def register_user_logic(data):
    if get_user_by_name(data.username):
        return {"code": 400, "message": "用户名已存在", "data": None}

    # 使用 UUID 字符串
    user_uuid = str(uuid.uuid4())
    hashed = hash_password(data.password)

    # 写入数据库 (确保你的 models/user.py 已改为接收 user_id)
    create_user_and_profile(data.username, hashed, user_id=user_uuid)

    return {"code": 200, "message": "注册成功", "data": {"user_id": user_uuid}}


def login_user_logic(data):
    user = get_user_by_name(data.username)
    if not user or not verify_password(data.password, user['password_hash']):
        return {"code": 401, "message": "用户名或密码错误", "data": None}

    # sub 存入 UUID 字符串
    token = create_token({"sub": str(user['id'])})
    return {
        "code": 200,
        "message": "登录成功",
        "data": {"token": token, "user_id": user['id']}
    }


def logout_user_logic(token: str):
    payload = decode_token(token)
    if not payload:
        return {"code": 401, "message": "无效或已过期的 Token", "data": None}

    # 从 payload 获取过期时间戳
    exp_timestamp = payload.get("exp")
    expire_time = datetime.datetime.fromtimestamp(exp_timestamp)

    try:
        # 调用你文件里的 add_token_to_blacklist
        add_token_to_blacklist(token, expire_time)
        return {"code": 200, "message": "登出成功", "data": {}}
    except Exception as e:
        return {"code": 500, "message": f"系统错误: {str(e)}", "data": None}