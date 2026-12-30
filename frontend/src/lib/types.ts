export type OfferCategory = "private_us" | "public_us" | "international_eu" | "international_cn" | "custom";
export type HousingMode = "dorm" | "shared" | "family";
export type ResilienceTier = "Antifragile" | "Resilient" | "Moderate" | "Strained" | "Critical";
export type WorkspaceTab = "simulator" | "compare" | "xray" | "stress-test" | "gap-closer";

export interface HiddenCostConfig {
  visa_fees_total: number;
  intl_health_insurance_annual: number;
  flights_annual: number;
  tuition_inflation_pct: number;
  currency_buffer_pct: number;
}

export interface UniversityOfferBase {
  name: string;
  short_name: string;
  location: string;
  category: OfferCategory;
  is_international: boolean;
  currency_code: string;
  annual_tuition: number;
  annual_fees: number;
  annual_housing_dorm: number;
  annual_housing_shared: number;
  annual_housing_family: number;
  annual_books_misc: number;
  merit_scholarship: number;
  need_grant: number;
  work_study_award: number;
  subsidized_loan: number;
  unsubsidized_loan: number;
  parent_plus_loan: number;
  default_loan_apr: number;
  hidden_costs: HiddenCostConfig;
  salary_premium_multiplier: number;
  source: string;
  notes: string;
}

export interface UniversityOffer extends UniversityOfferBase {
  id: string;
}

export interface StudentProfile {
  id: string;
  name: string;
  high_school: string;
  graduation_year: number;
  intended_major: string;
  gpa: number;
  sai_efc: number;
  family_annual_contribution: number;
  external_scholarships_annual: number;
}

export interface HiddenCostToggles {
  enabled: boolean;
  visa_fees: boolean;
  health_insurance: boolean;
  flights: boolean;
  tuition_inflation: boolean;
  currency_buffer: boolean;
}

export interface SimulationParams {
  major: string;
  work_study_hours_per_week: number;
  work_study_hourly_wage: number;
  housing_mode: HousingMode;
  family_annual_contribution: number;
  external_scholarships_annual: number;
  loan_apr: number | null;
  repayment_term_years: number;
  hidden_costs: HiddenCostToggles;
  tuition_inflation_override_pct?: number | null;
  start_year: number;
  extra_four_year_savings: number;
}

export interface MilestoneBadge {
  year_index: number;
  calendar_year: number;
  label: string;
  kind: "graduation" | "debt_free" | "break_even" | "net_worth" | "warning";
  detail: string;
}

export interface TrajectoryPoint {
  year_index: number;
  calendar_year: number;
  phase: "university" | "post_grad";
  label: string;
  annual_tuition_and_living: number;
  annual_hidden_costs: number;
  annual_free_aid: number;
  annual_work_income: number;
  annual_gross_salary: number;
  annual_net_income: number;
  annual_living_expense: number;
  annual_loan_payment: number;
  annual_cashflow: number;
  cumulative_debt: number;
  cumulative_net_worth: number;
  milestones: string[];
}

export interface SimulationResult {
  offer_id: string;
  offer_name: string;
  short_name: string;
  category: OfferCategory;
  is_international: boolean;
  major: string;
  effective_loan_apr: number;
  four_year_sticker_cost: number;
  four_year_free_aid: number;
  four_year_work_earnings: number;
  four_year_family_and_ext_aid: number;
  four_year_hidden_costs: number;
  four_year_net_cost: number;
  four_year_funding_gap: number;
  total_debt_at_graduation: number;
  accrued_in_school_interest: number;
  total_interest_paid: number;
  monthly_loan_payment: number;
  expected_starting_salary: number;
  year_10_salary: number;
  debt_to_income_ratio: number;
  monthly_payment_burden_pct: number;
  break_even_year: number | null;
  break_even_calendar_year: number | null;
  debt_free_date: string;
  debt_free_year_index: number | null;
  year_10_net_worth: number;
  resilience_score: number;
  resilience_tier: ResilienceTier;
  data_source: "gradbuddy_api" | "deterministic_model";
  trajectory: TrajectoryPoint[];
  milestones: MilestoneBadge[];
}

export interface CompareVerdict {
  lowest_debt_offer_id: string;
  highest_year10_net_worth_offer_id: string;
  highest_resilience_offer_id: string;
  fastest_debt_free_offer_id: string;
  headline: string;
}

export interface CompareOffersResponse {
  results: SimulationResult[];
  verdict: CompareVerdict;
}

