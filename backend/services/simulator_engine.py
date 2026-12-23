"""
GradPilot 10-Year Financial Flight Simulator Engine.

Models 4 years of university (tuition inflation, housing modes, work-study earnings,
free aid, hidden international costs, in-school unsubsidized loan interest accrual)
and 6 years post-graduation (career salary growth, taxes, living costs, monthly
amortized loan repayment, cashflow, and net worth compounding).
"""

from __future__ import annotations

import calendar
import math
from typing import Optional

from models.schemas import (
    CompareOffersResponse,
    CompareVerdict,
    MilestoneBadge,
    ResilienceTier,
    ShockConfig,
    SimulationParams,
    SimulationResult,
    TrajectoryPoint,
    UniversityOffer,
)
from services.gradbuddy_client import MajorFinancialBenchmark, gradbuddy_client


ACADEMIC_WORK_WEEKS = 32
HYSA_SAVINGS_RETURN = 0.04


def _housing_cost_for_mode(offer: UniversityOffer, housing_mode: str) -> float:
    if housing_mode == "shared":
        return offer.annual_housing_shared
    if housing_mode == "family":
        return offer.annual_housing_family
    return offer.annual_housing_dorm


def _format_debt_free_date(start_year: int, months_after_grad: Optional[int]) -> tuple[str, Optional[float]]:
    if months_after_grad is None:
        return "25+ Yrs", None
    if months_after_grad <= 0:
        return f"May {start_year + 4} (Debt-Free)", 4.0

    # Graduation is May of (start_year + 4)
    grad_year = start_year + 4
    grad_month = 5  # May
    total_months = (grad_year * 12 + (grad_month - 1)) + months_after_grad
    target_year = total_months // 12
    target_month = (total_months % 12) + 1
    month_abbr = calendar.month_abbr[target_month]
    year_index = round(4.0 + (months_after_grad / 12.0), 1)
    return f"{month_abbr} {target_year}", year_index


def _compute_resilience_score(
    debt_to_income_ratio: float,
    monthly_payment_burden_pct: float,
    year_10_net_worth: float,
    debt_free_year_index: Optional[float],
    min_post_grad_cashflow: float,
) -> tuple[int, ResilienceTier]:
    """
    Deterministic 0-100 Financial Resilience Score combining:
    - Debt-to-Income Ratio at graduation (35 pts)
    - Monthly Loan Burden % of Take-Home Pay (30 pts)
    - Year-10 Net Worth Cushion (20 pts)
    - Debt-Free Horizon & Cashflow Solvency (15 pts)
    """
    # 1. DTI component (0% -> 35, 100% -> 14, >=180% -> 0)
    dti_score = max(0.0, 35.0 * (1.0 - min(debt_to_income_ratio, 180.0) / 180.0))

    # 2. Monthly payment burden % of net pay (0% -> 30, 10% -> 21, 20% -> 10, >=32% -> 0)
    burden_score = max(0.0, 30.0 * (1.0 - min(monthly_payment_burden_pct, 32.0) / 32.0))

    # 3. Year-10 net worth cushion (-50k -> 0, 0 -> 7, +120k -> 20)
    nw_clamped = max(-50000.0, min(140000.0, year_10_net_worth))
    nw_score = ((nw_clamped + 50000.0) / 190000.0) * 20.0

    # 4. Payoff speed & cashflow buffer (15 pts)
    if debt_free_year_index is None:
        speed_score = 0.0
    elif debt_free_year_index <= 4.0:
        speed_score = 10.0
    elif debt_free_year_index <= 14.0:
        speed_score = max(0.0, 10.0 * (1.0 - (debt_free_year_index - 4.0) / 12.0))
    else:
        speed_score = 1.0

    cashflow_score = 5.0 if min_post_grad_cashflow >= 6000 else (
        3.0 if min_post_grad_cashflow >= 0 else 0.0
    )

    total = int(round(max(0.0, min(100.0, dti_score + burden_score + nw_score + speed_score + cashflow_score))))

    if total >= 82:
        tier: ResilienceTier = "Antifragile"
    elif total >= 68:
        tier = "Resilient"
    elif total >= 52:
        tier = "Moderate"
    elif total >= 35:
        tier = "Strained"
    else:
        tier = "Critical"

    return total, tier


