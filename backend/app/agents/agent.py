import os
import json
import requests
from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_core.output_parsers import StrOutputParser
from langchain.memory import ConversationBufferMemory
from langchain_core.messages import messages_to_dict, messages_from_dict

# --- 环境修复保持不变 ---
os.environ["NO_PROXY"] = "api.deepseek.com"


class CareerAgent:
    def __init__(self, api_key: str):
        self.api_key = api_key
        self.api_base = "https://api.deepseek.com"
        self.model = "deepseek-chat"
        self.llm = ChatOpenAI(model=self.model, openai_api_key=api_key, openai_api_base=self.api_base, streaming=False)
        self.prompt = ChatPromptTemplate.from_messages([
            ("system", "你是一个拥有10年经验的成电职业导师，说话专业且犀利。"),
            MessagesPlaceholder(variable_name="history"),
            ("human", "{input}"),
        ])

        self.memory_store = {}  # session_id -> ConversationBufferMemory
        self.output_parser = StrOutputParser()
        self.chain = self.prompt | self.llm | self.output_parser

    def _get_memory(self, session_id: str):
        """获取或创建会话记忆"""
        from app.db import chat as chat_db

        if session_id in self.memory_store:
            return self.memory_store[session_id]

        memory = ConversationBufferMemory(return_messages=True)

        # 从数据库加载历史消息
        try:
            history = chat_db.get_history(session_id)
            for msg in history:
                if msg["type"] == "human":
                    memory.chat_memory.add_user_message(msg["data"]["content"])
                elif msg["type"] == "ai":
                    memory.chat_memory.add_ai_message(msg["data"]["content"])
        except Exception as e:
            print(f"加载历史失败: {e}")

        self.memory_store[session_id] = memory
        return memory

    def chat_stream(self, session_id: str, user_input: str):
        """
        使用原始 requests 库实现流式输出
        """
        from app.db import chat as chat_db

        memory = self._get_memory(session_id)
        history = memory.load_memory_variables({})["history"]

        # 构建消息
        messages = [
            {"role": "system", "content": "你是一个拥有10年经验的成电职业导师，说话专业且犀利。"}
        ]
        for msg in history:
            if hasattr(msg, 'type'):
                if msg.type == 'human':
                    messages.append({"role": "user", "content": msg.content})
                elif msg.type == 'ai':
                    messages.append({"role": "assistant", "content": msg.content})

        messages.append({"role": "user", "content": user_input})

        full_response = ""
        try:
            response = requests.post(
                f"{self.api_base}/chat/completions",
                headers={
                    "Content-Type": "application/json",
                    "Authorization": f"Bearer {self.api_key}"
                },
                json={
                    "model": self.model,
                    "messages": messages,
                    "stream": True
                },
                stream=True,
                timeout=60
            )

            if response.status_code != 200:
                yield f"[错误: API返回状态码 {response.status_code}]"
                return

            # 解析 SSE 流
            for line in response.iter_lines():
                if line:
                    line_text = line.decode('utf-8', errors='replace')
                    if line_text.startswith('data: '):
                        data = line_text[6:]
                        if data == '[DONE]':
                            break
                        try:
                            json_data = json.loads(data)
                            delta = json_data.get('choices', [{}])[0].get('delta', {})
                            content = delta.get('content', '')
                            if content:
                                full_response += content
                                yield content
                        except json.JSONDecodeError:
                            continue

            # 保存消息到数据库
            try:
                chat_db.add_message(session_id, "user", user_input)
                chat_db.add_message(session_id, "assistant", full_response)
                # 更新会话标题为第一条用户消息
                session = chat_db.get_session(session_id)
                if session and session.get('title') == '新对话':
                    title = user_input[:30] + ('...' if len(user_input) > 30 else '')
                    chat_db.update_session_title(session_id, title)
            except Exception as e:
                print(f"保存消息失败: {e}")

            # 更新内存中的记忆
            memory.save_context({"input": user_input}, {"output": full_response})

        except requests.exceptions.Timeout:
            yield "[错误: 请求超时，请重试]"
        except Exception as e:
            print(f"Stream error: {e}")
            yield f"[错误: {str(e)}]"
