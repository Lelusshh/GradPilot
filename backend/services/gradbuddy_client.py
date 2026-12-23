"""
GradBuddy Plan API Integration Layer.

Provides an async adapter to query the GradBuddy Plan API for major-specific
salary trajectories, aid benchmarks, and loan parameters when GRADBUDDY_API_KEY
is configured. Automatically falls back to a transparent, mathematically sound
deterministic financial benchmark model when running offline or without keys.
"""

from __future__ import annotations

import logging
from dataclasses import dataclass
from typing import Literal

import httpx

from config import get_settings

logger = logging.getLogger("gradpilot.gradbuddy")


@dataclass(frozen=True)
class MajorFinancialBenchmark:
    major: str
    starting_salary: float
    annual_growth_rate: float
    effective_tax_rate: float
    post_grad_base_living_cost: float
    unemployment_buffer_risk: float
    data_source: Literal["gradbuddy_api", "deterministic_model"] = "deterministic_model"


# NACE / BLS-calibrated deterministic fallback benchmarks for 2026 graduates
MAJOR_BENCHMARKS: dict[str, MajorFinancialBenchmark] = {
    "Computer Science": MajorFinancialBenchmark(
        major="Computer Science",
        starting_salary=86000.0,
        annual_growth_rate=0.068,
        effective_tax_rate=0.23,
        post_grad_base_living_cost=34000.0,
        unemployment_buffer_risk=0.05,
    ),
    "Data Science & AI": MajorFinancialBenchmark(
        major="Data Science & AI",
        starting_salary=84000.0,
        annual_growth_rate=0.065,
        effective_tax_rate=0.23,
        post_grad_base_living_cost=34000.0,
        unemployment_buffer_risk=0.05,
    ),
    "Electrical & Mechanical Engineering": MajorFinancialBenchmark(
        major="Electrical & Mechanical Engineering",
        starting_salary=79000.0,
        annual_growth_rate=0.055,
        effective_tax_rate=0.22,
        post_grad_base_living_cost=31500.0,
        unemployment_buffer_risk=0.04,
    ),
    "Finance & Economics": MajorFinancialBenchmark(
        major="Finance & Economics",
        starting_salary=74000.0,
        annual_growth_rate=0.062,
        effective_tax_rate=0.22,
        post_grad_base_living_cost=33000.0,
        unemployment_buffer_risk=0.055,
    ),
    "Nursing & Healthcare": MajorFinancialBenchmark(
        major="Nursing & Healthcare",
        starting_salary=76000.0,
        annual_growth_rate=0.042,
        effective_tax_rate=0.21,
        post_grad_base_living_cost=30500.0,
        unemployment_buffer_risk=0.02,
    ),
    "Biology / Pre-Health": MajorFinancialBenchmark(
        major="Biology / Pre-Health",
        starting_salary=54000.0,
        annual_growth_rate=0.048,
        effective_tax_rate=0.19,
        post_grad_base_living_cost=28500.0,
        unemployment_buffer_risk=0.06,
    ),
    "Psychology & Behavioral Science": MajorFinancialBenchmark(
        major="Psychology & Behavioral Science",
        starting_salary=50000.0,
        annual_growth_rate=0.044,
        effective_tax_rate=0.18,
        post_grad_base_living_cost=28000.0,
        unemployment_buffer_risk=0.065,
    ),
    "Digital Media & Product Design": MajorFinancialBenchmark(
        major="Digital Media & Product Design",
        starting_salary=66000.0,
        annual_growth_rate=0.058,
        effective_tax_rate=0.21,
        post_grad_base_living_cost=31000.0,
        unemployment_buffer_risk=0.06,
    ),
}


class GradBuddyPlanClient:
    """Adapter for the GradBuddy Plan API with deterministic fallback."""

    def __init__(self) -> None:
        self.settings = get_settings()

    @property
    def is_live_configured(self) -> bool:
        return bool(self.settings.gradbuddy_api_key.strip())

    def get_supported_majors(self) -> list[str]:
        return list(MAJOR_BENCHMARKS.keys())

    def get_major_benchmark_sync(self, major: str) -> MajorFinancialBenchmark:
        return MAJOR_BENCHMARKS.get(major, MAJOR_BENCHMARKS["Computer Science"])

    async def get_major_benchmark(
        self,
        major: str,
        institution_name: str | None = None,
        is_international: bool = False,
    ) -> MajorFinancialBenchmark:
        """
        Attempts to fetch live salary & repayment benchmarks from GradBuddy Plan API.
        Cleanly falls back to deterministic calibrated benchmarks if unconfigured or unreachable.
        """
        fallback = self.get_major_benchmark_sync(major)

        if not self.is_live_configured:
            return fallback

        endpoint = f"{self.settings.gradbuddy_api_base_url.rstrip('/')}/plan/benchmarks"
        headers = {
            "Authorization": f"Bearer {self.settings.gradbuddy_api_key}",
            "Accept": "application/json",
        }
        payload = {
            "major": major,
            "institution": institution_name or "",
            "region": "EU" if is_international else "US",
        }

        try:
            async with httpx.AsyncClient(timeout=4.5) as client:
                response = await client.post(endpoint, json=payload, headers=headers)
                response.raise_for_status()
                data = response.json()

                return MajorFinancialBenchmark(
                    major=major,
                    starting_salary=float(data.get("starting_salary", fallback.starting_salary)),
                    annual_growth_rate=float(data.get("annual_growth_rate", fallback.annual_growth_rate)),
                    effective_tax_rate=float(data.get("effective_tax_rate", fallback.effective_tax_rate)),
                    post_grad_base_living_cost=float(
                        data.get("post_grad_base_living_cost", fallback.post_grad_base_living_cost)
                    ),
                    unemployment_buffer_risk=float(
                        data.get("unemployment_buffer_risk", fallback.unemployment_buffer_risk)
                    ),
                    data_source="gradbuddy_api",
                )
        except Exception as exc:
            logger.warning("GradBuddy Plan API unavailable (%s); using deterministic model.", exc)
            return fallback

    @staticmethod
    def compute_monthly_loan_payment(principal: float, annual_apr_pct: float, term_years: int) -> float:
        """Standard level-payment loan amortization formula."""
        if principal <= 0:
            return 0.0
        months = max(1, term_years * 12)
        monthly_rate = (annual_apr_pct / 100.0) / 12.0
        if monthly_rate <= 0:
            return principal / months
        factor = (1 + monthly_rate) ** months
        return principal * (monthly_rate * factor) / (factor - 1)


gradbuddy_client = GradBuddyPlanClient()