export interface ShockConfig {
  lose_merit_year_2: boolean;
  salary_drop_15: boolean;
  col_increase_10: boolean;
  fx_drop_12: boolean;
}

export interface OfferStressReport {
  offer_id: string;
  offer_name: string;
  short_name: string;
  category: OfferCategory;
  is_international: boolean;
  baseline_resilience_score: number;
  stressed_resilience_score: number;
  resilience_delta: number;
  stressed_tier: ResilienceTier;
  baseline_debt_at_grad: number;
  stressed_debt_at_grad: number;
  extra_debt: number;
  baseline_monthly_payment: number;
  stressed_monthly_payment: number;
  monthly_payment_delta: number;
  baseline_year10_net_worth: number;
  stressed_year10_net_worth: number;
  net_worth_delta: number;
  baseline_debt_free_date: string;
  stressed_debt_free_date: string;
  stressed_payment_burden_pct: number;
  shock_impacts: string[];
  survival_status: "Safe" | "Watch" | "At Risk" | "Critical";
  baseline_trajectory: TrajectoryPoint[];
  stressed_trajectory: TrajectoryPoint[];
}

export interface StressTestResponse {
  active_shocks: string[];
  reports: OfferStressReport[];
  most_resilient_offer_id: string;
  most_vulnerable_offer_id: string;
  executive_summary: string;
}

export interface XRayLineItem {
  label: string;
  amount: number;
  bucket: "cost" | "free_money" | "work_study" | "disguised_debt";
  apr?: number | null;
  note: string;
}

export interface TrapAlert {
  severity: "critical" | "warning" | "info";
  title: string;
  detail: string;
}

export interface XRayAnalysisResult {
  university_name: string;
  location: string;
  category: OfferCategory;
  is_international: boolean;
  academic_year: string;
  sticker_price: number;
  free_money_total: number;
  work_study_total: number;
  disguised_debt_total: number;
  reported_aid_total: number;
  true_out_of_pocket: number;
  disguised_debt_pct: number;
  clarity_score: number;
  clarity_grade: "A" | "B" | "C" | "D" | "F";
  headline_alert: string;
  trap_alerts: TrapAlert[];
  line_items: XRayLineItem[];
  recommended_offer: UniversityOfferBase;
  parser_mode: "gemini_vision" | "deterministic_fallback";
}

export interface SampleLetterSummary {
  id: string;
  title: string;
  subtitle: string;
  university_name: string;
  sticker_price: number;
  headline_aid: number;
  preview_lines: string[];
  trap_teaser: string;
}

export interface GapLever {
  id: string;
  name: string;
  category: "scholarship" | "income" | "housing" | "academic" | "finance";
  four_year_value: number;
  effort_points: number;
  hours_per_week_equiv: number;
  roi_per_effort: number;
  description: string;
  feasibility_note: string;
  selected: boolean;
}

export interface GapCloserResponse {
  offer_id: string;
  offer_name: string;
  target_four_year_gap: number;
  total_gap_closed: number;
  remaining_gap: number;
  gap_coverage_pct: number;
  total_effort_used: number;
  max_effort_budget: number;
  original_debt_at_grad: number;
  optimized_debt_at_grad: number;
  debt_reduction: number;
  projected_interest_saved: number;
  original_monthly_payment: number;
  optimized_monthly_payment: number;
  original_debt_free_date: string;
  optimized_debt_free_date: string;
  original_resilience_score: number;
  optimized_resilience_score: number;
  selected_levers: GapLever[];
  available_levers: GapLever[];
  optimization_summary: string;
  knapsack_dp_states: number;
}

export interface DemoProfileResponse {
  profile: StudentProfile;
  offers: UniversityOffer[];
  default_params: SimulationParams;
  majors: string[];
  gradbuddy_mode: "gradbuddy_api" | "deterministic_model";
  gemini_mode: "gemini_vision" | "deterministic_fallback";
}

export interface GradBuddyFixSuggestion {
  key: string;
  title: string;
  body: string;
  amount?: string | null;
}

export interface GradBuddyPlanResult {
  available: boolean;
  engine: string;
  version: string;
  outcome_kind: string;
  title: string;
  lead: string;
  details: string[];
  fixes: GradBuddyFixSuggestion[];
  total_borrowed: number;
  total_cost: number;
  minimum_total_cost: number;
  savings_vs_minimum: number;
  share_url?: string | null;
  share_note?: string | null;
  matched_college_name: string;
  exact_ipeds_match: boolean;
  error?: string | null;
}