def simulate_offer_sync(
    offer: UniversityOffer,
    params: SimulationParams,
    benchmark: Optional[MajorFinancialBenchmark] = None,
    shocks: Optional[ShockConfig] = None,
) -> SimulationResult:
    """Pure synchronous 10-year deterministic financial simulation."""
    bench = benchmark or gradbuddy_client.get_major_benchmark_sync(params.major)
    shock = shocks or ShockConfig()

    effective_apr = params.loan_apr if params.loan_apr is not None else offer.default_loan_apr
    inflation_pct = (
        params.tuition_inflation_override_pct
        if params.tuition_inflation_override_pct is not None
        else offer.hidden_costs.tuition_inflation_pct
    )

    hc_enabled = params.hidden_costs.enabled
    use_inflation = hc_enabled and params.hidden_costs.tuition_inflation
    use_visa = hc_enabled and params.hidden_costs.visa_fees
    use_health = hc_enabled and params.hidden_costs.health_insurance
    use_flights = hc_enabled and params.hidden_costs.flights
    use_fx_buf = hc_enabled and params.hidden_costs.currency_buffer

    col_mult = 1.10 if shock.col_increase_10 else 1.0
    fx_shock_mult = 1.12 if (shock.fx_drop_12 and offer.is_international) else 1.0
    salary_shock_mult = 0.85 if shock.salary_drop_15 else 1.0

    extra_annual_savings = params.extra_four_year_savings / 4.0

    four_year_sticker = 0.0
    four_year_free_aid = 0.0
    four_year_work = 0.0
    four_year_family_ext = 0.0
    four_year_hidden = 0.0
    four_year_funding_gap = 0.0

    cumulative_principal = 0.0
    accrued_in_school_interest = 0.0
    cash_savings = 0.0

    trajectory: list[TrajectoryPoint] = []
    milestones: list[MilestoneBadge] = []

    uni_labels = ["Yr 1 (Freshman)", "Yr 2 (Sophomore)", "Yr 3 (Junior)", "Yr 4 (Senior)"]

    # ---------------- YEARS 1-4: UNIVERSITY PHASE ----------------
    for yr in range(1, 5):
        cal_year = params.start_year + (yr - 1)
        infl_factor = (1.0 + (inflation_pct / 100.0)) ** (yr - 1) if use_inflation else 1.0

        base_tuition_fees = (offer.annual_tuition + offer.annual_fees) * fx_shock_mult
        tuition_fees_inflated = base_tuition_fees * infl_factor
        inflation_delta = max(0.0, tuition_fees_inflated - base_tuition_fees)

        housing_base = _housing_cost_for_mode(offer, params.housing_mode) * col_mult * fx_shock_mult
        books_misc = offer.annual_books_misc * col_mult * fx_shock_mult

        core_annual_cost = base_tuition_fees + housing_base + books_misc

        # Hidden costs breakdown for this year
        visa_yr = 0.0
        if use_visa and offer.hidden_costs.visa_fees_total > 0:
            if yr == 1:
                visa_yr = offer.hidden_costs.visa_fees_total * 0.7
            elif yr == 3:
                visa_yr = offer.hidden_costs.visa_fees_total * 0.3

        health_yr = (offer.hidden_costs.intl_health_insurance_annual * fx_shock_mult) if use_health else 0.0
        flights_yr = offer.hidden_costs.flights_annual if use_flights else 0.0
        fx_buffer_yr = (
            (tuition_fees_inflated + housing_base + books_misc) * (offer.hidden_costs.currency_buffer_pct / 100.0)
            if (use_fx_buf and offer.is_international)
            else 0.0
        )

        annual_hidden = inflation_delta + visa_yr + health_yr + flights_yr + fx_buffer_yr
        total_year_cost = core_annual_cost + annual_hidden

        # Aid (Check Year 2+ merit scholarship shock)
        merit_this_year = 0.0 if (shock.lose_merit_year_2 and yr >= 2) else offer.merit_scholarship
        free_aid_this_year = merit_this_year + offer.need_grant

        # Work-study / part-time student earnings
        annual_work = params.work_study_hours_per_week * params.work_study_hourly_wage * ACADEMIC_WORK_WEEKS

        # Family + external scholarships + any Gap-Closer savings
        family_ext_this_year = (
            params.family_annual_contribution + params.external_scholarships_annual + extra_annual_savings
        )

        # Funding gap that must be borrowed
        raw_gap = total_year_cost - free_aid_this_year - annual_work - family_ext_this_year
        if raw_gap > 0:
            borrowed_this_year = raw_gap
            surplus_this_year = 0.0
        else:
            borrowed_this_year = 0.0
            surplus_this_year = abs(raw_gap)

        # In-school interest accrues on unsubsidized share of borrowed funds
        subsidized_cap = offer.subsidized_loan if not offer.is_international else 0.0
        unsub_borrowed = max(0.0, borrowed_this_year - subsidized_cap)
        years_remaining_in_school = 4 - yr + 0.5  # mid-year disbursement average
        accrued_this_tranche = unsub_borrowed * (effective_apr / 100.0) * years_remaining_in_school
        # Track running interest incrementally per year for smooth chart progression
        cumulative_principal += borrowed_this_year
        annual_in_school_interest_increment = (
            max(0.0, cumulative_principal - (subsidized_cap * yr)) * (effective_apr / 100.0) * 0.72
        )
        accrued_in_school_interest += annual_in_school_interest_increment

        cash_savings = cash_savings * (1.0 + HYSA_SAVINGS_RETURN) + surplus_this_year
        current_debt = cumulative_principal + accrued_in_school_interest
        net_worth = cash_savings - current_debt

        four_year_sticker += core_annual_cost
        four_year_hidden += annual_hidden
        four_year_free_aid += free_aid_this_year
        four_year_work += annual_work
        four_year_family_ext += family_ext_this_year
        four_year_funding_gap += max(0.0, total_year_cost - free_aid_this_year - annual_work - params.family_annual_contribution - params.external_scholarships_annual)

        yr_milestones: list[str] = []
        if yr == 4:
            yr_milestones.append("Graduation")
            milestones.append(
                MilestoneBadge(
                    year_index=4,
                    calendar_year=cal_year,
                    label="Graduation",
                    kind="graduation",
                    detail=f"Class of {cal_year} • Debt at grad: ${current_debt:,.0f}",
                )
            )
            if current_debt <= 1.0:
                yr_milestones.append("Debt-Free Date")
                milestones.append(
                    MilestoneBadge(
                        year_index=4,
                        calendar_year=cal_year,
                        label="Debt-Free Date",
                        kind="debt_free",
                        detail="Graduated completely debt-free!",
                    )
                )

        trajectory.append(
            TrajectoryPoint(
                year_index=yr,
                calendar_year=cal_year,
                phase="university",
                label=uni_labels[yr - 1],
                annual_tuition_and_living=round(core_annual_cost, 2),
                annual_hidden_costs=round(annual_hidden, 2),
                annual_free_aid=round(free_aid_this_year, 2),
                annual_work_income=round(annual_work, 2),
                annual_gross_salary=0.0,
                annual_net_income=round(annual_work, 2),
                annual_living_expense=round(housing_base + books_misc, 2),
                annual_loan_payment=0.0,
                annual_cashflow=round(surplus_this_year - borrowed_this_year, 2),
                cumulative_debt=round(current_debt, 2),
                cumulative_net_worth=round(net_worth, 2),
                milestones=yr_milestones,
            )
        )

    total_debt_at_grad = cumulative_principal + accrued_in_school_interest
    monthly_payment = gradbuddy_client.compute_monthly_loan_payment(
        principal=total_debt_at_grad,
        annual_apr_pct=effective_apr,
        term_years=params.repayment_term_years,
    )

    # Exact total payoff months & lifetime interest under amortization schedule
    monthly_rate = (effective_apr / 100.0) / 12.0
    total_months_scheduled = params.repayment_term_years * 12
    total_interest_paid = accrued_in_school_interest
    if total_debt_at_grad > 1.0:
        total_interest_paid += max(0.0, (monthly_payment * total_months_scheduled) - total_debt_at_grad)

    # ---------------- YEARS 5-10: POST-GRADUATION PHASE ----------------
    starting_salary = bench.starting_salary * offer.salary_premium_multiplier * salary_shock_mult
    remaining_debt = total_debt_at_grad
    months_to_payoff: Optional[int] = 0 if total_debt_at_grad <= 1.0 else None

    break_even_year: Optional[int] = None
    break_even_cal_year: Optional[int] = None
    hit_50k = False
    hit_100k = False
    hit_debt_free_badge = total_debt_at_grad <= 1.0

    four_year_net_cost = max(0.0, (four_year_sticker + four_year_hidden) - four_year_free_aid)
    cumulative_post_grad_surplus = 0.0
    min_post_grad_cashflow = math.inf
    year_10_salary = starting_salary

    # Compute Year-5 monthly net take-home for payment burden ratio
    yr5_net_monthly = (starting_salary * (1.0 - bench.effective_tax_rate)) / 12.0
    monthly_payment_burden_pct = (monthly_payment / yr5_net_monthly * 100.0) if yr5_net_monthly > 0 else 0.0

    for yr in range(5, 11):
        cal_year = params.start_year + (yr - 1)
        post_idx = yr - 5  # 0..5

        gross_salary = starting_salary * ((1.0 + bench.annual_growth_rate) ** post_idx)
        year_10_salary = gross_salary
        net_income = gross_salary * (1.0 - bench.effective_tax_rate)
        living_expense = bench.post_grad_base_living_cost * ((1.028) ** post_idx) * col_mult

        # Simulate 12 monthly payments on loan
        annual_loan_paid = 0.0
        for m in range(1, 13):
            if remaining_debt > 0.01:
                interest_m = remaining_debt * monthly_rate
                payment_m = min(monthly_payment, remaining_debt + interest_m)
                principal_m = payment_m - interest_m
                remaining_debt = max(0.0, remaining_debt - principal_m)
                annual_loan_paid += payment_m
                if remaining_debt <= 0.01 and months_to_payoff is None:
                    months_to_payoff = (post_idx * 12) + m

        annual_cashflow = net_income - living_expense - annual_loan_paid
        min_post_grad_cashflow = min(min_post_grad_cashflow, annual_cashflow)
        cumulative_post_grad_surplus += max(0.0, annual_cashflow)

        if cash_savings >= 0:
            cash_savings = cash_savings * (1.0 + HYSA_SAVINGS_RETURN) + annual_cashflow
        else:
            cash_savings = cash_savings + annual_cashflow

        net_worth = cash_savings - remaining_debt

        yr_milestones = []

        # Debt-Free Date inside 10-year window
        if not hit_debt_free_badge and remaining_debt <= 0.01:
            hit_debt_free_badge = True
            yr_milestones.append("Debt-Free Date")
            milestones.append(
                MilestoneBadge(
                    year_index=yr,
                    calendar_year=cal_year,
                    label="Debt-Free Date",
                    kind="debt_free",
                    detail=f"Final student loan balance retired in {cal_year}",
                )
            )

        # Break-Even Point: when net worth is positive AND cumulative post-grad savings exceed 4-year out-of-pocket net cost (or net worth flips >= 0 after debt)
        if break_even_year is None:
            if total_debt_at_grad > 5000.0:
                if net_worth >= 0.0:
                    break_even_year = yr
                    break_even_cal_year = cal_year
            else:
                if cumulative_post_grad_surplus >= max(15000.0, four_year_net_cost * 0.55):
                    break_even_year = yr
                    break_even_cal_year = cal_year

            if break_even_year == yr:
                yr_milestones.append("Break-Even Point")
                milestones.append(
                    MilestoneBadge(
                        year_index=yr,
                        calendar_year=cal_year,
                        label="Break-Even Point",
                        kind="break_even",
                        detail=f"Net career wealth crosses zero/payback in Year {yr} ({cal_year})",
                    )
                )

        if not hit_50k and net_worth >= 50000.0:
            hit_50k = True
            yr_milestones.append("+$50k Net Worth")
            milestones.append(
                MilestoneBadge(
                    year_index=yr,
                    calendar_year=cal_year,
                    label="+$50k Net Worth",
                    kind="net_worth",
                    detail=f"Net worth crosses +$50,000 (${net_worth:,.0f})",
                )
            )

        if not hit_100k and net_worth >= 100000.0:
            hit_100k = True
            yr_milestones.append("+$100k Net Worth")
            milestones.append(
                MilestoneBadge(
                    year_index=yr,
                    calendar_year=cal_year,
                    label="+$100k Net Worth",
                    kind="net_worth",
                    detail=f"Net worth surpasses +$100,000 (${net_worth:,.0f})",
                )
            )

        trajectory.append(
            TrajectoryPoint(
                year_index=yr,
                calendar_year=cal_year,
                phase="post_grad",
                label=f"Yr {yr} (+{post_idx + 1} Post-Grad)",
                annual_tuition_and_living=0.0,
                annual_hidden_costs=0.0,
                annual_free_aid=0.0,
                annual_work_income=0.0,
                annual_gross_salary=round(gross_salary, 2),
                annual_net_income=round(net_income, 2),
                annual_living_expense=round(living_expense, 2),
                annual_loan_payment=round(annual_loan_paid, 2),
                annual_cashflow=round(annual_cashflow, 2),
                cumulative_debt=round(remaining_debt, 2),
                cumulative_net_worth=round(net_worth, 2),
                milestones=yr_milestones,
            )
        )

    # If loan wasn't paid off within 6 post-grad years, compute exact scheduled payoff month
    if months_to_payoff is None and total_debt_at_grad > 1.0:
        months_to_payoff = total_months_scheduled

    debt_free_date, debt_free_year_index = _format_debt_free_date(params.start_year, months_to_payoff)

    dti_ratio = (total_debt_at_grad / starting_salary * 100.0) if starting_salary > 0 else 0.0
    year_10_net_worth = trajectory[-1].cumulative_net_worth if trajectory else 0.0

    resilience_score, resilience_tier = _compute_resilience_score(
        debt_to_income_ratio=dti_ratio,
        monthly_payment_burden_pct=monthly_payment_burden_pct,
        year_10_net_worth=year_10_net_worth,
        debt_free_year_index=debt_free_year_index,
        min_post_grad_cashflow=0.0 if min_post_grad_cashflow == math.inf else min_post_grad_cashflow,
    )

    return SimulationResult(
        offer_id=offer.id,
        offer_name=offer.name,
        short_name=offer.short_name,
        category=offer.category,
        is_international=offer.is_international,
        major=params.major,
        effective_loan_apr=round(effective_apr, 2),
        four_year_sticker_cost=round(four_year_sticker, 2),
        four_year_free_aid=round(four_year_free_aid, 2),
        four_year_work_earnings=round(four_year_work, 2),
        four_year_family_and_ext_aid=round(four_year_family_ext, 2),
        four_year_hidden_costs=round(four_year_hidden, 2),
        four_year_net_cost=round(four_year_net_cost, 2),
        four_year_funding_gap=round(four_year_funding_gap, 2),
        total_debt_at_graduation=round(total_debt_at_grad, 2),
        accrued_in_school_interest=round(accrued_in_school_interest, 2),
        total_interest_paid=round(total_interest_paid, 2),
        monthly_loan_payment=round(monthly_payment, 2),
        expected_starting_salary=round(starting_salary, 2),
        year_10_salary=round(year_10_salary, 2),
        debt_to_income_ratio=round(dti_ratio, 1),
        monthly_payment_burden_pct=round(monthly_payment_burden_pct, 1),
        break_even_year=break_even_year,
        break_even_calendar_year=break_even_cal_year,
        debt_free_date=debt_free_date,
        debt_free_year_index=debt_free_year_index,
        year_10_net_worth=round(year_10_net_worth, 2),
        resilience_score=resilience_score,
        resilience_tier=resilience_tier,
        data_source=bench.data_source,
        trajectory=trajectory,
        milestones=milestones,
    )


