from fastapi import APIRouter

from models.schemas import (
    CompareOffersRequest,
    CompareOffersResponse,
    SimulateTrajectoryRequest,
    SimulationResult,
    StressTestRequest,
    StressTestResponse,
)
from services.simulator_engine import compare_offers, simulate_offer
from services.stress_test_engine import run_stress_test

router = APIRouter(prefix="/api/simulate", tags=["Financial Flight Simulator"])


@router.post("/trajectory", response_model=SimulationResult)
async def simulate_trajectory(payload: SimulateTrajectoryRequest) -> SimulationResult:
    """Runs a full 10-year financial trajectory simulation for a single university offer."""
    return await simulate_offer(offer=payload.offer, params=payload.params)


@router.post("/compare", response_model=CompareOffersResponse)
async def simulate_compare(payload: CompareOffersRequest) -> CompareOffersResponse:
    """Compares multiple university offers across identical student flight controls."""
    return await compare_offers(offers=payload.offers, params=payload.params)


@router.post("/stress-test", response_model=StressTestResponse)
async def simulate_stress_test(payload: StressTestRequest) -> StressTestResponse:
    """Runs deterministic real-world financial shock simulations across all compared offers."""
    return await run_stress_test(
        offers=payload.offers,
        params=payload.params,
        shocks=payload.shocks,
    )
