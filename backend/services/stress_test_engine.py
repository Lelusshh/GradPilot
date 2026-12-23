"""
GradPilot Stress-Test Mode & Financial Resilience Engine.

Applies real-world deterministic financial shocks across all compared university
offers simultaneously to quantify fragility vs antifragility.
"""

from __future__ import annotations

from models.schemas import (
    OfferStressReport,
    ShockConfig,
    SimulationParams,
    StressTestResponse,
    UniversityOffer,
)
from services.simulator_engine import simulate_offer


def _active_shock_labels(shocks: ShockConfig) -> list[str]:
    labels: list[str] = []
    if shocks.lose_merit_year_2:
        labels.append("Lose Merit Scholarship in Year 2")
    if shocks.salary_drop_15:
        labels.append("Starting Salary -15% Below Major Avg")
    if shocks.col_increase_10:
        labels.append("Cost of Living / Rent +10%")
    if shocks.fx_drop_12:
        labels.append("Currency Exchange Drop -12% (FX)")
    return labels


def _survival_status(score: int, payment_burden_pct: float) -> str:
    if score >= 68 and payment_burden_pct < 12.0:
        return "Safe"
    if score >= 50 and payment_burden_pct < 18.0:
        return "Watch"
    if score >= 32 and payment_burden_pct < 26.0:
        return "At Risk"
    return "Critical"


async def run_stress_test(
    offers: list[UniversityOffer],
    params: SimulationParams,
    shocks: ShockConfig,
) -> StressTestResponse:
    active_labels = _active_shock_labels(shocks)
    reports: list[OfferStressReport] = []

    for offer in offers:
        base = await simulate_offer(offer=offer, params=params, shocks=ShockConfig())
        stressed = await simulate_offer(offer=offer, params=params, shocks=shocks)

        extra_debt = round(stressed.total_debt_at_graduation - base.total_debt_at_graduation, 2)
        monthly_delta = round(stressed.monthly_loan_payment - base.monthly_loan_payment, 2)
        nw_delta = round(stressed.year_10_net_worth - base.year_10_net_worth, 2)
        res_delta = stressed.resilience_score - base.resilience_score

        impacts: list[str] = []
        if shocks.lose_merit_year_2:
            if offer.merit_scholarship > 0:
                impacts.append(
                    f"Losing ${offer.merit_scholarship:,.0f}/yr merit aid in Yrs 2–4 adds ~${offer.merit_scholarship * 3:,.0f} before interest."
                )
            else:
                impacts.append("Zero merit-renewal cliff exposure (no merit grant at risk).")
        if shocks.salary_drop_15:
            impacts.append(
                f"Starting salary drops to ${stressed.expected_starting_salary:,.0f}; loan burden rises to {stressed.monthly_payment_burden_pct:.1f}% of net pay."
            )
        if shocks.col_increase_10:
            impacts.append("10% rent & living inflation compresses both campus budget and post-grad cashflow.")
        if shocks.fx_drop_12:
            if offer.is_international:
                impacts.append(
                    f"12% {offer.currency_code}/USD depreciation inflates foreign tuition, housing, and insurance immediately."
                )
            else:
                impacts.append("Insulated from foreign currency shock (domestic USD billing).")

        if not impacts:
            impacts.append("Baseline flight plan active — toggle shocks above to stress-test durability.")

        status = _survival_status(
            stressed.resilience_score,
            stressed.monthly_payment_burden_pct,
        )

        reports.append(
            OfferStressReport(
                offer_id=offer.id,
                offer_name=offer.name,
                short_name=offer.short_name,
                category=offer.category,
                is_international=offer.is_international,
                baseline_resilience_score=base.resilience_score,
                stressed_resilience_score=stressed.resilience_score,
                resilience_delta=res_delta,
                stressed_tier=stressed.resilience_tier,
                baseline_debt_at_grad=base.total_debt_at_graduation,
                stressed_debt_at_grad=stressed.total_debt_at_graduation,
                extra_debt=extra_debt,
                baseline_monthly_payment=base.monthly_loan_payment,
                stressed_monthly_payment=stressed.monthly_loan_payment,
                monthly_payment_delta=monthly_delta,
                baseline_year10_net_worth=base.year_10_net_worth,
                stressed_year10_net_worth=stressed.year_10_net_worth,
                net_worth_delta=nw_delta,
                baseline_debt_free_date=base.debt_free_date,
                stressed_debt_free_date=stressed.debt_free_date,
                stressed_payment_burden_pct=stressed.monthly_payment_burden_pct,
                shock_impacts=impacts,
                survival_status=status,  # type: ignore[arg-type]
                baseline_trajectory=base.trajectory,
                stressed_trajectory=stressed.trajectory,
            )
        )

    most_resilient = max(reports, key=lambda r: r.stressed_resilience_score)
    most_vulnerable = min(reports, key=lambda r: r.stressed_resilience_score)

    if not active_labels:
        summary = (
            f"All {len(reports)} offers are at baseline. {most_resilient.short_name} currently holds the highest "
            f"Resilience Score ({most_resilient.stressed_resilience_score}/100)."
        )
    else:
        summary = (
            f"Under {len(active_labels)} active shock(s), {most_resilient.short_name} survives best "
            f"({most_resilient.stressed_resilience_score}/100, {most_resilient.survival_status}), while "
            f"{most_vulnerable.short_name} drops to {most_vulnerable.stressed_resilience_score}/100 "
            f"with +${most_vulnerable.extra_debt:,.0f} extra graduation debt."
        )

    return StressTestResponse(
        active_shocks=active_labels,
        reports=reports,
        most_resilient_offer_id=most_resilient.offer_id,
        most_vulnerable_offer_id=most_vulnerable.offer_id,
        executive_summary=summary,
    )
