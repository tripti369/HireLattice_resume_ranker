from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from app.core.config import settings
from app.core.database import connect_mongodb, disconnect_mongodb
from app.routers import resume, embedding, ranking, health

@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_mongodb()
    yield
    await disconnect_mongodb()

app = FastAPI(
    title="HireLattice AI Service",
    description="FastAPI microservice for AI resume parsing, embeddings, and ranking",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router, prefix="/health", tags=["Health"])
app.include_router(resume.router, prefix="/api/resume", tags=["Resume AI"])
app.include_router(embedding.router, prefix="/api/embedding", tags=["Embeddings"])
app.include_router(ranking.router, prefix="/api/ranking", tags=["Ranking"])
