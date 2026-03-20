import uuid
from fastapi import APIRouter, Header, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from app.agents.agent import CareerAgent
from app.db import chat as chat_db

router = APIRouter()

agent = CareerAgent(api_key="sk-541a27fbe3604b5684f51603c7c7110c")


class ChatRequest(BaseModel):
    session_id: str
    message: str


@router.post("/agent/session")
async def create_session():
    """
    新建对话 - 在数据库中创建会话记录
    """
    new_session_id = str(uuid.uuid4())
    try:
        chat_db.create_session(new_session_id)
    except Exception:
        pass  # 如果已存在则跳过

    return {
        "sessionId": new_session_id
    }


@router.get("/agent/sessions")
async def list_sessions():
    """
    获取会话列表
    """
    sessions = chat_db.list_sessions()
    return {"sessions": sessions}


@router.get("/agent/sessions/{session_id}/messages")
async def get_session_messages(session_id: str):
    """
    获取指定会话的所有消息
    """
    messages = chat_db.get_messages(session_id)
    return {"messages": messages}


@router.delete("/agent/sessions/{session_id}")
async def delete_session(session_id: str):
    """
    删除会话
    """
    chat_db.delete_session(session_id)
    return {"message": "deleted"}


@router.post("/agent/chat")
async def chat(request: ChatRequest, authorization: str = Header(None)):
    """
    AI智能体对话 (SSE流式)
    """
    if request.session_id not in agent.memory_store:
        # 尝试从数据库恢复记忆
        session = chat_db.get_session(request.session_id)
        if not session:
            return {"error": "Session not found", "detail": "请先调用新建对话接口获取有效的 session_id"}

    def sse_event_generator():
        for chunk in agent.chat_stream(request.session_id, request.message):
            yield f"data: {chunk}\n\n"
        yield "data: [DONE]\n\n"

    return StreamingResponse(sse_event_generator(), media_type="text/event-stream")
