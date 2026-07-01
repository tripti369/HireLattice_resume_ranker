from fastapi import APIRouter, HTTPException
from app.schemas.schemas import ResumeParseRequest, ResumeParseResponse
from app.services.ai_service import parse_resume_with_gemini
from app.core.database import get_db
import logging

router = APIRouter()
logger = logging.getLogger(__name__)

@router.post("/parse", response_model=ResumeParseResponse)
async def parse_resume(request: ResumeParseRequest):
    """Parse resume text using Gemini AI with Groq fallback"""
    if not request.text or len(request.text.strip()) < 50:
        raise HTTPException(status_code=400, detail="Resume text too short or empty")

    try:
        parsed = await parse_resume_with_gemini(request.text)
        if not parsed:
            raise HTTPException(status_code=500, detail="AI parsing returned empty result")

        result = ResumeParseResponse(
            candidate_id=request.candidate_id,
            resume_id=request.resume_id,
            skills=parsed.get("skills", []),
            experience=parsed.get("experience", []),
            education=parsed.get("education", []),
            certifications=parsed.get("certifications", []),
            projects=parsed.get("projects", []),
            languages=parsed.get("languages", []),
            summary=parsed.get("summary"),
            totalExperienceYears=float(parsed.get("totalExperienceYears", 0) or 0),
            seniorityLevel=parsed.get("seniorityLevel"),
            topSkills=parsed.get("topSkills", []),
            contactInfo=parsed.get("contactInfo", {}),
        )

        # Store in MongoDB
        db = get_db()
        if db is not None:
            await db.candidate_ai_profiles.update_one(
                {"candidateId": request.candidate_id, "resumeId": request.resume_id},
                {"$set": result.dict()},
                upsert=True,
            )

        return result

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Resume parsing failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/profile/{candidate_id}")
async def get_ai_profile(candidate_id: str):
    """Get stored AI profile for a candidate"""
    db = get_db()
    if db is None:
        raise HTTPException(status_code=503, detail="Database unavailable")
    profile = await db.candidate_ai_profiles.find_one(
        {"candidateId": candidate_id},
        {"_id": 0}
    )
    if not profile:
        raise HTTPException(status_code=404, detail="AI profile not found")
    return {"success": True, "data": profile}
