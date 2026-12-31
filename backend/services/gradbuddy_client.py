"""
GradBuddy Plan API Integration Layer (`https://plan.gradbuddy.io`).

Integrates directly with the public, keyless GradBuddy Plan API:
- `GET /v1/majors?degree_type=bachelors` — national projected starting salaries by CIP code (cached 24h)
- `POST /v1/plan` — HiGHS-WASM optimal loan repayment plan + signed co-branded share link (`link.url`)

Automatically falls back to a transparent, calibrated deterministic financial benchmark model
when running offline or when `GRADBUDDY_ENABLED=false`.
"""

from __future__ import annotations

import logging
import re
import time
from dataclasses import dataclass
from typing import Literal, Optional

import httpx

from config import get_settings
from models.schemas import (
    GradBuddyFixSuggestion,
    GradBuddyPlanResult,
    SimulationParams,
    UniversityOffer,
)

logger = logging.getLogger("gradpilot.gradbuddy")

GRADBUDDY_HEADERS = {
    "User-Agent": "GradPilot/1.0 (CosmoHacks2026; +https://github.com/Lelusshh/GradPilot)",
    "Accept": "application/json",
    "Content-Type": "application/json",
}

# Mapping GradPilot majors to official 4-digit CIP codes supported by plan.gradbuddy.io
MAJOR_TO_CIP: dict[str, str] = {
    "Computer Science": "11.07",
    "Data Science & AI": "11.07",
    "Electrical & Mechanical Engineering": "14.19",
    "Finance & Economics": "45.06",
    "Nursing & Healthcare": "51.38",
    "Biology / Pre-Health": "26.01",
    "Psychology & Behavioral Science": "42.01",
    "Digital Media & Product Design": "50.04",
}

# Verified IPEDS unit_id + home state lookup for all 20 US catalog & demo universities
KNOWN_IPEDS_COLLEGES: list[tuple[str, int, str, str]] = [
    ("massachusetts institute of technology", 166683, "MA", "Massachusetts Institute of Technology"),
    ("mit", 166683, "MA", "Massachusetts Institute of Technology"),
    ("stanford", 243744, "CA", "Stanford University"),
    ("harvard", 166027, "MA", "Harvard University"),
    ("princeton", 186131, "NJ", "Princeton University"),
    ("yale", 130794, "CT", "Yale University"),
    ("california institute of technology", 110404, "CA", "California Institute of Technology"),
    ("caltech", 110404, "CA", "California Institute of Technology"),
    ("columbia university", 190150, "NY", "Columbia University in the City of New York"),
    ("columbia", 190150, "NY", "Columbia University in the City of New York"),
    ("university of pennsylvania", 215062, "PA", "University of Pennsylvania"),
    ("upenn", 215062, "PA", "University of Pennsylvania"),
    ("cornell", 190415, "NY", "Cornell University"),
    ("university of chicago", 144050, "IL", "University of Chicago"),
    ("uchicago", 144050, "IL", "University of Chicago"),
    ("carnegie mellon", 211440, "PA", "Carnegie Mellon University"),
    ("duke", 198419, "NC", "Duke University"),
    ("new york university", 193900, "NY", "New York University"),
    ("nyu", 193900, "NY", "New York University"),
    ("berkeley", 110635, "CA", "University of California-Berkeley"),
    ("los angeles", 110662, "CA", "University of California-Los Angeles"),
    ("ucla", 110662, "CA", "University of California-Los Angeles"),
    ("university of michigan", 170976, "MI", "University of Michigan-Ann Arbor"),
    ("umich", 170976, "MI", "University of Michigan-Ann Arbor"),
    ("georgia institute of technology", 139755, "GA", "Georgia Institute of Technology-Main Campus"),
    ("georgia tech", 139755, "GA", "Georgia Institute of Technology-Main Campus"),
    ("urbana-champaign", 145637, "IL", "University of Illinois Urbana-Champaign"),
    ("uiuc", 145637, "IL", "University of Illinois Urbana-Champaign"),
    ("texas at austin", 228778, "TX", "The University of Texas at Austin"),
    ("ut austin", 228778, "TX", "The University of Texas at Austin"),
    ("pacific state", 236948, "WA", "University of Washington-Seattle Campus"),
    ("washington", 236948, "WA", "University of Washington-Seattle Campus"),
    ("uwashington", 236948, "WA", "University of Washington-Seattle Campus"),
    ("apex", 164988, "MA", "Boston University"),
    ("boston", 164988, "MA", "Boston University"),
    ("vanguard", 215062, "PA", "University of Pennsylvania"),
]

# Default IPEDS reference college used when passing exact custom/international costs with fill_defaults=False
DEFAULT_PROXY_IPEDS = (164988, "MA", "Boston University")

