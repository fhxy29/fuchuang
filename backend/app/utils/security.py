import datetime
from typing import Optional
from jose import jwt, JWTError
from passlib.context import CryptContext
from fastapi import Header, Depends
from app.utils.blacklist import is_token_blacklisted

# --- 1. 定义专属异常类（放这里避免与 main.py 产生循环导入） ---
class AuthException(Exception):
    def __init__(self, message: str):
        self.message = message

pwd_context = CryptContext(schemes=["pbkdf2_sha256"], deprecated="auto")

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

SECRET_KEY = "your-super-secret-key-for-a13-project"  # JWT 签名密钥
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7  # Token 有效期设为 7 天

def create_token(data: dict, expires_delta: Optional[datetime.timedelta] = None) -> str:
    """生成 JWT Token (供登录接口使用)"""
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.datetime.utcnow() + expires_delta
    else:
        expire = datetime.datetime.utcnow() + datetime.timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)

    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def decode_token(token: str) -> Optional[dict]:
    """解析并验证 JWT Token (供内部逻辑使用)"""
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except JWTError:
        return None


async def get_current_user(authorization: str = Header(...)):
    """获取当前用户：包含黑名单拦截与 JWT 校验"""
    token = authorization.replace("Bearer ", "") if authorization.startswith("Bearer ") else authorization
    if is_token_blacklisted(token):
        raise AuthException(message="Token 已失效，请重新登录")

    payload = decode_token(token)
    if not payload:
        raise AuthException(message="无效或已过期的 Token")

    return payload