async def simulate_offer(
    offer: UniversityOffer,
    params: SimulationParams,
    shocks: Optional[ShockConfig] = None,
) -> SimulationResult:
    benchmark = await gradbuddy_client.get_major_benchmark(
        major=params.major,
        institution_name=offer.name,
        is_international=offer.is_international,
    )
    return simulate_offer_sync(offer=offer, params=params, benchmark=benchmark, shocks=shocks)


async def compare_offers(
    offers: list[UniversityOffer],
    params: SimulationParams,
) -> CompareOffersResponse:
    results = [await simulate_offer(offer=o, params=params) for o in offers]

    lowest_debt = min(results, key=lambda r: r.total_debt_at_graduation)
    highest_nw = max(results, key=lambda r: r.year_10_net_worth)
    highest_res = max(results, key=lambda r: r.resilience_score)
    fastest_df = min(
        results,
        key=lambda r: r.debt_free_year_index if r.debt_free_year_index is not None else 999.0,
    )

    spread = highest_nw.year_10_net_worth - min(r.year_10_net_worth for r in results)
    headline = (
        f"{highest_nw.short_name} leads Year-10 net worth by ${spread:,.0f} over the lowest option "
        f"(Resilience Score {highest_res.resilience_score}/100 for {highest_res.short_name})."
    )

    return CompareOffersResponse(
        results=results,
        verdict=CompareVerdict(
            lowest_debt_offer_id=lowest_debt.offer_id,
            highest_year10_net_worth_offer_id=highest_nw.offer_id,
            highest_resilience_offer_id=highest_res.offer_id,
            fastest_debt_free_offer_id=fastest_df.offer_id,
            headline=headline,
        ),
    )