HOUSING_MAP = {
    "dorm": "on_campus",
    "shared": "off_campus_not_with_family",
    "family": "off_campus_with_family",
}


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
    """Live client for the public keyless GradBuddy Plan API (`https://plan.gradbuddy.io`)."""

    def __init__(self) -> None:
        self.settings = get_settings()
        self._cip_salary_cache: dict[str, float] = {}
        self._cip_cache_timestamp: float = 0.0
        self._cache_ttl_seconds: float = 60 * 60 * 12  # 12 hours

    @property
    def is_live_configured(self) -> bool:
        return bool(self.settings.gradbuddy_enabled and self.settings.gradbuddy_api_base_url.strip())

    def get_supported_majors(self) -> list[str]:
        return list(MAJOR_BENCHMARKS.keys())

    def get_major_benchmark_sync(self, major: str) -> MajorFinancialBenchmark:
        return MAJOR_BENCHMARKS.get(major, MAJOR_BENCHMARKS["Computer Science"])

    async def _ensure_major_salary_cache(self) -> None:
        now = time.monotonic()
        if self._cip_salary_cache and (now - self._cip_cache_timestamp) < self._cache_ttl_seconds:
            return
        if not self.is_live_configured:
            return

        endpoint = f"{self.settings.gradbuddy_api_base_url.rstrip('/')}/v1/majors?degree_type=bachelors"
        try:
            async with httpx.AsyncClient(timeout=4.0) as client:
                res = await client.get(endpoint, headers=GRADBUDDY_HEADERS)
                res.raise_for_status()
                items = res.json()
                if isinstance(items, list):
                    fresh: dict[str, float] = {}
                    for item in items:
                        cip = str(item.get("cip_code", "")).strip()
                        pay_obj = item.get("pay") or {}
                        amt = pay_obj.get("amount")
                        if cip and isinstance(amt, (int, float)) and amt > 0:
                            fresh[cip] = float(amt)
                    if fresh:
                        self._cip_salary_cache = fresh
                        self._cip_cache_timestamp = now
        except Exception as exc:
            logger.debug("GradBuddy /v1/majors cache refresh skipped (%s); using deterministic fallback.", exc)

    async def get_major_benchmark(
        self,
        major: str,
        institution_name: str | None = None,
        is_international: bool = False,
    ) -> MajorFinancialBenchmark:
        """
        Fetches projected starting salary by CIP code from `GET https://plan.gradbuddy.io/v1/majors`
        (cached for 12h), cleanly falling back to calibrated deterministic benchmarks if offline.
        """
        fallback = self.get_major_benchmark_sync(major)
        if not self.is_live_configured:
            return fallback

        await self._ensure_major_salary_cache()
        cip = MAJOR_TO_CIP.get(major, "11.07")
        live_salary = self._cip_salary_cache.get(cip)
        if live_salary:
            return MajorFinancialBenchmark(
                major=major,
                starting_salary=live_salary,
                annual_growth_rate=fallback.annual_growth_rate,
                effective_tax_rate=fallback.effective_tax_rate,
                post_grad_base_living_cost=fallback.post_grad_base_living_cost,
                unemployment_buffer_risk=fallback.unemployment_buffer_risk,
                data_source="gradbuddy_api",
            )
        return fallback

    @staticmethod
    def _resolve_ipeds_college(offer: UniversityOffer) -> tuple[int, str, str, bool]:
        haystack = f"{offer.name} {offer.short_name}".lower()
        for token, unit_id, state, official_name in KNOWN_IPEDS_COLLEGES:
            if re.search(rf"\b{re.escape(token)}\b", haystack):
                return unit_id, state, official_name, True
        unit_id, state, official_name = DEFAULT_PROXY_IPEDS
        return unit_id, state, offer.name, False

    async def compute_live_plan(
        self,
        offer: UniversityOffer,
        params: SimulationParams,
    ) -> GradBuddyPlanResult:
        """
        Calls `POST https://plan.gradbuddy.io/v1/plan` with `fill_defaults: false` so GradBuddy's
        HiGHS-WASM solver optimizes the exact student budget and generates a signed `link.url`.
        """
        if not self.is_live_configured:
            return GradBuddyPlanResult(
                available=False,
                error="GradBuddy live API disabled via configuration.",
            )

        bench = await self.get_major_benchmark(
            major=params.major,
            institution_name=offer.name,
            is_international=offer.is_international,
        )
        unit_id, state, matched_name, exact_match = self._resolve_ipeds_college(offer)
        cip_code = MAJOR_TO_CIP.get(params.major, "11.07")

        housing_cost = (
            offer.annual_housing_shared
            if params.housing_mode == "shared"
            else offer.annual_housing_family
            if params.housing_mode == "family"
            else offer.annual_housing_dorm
        )
        extra_hidden_annual = 0.0
        if params.hidden_costs.enabled:
            if params.hidden_costs.health_insurance:
                extra_hidden_annual += offer.hidden_costs.intl_health_insurance_annual
            if params.hidden_costs.flights:
                extra_hidden_annual += offer.hidden_costs.flights_annual
            if params.hidden_costs.visa_fees:
                extra_hidden_annual += offer.hidden_costs.visa_fees_total / 4.0

        other_expenses = max(0.0, round(offer.annual_fees + offer.annual_books_misc + extra_hidden_annual, 2))
        work_income = round(params.work_study_hours_per_week * params.work_study_hourly_wage * 32.0, 2)
        effective_apr_dec = min(0.25, max(0.01, (params.loan_apr or offer.default_loan_apr) / 100.0))
        inflation_dec = (
            min(0.15, max(0.0, offer.hidden_costs.tuition_inflation_pct / 100.0))
            if (params.hidden_costs.enabled and params.hidden_costs.tuition_inflation)
            else 0.0
        )

        scholarships: list[dict] = []
        if offer.merit_scholarship > 0:
            scholarships.append(
                {"name": "Merit Scholarship", "amount": round(offer.merit_scholarship, 2), "is_recurring": True}
            )
        if offer.need_grant > 0:
            scholarships.append(
                {"name": "Need-Based Grant", "amount": round(offer.need_grant, 2), "is_recurring": True}
            )
        if params.external_scholarships_annual > 0:
            scholarships.append(
                {
                    "name": "External Scholarships",
                    "amount": round(params.external_scholarships_annual, 2),
                    "is_recurring": True,
                }
            )
        if params.extra_four_year_savings > 0:
            scholarships.append(
                {
                    "name": "GradPilot Gap-Closer Savings",
                    "amount": round(params.extra_four_year_savings / 4.0, 2),
                    "is_recurring": True,
                }
            )

        starting_income = round(bench.starting_salary * offer.salary_premium_multiplier, 2)

        payload = {
            "partner": self.settings.gradbuddy_partner[:40],
            "fill_defaults": False,
            "person": {
                "college": unit_id,
                "major": cip_code,
                "degree_type": "bachelors",
                "state": state,
                "housing": HOUSING_MAP.get(params.housing_mode, "on_campus"),
                "starting_income": starting_income,
                "graduation_time": 4,
                "tuition": round(offer.annual_tuition, 2),
                "room_and_board": round(housing_cost, 2),
                "other_expenses": other_expenses,
                "tuition_increase_rate": round(inflation_dec, 4),
                "scholarships": scholarships,
                "parent_contribution": round(params.family_annual_contribution, 2),
                "student_employment_contribution": work_income,
                "income_appreciation": round(bench.annual_growth_rate, 4),
                "max_dti": 0.2,
                "subsidized_loan_eligible": not offer.is_international,
                "show_federal_loans": not offer.is_international,
                "show_private_loans": True,
                "federal_repayment_plan": "standard",
                "federal_subsidized_rate": 0.0653,
                "federal_unsubsidized_rate": 0.0653,
                "loan_offers": [
                    {
                        "provider_name": "Education Lender",
                        "rate": round(effective_apr_dec, 4),
                        "term_years": max(5, min(25, params.repayment_term_years)),
                    }
                ],
                "preexisting_debt": [],
                "minimum_payment_only": False,
                "show_parent_plus": False,
                "parent_plus_rate": 0.0908,
            },
        }

        endpoint = f"{self.settings.gradbuddy_api_base_url.rstrip('/')}/v1/plan"
        try:
            async with httpx.AsyncClient(timeout=12.0) as client:
                res = await client.post(endpoint, json=payload, headers=GRADBUDDY_HEADERS)
                res.raise_for_status()
                data = res.json()

            explanation = data.get("explanation") or {}
            outcome = data.get("outcome") or {}
            result_obj = data.get("result") or {}
            min_obj = data.get("minimum") or {}
            link_obj = data.get("link") or {}

            total_borrowed = float(
                result_obj.get("total_borrowed")
                or (outcome.get("borrowed_if_funded") or {}).get("borrowed")
                or 0.0
            )
            total_cost = float(result_obj.get("total_cost") or 0.0)
            min_total_cost = float(min_obj.get("total_cost") or 0.0)
            savings_vs_min = max(0.0, round(min_total_cost - total_cost, 2)) if total_cost > 0 else 0.0

            fixes = [
                GradBuddyFixSuggestion(
                    key=str(f.get("key", "")),
                    title=str(f.get("title", "")),
                    body=str(f.get("body", "")),
                    amount=f.get("amount"),
                )
                for f in (explanation.get("fixes") or [])
                if isinstance(f, dict) and f.get("title")
            ]

            return GradBuddyPlanResult(
                available=True,
                engine=str(data.get("engine", "highs-wasm")),
                version=str(data.get("version", "")),
                outcome_kind=str(explanation.get("kind") or outcome.get("kind") or "plan"),
                title=str(explanation.get("title", "")),
                lead=str(explanation.get("lead", "")),
                details=[str(d) for d in (explanation.get("details") or [])[:3]],
                fixes=fixes[:3],
                total_borrowed=round(total_borrowed, 2),
                total_cost=round(total_cost, 2),
                minimum_total_cost=round(min_total_cost, 2),
                savings_vs_minimum=savings_vs_min,
                share_url=link_obj.get("url"),
                share_note=link_obj.get("note"),
                matched_college_name=matched_name,
                exact_ipeds_match=exact_match,
            )
        except Exception as exc:
            logger.warning("GradBuddy /v1/plan unavailable (%s); returning graceful offline state.", exc)
            return GradBuddyPlanResult(
                available=False,
                matched_college_name=matched_name,
                exact_ipeds_match=exact_match,
                error="GradBuddy live solver currently unreachable — local engine active.",
            )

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
