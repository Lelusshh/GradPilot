from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import get_settings
from database import SessionLocal, init_db
from routers import demo, offers, optimize, simulate, xray
from security import SecurityHeadersMiddleware
from services.gradbuddy_client import gradbuddy_client
from services.persistence import seed_demo_data_if_empty
from services.xray_service import xray_service

settings = get_settings()


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()
    with SessionLocal() as db:
        seed_demo_data_if_empty(db, force_reset=False)
    yield


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description=(
        "GradPilot Financial Flight Simulator API — 10-year university ROI modeling, "
        "AI Award Letter X-Ray, deterministic Shock Stress-Testing, and 0/1 Knapsack Gap-Closer."
    ),
    docs_url="/docs" if settings.enable_docs else None,
    redoc_url="/redoc" if settings.enable_docs else None,
    openapi_url="/openapi.json" if settings.enable_docs else None,
    lifespan=lifespan,
)

app.add_middleware(SecurityHeadersMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Accept"],
)

app.include_router(demo.router)
app.include_router(offers.router)
app.include_router(simulate.router)
app.include_router(xray.router)
app.include_router(optimize.router)


@app.get("/", tags=["Health"])
def root() -> dict:
    return {
        "service": "GradPilot Financial Flight Simulator API",
        "status": "ok",
        "docs": "/docs",
        "health": "/api/health",
        "frontend_url": "http://localhost:3000",
    }


@app.get("/api/health", tags=["Health"])
def health_check() -> dict:
    return {
        "status": "ok",
        "service": "gradpilot-backend",
        "version": settings.app_version,
        "gradbuddy_mode": "gradbuddy_api" if gradbuddy_client.is_live_configured else "deterministic_model",
        "gemini_mode": "gemini_vision" if xray_service.is_gemini_configured else "deterministic_fallback",
    }
