"""
数据库模块 - 数据库连接和用户操作
"""
import logging
import psycopg2
from psycopg2.extras import RealDictCursor
import re

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

DB_CONFIG = {
    "host": "localhost",
    "port": 5432,
    "database": "postgres",
    "user": "postgres",
    "password": "123456"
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

# ==================== 新增：岗位相关数据库操作 ====================
def _split_to_list(text):
    """内部辅助函数：处理字符串拆分为列表"""
    if not text or not text.strip():
        return []
    return [item.strip() for item in re.split(r'[,、]', text) if item.strip()]

def get_job_profile_data(category_id: int):
    """从数据库获取并组装岗位画像数据"""
    try:
        conn = psycopg2.connect(**DB_CONFIG)
        cursor = conn.cursor(cursor_factory=RealDictCursor)
        try:
            sql = """
                SELECT id, category_name, description, ai_summary,
                       score_technical, score_certificate, score_innovation,
                       score_learning, score_stress, score_communication, score_internship,
                       technical_skills, certificates, learning_requirements
                FROM job_categories WHERE id = %s
            """
            cursor.execute(sql, (category_id,))
            row = cursor.fetchone()
            if not row:
                return None

            radar_scores = {
                "technical": row['score_technical'],
                "certificate": row['score_certificate'],
                "innovation": row['score_innovation'],
                "learning": row['score_learning'],
                "stress_tolerance": row['score_stress'],
                "communication": row['score_communication'],
                "internship": row['score_internship']
            }

            details = {
                "technical_skills": _split_to_list(row.get('technical_skills')),
                "certificates": _split_to_list(row.get('certificates')),
                "learning_requirements": row.get('learning_requirements')
            }

            return {
                "job_id": row['id'],
                "job_name": row['category_name'],
                "description": row['description'],
                "ai_summary": row['ai_summary'],
                "radar_scores": radar_scores,
                "details": details
            }
        finally:
            cursor.close()
            conn.close()
    except psycopg2.OperationalError as e:
        logger.error(f"数据库连接失败: {e}")
        raise Exception("数据库连接失败")

def get_job_graph_data(category_id: int):
    """从数据库获取并组装岗位路径图谱数据"""
    try:
        conn = psycopg2.connect(**DB_CONFIG)
        cursor = conn.cursor(cursor_factory=RealDictCursor)
        try:
            # 校验该 source id 是否存在
            cursor.execute("SELECT id FROM job_categories WHERE id = %s", (category_id,))
            if not cursor.fetchone():
                return None

            cursor.execute("""
                SELECT source_id, target_id, relation_type, suggestions
                FROM job_relations WHERE source_id = %s OR target_id = %s
            """, (category_id, category_id))
            edges = cursor.fetchall()

            node_ids = {category_id}
            for edge in edges:
                node_ids.add(edge['source_id'])
                node_ids.add(edge['target_id'])

            cursor.execute("SELECT id, category_name FROM job_categories WHERE id IN %s", (tuple(node_ids),))
            nodes_raw = cursor.fetchall()
            
            nodes = [
                {
                    "id": node['id'],
                    "name": node['category_name'],
                    "type": "center" if node['id'] == category_id else "related"
                }
                for node in nodes_raw
            ]

            formatted_edges = [
                {
                    "source": edge['source_id'],
                    "target": edge['target_id'],
                    "relation_type": edge['relation_type'],
                    "suggestions": edge['suggestions']
                }
                for edge in edges
            ]
            return {"nodes": nodes, "edges": formatted_edges}
        finally:
            cursor.close()
            conn.close()
    except psycopg2.OperationalError as e:
        logger.error(f"数据库连接失败: {e}")
        raise Exception("数据库连接失败")