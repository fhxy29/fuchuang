from app.db.session import get_connection

def clear_expired_tokens():
    """删除已经过期的黑名单记录"""
    conn = get_connection()
    try:
        with conn.cursor() as cursor:
            # 删除过期时间早于现在的 token
            sql = "DELETE FROM token_blacklist WHERE expire_time < NOW()"
            cursor.execute(sql)
            conn.commit()
            print("清理过期 Token 成功")
    finally:
        conn.close()