from fastapi import APIRouter, HTTPException
from app.schemas.schemas import RankingRequest, RankingResponse, ExplanationRequest, ExplanationResponse
from app.services.embedding_service import semantic_search
from app.services.ranking_service import hybrid_rank
from app.services.ai_service import generate_explanation
from app.core.database import get_db
import logging

router = APIRouter()
logger = logging.getLogger(__name__)

@router.post("/generate", response_model=RankingResponse)
async def generate_ranking(request: RankingRequest):
    """Run full hybrid ranking pipeline"""
    try:
        # Step 1 — Semantic search
        semantic_results = await semantic_search(
            job_vector=request.job_embedding,
            top_k=request.top_k,
            filters=request.filters,
        )

        if not semantic_results:
            return RankingResponse(job_id=request.job_id, count=0, results=[])

        # Step 2 — Load candidate profiles from MongoDB
        db = get_db()
        candidate_profiles = {}
        if db is not None:
            candidate_ids = [r["candidate_id"] for r in semantic_results]
            cursor = db.candidate_ai_profiles.find({"candidateId": {"$in": candidate_ids}})
            async for doc in cursor:
                candidate_profiles[doc["candidateId"]] = doc

        # Step 3 — Hybrid ranking
        ranked = hybrid_rank(semantic_results, candidate_profiles, {})

        return RankingResponse(
            job_id=request.job_id,
            count=len(ranked),
            results=[
                {"candidate_id": r["candidateId"], "score": r["overallScore"], "payload": r}
                for r in ranked
            ],
        )
    except Exception as e:
        logger.error(f"Ranking failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/explain", response_model=ExplanationResponse)
async def explain_ranking(request: ExplanationRequest):
    """Generate AI explanation for a candidate's ranking"""
    try:
        explanation = await generate_explanation(
            candidate_profile=request.candidate_profile,
            job_profile=request.job_profile,
            scores=request.scores,
        )
        return ExplanationResponse(
            candidate_id=request.candidate_id,
            job_id=request.job_id,
            **explanation,
        )
    except Exception as e:
        logger.error(f"Explanation failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))
