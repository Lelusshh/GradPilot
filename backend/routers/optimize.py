from fastapi import APIRouter

from models.schemas import GapCloserRequest, GapCloserResponse
from services.gap_closer_engine import solve_gap_closer

router = APIRouter(prefix="/api/optimize", tags=["Gap-Closer Optimization"])


@router.post("/gap-closer", response_model=GapCloserResponse)
async def optimize_gap_closer(payload: GapCloserRequest) -> GapCloserResponse:
    """Solves a student's 4-year tuition/funding gap via 0/1 Knapsack Dynamic Programming."""
    return await solve_gap_closer(payload)
