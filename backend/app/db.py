"""
数据库模块 - 数据库连接和用户操作
"""
import logging
import psycopg2
from psycopg2.extras import RealDictCursor

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

DB_CONFIG = {
    "host": "localhost",
    "port": 5432,
    "database": "fuchuang",
    "user": "postgres",
    "password": "btgys97112"
}

def get_connection():
    try:
        return psycopg2.connect(**DB_CONFIG, options="-c client_encoding=utf8")
    except psycopg2.OperationalError as e:
        logger.error(f"数据库连接失败: {e}")
        raise Exception("数据库连接失败，请检查数据库服务是否启动")

def create_user_and_profile(username, password_hash):
    """创建用户和对应的学生画像"""
    try:
        conn = psycopg2.connect(**DB_CONFIG)
        cursor = conn.cursor(cursor_factory=RealDictCursor)
        try:
            cursor.execute(
                "INSERT INTO users (username, password_hash) VALUES (%s, %s) RETURNING id",
                (username, password_hash)
            )
            result = cursor.fetchone()
            user_id = result['id']
            cursor.execute(
                "INSERT INTO student_profiles (user_id) VALUES (%s)",
                (user_id,)
            )
            conn.commit()
            return user_id
        except Exception as e:
            conn.rollback()
            logger.error(f"创建用户失败: {e}")
            raise
        finally:
            cursor.close()
            conn.close()
    except psycopg2.OperationalError as e:
        logger.error(f"数据库连接失败: {e}")
        raise Exception("数据库连接失败")

def get_user_by_name(username):
    """根据用户名查询用户"""
    try:
        conn = psycopg2.connect(**DB_CONFIG)
        cursor = conn.cursor(cursor_factory=RealDictCursor)
        try:
            cursor.execute("SELECT id, username, password_hash, token_version, has_resume FROM users WHERE username = %s", (username,))
            return cursor.fetchone()
        finally:
            cursor.close()
            conn.close()
    except psycopg2.OperationalError as e:
        logger.error(f"数据库连接失败: {e}")
        raise Exception("数据库连接失败")

def get_user_by_id(user_id):
    """根据用户ID查询用户"""
    try:
        conn = psycopg2.connect(**DB_CONFIG)
        cursor = conn.cursor(cursor_factory=RealDictCursor)
        try:
            cursor.execute("SELECT id, username, token_version, has_resume FROM users WHERE id = %s", (user_id,))
            return cursor.fetchone()
        finally:
            cursor.close()
            conn.close()
    except psycopg2.OperationalError as e:
        logger.error(f"数据库连接失败: {e}")
        raise Exception("数据库连接失败")

def increment_token_version(user_id):
    """用户登出时 token_version +1"""
    try:
        conn = psycopg2.connect(**DB_CONFIG)
        cursor = conn.cursor()
        try:
            cursor.execute("UPDATE users SET token_version = token_version + 1 WHERE id = %s", (user_id,))
            conn.commit()
        finally:
            cursor.close()
            conn.close()
    except psycopg2.OperationalError as e:
        logger.error(f"数据库连接失败: {e}")
        raise Exception("数据库连接失败")
