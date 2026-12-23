"""
GradPilot Gap-Closer — 0/1 Knapsack Optimization Engine.

Solves a student's 4-year tuition/funding gap using exact Dynamic Programming
0/1 Knapsack optimization over actionable financial, academic, housing, and
career levers, subject to a student's weekly effort/bandwidth budget.
"""

from __future__ import annotations

from models.schemas import (
    GapCloserRequest,
    GapCloserResponse,
    GapLever,
    UniversityOffer,
)
from services.simulator_engine import simulate_offer


def _build_lever_catalog(offer: UniversityOffer, req: GapCloserRequest) -> list[GapLever]:
    """Generates offer-calibrated actionable funding & cost-reduction levers."""
    housing_delta_per_yr = max(2500.0, offer.annual_housing_dorm - offer.annual_housing_shared)
    ra_two_year_value = round(offer.annual_housing_dorm * 1.75, 0)  # 2 yrs housing + partial meal waiver
    one_semester_tuition = round(offer.annual_tuition * 0.48, 0)
    cc_summer_savings = round(min(14000.0, offer.annual_tuition * 0.22), 0)
    appeal_upside = round(max(4000.0, min(18000.0, offer.annual_tuition * 0.24)), 0)

    catalog: list[GapLever] = [
        GapLever(
            id="lever-aid-appeal",
            name="Competing-Offer Financial Aid Appeal",
            category="scholarship",
            four_year_value=appeal_upside,
            effort_points=2,
            hours_per_week_equiv=0.5,
            roi_per_effort=round(appeal_upside / 2.0, 0),
            description="Submit a structured peer-offer comparison appeal to Financial Aid before enrollment deposit.",
            feasibility_note="Highest ROI/hr action — takes ~6 hours total, yields 4-year recurring institutional grant bump.",
        ),
        GapLever(
            id="lever-local-scholarships",
            name="Targeted Local & STEM Scholarship Sprint",
            category="scholarship",
            four_year_value=9500.0,
            effort_points=3,
            hours_per_week_equiv=1.5,
            roi_per_effort=round(9500.0 / 3.0, 0),
            description="Apply to 15 high-win-rate regional, rotary, credit-union, and major-specific scholarships.",
            feasibility_note="Local awards have 5–10x higher win rates than national sweepstakes.",
        ),
        GapLever(
            id="lever-ra-housing",
            name="Resident Advisor (RA) Stipend — Years 3 & 4",
            category="housing",
            four_year_value=ra_two_year_value,
            effort_points=5,
            hours_per_week_equiv=5.0,
            roi_per_effort=round(ra_two_year_value / 5.0, 0),
            description="Serve as an upper-class Resident Advisor in Junior & Senior year to waive room & board.",
            feasibility_note="Eliminates housing bills while building leadership resume credentials.",
        ),
        GapLever(
            id="lever-shared-housing",
            name="Shared Off-Campus Co-op Housing (Yrs 2–4)",
            category="housing",
            four_year_value=round(housing_delta_per_yr * 3.0, 0),
            effort_points=2,
            hours_per_week_equiv=1.0,
            roi_per_effort=round((housing_delta_per_yr * 3.0) / 2.0, 0),
            description="Transition from campus dorm/meal plan to shared apartment & bulk cooking after Freshman year.",
            feasibility_note="Directly cuts 3 years of housing + meal-plan markup without hurting academics.",
        ),
        GapLever(
            id="lever-summer-internship",
            name="Paid Industry Summer Internships (Yrs 2 & 3)",
            category="income",
            four_year_value=16500.0,
            effort_points=4,
            hours_per_week_equiv=3.0,
            roi_per_effort=round(16500.0 / 4.0, 0),
            description="Dedicate net savings from two paid summer internships ($26–$35/hr) directly to tuition principal.",
            feasibility_note="Simultaneously reduces debt and boosts post-grad starting salary offer odds.",
        ),
        GapLever(
            id="lever-ap-clep",
            name="AP / Dual-Enrollment / CLEP 1-Semester Fast-Track",
            category="academic",
            four_year_value=one_semester_tuition,
            effort_points=4,
            hours_per_week_equiv=2.5,
            roi_per_effort=round(one_semester_tuition / 4.0, 0),
            description="Transfer 15+ gen-ed credits via AP/CLEP exams to graduate 1 semester early.",
            feasibility_note="Cuts a full semester of inflated Year-4 tuition AND starts full-time salary 5 months earlier.",
        ),
        GapLever(
            id="lever-cc-geneds",
            name="Summer Community College Gen-Ed Credits",
            category="academic",
            four_year_value=cc_summer_savings,
            effort_points=3,
            hours_per_week_equiv=2.0,
            roi_per_effort=round(cc_summer_savings / 3.0, 0),
            description="Complete 2–3 transferable humanities/math prerequisites at low-cost community college.",
            feasibility_note="Verify articulation agreement with registrar prior to enrollment.",
        ),
        GapLever(
            id="lever-ta-research",
            name="Paid Undergraduate TA / Lab Assistantship",
            category="income",
            four_year_value=8400.0,
            effort_points=3,
            hours_per_week_equiv=4.0,
            roi_per_effort=round(8400.0 / 3.0, 0),
            description="Work 6 hrs/week as a course TA or faculty research assistant across 6 semesters.",
            feasibility_note="Flexible campus hours aligned with your major coursework.",
        ),
        GapLever(
            id="lever-meal-textbook",
            name="Textbook Swap + Tier-2 Meal Plan Optimization",
            category="finance",
            four_year_value=4400.0,
            effort_points=1,
            hours_per_week_equiv=0.5,
            roi_per_effort=4400.0,
            description="Downgrade unlimited dining plan to flex-block + open-source/library textbook strategy.",
            feasibility_note="Zero-friction savings achievable in Week 1 of every semester.",
        ),
        GapLever(
            id="lever-plus-refi-swap",
            name="State Grant Stack + Low-APR Credit Union Swap",
            category="finance",
            four_year_value=5800.0,
            effort_points=2,
            hours_per_week_equiv=0.5,
            roi_per_effort=2900.0,
            description="Replace 9.08% Parent PLUS / origination fees with state supplemental grants & zero-fee lending.",
            feasibility_note="Eliminates upfront 4.2% origination drag and reduces compounding interest.",
        ),
    ]

    # Filter based on user constraints
    filtered: list[GapLever] = []
    excluded = set(req.excluded_lever_ids)
    for lever in catalog:
        if lever.id in excluded:
            continue
        if not req.allow_housing_change and lever.category == "housing":
            continue
        if not req.allow_credit_acceleration and lever.category == "academic":
            continue
        if not req.allow_internships and lever.id == "lever-summer-internship":
            continue
        # Don't double-count shared housing if user is already living in shared or with family
        if lever.id == "lever-shared-housing" and req.params.housing_mode in ("shared", "family"):
            continue
        filtered.append(lever)

    return filtered


