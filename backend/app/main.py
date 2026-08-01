"""Rubik's AI backend — FastAPI app.

Stage 1 scope: app skeleton + /api/health only. Do not add cube math,
CV, ML, or DB logic here — those live in the browser or in later stages
per the project roadmap (Section 25).
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_settings

settings = get_settings()

app = FastAPI(
    title="Rubik's AI Backend",
    version="0.1.0",
    description="Groq mediation, auth, and persistence layer for Rubik's AI.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
async def health() -> dict[str, str]:
    """Liveness check. Section 26 of the docs."""
    return {"status": "ok"}
