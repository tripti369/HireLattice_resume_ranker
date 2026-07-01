from fastapi import APIRouter, HTTPException
from app.schemas.schemas import EmbeddingRequest, EmbeddingResponse
from app.services.embedding_service import (
    generate_embedding, store_candidate_embedding,
    store_job_embedding, semantic_search
)
from app.core.config import settings
import logging

router = APIRouter()
logger = logging.getLogger(__name__)

@router.post("/generate", response_model=EmbeddingResponse)
async def create_embedding(request: EmbeddingRequest):
    """Generate and store embedding for a candidate or job"""
    try:
        vector = await generate_embedding(request.text)

        if request.entity_type == "candidate":
            point_id = await store_candidate_embedding(
                candidate_id=request.entity_id,
                resume_id=request.metadata.get("resumeId", request.entity_id),
                vector=vector,
                metadata=request.metadata,
            )
            collection = settings.QDRANT_COLLECTION_CANDIDATES
        elif request.entity_type == "job":
            point_id = await store_job_embedding(
                job_id=request.entity_id,
                vector=vector,
                metadata=request.metadata,
            )
            collection = settings.QDRANT_COLLECTION_JOBS
        else:
            raise HTTPException(status_code=400, detail="entity_type must be 'candidate' or 'job'")

        return EmbeddingResponse(
            entity_id=request.entity_id,
            point_id=point_id,
            vector_size=len(vector),
            collection=collection,
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Embedding failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/search")
async def search_candidates(job_vector: list[float], top_k: int = 20, filters: dict = {}):
    """Search for top-K candidates using job embedding"""
    try:
        results = await semantic_search(job_vector, top_k, filters)
        return {"success": True, "count": len(results), "results": results}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
