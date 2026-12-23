from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db
from models.schemas import DemoProfileResponse
from services.demo_data import DEMO_DEFAULT_PARAMS
from services.gradbuddy_client import gradbuddy_client
from services.persistence import seed_demo_data_if_empty
from services.xray_service import xray_service

router = APIRouter(prefix="/api/demo", tags=["Demo Profile"])


@router.get("/profile", response_model=DemoProfileResponse)
def get_demo_profile(db: Session = Depends(get_db)) -> DemoProfileResponse:
    """Returns the persisted student profile & offers (auto-seeded with the 3 demo offers)."""
    profile, offers = seed_demo_data_if_empty(db, force_reset=False)
    return DemoProfileResponse(
        profile=profile,
        offers=offers,
        default_params=DEMO_DEFAULT_PARAMS,
        majors=gradbuddy_client.get_supported_majors(),
        gradbuddy_mode="gradbuddy_api" if gradbuddy_client.is_live_configured else "deterministic_model",
        gemini_mode="gemini_vision" if xray_service.is_gemini_configured else "deterministic_fallback",
    )


@router.post("/reset", response_model=DemoProfileResponse)
def reset_demo_profile(db: Session = Depends(get_db)) -> DemoProfileResponse:
    """Resets SQLite storage back to the clean 3-offer demo profile for judges."""
    profile, offers = seed_demo_data_if_empty(db, force_reset=True)
    return DemoProfileResponse(
        profile=profile,
        offers=offers,
        default_params=DEMO_DEFAULT_PARAMS,
        majors=gradbuddy_client.get_supported_majors(),
        gradbuddy_mode="gradbuddy_api" if gradbuddy_client.is_live_configured else "deterministic_model",
        gemini_mode="gemini_vision" if xray_service.is_gemini_configured else "deterministic_fallback",
    )
