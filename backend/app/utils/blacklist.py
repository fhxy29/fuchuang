from app.db.session import get_connection

# 添加黑名单
def add_token_to_blacklist(token, expire_time):
    conn = get_connection()
    try:
        with conn.cursor() as cursor:
            sql = "INSERT INTO token_blacklist (token, expire_time) VALUES (%s, %s)"
            cursor.execute(sql, (token, expire_time))
            conn.commit()
    finally:
        conn.close()

# 判断是否在黑名单
def is_token_blacklisted(token):
    conn = get_connection()
    try:
        with conn.cursor() as cursor:
            sql = "SELECT id FROM token_blacklist WHERE token = %s"
            cursor.execute(sql, (token,))
            return cursor.fetchone() is not None
    finally:
        conn.close()