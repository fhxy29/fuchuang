import sys
import os

# 添加 backend 目录到路径，以便导入 db_init
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(__file__))))
from db_init import DB_CONFIG

import psycopg2


def get_connection():
    try:
        return psycopg2.connect(
            **DB_CONFIG,
            options="-c client_encoding=utf8"
        )
    except psycopg2.OperationalError as e:
        error_msg = str(e).encode('utf-8', errors='ignore').decode('utf-8')
        print("-" * 30)
        try:
            print(e.args[0].encode('latin1').decode('gbk'))
        except:
            print(e)
        print("-" * 30)
        raise e