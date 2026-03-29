import psycopg2
from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT
from app.db import DB_CONFIG


def create_database():
    conn = psycopg2.connect(
        host=DB_CONFIG["host"],
        port=DB_CONFIG["port"],
        user=DB_CONFIG["user"],
        password=DB_CONFIG["password"],
        database="postgres",
        options="-c client_encoding=utf8"
    )
    conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
    cursor = conn.cursor()

    cursor.execute(f"SELECT 1 FROM pg_catalog.pg_database WHERE datname = '{DB_CONFIG['database']}'")
    exists = cursor.fetchone()
    if not exists:
        print(f"正在创建数据库: {DB_CONFIG['database']}...")
        cursor.execute(f"CREATE DATABASE {DB_CONFIG['database']}")
    else:
        print(f"数据库 {DB_CONFIG['database']} 已存在。")

    cursor.close()
    conn.close()


def init_tables():
    """初始化表结构"""
    conn = psycopg2.connect(**DB_CONFIG, options="-c client_encoding=utf8")
    cursor = conn.cursor()

    sql_statements = [
        # 1. 用户表
        """
        CREATE TABLE IF NOT EXISTS users (
            id SERIAL PRIMARY KEY,
            username VARCHAR(50) UNIQUE NOT NULL,
            password_hash VARCHAR(255) NOT NULL,
            token_version INT DEFAULT 1,
            has_resume BOOLEAN DEFAULT FALSE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        """,

        # 2. 学生画像表
        """
        CREATE TABLE IF NOT EXISTS student_profiles (
            user_id INT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
            technical_skills JSONB DEFAULT '[]',
            certificates JSONB DEFAULT '[]',
            innovation_score INT DEFAULT 0,
            learning_score INT DEFAULT 0,
            stress_score INT DEFAULT 0,
            communication_score INT DEFAULT 0,
            internship_exp TEXT,
            completeness_score INT DEFAULT 0
        );
        """
    ]

    try:
        for sql in sql_statements:
            cursor.execute(sql)
        conn.commit()
        print("初始化成功")
    except Exception as e:
        print(f"初始化失败: {e}")
        conn.rollback()
    finally:
        cursor.close()
        conn.close()


if __name__ == "__main__":
    create_database()
    init_tables()
