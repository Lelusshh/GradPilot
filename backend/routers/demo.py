from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from database import get_db
from models.db_models import StudentProfileDB
from models.schemas import DemoProfileResponse, StudentProfile
from security import write_endpoint_limiter
from services.demo_data import DEMO_DEFAULT_PARAMS, DEMO_STUDENT_PROFILE
from services.gradbuddy_client import gradbuddy_client
from services.persistence import seed_demo_data_if_empty
from services.xray_service import xray_service

router = APIRouter(prefix="/api/demo", tags=["Demo Profile"])


class StudentProfileUpdate(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    high_school: str = Field(default="", max_length=160)
    gpa: float = Field(default=3.8, ge=0.0, le=5.0)
    intended_major: str = Field(default="Computer Science", max_length=100)


@router.put(
    "/profile",
    response_model=StudentProfile,
    dependencies=[Depends(write_endpoint_limiter.check)],
)
def update_student_profile(
    payload: StudentProfileUpdate,
    db: Session = Depends(get_db),
) -> StudentProfile:
    """Updates the persisted student profile in SQLite."""
    row = db.get(StudentProfileDB, DEMO_STUDENT_PROFILE.id)
    if row is None:
        seed_demo_data_if_empty(db, force_reset=False)
        row = db.get(StudentProfileDB, DEMO_STUDENT_PROFILE.id)

    assert row is not None
    row.name = payload.name.strip()
    row.high_school = payload.high_school.strip()
    row.gpa = payload.gpa
    row.intended_major = payload.intended_major
    db.commit()
    db.refresh(row)
    return StudentProfile.model_validate(row)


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


@router.post(
    "/reset",
    response_model=DemoProfileResponse,
    dependencies=[Depends(write_endpoint_limiter.check)],
)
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
