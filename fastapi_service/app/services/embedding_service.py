import google.generativeai as genai
import uuid
import logging
from app.core.config import settings
from app.core import qdrant as qdrant_rest

logger = logging.getLogger(__name__)
genai.configure(api_key=settings.GEMINI_API_KEY)

async def generate_embedding(text: str) -> list:
    """Generate 768-dim embedding using Gemini text-embedding-004"""
    try:
        result = genai.embed_content(
            model="models/text-embedding-004",
            content=text,
            task_type="retrieval_document",
        )
        return result["embedding"]
    except Exception as e:
        logger.error(f"Embedding generation failed: {e}")
        raise

async def store_candidate_embedding(candidate_id: str, resume_id: str, vector: list, metadata: dict) -> str:
    point_id = str(uuid.uuid4())
    await qdrant_rest.upsert_point(
        collection=settings.QDRANT_COLLECTION_CANDIDATES,
        point_id=point_id,
        vector=vector,
        payload={
            "candidateId": candidate_id,
            "resumeId": resume_id,
            "experienceYears": metadata.get("totalExperienceYears", 0),
            "seniorityLevel": metadata.get("seniorityLevel", ""),
            "topSkills": metadata.get("topSkills", []),
            **metadata,
        },
    )
    logger.info(f"Stored candidate embedding: {point_id}")
    return point_id

async def store_job_embedding(job_id: str, vector: list, metadata: dict) -> str:
    point_id = str(uuid.uuid4())
    await qdrant_rest.upsert_point(
        collection=settings.QDRANT_COLLECTION_JOBS,
        point_id=point_id,
        vector=vector,
        payload={"jobId": job_id, **metadata},
    )
    logger.info(f"Stored job embedding: {point_id}")
    return point_id

async def semantic_search(job_vector: list, top_k: int = 20, filters: dict = None) -> list:
    query_filter = None
    if filters and filters.get("minExperience"):
        query_filter = {
            "must": [{"key": "experienceYears", "range": {"gte": float(filters["minExperience"])}}]
        }
    results = await qdrant_rest.search_points(
        collection=settings.QDRANT_COLLECTION_CANDIDATES,
        vector=job_vector,
        top_k=top_k,
        query_filter=query_filter,
    )
    return [
        {"candidate_id": r["payload"].get("candidateId"), "score": r["score"], "payload": r["payload"]}
        for r in results
    ]
