from app.db.session import get_connection
from psycopg2.extras import RealDictCursor
from datetime import datetime


def create_session(session_id: str) -> dict:
    """创建新会话"""
    conn = get_connection()
    cursor = conn.cursor(cursor_factory=RealDictCursor)
    try:
        cursor.execute(
            "INSERT INTO chat_sessions (id) VALUES (%s) RETURNING *",
            (session_id,)
        )
        conn.commit()
        return dict(cursor.fetchone())
    except Exception:
        conn.rollback()
        raise
    finally:
        cursor.close()
        conn.close()


def get_session(session_id: str) -> dict:
    """获取会话"""
    conn = get_connection()
    cursor = conn.cursor(cursor_factory=RealDictCursor)
    try:
        cursor.execute("SELECT * FROM chat_sessions WHERE id = %s", (session_id,))
        result = cursor.fetchone()
        return dict(result) if result else None
    finally:
        cursor.close()
        conn.close()


def list_sessions() -> list:
    """获取所有会话列表，按更新时间倒序"""
    conn = get_connection()
    cursor = conn.cursor(cursor_factory=RealDictCursor)
    try:
        cursor.execute(
            "SELECT * FROM chat_sessions ORDER BY updated_at DESC"
        )
        return [dict(row) for row in cursor.fetchall()]
    finally:
        cursor.close()
        conn.close()


def update_session_title(session_id: str, title: str):
    """更新会话标题"""
    conn = get_connection()
    cursor = conn.cursor()
    try:
        cursor.execute(
            "UPDATE chat_sessions SET title = %s, updated_at = %s WHERE id = %s",
            (title, datetime.now(), session_id)
        )
        conn.commit()
    finally:
        cursor.close()
        conn.close()


def update_session_time(session_id: str):
    """更新会话时间"""
    conn = get_connection()
    cursor = conn.cursor()
    try:
        cursor.execute(
            "UPDATE chat_sessions SET updated_at = %s WHERE id = %s",
            (datetime.now(), session_id)
        )
        conn.commit()
    finally:
        cursor.close()
        conn.close()


def delete_session(session_id: str):
    """删除会话"""
    conn = get_connection()
    cursor = conn.cursor()
    try:
        cursor.execute("DELETE FROM chat_sessions WHERE id = %s", (session_id,))
        conn.commit()
    finally:
        cursor.close()
        conn.close()


def add_message(session_id: str, role: str, content: str) -> dict:
    """添加消息"""
    conn = get_connection()
    cursor = conn.cursor(cursor_factory=RealDictCursor)
    try:
        cursor.execute(
            "INSERT INTO chat_messages (session_id, role, content) VALUES (%s, %s, %s) RETURNING *",
            (session_id, role, content)
        )
        conn.commit()
        result = dict(cursor.fetchone())
        # 更新会话的 updated_at
        cursor.execute(
            "UPDATE chat_sessions SET updated_at = %s WHERE id = %s",
            (datetime.now(), session_id)
        )
        conn.commit()
        return result
    except Exception:
        conn.rollback()
        raise
    finally:
        cursor.close()
        conn.close()


def get_messages(session_id: str) -> list:
    """获取会话所有消息"""
    conn = get_connection()
    cursor = conn.cursor(cursor_factory=RealDictCursor)
    try:
        cursor.execute(
            "SELECT * FROM chat_messages WHERE session_id = %s ORDER BY created_at ASC",
            (session_id,)
        )
        return [dict(row) for row in cursor.fetchall()]
    finally:
        cursor.close()
        conn.close()


def get_history(session_id: str) -> list:
    """获取对话历史（用于 LLM），返回 LangChain 格式的消息列表"""
    messages = get_messages(session_id)
    result = []
    for msg in messages:
        if msg['role'] == 'user':
            result.append({"type": "human", "data": {"content": msg['content']}})
        elif msg['role'] == 'assistant':
            result.append({"type": "ai", "data": {"content": msg['content']}})
    return result
