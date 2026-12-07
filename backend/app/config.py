"""
配置文件 - 集中管理所有配置项
"""

import os

# ==================== 数据库配置 ====================
DB_CONFIG = {
    "host": "localhost",
    "port": 5432,
    "database": "fuchuang",
    "user": "postgres",
    "password": "root123456"
}

# ==================== JWT配置 ====================
SECRET_KEY = "your-super-secret-key-for-a13-project"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7  # 7天

# ==================== AI配置 ====================
DEEPSEEK_API_KEY = os.getenv("DEEPSEEK_API_KEY", "")
