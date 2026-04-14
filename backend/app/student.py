"""
学生画像模块 - 简历上传、解析、查询
"""
import logging
from datetime import datetime
import json
import httpx
import io
import re
import pdfplumber
from typing import Tuple, List, Optional
from fastapi import APIRouter, Depends, UploadFile, File, Query
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from app.config import DEEPSEEK_API_KEY
from app.auth import get_current_user, UserCredentials
from app.db import (
    get_student_profile_by_id,
    get_profiles_list_by_user,
    create_student_profile,
    update_user_has_resume
)

# 配置日志
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

router = APIRouter()


# ==================== 内部工具函数 ====================

async def extract_text_from_file(file_content: bytes, filename: str) -> str:
    """提取 PDF 文本内容（限前5页）"""
    text = ""
    try:
        with pdfplumber.open(io.BytesIO(file_content)) as pdf:
            for page in pdf.pages[:5]:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n"
        return "\n".join([line.strip() for line in text.split('\n') if line.strip()])
    except Exception as e:
        logger.error(f"PDF解析失败: {e}")
        return ""


async def analyze_data_to_portrait(content_text: str):
    """调用 AI 模型进行能力画像分析"""
    prompt = f"""
    你是一个资深人力资源以及简历分析专家。请分析以下候选人资料，并严格按 JSON 格式输出：
    1. scores: 包含 technical, certificate, innovation, learning, stress_tolerance, communication, internship 这 7 个维度的 0-100 整数分值。
    2. score_completeness: 资料完整度评分 (0-100整数)。
    3. score_competitiveness: 综合竞争力评分 (0-100整数)。
    4. evaluation: 150字左右的综合评语以及建议。
    5. certificates: 请从内容中精准提取所有证书名称与奖项，以str数组形式返回，无则返回空数组 []。
    6.competencies: 请从经历和技能中提炼出核心硬技能和软能力，以str数组形式返回，无则返回空数组 []。

    资料内容：
    {content_text}
    """
    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                "https://api.deepseek.com/v1/chat/completions",
                headers={"Authorization": f"Bearer {DEEPSEEK_API_KEY}"},
                json={
                    "model": "deepseek-chat",
                    "messages": [{"role": "user", "content": prompt}],
                    "response_format": {"type": "json_object"}
                },
                timeout=45.0
            )
            raw_content = response.json()['choices'][0]['message']['content']

            # 清洗 Markdown 格式代码块
            cleaned = re.sub(r'```json\s*|\s*```', '', raw_content.strip())
            ai_result = json.loads(cleaned)

            return (
                ai_result.get('scores', {}),
                ai_result.get('evaluation', "评价生成失败"),
                ai_result.get('score_completeness', 60),
                ai_result.get('score_competitiveness', 60),
                ai_result.get('certificates', []),
                ai_result.get('competencies', [])
            )
    except Exception as e:
        logger.exception("AI解析过程中发生了底层的异常：")
        return {
            "technical": 60, "certificate": 60, "innovation": 60, "learning": 60,
            "stress_tolerance": 60, "communication": 60, "internship": 60
        }, "解析服务异常，请稍后重试", 60, 60


# ==================== 请求/响应模型 (Schemas) ====================

class RadarScores(BaseModel):
    """雷达图能力维度分值"""
    technical: int = Field(default=0, ge=0, le=100)
    certificate: int = Field(default=0, ge=0, le=100)
    innovation: int = Field(default=0, ge=0, le=100)
    learning: int = Field(default=0, ge=0, le=100)
    stress_tolerance: int = Field(default=0, ge=0, le=100)
    communication: int = Field(default=0, ge=0, le=100)
    internship: int = Field(default=0, ge=0, le=100)


class EducationItem(BaseModel):
    university: str
    major: str
    grade: str
    degree: str


class InternshipItem(BaseModel):
    company: str
    position: str
    duration: str
    description: str


class ProjectItem(BaseModel):
    project_name: str
    role: str
    duration: str
    description: str


class ManualEntryRequest(BaseModel):
    """手动录入能力数据请求"""
    education: EducationItem
    skills: List[str]
    internships: Optional[List[InternshipItem]] = []
    projects: Optional[List[ProjectItem]] = []
    awards: Optional[List[str]] = []
    self_evaluation: Optional[str] = ""


# ==================== 简历上传业务 ====================

