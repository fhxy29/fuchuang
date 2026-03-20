from app.db.session import get_connection
import psycopg2
from psycopg2.extras import RealDictCursor
from db_init import DB_CONFIG


def create_user_and_profile(username, password_hash):
    conn = psycopg2.connect(**DB_CONFIG)
    cursor = conn.cursor(cursor_factory=RealDictCursor)

    try:
        cursor.execute(
            "INSERT INTO users (username, password_hash) VALUES (%s, %s) RETURNING id",
            (username, password_hash)
        )
        result = cursor.fetchone()
        user_id = result['id']

        # 插入关联的学生画像
        cursor.execute(
            "INSERT INTO student_profiles (user_id) VALUES (%s)",
            (user_id,)
        )

        conn.commit()
        return True
    except Exception as e:
        conn.rollback()
        raise e
    finally:
        cursor.close()
        conn.close()


def get_user_by_name(username):
    conn = psycopg2.connect(**DB_CONFIG)
    cursor = conn.cursor(cursor_factory=RealDictCursor)

    try:
        cursor.execute("SELECT * FROM users WHERE username = %s", (username,))
        user = cursor.fetchone()
        return user
    finally:
        cursor.close()
        conn.close()