def _solve_01_knapsack(
    levers: list[GapLever],
    capacity: int,
    target_gap: float,
) -> tuple[list[str], int]:
    """
    Exact 0/1 Knapsack Dynamic Programming solver.
    Maximizes funding gap closed (capped softly near target_gap + 15% buffer so we
    don't waste student effort over-optimizing once debt is eliminated), while
    preferring minimal effort on ties.
    """
    n = len(levers)
    cap = max(0, capacity)
    # dp[i][w] = (best_capped_value, raw_value, neg_effort_tiebreak)
    dp: list[list[tuple[float, float]]] = [[(0.0, 0.0) for _ in range(cap + 1)] for _ in range(n + 1)]
    take: list[list[bool]] = [[False for _ in range(cap + 1)] for _ in range(n + 1)]

    effective_ceiling = max(target_gap * 1.08, 12000.0) if target_gap > 0 else 15000.0
    states_evaluated = 0

    for i in range(1, n + 1):
        lever = levers[i - 1]
        weight = lever.effort_points
        val = lever.four_year_value

        for w in range(cap + 1):
            states_evaluated += 1
            best_score, best_raw = dp[i - 1][w]

            if weight <= w:
                prev_score, prev_raw = dp[i - 1][w - weight]
                cand_raw = prev_raw + val
                # Reward closing the gap heavily; small 0.15x credit beyond full gap closure
                if cand_raw <= effective_ceiling:
                    cand_score = cand_raw
                else:
                    cand_score = effective_ceiling + (cand_raw - effective_ceiling) * 0.12

                if cand_score > best_score + 1e-6:
                    best_score = cand_score
                    best_raw = cand_raw
                    take[i][w] = True

            dp[i][w] = (best_score, best_raw)

    # Pick minimum-effort capacity that achieves >= 99.5% of max optimal score
    max_score = max(dp[n][w][0] for w in range(cap + 1)) if cap >= 0 else 0.0
    chosen_w = cap
    for w in range(cap + 1):
        if dp[n][w][0] >= max_score * 0.995:
            chosen_w = w
            break

    # Reconstruct optimal set
    selected_ids: list[str] = []
    w = chosen_w
    for i in range(n, 0, -1):
        if take[i][w]:
            selected_ids.append(levers[i - 1].id)
            w -= levers[i - 1].effort_points

    selected_ids.reverse()
    return selected_ids, states_evaluated


