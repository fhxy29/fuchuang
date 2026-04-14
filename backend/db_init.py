import psycopg2
from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT
from app.config import DB_CONFIG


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
            id SERIAL PRIMARY KEY,
            title TEXT,
            user_id INT REFERENCES users(id) ON DELETE CASCADE,
            input_type VARCHAR(20) DEFAULT 'MANUAL',          -- 画像来源：MANUAL 或 FILE

            -- 7大维度雷达分值 (0-100)
            technical_score INT DEFAULT 0,
            certificate_score INT DEFAULT 0,
            innovation_score INT DEFAULT 0,
            learning_score INT DEFAULT 0,
            stress_score INT DEFAULT 0,
            communication_score INT DEFAULT 0,
            internship_score INT DEFAULT 0,

            -- 综合评价指标
            completeness_score INT DEFAULT 0,                 -- 完整度
            competitiveness_score INT DEFAULT 0,              -- 核心竞争力
            certificates JSONB DEFAULT '[]',  -- 提取的证书数组
            competencies JSONB DEFAULT '[]',  -- 提取的核心能力数组
            ai_evaluation TEXT DEFAULT '暂无评价，请上传简历或手动评估', -- AI 给出的评语

            -- 时间戳
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        """
        # 3. 报告表
        """
        CREATE TABLE IF NOT EXISTS match_reports (
            id SERIAL PRIMARY KEY,
            user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            profile_id INT NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
            target_category_id INT NOT NULL, -- 对应 job_categories 的 ID
            overall_score INT DEFAULT 0,
            -- 存储复杂 JSON 结构
            match_analysis JSONB DEFAULT '[]', -- 包含能力、证书、经验等维度分析
            career_path JSONB DEFAULT '[]',    -- 包含晋升建议
            action_plan JSONB DEFAULT '[]',    -- 包含待办事项
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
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

    # 在 db_init.py 的 sql_statements 中添加





if __name__ == "__main__":
    create_database()
    init_tables()
