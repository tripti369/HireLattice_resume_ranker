from fastapi import APIRouter
from app.core.config import settings
import httpx
import google.generativeai as genai

router = APIRouter()

@router.get("")
async def health_check():
    status = {"api": "ok", "gemini": False, "qdrant": False, "groq": False}

    try:
        genai.configure(api_key=settings.GEMINI_API_KEY)
        model = genai.GenerativeModel("gemini-1.5-flash")
        model.generate_content("ping")
        status["gemini"] = True
    except:
        pass

    try:
        async with httpx.AsyncClient() as client:
            r = await client.get(
                f"{settings.QDRANT_URL}/collections",
                headers={"api-key": settings.QDRANT_API_KEY},
                timeout=5,
            )
            status["qdrant"] = r.status_code == 200
    except:
        pass

    try:
        import groq
        g = groq.Groq(api_key=settings.GROQ_API_KEY)
        g.chat.completions.create(
            model="llama3-8b-8192",
            messages=[{"role": "user", "content": "hi"}],
            max_tokens=1,
        )
        status["groq"] = True
    except:
        pass

    all_ok = all(v for k, v in status.items() if k != "api")
    return {"success": all_ok, "status": status, "version": "1.0.0"}
