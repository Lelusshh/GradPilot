from typing import Literal, Optional
from pydantic import BaseModel, ConfigDict, Field


OfferCategory = Literal["private_us", "public_us", "international_eu", "international_cn", "custom"]
HousingMode = Literal["dorm", "shared", "family"]
ResilienceTier = Literal["Antifragile", "Resilient", "Moderate", "Strained", "Critical"]


class HiddenCostConfig(BaseModel):
    visa_fees_total: float = Field(default=0.0, ge=0)
    intl_health_insurance_annual: float = Field(default=0.0, ge=0)
    flights_annual: float = Field(default=0.0, ge=0)
    tuition_inflation_pct: float = Field(default=4.5, ge=0, le=15)
    currency_buffer_pct: float = Field(default=0.0, ge=0, le=20)


class UniversityOfferBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=160)
    short_name: str = Field(..., min_length=2, max_length=64)
    location: str = Field(default="United States", max_length=120)
    category: OfferCategory = "private_us"
    is_international: bool = False
    currency_code: str = "USD"

    annual_tuition: float = Field(..., ge=0)
    annual_fees: float = Field(default=1200.0, ge=0)
    annual_housing_dorm: float = Field(default=15000.0, ge=0)
    annual_housing_shared: float = Field(default=11000.0, ge=0)
    annual_housing_family: float = Field(default=3200.0, ge=0)
    annual_books_misc: float = Field(default=1400.0, ge=0)

    merit_scholarship: float = Field(default=0.0, ge=0)
    need_grant: float = Field(default=0.0, ge=0)
    work_study_award: float = Field(default=0.0, ge=0)

    subsidized_loan: float = Field(default=0.0, ge=0)
    unsubsidized_loan: float = Field(default=0.0, ge=0)
    parent_plus_loan: float = Field(default=0.0, ge=0)
    default_loan_apr: float = Field(default=6.5, ge=0, le=20)

    hidden_costs: HiddenCostConfig = Field(default_factory=HiddenCostConfig)
    salary_premium_multiplier: float = Field(default=1.0, ge=0.6, le=1.5)
    source: str = "manual"
    notes: str = ""


class UniversityOffer(UniversityOfferBase):
    model_config = ConfigDict(from_attributes=True)
    id: str


