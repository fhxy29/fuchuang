import re
from typing import Union
from fastapi import APIRouter, Query, Path, HTTPException, Depends
import psycopg2
from psycopg2.extras import RealDictCursor
from app.auth import get_current_user, UserCredentials
from app.db import DB_CONFIG

router = APIRouter()

# 数据库连接
def get_db_connection():
    return psycopg2.connect(**DB_CONFIG, cursor_factory=RealDictCursor)

# 统一响应构造器
def success(data: Union[dict, list], message: str) -> dict:
    return {
        "code": 200,
        "message": message,
        "data": data
    }

# 1. 岗位列表（分页）
@router.get("/job-categories")
def get_categories(
    credentials: UserCredentials = Depends(get_current_user),
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1),
    keyword: str = None
):
    offset = (page - 1) * limit

    with get_db_connection() as conn:
        with conn.cursor() as cur:
            sql_base = "FROM job_categories WHERE 1=1"
            params = []

            if keyword:
                sql_base += " AND category_name ILIKE %s"
                params.append(f"%{keyword}%")

            # 获取列表 (增加了 tags 字段)
            list_sql = f"SELECT id, category_name, salary_range, tags {sql_base} ORDER BY id LIMIT %s OFFSET %s"
            cur.execute(list_sql, params + [limit, offset])
            categories = cur.fetchall()

            # 获取总数
            count_sql = f"SELECT COUNT(*) as total {sql_base}"
            cur.execute(count_sql, params)
            total = cur.fetchone()['total']

            ids = [cat['id'] for cat in categories]

            if not ids:
                return success({"total": total, "page": page, "limit": limit, "items": []}, "获取岗位列表成功")

            ids_tuple = tuple(ids)

            # 统计公司数量
            company_count_sql = """
                SELECT category_id, COUNT(DISTINCT company_name) AS cnt
                FROM job_postings WHERE category_id IN %s GROUP BY category_id
            """
            cur.execute(company_count_sql, (ids_tuple,))
            counts = cur.fetchall()
            count_map = {r['category_id']: r['cnt'] for r in counts}

            # 统计行业
            industry_sql = """
                SELECT DISTINCT ON (category_id) category_id, industry
                FROM (
                    SELECT category_id, industry, COUNT(*) AS cnt
                    FROM job_postings
                    WHERE category_id IN %s AND industry IS NOT NULL
                    GROUP BY category_id, industry
                    ORDER BY category_id, cnt DESC
                ) t
            """
            cur.execute(industry_sql, (ids_tuple,))
            industries = cur.fetchall()
            industry_map = {r['category_id']: r['industry'] for r in industries}

            # 组装数据
            items = []
            for cat in categories:
                cat_id = cat['id']
                items.append({
                    "category_id": cat_id,
                    "category_name": cat['category_name'],
                    "salary_range": cat['salary_range'],
                    "industry": industry_map.get(cat_id),
                    "active_postings_count": count_map.get(cat_id, 0),
                    "tags": cat.get('tags') or []
                })

    return success({"total": total, "page": page, "limit": limit, "items": items}, "获取岗位列表成功")


# 2. 岗位画像
@router.get("/job-categories/{category_id}/profile")
def get_profile(
    category_id: int = Path(...),
    credentials: UserCredentials = Depends(get_current_user)
):
    sql = """
        SELECT id, category_name, description, ai_summary,
        score_technical, score_certificate, score_innovation,
        score_learning, score_stress, score_communication, score_internship,
        technical_skills, certificates, learning_requirements
        FROM job_categories WHERE id = %s
    """

    with get_db_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(sql, (category_id,))
            row = cur.fetchone()

            if not row:
                raise HTTPException(status_code=404, detail="岗位不存在")

            radar_scores = {
                "technical": row['score_technical'],
                "certificate": row['score_certificate'],
                "innovation": row['score_innovation'],
                "learning": row['score_learning'],
                "stress_tolerance": row['score_stress'],
                "communication": row['score_communication'],
                "internship": row['score_internship']
            }

            def split_to_list(text):
                if not text or not text.strip():
                    return []
                return [item.strip() for item in re.split(r'[,、]', text) if item.strip()]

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


# 3. 职业发展路径图谱
@router.get("/job-categories/{category_id}/graph")
def get_graph(
    category_id: int = Path(...),
    credentials: UserCredentials = Depends(get_current_user)
):
    with get_db_connection() as conn:
        with conn.cursor() as cur:
            edge_sql = """
                SELECT source_id, target_id, relation_type, suggestions
                FROM job_relations WHERE source_id = %s OR target_id = %s
            """
            cur.execute(edge_sql, (category_id, category_id))
            edges = cur.fetchall()

            node_ids = {category_id}
            for edge in edges:
                node_ids.add(edge['source_id'])
                node_ids.add(edge['target_id'])

            node_sql = "SELECT id, category_name FROM job_categories WHERE id IN %s"
            cur.execute(node_sql, (tuple(node_ids),))
            nodes_raw = cur.fetchall()

            nodes = [
                {
                    "id": node['id'],
                    "name": node['category_name'],
                    "type": "center" if node['id'] == category_id else "related"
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


# 4. 具体招聘列表
@router.get("/job-postings")
def get_job_postings(
    category_id: int = Query(...),
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1),
    credentials: UserCredentials = Depends(get_current_user)
):
    offset = (page - 1) * limit

    with get_db_connection() as conn:
        with conn.cursor() as cur:
            data_sql = """
                SELECT id, job_code, job_title, company_name, salary_range, location, industry,
                company_size, company_type, job_description, company_description
                FROM job_postings WHERE category_id = %s ORDER BY id LIMIT %s OFFSET %s
            """
            cur.execute(data_sql, (category_id, limit, offset))
            items = cur.fetchall()

            count_sql = "SELECT COUNT(*) as total FROM job_postings WHERE category_id = %s"
            cur.execute(count_sql, (category_id,))
            total = cur.fetchone()['total']

    return success({"total": total, "page": page, "limit": limit, "items": items}, "获取具体招聘列表成功")
