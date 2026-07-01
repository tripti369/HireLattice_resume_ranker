import httpx
import uuid
import logging
from app.core.config import settings

logger = logging.getLogger(__name__)

def get_headers():
    return {
        "api-key": settings.QDRANT_API_KEY,
        "Content-Type": "application/json",
    }

def get_base_url():
    return settings.QDRANT_URL.rstrip("/")

async def ensure_collections():
    async with httpx.AsyncClient() as client:
        for name in [settings.QDRANT_COLLECTION_CANDIDATES, settings.QDRANT_COLLECTION_JOBS]:
            r = await client.get(f"{get_base_url()}/collections/{name}", headers=get_headers())
            if r.status_code == 404:
                await client.put(
                    f"{get_base_url()}/collections/{name}",
                    headers=get_headers(),
                    json={"vectors": {"size": settings.VECTOR_SIZE, "distance": "Cosine"}},
                )
                logger.info(f"Created Qdrant collection: {name}")

async def upsert_point(collection: str, point_id: str, vector: list, payload: dict):
    async with httpx.AsyncClient() as client:
        r = await client.put(
            f"{get_base_url()}/collections/{collection}/points",
            headers=get_headers(),
            json={"points": [{"id": point_id, "vector": vector, "payload": payload}]},
            timeout=30,
        )
        r.raise_for_status()

async def search_points(collection: str, vector: list, top_k: int = 20, query_filter: dict = None):
    body = {"vector": vector, "limit": top_k, "with_payload": True}
    if query_filter:
        body["filter"] = query_filter
    async with httpx.AsyncClient() as client:
        r = await client.post(
            f"{get_base_url()}/collections/{collection}/points/search",
            headers=get_headers(),
            json=body,
            timeout=30,
        )
        r.raise_for_status()
        return r.json().get("result", [])

async def delete_point(collection: str, point_id: str):
    async with httpx.AsyncClient() as client:
        await client.post(
            f"{get_base_url()}/collections/{collection}/points/delete",
            headers=get_headers(),
            json={"points": [point_id]},
        )
