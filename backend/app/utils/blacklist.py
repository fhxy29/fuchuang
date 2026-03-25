from app.db.session import get_connection
import traceback

# 添加黑名单
def add_token_to_blacklist(token, expire_time):
    conn = get_connection()
    try:
        with conn.cursor() as cursor:
            sql = "INSERT INTO token_blacklist (token, expire_time) VALUES (%s, %s)"
            cursor.execute(sql, (token, expire_time))
            conn.commit()
            print("--- 数据库写入成功 ---") # 调试用
    except Exception as e:
        print("--- 数据库写入报错 ---")
        traceback.print_exc() # 这行会打印出数据库拒绝插入的真正原因
        conn.rollback()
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