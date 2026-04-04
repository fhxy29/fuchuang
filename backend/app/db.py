"""
数据库模块 - 数据库连接和用户操作
"""
import logging
import psycopg2
from psycopg2.extras import RealDictCursor

from app.config import DB_CONFIG

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


def get_connection():
    try:
        return psycopg2.connect(**DB_CONFIG, options="-c client_encoding=utf8")
    except psycopg2.OperationalError as e:
        logger.error(f"数据库连接失败: {e}")
        raise Exception("数据库连接失败，请检查数据库服务是否启动")

def create_user(username, password_hash):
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

def create_student_profile(user_id: int, data: dict) -> int:
    """新增一份画像数据 (INSERT)，并返回生成的 profile_id"""
    try:
        conn = get_connection()
        cursor = conn.cursor()
        try:
            sql = """
                  INSERT INTO student_profiles (
                      user_id, title, input_type,
                      technical_score, certificate_score, innovation_score,
                      learning_score, stress_score, communication_score, internship_score,
                      completeness_score, competitiveness_score, ai_evaluation, created_at
                  ) VALUES (
                      %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, CURRENT_TIMESTAMP
                  ) RETURNING id
                  """
            scores = data["radar_scores"]
            cursor.execute(sql, (
                user_id,
                data.get("title", "未命名画像"),
                data["input_type"],
                scores.get("technical", 0),
                scores.get("certificate", 0),
                scores.get("innovation", 0),
                scores.get("learning", 0),
                scores.get("stress_tolerance", 0),
                scores.get("communication", 0),
                scores.get("internship", 0),
                data.get("score_completeness", 0),
                data.get("score_competitiveness", 0),
                data.get("ai_evaluation", "")
            ))
            new_profile_id = cursor.fetchone()[0]
            conn.commit()
            return new_profile_id
        except Exception as e:
            conn.rollback()
            raise e
        finally:
            cursor.close()
            conn.close()
    except Exception as e:
        logger.error(f"新增画像失败: {e}")
        raise e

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

# ==================== 学生画像模块专属操作 ====================

def get_student_profile_by_id(profile_id: int):
    """根据画像主键 ID 查询详情"""
    try:
        conn = get_connection()
        cursor = conn.cursor(cursor_factory=RealDictCursor)
        try:
            sql = "SELECT * FROM student_profiles WHERE id = %s"
            cursor.execute(sql, (profile_id,))
            return cursor.fetchone()
        finally:
            cursor.close()
            conn.close()
    except Exception as e:
        logger.error(f"查询画像详情失败: {e}")
        raise e


def get_profiles_list_by_user(user_id: int, page: int, limit: int):
    """分页获取画像历史列表"""
    try:
        conn = get_connection()
        cursor = conn.cursor(cursor_factory=RealDictCursor)
        offset = (page - 1) * limit
        try:
            # 获取列表数据 (包含 title 和 input_type)
            sql = """
                  SELECT id, title, input_type, completeness_score, competitiveness_score, created_at
                  FROM student_profiles
                  WHERE user_id = %s
                  ORDER BY created_at DESC
                  LIMIT %s OFFSET %s
                  """
            cursor.execute(sql, (user_id, limit, offset))
            rows = cursor.fetchall()

            # 获取总数
            cursor.execute("SELECT COUNT(*) FROM student_profiles WHERE user_id = %s", (user_id,))
            total = cursor.fetchone()['count']

            return rows, total
        finally:
            cursor.close()
            conn.close()
    except Exception as e:
        logger.error(f"获取画像列表失败: {e}")
        raise e

def update_user_has_resume(user_id: int):
    """当用户成功生成画像时，更新用户的 has_resume 状态"""
    try:
        conn = get_connection()
        cursor = conn.cursor()
        try:
            cursor.execute("UPDATE users SET has_resume = TRUE WHERE id = %s", (user_id,))
            conn.commit()
        finally:
            cursor.close()
            conn.close()
    except Exception as e:
        logger.error(f"更新 user has_resume 失败: {e}")