class StudentProfile(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str = "default-student"
    name: str = "Maya Chen"
    high_school: str = "Westview STEM Academy"
    graduation_year: int = 2026
    intended_major: str = "Computer Science"
    gpa: float = 3.92
    sai_efc: float = 11500.0
    family_annual_contribution: float = 9000.0
    external_scholarships_annual: float = 2500.0


class HiddenCostToggles(BaseModel):
    enabled: bool = True
    visa_fees: bool = True
    health_insurance: bool = True
    flights: bool = True
    tuition_inflation: bool = True
    currency_buffer: bool = True


class SimulationParams(BaseModel):
    major: str = "Computer Science"
    work_study_hours_per_week: float = Field(default=10.0, ge=0, le=20)
    work_study_hourly_wage: float = Field(default=17.0, ge=10, le=40)
    housing_mode: HousingMode = "dorm"
    family_annual_contribution: float = Field(default=9000.0, ge=0, le=120000)
    external_scholarships_annual: float = Field(default=2500.0, ge=0, le=80000)
    loan_apr: Optional[float] = Field(default=None, ge=0, le=20)
    repayment_term_years: int = Field(default=10, ge=5, le=25)
    hidden_costs: HiddenCostToggles = Field(default_factory=HiddenCostToggles)
    tuition_inflation_override_pct: Optional[float] = Field(default=None, ge=0, le=12)
    start_year: int = Field(default=2026, ge=2024, le=2035)
    extra_four_year_savings: float = Field(default=0.0, ge=0, le=200000)


class MilestoneBadge(BaseModel):
    year_index: int
    calendar_year: int
    label: str
    kind: Literal["graduation", "debt_free", "break_even", "net_worth", "warning"]
    detail: str


class TrajectoryPoint(BaseModel):
    year_index: int
    calendar_year: int
    phase: Literal["university", "post_grad"]
    label: str
    annual_tuition_and_living: float
    annual_hidden_costs: float
    annual_free_aid: float
    annual_work_income: float
    annual_gross_salary: float
    annual_net_income: float
    annual_living_expense: float
    annual_loan_payment: float
    annual_cashflow: float
    cumulative_debt: float
    cumulative_net_worth: float
    milestones: list[str] = Field(default_factory=list)


class SimulationResult(BaseModel):
    offer_id: str
    offer_name: str
    short_name: str
    category: OfferCategory
    is_international: bool
    major: str
    effective_loan_apr: float

    four_year_sticker_cost: float
    four_year_free_aid: float
    four_year_work_earnings: float
    four_year_family_and_ext_aid: float
    four_year_hidden_costs: float
    four_year_net_cost: float
    four_year_funding_gap: float

    total_debt_at_graduation: float
    accrued_in_school_interest: float
    total_interest_paid: float
    monthly_loan_payment: float

    expected_starting_salary: float
    year_10_salary: float
    debt_to_income_ratio: float
    monthly_payment_burden_pct: float

    break_even_year: Optional[int] = None
    break_even_calendar_year: Optional[int] = None
    debt_free_date: str
    debt_free_year_index: Optional[float] = None
    year_10_net_worth: float

    resilience_score: int = Field(..., ge=0, le=100)
    resilience_tier: ResilienceTier
    data_source: Literal["gradbuddy_api", "deterministic_model"]

    trajectory: list[TrajectoryPoint]
    milestones: list[MilestoneBadge]


class SimulateTrajectoryRequest(BaseModel):
    offer: UniversityOffer
    params: SimulationParams = Field(default_factory=SimulationParams)


class CompareOffersRequest(BaseModel):
    offers: list[UniversityOffer] = Field(..., min_length=1, max_length=15)
    params: SimulationParams = Field(default_factory=SimulationParams)


class CompareVerdict(BaseModel):
    lowest_debt_offer_id: str
    highest_year10_net_worth_offer_id: str
    highest_resilience_offer_id: str
    fastest_debt_free_offer_id: str
    headline: str


class CompareOffersResponse(BaseModel):
    results: list[SimulationResult]
    verdict: CompareVerdict


class ShockConfig(BaseModel):
    lose_merit_year_2: bool = False
    salary_drop_15: bool = False
    col_increase_10: bool = False
    fx_drop_12: bool = False


class StressTestRequest(BaseModel):
    offers: list[UniversityOffer] = Field(..., min_length=1, max_length=15)
    params: SimulationParams = Field(default_factory=SimulationParams)
    shocks: ShockConfig = Field(default_factory=ShockConfig)


class OfferStressReport(BaseModel):
    offer_id: str
    offer_name: str
    short_name: str
    category: OfferCategory
    is_international: bool

    baseline_resilience_score: int
    stressed_resilience_score: int
    resilience_delta: int
    stressed_tier: ResilienceTier

    baseline_debt_at_grad: float
    stressed_debt_at_grad: float
    extra_debt: float

    baseline_monthly_payment: float
    stressed_monthly_payment: float
    monthly_payment_delta: float

    baseline_year10_net_worth: float
    stressed_year10_net_worth: float
    net_worth_delta: float

    baseline_debt_free_date: str
    stressed_debt_free_date: str
    stressed_payment_burden_pct: float

    shock_impacts: list[str]
    survival_status: Literal["Safe", "Watch", "At Risk", "Critical"]
    baseline_trajectory: list[TrajectoryPoint]
    stressed_trajectory: list[TrajectoryPoint]


class StressTestResponse(BaseModel):
    active_shocks: list[str]
    reports: list[OfferStressReport]
    most_resilient_offer_id: str
    most_vulnerable_offer_id: str
    executive_summary: str


class XRayLineItem(BaseModel):
    label: str
    amount: float
    bucket: Literal["cost", "free_money", "work_study", "disguised_debt"]
    apr: Optional[float] = None
    note: str = ""


class TrapAlert(BaseModel):
    severity: Literal["critical", "warning", "info"]
    title: str
    detail: str


class XRayAnalysisResult(BaseModel):
    university_name: str
    location: str
    category: OfferCategory
    is_international: bool
    academic_year: str
    sticker_price: float
    free_money_total: float
    work_study_total: float
    disguised_debt_total: float
    reported_aid_total: float
    true_out_of_pocket: float
    disguised_debt_pct: float
    clarity_score: int = Field(..., ge=0, le=100)
    clarity_grade: Literal["A", "B", "C", "D", "F"]
    headline_alert: str
    trap_alerts: list[TrapAlert]
    line_items: list[XRayLineItem]
    recommended_offer: UniversityOfferBase
    parser_mode: Literal["gemini_vision", "deterministic_fallback"]


class SampleLetterSummary(BaseModel):
    id: str
    title: str
    subtitle: str
    university_name: str
    sticker_price: float
    headline_aid: float
    preview_lines: list[str]
    trap_teaser: str


class GapLever(BaseModel):
    id: str
    name: str
    category: Literal["scholarship", "income", "housing", "academic", "finance"]
    four_year_value: float
    effort_points: int = Field(..., ge=1, le=10)
    hours_per_week_equiv: float
    roi_per_effort: float
    description: str
    feasibility_note: str
    selected: bool = False


class GapCloserRequest(BaseModel):
    offer: UniversityOffer
    params: SimulationParams = Field(default_factory=SimulationParams)
    max_effort_budget: int = Field(default=12, ge=3, le=28)
    allow_housing_change: bool = True
    allow_credit_acceleration: bool = True
    allow_internships: bool = True
    excluded_lever_ids: list[str] = Field(default_factory=list)


class GapCloserResponse(BaseModel):
    offer_id: str
    offer_name: str
    target_four_year_gap: float
    total_gap_closed: float
    remaining_gap: float
    gap_coverage_pct: float
    total_effort_used: int
    max_effort_budget: int

    original_debt_at_grad: float
    optimized_debt_at_grad: float
    debt_reduction: float
    projected_interest_saved: float

    original_monthly_payment: float
    optimized_monthly_payment: float
    original_debt_free_date: str
    optimized_debt_free_date: str
    original_resilience_score: int
    optimized_resilience_score: int

    selected_levers: list[GapLever]
    available_levers: list[GapLever]
    optimization_summary: str
    knapsack_dp_states: int


class DemoProfileResponse(BaseModel):
    profile: StudentProfile
    offers: list[UniversityOffer]
    default_params: SimulationParams
    majors: list[str]
    gradbuddy_mode: Literal["gradbuddy_api", "deterministic_model"]
    gemini_mode: Literal["gemini_vision", "deterministic_fallback"]


class GradBuddyFixSuggestion(BaseModel):
    key: str = ""
    title: str
    body: str
    amount: Optional[str] = None


class GradBuddyPlanResult(BaseModel):
    available: bool
    engine: str = "highs-wasm"
    version: str = ""
    outcome_kind: str = "plan"
    title: str = ""
    lead: str = ""
    details: list[str] = Field(default_factory=list)
    fixes: list[GradBuddyFixSuggestion] = Field(default_factory=list)
    total_borrowed: float = 0.0
    total_cost: float = 0.0
    minimum_total_cost: float = 0.0
    savings_vs_minimum: float = 0.0
    share_url: Optional[str] = None
    share_note: Optional[str] = None
    matched_college_name: str = ""
    exact_ipeds_match: bool = False
    error: Optional[str] = None
