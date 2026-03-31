import re
from typing import Union, Optional, List
from fastapi import APIRouter, Query, Path, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.responses import JSONResponse
import psycopg2
from psycopg2.extras import RealDictCursor
from app.db import DB_CONFIG   # 保留原数据库配置

router = APIRouter()
# 设置 auto_error=False，防止 FastAPI 找不到 token 时自动抛出它默认的 403 格式
security = HTTPBearer(auto_error=False)

# ==================== 辅助格式化函数 ====================
def success(data: Union[dict, list], message: str) -> dict:
    return {"code": 200, "message": message, "data": data}

def error_response(code: int, message: str, data: dict = None) -> JSONResponse:
    """
    参考 auth.py 返回字典的形式，但包装在 JSONResponse 中。
    这样可以确保 HTTP 状态码（如 404, 422)与 JSON 结构中的 code 严格一致。
    """
    if data is None:
        data = {} if code != 401 else None
    return JSONResponse(
        status_code=code,
        content={"code": code, "message": message, "data": data}
    )

# ==================== 依赖与工具函数 ====================
def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """参考 auth.py，对于依赖项的认证失败使用 HTTPException 抛出"""
    if not credentials or not credentials.credentials:
        raise HTTPException(status_code=401, detail="登录已过期或未授权，请重新登录")
    token = credentials.credentials
    return {"username": "user", "token": token}

def get_db_connection():
    return psycopg2.connect(**DB_CONFIG, cursor_factory=RealDictCursor)

def split_to_list(text: Optional[str]) -> List[str]:
    if not text or not text.strip():
        return []
    return [item.strip() for item in re.split(r'[,、]', text) if item.strip()]

def normalize_tags(tags) -> List[str]:
    if tags is None:
        return []
    if isinstance(tags, list):
        return tags
    if isinstance(tags, str):
        return split_to_list(tags)
    return []

def parse_int_param(value: Optional[str], default: int) -> int:
    if value is None or value.strip() == "":
        return default
    try:
        return max(1, int(value))
    except ValueError:
        raise ValueError("Invalid integer")

# ==================== 路由接口 ====================
@router.get("/job-categories")
def get_categories(
    credentials: dict = Depends(get_current_user),
    page: Optional[str] = Query(None),
    limit: Optional[str] = Query(None),
    keyword: Optional[str] = None
):
    try:
        page_int = parse_int_param(page, 1)
        limit_int = parse_int_param(limit, 20)
    except ValueError:
        # 此接口保留 422 错误
        return error_response(422, "参数错误")

    offset = (page_int - 1) * limit_int

    with get_db_connection() as conn:
        with conn.cursor() as cur:
            sql_base = "FROM job_categories WHERE 1=1"
            params = []
            if keyword:
                sql_base += " AND category_name ILIKE %s"
                params.append(f"%{keyword}%")

            list_sql = f"SELECT id, category_name, salary_range, tags {sql_base} ORDER BY id LIMIT %s OFFSET %s"
            cur.execute(list_sql, params + [limit_int, offset])
            categories = cur.fetchall()

            count_sql = f"SELECT COUNT(*) as total {sql_base}"
            cur.execute(count_sql, params)
            total = cur.fetchone()['total']

            if not categories:
                return success({"total": total, "page": page_int, "limit": limit_int, "items": []}, "获取岗位列表成功")

            ids = [cat['id'] for cat in categories]
            ids_tuple = tuple(ids)

            cur.execute("""
                SELECT category_id, COUNT(DISTINCT company_name) AS cnt
                FROM job_postings WHERE category_id IN %s GROUP BY category_id
            """, (ids_tuple,))
            count_map = {row['category_id']: row['cnt'] for row in cur.fetchall()}

            cur.execute("""
                SELECT DISTINCT ON (category_id) category_id, industry
                FROM (
                    SELECT category_id, industry, COUNT(*) AS cnt
                    FROM job_postings
                    WHERE category_id IN %s AND industry IS NOT NULL
                    GROUP BY category_id, industry
                    ORDER BY category_id, cnt DESC
                ) t
            """, (ids_tuple,))
            industry_map = {row['category_id']: row['industry'] for row in cur.fetchall()}

            items = []
            for cat in categories:
                items.append({
                    "category_id": cat['id'],
                    "category_name": cat['category_name'],
                    "salary_range": cat['salary_range'],
                    "industry": industry_map.get(cat['id']),
                    "active_postings_count": count_map.get(cat['id'], 0),
                    "tags": normalize_tags(cat.get('tags'))
                })

    return success({"total": total, "page": page_int, "limit": limit_int, "items": items}, "获取岗位列表成功")