@router.post("/profiles/upload-resume")
async def upload_resume(
        file: UploadFile = File(...),
        user: UserCredentials = Depends(get_current_user)
):
    """上传 PDF 简历并自动生成能力画像"""
    if not file.filename.lower().endswith(".pdf"):
        return JSONResponse(status_code=400, content={"code": 400, "message": "文件错误", "data": None})

    MAX_SIZE = 5 * 1024 * 1024  # 5MB
    file_content = await file.read()
    if len(file_content) > MAX_SIZE:
        return JSONResponse(status_code=400, content={"code": 400, "message": "文件错误", "data": None})

    try:
        text = await extract_text_from_file(file_content, file.filename)
        scores, evaluation, completeness, competitiveness, certificates, competencies = await analyze_data_to_portrait(text)

        db_data = {
            "title": file.filename,
            "input_type": "FILE",
            "radar_scores": scores,
            "score_completeness": completeness,
            "score_competitiveness": competitiveness,
            "certificates": certificates,
            "competencies": competencies,
            "ai_evaluation": evaluation

        }

        new_profile_id = create_student_profile(user.user_id, db_data)
        update_user_has_resume(user.user_id)
        return {"code": 200, "message": "简历上传并解析成功", "data": {"profile_id": new_profile_id}}
    except Exception as e:
        logger.error(f"简历处理流程崩溃: {e}")
        return JSONResponse(status_code=500,
                            content={"code": 500, "message": "服务器解析失败，请检查排版后重试", "data": None})


# ==================== 画像查询业务 ====================

@router.get("/profiles/list")
async def list_profiles(
        page: int = Query(1, ge=1),
        limit: int = Query(10, ge=1),
        user: UserCredentials = Depends(get_current_user)
):
    """获取当前用户的所有画像列表"""
    rows, total = get_profiles_list_by_user(user.user_id, page, limit)

    formatted = [{
        "profile_id": r["id"],
        "title": r.get("title", "未命名"),
        "input_type": r.get("input_type", "MANUAL"),
        "score_completeness": r.get("completeness_score", 0),
        "score_competitiveness": r.get("competitiveness_score", 0),
        "created_at": r["created_at"].strftime("%Y-%m-%d %H:%M:%S") if r.get("created_at") else ""
    } for r in rows]

    return {
        "code": 200,
        "message": "成功",
        "data": {
            "total": total,
            "limit": limit,
            "page": page,
            "items": formatted
        }
    }


@router.get("/profiles/{profile_id}")
async def get_profile(
        profile_id: int,
        user: UserCredentials = Depends(get_current_user)
):
    """获取指定画像的详细评估数据"""
    try:
        row = get_student_profile_by_id(profile_id)

        if row is None:
            return JSONResponse(status_code=404, content={"code": 404, "message": "内容不存在", "data": None})

        if row.get("user_id") != user.user_id:
            return JSONResponse(status_code=403, content={"code": 403, "message": "无权访问该数据", "data": None})

        data = {
            "profile_id": row["id"],
            "input_type": row.get("input_type", "MANUAL"),
            "score_completeness": row.get("completeness_score", 0),
            "score_competitiveness": row.get("competitiveness_score", 0),
            "radar_scores": {
                "technical": row.get("technical_score", 0),
                "certificate": row.get("certificate_score", 0),
                "innovation": row.get("innovation_score", 0),
                "learning": row.get("learning_score", 0),
                "stress_tolerance": row.get("stress_score", 0),
                "communication": row.get("communication_score", 0),
                "internship": row.get("internship_score", 0)
            },
            "ai_evaluation": row.get("ai_evaluation", "暂无数据"),
            "created_at": row["created_at"].strftime("%Y-%m-%d %H:%M:%S") if row.get("created_at") else ""
        }
        return {"code": 200, "message": "获取画像详情成功", "data": data}

    except Exception as e:
        logger.error(f"获取画像详情崩溃: {e}")
        return JSONResponse(status_code=500, content={"code": 500, "message": "服务器内部出现错误", "data": None})


# ==================== 手动录入业务 ====================

@router.post("/profiles/manual-entry")
async def manual_entry(
        payload: ManualEntryRequest,
        user: UserCredentials = Depends(get_current_user)
):
    """通过表单数据手动创建能力画像"""
    try:
        def format_section(obj_list):
            if not obj_list: return "无"
            parsed_list = [item.dict() if hasattr(item, 'dict') else item for item in obj_list]
            return json.dumps(parsed_list, ensure_ascii=False)

        # 构造解析文本
        text_content = f"""
            教育背景: {format_section([payload.education])}
            技能: {format_section(payload.skills)}
            实习: {format_section(payload.internships)}
            项目: {format_section(payload.projects)}
            奖项: {format_section(payload.awards)}
            自我评价: {payload.self_evaluation}
            """

        scores, evaluation, completeness, competitiveness, certs, comps = await analyze_data_to_portrait(text_content)

        # 生成带时间戳的唯一标题
        title_date = datetime.now().strftime("%m%d_%H%M%S")
        db_data = {
            "title": f"手动录入画像_{title_date}",
            "input_type": "MANUAL",
            "radar_scores": scores,
            "score_completeness": completeness,
            "score_competitiveness": competitiveness,
            "ai_evaluation": evaluation,
            "certificates": certs,
            "competencies": comps
        }

        new_profile_id = create_student_profile(user.user_id, db_data)
        update_user_has_resume(user.user_id)
        return {"code": 200, "message": "手动录入并解析成功", "data": {"profile_id": new_profile_id}}
    except Exception as e:
        logger.error(f"手动录入业务异常: {e}")
        return JSONResponse(status_code=500, content={"code": 500, "message": "解析异常，请稍后重试", "data": None})
