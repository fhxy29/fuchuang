from app.db import chat as chat_db
import uuid

sid = str(uuid.uuid4())
chat_db.create_session(sid)

# Update title with Chinese
from app.db.session import get_connection
conn = get_connection()
cursor = conn.cursor()
cursor.execute("UPDATE chat_sessions SET title = %s WHERE id = %s", ('新对话测试', sid))
conn.commit()
cursor.close()
conn.close()

sessions = chat_db.list_sessions()
print('Title:', sessions[0]['title'] if sessions else 'None')
print('Success!' if sessions and '新对话' in sessions[0]['title'] else 'Still corrupted')