@router.get("/job-categories/{category_id}/profile")
def get_profile(
    category_id: str = Path(...), # 使用 str 接收，防止 FastAPI 底层自动拦截成 422
    credentials: dict = Depends(get_current_user)
):
    try:
        category_id_int = int(category_id)
    except ValueError:
        # 后三个接口只允许 404 和 401，将类型错误转为 404
        return error_response(404, "内容不存在")

    sql = """
        SELECT id, category_name, description, ai_summary,
               score_technical, score_certificate, score_innovation,
               score_learning, score_stress, score_communication, score_internship,
               technical_skills, certificates, learning_requirements
        FROM job_categories WHERE id = %s
    """
    with get_db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(sql, (category_id_int,))
            row = cur.fetchone()
            if not row:
                return error_response(404, "内容不存在")

            radar_scores = {
                "technical": row['score_technical'],
                "certificate": row['score_certificate'],
                "innovation": row['score_innovation'],
                "learning": row['score_learning'],
                "stress_tolerance": row['score_stress'],
                "communication": row['score_communication'],
                "internship": row['score_internship']
            }

            details = {
                "technical_skills": split_to_list(row.get('technical_skills')),
                "certificates": split_to_list(row.get('certificates')),
                "learning_requirements": row.get('learning_requirements')
            }

            data = {
                "job_id": row['id'],
                "job_name": row['category_name'],
                "description": row['description'],
                "ai_summary": row['ai_summary'],
                "radar_scores": radar_scores,
                "details": details
            }
            return success(data, "获取岗位画像成功")

@router.get("/job-categories/{category_id}/graph")
def get_graph(
    category_id: str = Path(...),
    credentials: dict = Depends(get_current_user)
):
    try:
        category_id_int = int(category_id)
    except ValueError:
        return error_response(404, "内容不存在")

    with get_db_connection() as conn:
        with conn.cursor() as cur:
            # 增加对源岗位是否真实存在的校验
            cur.execute("SELECT id FROM job_categories WHERE id = %s", (category_id_int,))
            if not cur.fetchone():
                return error_response(404, "内容不存在")

            cur.execute("""
                SELECT source_id, target_id, relation_type, suggestions
                FROM job_relations WHERE source_id = %s OR target_id = %s
            """, (category_id_int, category_id_int))
            edges = cur.fetchall()

            node_ids = {category_id_int}
            for edge in edges:
                node_ids.add(edge['source_id'])
                node_ids.add(edge['target_id'])

            cur.execute("SELECT id, category_name FROM job_categories WHERE id IN %s", (tuple(node_ids),))
            nodes_raw = cur.fetchall()
            nodes = [
                {
                    "id": node['id'],
                    "name": node['category_name'],
                    "type": "center" if node['id'] == category_id_int else "related"
                }
                for node in nodes_raw
            ]

            formatted_edges = [
                {
                    "source": edge['source_id'],
                    "target": edge['target_id'],
                    "relation_type": edge['relation_type'],
                    "suggestions": edge['suggestions']
                }
                for edge in edges
            ]
    return success({"nodes": nodes, "edges": formatted_edges}, "获取职业路径图谱成功")

@router.get("/job-postings")
def get_job_postings(
    category_id: Optional[str] = Query(None),
    page: Optional[str] = Query(None),
    limit: Optional[str] = Query(None),
    credentials: dict = Depends(get_current_user)
):
    # 将缺失参数或参数类型错误统一归类到 404 (仅允许 404 和 401 的接口)
    if category_id is None or category_id.strip() == "":
        return error_response(404, "内容不存在")
        
    try:
        category_id_int = int(category_id)
        page_int = parse_int_param(page, 1)
        limit_int = parse_int_param(limit, 20)
    except ValueError:
        return error_response(404, "内容不存在")

    offset = (page_int - 1) * limit_int

    with get_db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute("""
                SELECT id, job_code, job_title, salary_range, company_name,location, industry,
                       company_size, company_type, job_description, company_description
                FROM job_postings WHERE category_id = %s ORDER BY id LIMIT %s OFFSET %s
            """, (category_id_int, limit_int, offset))
            items = cur.fetchall()
            for item in items:
                if item['company_description'] is None:
                    item['company_description'] = ""
                    
            cur.execute("SELECT COUNT(*) as total FROM job_postings WHERE category_id = %s", (category_id_int,))
            total = cur.fetchone()['total']
            
            # 如果存在对应分类但暂时没有具体的 job_postings，返回空列表而不是 404
            if total == 0:
                 # 校验该 category_id 是否真正存在
                 cur.execute("SELECT id FROM job_categories WHERE id = %s", (category_id_int,))
                 if not cur.fetchone():
                     return error_response(404, "内容不存在")
                     
    return success({"total": total, "page": page_int, "limit": limit_int, "items": items}, "获取具体招聘列表成功")