async def solve_gap_closer(req: GapCloserRequest) -> GapCloserResponse:
    base_params = req.params.model_copy(update={"extra_four_year_savings": 0.0})
    baseline = await simulate_offer(offer=req.offer, params=base_params)

    target_gap = max(0.0, baseline.total_debt_at_graduation)
    catalog = _build_lever_catalog(req.offer, req)

    selected_ids, dp_states = _solve_01_knapsack(
        levers=catalog,
        capacity=req.max_effort_budget,
        target_gap=target_gap,
    )
    selected_set = set(selected_ids)

    annotated_catalog: list[GapLever] = []
    selected_levers: list[GapLever] = []
    for lever in catalog:
        is_sel = lever.id in selected_set
        copy_l = lever.model_copy(update={"selected": is_sel})
        annotated_catalog.append(copy_l)
        if is_sel:
            selected_levers.append(copy_l)

    selected_levers.sort(key=lambda x: x.roi_per_effort, reverse=True)
    annotated_catalog.sort(key=lambda x: (not x.selected, -x.roi_per_effort))

    total_gap_closed = round(sum(l.four_year_value for l in selected_levers), 2)
    total_effort_used = sum(l.effort_points for l in selected_levers)

    optimized_params = req.params.model_copy(update={"extra_four_year_savings": total_gap_closed})
    optimized = await simulate_offer(offer=req.offer, params=optimized_params)

    debt_reduction = round(max(0.0, baseline.total_debt_at_graduation - optimized.total_debt_at_graduation), 2)
    interest_saved = round(max(0.0, baseline.total_interest_paid - optimized.total_interest_paid), 2)
    remaining_gap = round(max(0.0, optimized.total_debt_at_graduation), 2)
    coverage_pct = (
        100.0
        if target_gap <= 1.0
        else round(min(100.0, (debt_reduction / target_gap) * 100.0), 1)
    )

    if target_gap <= 1.0:
        summary = (
            f"{req.offer.short_name} is already debt-free at baseline! "
            f"Optional levers can build an extra +${total_gap_closed:,.0f} graduation cash cushion."
        )
    else:
        summary = (
            f"0/1 Knapsack DP selected {len(selected_levers)} optimal levers ({total_effort_used}/{req.max_effort_budget} effort pts), "
            f"cutting graduation debt by ${debt_reduction:,.0f} ({coverage_pct:.0f}% closed) and saving "
            f"${interest_saved:,.0f} in lifetime loan interest."
        )

    return GapCloserResponse(
        offer_id=req.offer.id,
        offer_name=req.offer.name,
        target_four_year_gap=round(target_gap, 2),
        total_gap_closed=total_gap_closed,
        remaining_gap=remaining_gap,
        gap_coverage_pct=coverage_pct,
        total_effort_used=total_effort_used,
        max_effort_budget=req.max_effort_budget,
        original_debt_at_grad=baseline.total_debt_at_graduation,
        optimized_debt_at_grad=optimized.total_debt_at_graduation,
        debt_reduction=debt_reduction,
        projected_interest_saved=interest_saved,
        original_monthly_payment=baseline.monthly_loan_payment,
        optimized_monthly_payment=optimized.monthly_loan_payment,
        original_debt_free_date=baseline.debt_free_date,
        optimized_debt_free_date=optimized.debt_free_date,
        original_resilience_score=baseline.resilience_score,
        optimized_resilience_score=optimized.resilience_score,
        selected_levers=selected_levers,
        available_levers=annotated_catalog,
        optimization_summary=summary,
        knapsack_dp_states=dp_states,
    )
