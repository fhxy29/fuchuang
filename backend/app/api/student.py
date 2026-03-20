from fastapi import APIRouter, Header, HTTPException
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from app.utils.security import decode_token
from app.db.session import get_connection
import psycopg2
from psycopg2.extras import RealDictCursor

router = APIRouter()

class StudentProfileResponse(BaseModel):
    fullName: Optional[str] = None
    school: Optional[str] = None
    major: Optional[str] = None
    graduationYear: Optional[str] = None
    targetDirection: Optional[str] = None
    completeness: int = 0
    competitiveness: int = 0
    skills: List[Any] = []
    certificates: List[Any] = []
    projectExperiences: List[Any] = []
    internshipExperiences: List[Any] = []
    strengths: List[Any] = []
    abilityScores: Dict[str, int] = {
        "learning": 0,
        "communication": 0,
        "resilience": 0,
        "innovation": 0,
        "execution": 0
    }

def get_current_user_id(authorization: str) -> int:
    token = authorization.replace("Bearer ", "")
    payload = decode_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="invalid token")
    return int(payload.get("sub"))

@router.get("/student/profile")
def get_student_profile(authorization: str = Header(...)):
    user_id = get_current_user_id(authorization)

    conn = get_connection()
    cursor = conn.cursor(cursor_factory=RealDictCursor)

    try:
        cursor.execute("SELECT * FROM student_profiles WHERE user_id = %s", (user_id,))
        profile = cursor.fetchone()

        if not profile:
            return None

        return {
            "fullName": None,
            "school": None,
            "major": None,
            "graduationYear": None,
            "targetDirection": None,
            "completeness": profile.get("completeness_score", 0),
            "competitiveness": 0,
            "skills": profile.get("technical_skills", []),
            "certificates": profile.get("certificates", []),
            "projectExperiences": [],
            "internshipExperiences": profile.get("internship_exp", []) or [],
            "strengths": [],
            "abilityScores": {
                "learning": profile.get("learning_score", 0),
                "communication": profile.get("communication_score", 0),
                "resilience": profile.get("stress_score", 0),
                "innovation": profile.get("innovation_score", 0),
                "execution": 0
            }
        }
    finally:
        cursor.close()
        conn.close()

@router.put("/student/profile")
def update_student_profile(profile: dict, authorization: str = Header(...)):
    user_id = get_current_user_id(authorization)

    conn = get_connection()
    cursor = conn.cursor(cursor_factory=RealDictCursor)

    try:
        ability_scores = profile.get("abilityScores", {})
        cursor.execute("""
            UPDATE student_profiles
            SET technical_skills = %s,
                certificates = %s,
                innovation_score = %s,
                learning_score = %s,
                stress_score = %s,
                communication_score = %s,
                internship_exp = %s,
                completeness_score = %s
            WHERE user_id = %s
        """, (
            psycopg2.extras.Json(profile.get("skills", [])),
            psycopg2.extras.Json(profile.get("certificates", [])),
            ability_scores.get("innovation", 0),
            ability_scores.get("learning", 0),
            ability_scores.get("resilience", 0),
            ability_scores.get("communication", 0),
            profile.get("internshipExperiences", []),
            profile.get("completeness", 0),
            user_id
        ))
        conn.commit()
        return {"message": "profile updated"}
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        cursor.close()
        conn.close()
