/**
 * Instant 60fps deterministic financial engine mirror in TypeScript.
 * Mirrors backend/services/simulator_engine.py so live slider interactions feel
 * zero-latency while backend FastAPI endpoints power SQLite persistence,
 * Stress-Test reports, Award Letter X-Ray, and 0/1 Knapsack optimization.
 */

import type {
  DemoProfileResponse,
  MilestoneBadge,
  ResilienceTier,
  ShockConfig,
  SimulationParams,
  SimulationResult,
  TrajectoryPoint,
  UniversityOffer,
} from "./types";

interface Benchmark {
  starting_salary: number;
  annual_growth_rate: number;
  effective_tax_rate: number;
  post_grad_base_living_cost: number;
}

export const LOCAL_MAJOR_BENCHMARKS: Record<string, Benchmark> = {
  "Computer Science": {
    starting_salary: 86000,
    annual_growth_rate: 0.068,
    effective_tax_rate: 0.23,
    post_grad_base_living_cost: 34000,
  },
  "Data Science & AI": {
    starting_salary: 84000,
    annual_growth_rate: 0.065,
    effective_tax_rate: 0.23,
    post_grad_base_living_cost: 34000,
  },
  "Electrical & Mechanical Engineering": {
    starting_salary: 79000,
    annual_growth_rate: 0.055,
    effective_tax_rate: 0.22,
    post_grad_base_living_cost: 31500,
  },
  "Finance & Economics": {
    starting_salary: 74000,
    annual_growth_rate: 0.062,
    effective_tax_rate: 0.22,
    post_grad_base_living_cost: 33000,
  },
  "Nursing & Healthcare": {
    starting_salary: 76000,
    annual_growth_rate: 0.042,
    effective_tax_rate: 0.21,
    post_grad_base_living_cost: 30500,
  },
  "Biology / Pre-Health": {
    starting_salary: 54000,
    annual_growth_rate: 0.048,
    effective_tax_rate: 0.19,
    post_grad_base_living_cost: 28500,
  },
  "Psychology & Behavioral Science": {
    starting_salary: 50000,
    annual_growth_rate: 0.044,
    effective_tax_rate: 0.18,
    post_grad_base_living_cost: 28000,
  },
  "Digital Media & Product Design": {
    starting_salary: 66000,
    annual_growth_rate: 0.058,
    effective_tax_rate: 0.21,
    post_grad_base_living_cost: 31000,
  },
};

export const FALLBACK_DEMO_DATA: DemoProfileResponse = {
  profile: {
    id: "default-student",
    name: "Maya Chen",
    high_school: "Westview STEM Academy",
    graduation_year: 2026,
    intended_major: "Computer Science",
    gpa: 3.92,
    sai_efc: 11500,
    family_annual_contribution: 9000,
    external_scholarships_annual: 2500,
  },
  default_params: {
    major: "Computer Science",
    work_study_hours_per_week: 10,
    work_study_hourly_wage: 17,
    housing_mode: "dorm",
    family_annual_contribution: 9000,
    external_scholarships_annual: 2500,
    loan_apr: null,
    repayment_term_years: 10,
    hidden_costs: {
      enabled: true,
      visa_fees: true,
      health_insurance: true,
      flights: true,
      tuition_inflation: true,
      currency_buffer: true,
    },
    start_year: 2026,
    extra_four_year_savings: 0,
  },
  majors: Object.keys(LOCAL_MAJOR_BENCHMARKS),
  gradbuddy_mode: "deterministic_model",
  gemini_mode: "deterministic_fallback",
  offers: [
    {
      id: "offer-apex-private",
      name: "Apex University (Private US)",
      short_name: "Apex Private",
      location: "Boston, MA",
      category: "private_us",
      is_international: false,
      currency_code: "USD",
      annual_tuition: 64800,
      annual_fees: 2200,
      annual_housing_dorm: 19400,
      annual_housing_shared: 13800,
      annual_housing_family: 4200,
      annual_books_misc: 1600,
      merit_scholarship: 32000,
      need_grant: 8500,
      work_study_award: 3500,
      subsidized_loan: 3500,
      unsubsidized_loan: 2000,
      parent_plus_loan: 16500,
      default_loan_apr: 7.6,
      hidden_costs: {
        visa_fees_total: 0,
        intl_health_insurance_annual: 0,
        flights_annual: 900,
        tuition_inflation_pct: 4.5,
        currency_buffer_pct: 0,
      },
      salary_premium_multiplier: 1.08,
      source: "demo",
      notes: "Prestigious private US research university with $62.5k headline aid that disguises $22k/yr in loans.",
    },
    {
      id: "offer-pacific-state",
      name: "Pacific State University (Public In-State)",
      short_name: "Pacific State",
      location: "Seattle, WA",
      category: "public_us",
      is_international: false,
      currency_code: "USD",
      annual_tuition: 15400,
      annual_fees: 1600,
      annual_housing_dorm: 14800,
      annual_housing_shared: 10200,
      annual_housing_family: 3000,
      annual_books_misc: 1400,
      merit_scholarship: 4800,
      need_grant: 2200,
      work_study_award: 3000,
      subsidized_loan: 3500,
      unsubsidized_loan: 2000,
      parent_plus_loan: 0,
      default_loan_apr: 5.5,
      hidden_costs: {
        visa_fees_total: 0,
        intl_health_insurance_annual: 0,
        flights_annual: 0,
        tuition_inflation_pct: 3.8,
        currency_buffer_pct: 0,
      },
      salary_premium_multiplier: 1.0,
      source: "demo",
      notes: "Flagship in-state public university with moderate sticker price and strong tech employer pipeline.",
    },
    {
      id: "offer-delft-euro",
      name: "Delft Technical University (EU International)",
      short_name: "Delft Tech EU",
      location: "Delft, Netherlands",
      category: "international_eu",
      is_international: true,
      currency_code: "EUR",
      annual_tuition: 10400,
      annual_fees: 900,
      annual_housing_dorm: 12400,
      annual_housing_shared: 9600,
      annual_housing_family: 6500,
      annual_books_misc: 1200,
      merit_scholarship: 3000,
      need_grant: 0,
      work_study_award: 0,
      subsidized_loan: 0,
      unsubsidized_loan: 6000,
      parent_plus_loan: 0,
      default_loan_apr: 6.2,
      hidden_costs: {
        visa_fees_total: 1450,
        intl_health_insurance_annual: 1850,
        flights_annual: 2600,
        tuition_inflation_pct: 4.5,
        currency_buffer_pct: 5.0,
      },
      salary_premium_multiplier: 0.95,
      source: "demo",
      notes: "Top European engineering university with low tuition, but hidden visa, EU insurance, flights, and EUR/USD FX risk.",
    },
  ],
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const ACADEMIC_WORK_WEEKS = 32;
const HYSA_RETURN = 0.04;

function computeMonthlyPayment(principal: number, aprPct: number, termYears: number): number {
  if (principal <= 0) return 0;
  const months = Math.max(1, termYears * 12);
  const r = aprPct / 100 / 12;
  if (r <= 0) return principal / months;
  const f = Math.pow(1 + r, months);
  return (principal * (r * f)) / (f - 1);
}

function formatDebtFreeDate(startYear: number, monthsAfterGrad: number | null): { date: string; yearIndex: number | null } {
  if (monthsAfterGrad === null) return { date: "25+ Yrs", yearIndex: null };
  if (monthsAfterGrad <= 0) return { date: `May ${startYear + 4} (Debt-Free)`, yearIndex: 4.0 };
  const gradYear = startYear + 4;
  const totalMonths = gradYear * 12 + 4 + monthsAfterGrad; // May = index 4
  const targetYear = Math.floor(totalMonths / 12);
  const targetMonth = totalMonths % 12;
  return {
    date: `${MONTHS[targetMonth]} ${targetYear}`,
    yearIndex: Math.round((4 + monthsAfterGrad / 12) * 10) / 10,
  };
}

function computeResilience(
  dti: number,
  burdenPct: number,
  yr10NetWorth: number,
  debtFreeIdx: number | null,
  minCashflow: number
): { score: number; tier: ResilienceTier } {
  const dtiScore = Math.max(0, 35 * (1 - Math.min(dti, 180) / 180));
  const burdenScore = Math.max(0, 30 * (1 - Math.min(burdenPct, 32) / 32));
  const nwClamped = Math.max(-50000, Math.min(140000, yr10NetWorth));
  const nwScore = ((nwClamped + 50000) / 190000) * 20;

  let speedScore = 0;
  if (debtFreeIdx === null) speedScore = 0;
  else if (debtFreeIdx <= 4) speedScore = 10;
  else if (debtFreeIdx <= 14) speedScore = Math.max(0, 10 * (1 - (debtFreeIdx - 4) / 12));
  else speedScore = 1;

  const cashScore = minCashflow >= 6000 ? 5 : minCashflow >= 0 ? 3 : 0;
  const score = Math.round(Math.max(0, Math.min(100, dtiScore + burdenScore + nwScore + speedScore + cashScore)));

  let tier: ResilienceTier = "Critical";
  if (score >= 82) tier = "Antifragile";
  else if (score >= 68) tier = "Resilient";
  else if (score >= 52) tier = "Moderate";
  else if (score >= 35) tier = "Strained";

  return { score, tier };
}

export function simulateOfferLocally(
  offer: UniversityOffer,
  params: SimulationParams,
  shocks?: ShockConfig
): SimulationResult {
  const bench = LOCAL_MAJOR_BENCHMARKS[params.major] ?? LOCAL_MAJOR_BENCHMARKS["Computer Science"];
  const shock: ShockConfig = shocks ?? {
    lose_merit_year_2: false,
    salary_drop_15: false,
    col_increase_10: false,
    fx_drop_12: false,
  };

  const effectiveApr = params.loan_apr !== null ? params.loan_apr : offer.default_loan_apr;
  const inflationPct =
    params.tuition_inflation_override_pct != null
      ? params.tuition_inflation_override_pct
      : offer.hidden_costs.tuition_inflation_pct;

  const hc = params.hidden_costs;
  const useInflation = hc.enabled && hc.tuition_inflation;
  const useVisa = hc.enabled && hc.visa_fees;
  const useHealth = hc.enabled && hc.health_insurance;
  const useFlights = hc.enabled && hc.flights;
  const useFxBuf = hc.enabled && hc.currency_buffer;

  const colMult = shock.col_increase_10 ? 1.1 : 1.0;
  const fxShockMult = shock.fx_drop_12 && offer.is_international ? 1.12 : 1.0;
  const salaryShockMult = shock.salary_drop_15 ? 0.85 : 1.0;
  const extraAnnualSavings = (params.extra_four_year_savings || 0) / 4;

  let fourYearSticker = 0;
  let fourYearFreeAid = 0;
  let fourYearWork = 0;
  let fourYearFamilyExt = 0;
  let fourYearHidden = 0;
  let fourYearFundingGap = 0;

  let cumulativePrincipal = 0;
  let accruedInSchoolInterest = 0;
  let cashSavings = 0;

  const trajectory: TrajectoryPoint[] = [];
  const milestones: MilestoneBadge[] = [];
  const uniLabels = ["Yr 1 (Freshman)", "Yr 2 (Sophomore)", "Yr 3 (Junior)", "Yr 4 (Senior)"];

  for (let yr = 1; yr <= 4; yr++) {
    const calYear = params.start_year + (yr - 1);
    const inflFactor = useInflation ? Math.pow(1 + inflationPct / 100, yr - 1) : 1;

    const baseTuitionFees = (offer.annual_tuition + offer.annual_fees) * fxShockMult;
    const tuitionFeesInflated = baseTuitionFees * inflFactor;
    const inflationDelta = Math.max(0, tuitionFeesInflated - baseTuitionFees);

    const housingRaw =
      params.housing_mode === "shared"
        ? offer.annual_housing_shared
        : params.housing_mode === "family"
        ? offer.annual_housing_family
        : offer.annual_housing_dorm;

    const housingBase = housingRaw * colMult * fxShockMult;
    const booksMisc = offer.annual_books_misc * colMult * fxShockMult;
    const coreAnnualCost = baseTuitionFees + housingBase + booksMisc;

    let visaYr = 0;
    if (useVisa && offer.hidden_costs.visa_fees_total > 0) {
      if (yr === 1) visaYr = offer.hidden_costs.visa_fees_total * 0.7;
      else if (yr === 3) visaYr = offer.hidden_costs.visa_fees_total * 0.3;
    }

    const healthYr = useHealth ? offer.hidden_costs.intl_health_insurance_annual * fxShockMult : 0;
    const flightsYr = useFlights ? offer.hidden_costs.flights_annual : 0;
    const fxBufYr =
      useFxBuf && offer.is_international
        ? (tuitionFeesInflated + housingBase + booksMisc) * (offer.hidden_costs.currency_buffer_pct / 100)
        : 0;

    const annualHidden = inflationDelta + visaYr + healthYr + flightsYr + fxBufYr;
    const totalYearCost = coreAnnualCost + annualHidden;

    const meritThisYr = shock.lose_merit_year_2 && yr >= 2 ? 0 : offer.merit_scholarship;
    const freeAidThisYr = meritThisYr + offer.need_grant;
    const annualWork = params.work_study_hours_per_week * params.work_study_hourly_wage * ACADEMIC_WORK_WEEKS;
    const familyExtThisYr =
      params.family_annual_contribution + params.external_scholarships_annual + extraAnnualSavings;

    const rawGap = totalYearCost - freeAidThisYr - annualWork - familyExtThisYr;
    const borrowed = rawGap > 0 ? rawGap : 0;
    const surplus = rawGap < 0 ? Math.abs(rawGap) : 0;

    const subCap = offer.is_international ? 0 : offer.subsidized_loan;
    cumulativePrincipal += borrowed;
    const annualInSchoolInt = Math.max(0, cumulativePrincipal - subCap * yr) * (effectiveApr / 100) * 0.72;
    accruedInSchoolInterest += annualInSchoolInt;

    cashSavings = cashSavings * (1 + HYSA_RETURN) + surplus;
    const currentDebt = cumulativePrincipal + accruedInSchoolInterest;
    const netWorth = cashSavings - currentDebt;

    fourYearSticker += coreAnnualCost;
    fourYearHidden += annualHidden;
    fourYearFreeAid += freeAidThisYr;
    fourYearWork += annualWork;
    fourYearFamilyExt += familyExtThisYr;
    fourYearFundingGap += Math.max(
      0,
      totalYearCost - freeAidThisYr - annualWork - params.family_annual_contribution - params.external_scholarships_annual
    );

    const yrMilestones: string[] = [];
    if (yr === 4) {
      yrMilestones.push("Graduation");
      milestones.push({
        year_index: 4,
        calendar_year: calYear,
        label: "Graduation",
        kind: "graduation",
        detail: `Class of ${calYear} • Debt at grad: $${Math.round(currentDebt).toLocaleString()}`,
      });
      if (currentDebt <= 1) {
        yrMilestones.push("Debt-Free Date");
        milestones.push({
          year_index: 4,
          calendar_year: calYear,
          label: "Debt-Free Date",
          kind: "debt_free",
          detail: "Graduated completely debt-free!",
        });
      }
    }

    trajectory.push({
      year_index: yr,
      calendar_year: calYear,
      phase: "university",
      label: uniLabels[yr - 1],
      annual_tuition_and_living: Math.round(coreAnnualCost),
      annual_hidden_costs: Math.round(annualHidden),
      annual_free_aid: Math.round(freeAidThisYr),
      annual_work_income: Math.round(annualWork),
      annual_gross_salary: 0,
      annual_net_income: Math.round(annualWork),
      annual_living_expense: Math.round(housingBase + booksMisc),
      annual_loan_payment: 0,
      annual_cashflow: Math.round(surplus - borrowed),
      cumulative_debt: Math.round(currentDebt),
      cumulative_net_worth: Math.round(netWorth),
      milestones: yrMilestones,
    });
  }

  const totalDebtAtGrad = cumulativePrincipal + accruedInSchoolInterest;
  const monthlyPayment = computeMonthlyPayment(totalDebtAtGrad, effectiveApr, params.repayment_term_years);
  const monthlyRate = effectiveApr / 100 / 12;
  const scheduledMonths = params.repayment_term_years * 12;
  let totalInterestPaid = accruedInSchoolInterest;
  if (totalDebtAtGrad > 1) {
    totalInterestPaid += Math.max(0, monthlyPayment * scheduledMonths - totalDebtAtGrad);
  }

  const startingSalary = bench.starting_salary * offer.salary_premium_multiplier * salaryShockMult;
  let remainingDebt = totalDebtAtGrad;
  let monthsToPayoff: number | null = totalDebtAtGrad <= 1 ? 0 : null;
  let breakEvenYear: number | null = null;
  let breakEvenCalYear: number | null = null;
  let hit50k = false;
  let hit100k = false;
  let hitDebtFreeBadge = totalDebtAtGrad <= 1;

  const fourYearNetCost = Math.max(0, fourYearSticker + fourYearHidden - fourYearFreeAid);
  let cumPostGradSurplus = 0;
  let minPostGradCashflow = Number.POSITIVE_INFINITY;
  let year10Salary = startingSalary;

  const yr5NetMonthly = (startingSalary * (1 - bench.effective_tax_rate)) / 12;
  const monthlyBurdenPct = yr5NetMonthly > 0 ? (monthlyPayment / yr5NetMonthly) * 100 : 0;

  for (let yr = 5; yr <= 10; yr++) {
    const calYear = params.start_year + (yr - 1);
    const postIdx = yr - 5;

    const grossSalary = startingSalary * Math.pow(1 + bench.annual_growth_rate, postIdx);
    year10Salary = grossSalary;
    const netIncome = grossSalary * (1 - bench.effective_tax_rate);
    const livingExpense = bench.post_grad_base_living_cost * Math.pow(1.028, postIdx) * colMult;

    let annualLoanPaid = 0;
    for (let m = 1; m <= 12; m++) {
      if (remainingDebt > 0.01) {
        const interestM = remainingDebt * monthlyRate;
        const payM = Math.min(monthlyPayment, remainingDebt + interestM);
        remainingDebt = Math.max(0, remainingDebt - (payM - interestM));
        annualLoanPaid += payM;
        if (remainingDebt <= 0.01 && monthsToPayoff === null) {
          monthsToPayoff = postIdx * 12 + m;
        }
      }
    }

    const annualCashflow = netIncome - livingExpense - annualLoanPaid;
    minPostGradCashflow = Math.min(minPostGradCashflow, annualCashflow);
    cumPostGradSurplus += Math.max(0, annualCashflow);

    cashSavings = cashSavings >= 0 ? cashSavings * (1 + HYSA_RETURN) + annualCashflow : cashSavings + annualCashflow;
    const netWorth = cashSavings - remainingDebt;

    const yrMilestones: string[] = [];
    if (!hitDebtFreeBadge && remainingDebt <= 0.01) {
      hitDebtFreeBadge = true;
      yrMilestones.push("Debt-Free Date");
      milestones.push({
        year_index: yr,
        calendar_year: calYear,
        label: "Debt-Free Date",
        kind: "debt_free",
        detail: `Final student loan balance retired in ${calYear}`,
      });
    }

    if (breakEvenYear === null) {
      const crossed =
        totalDebtAtGrad > 5000
          ? netWorth >= 0
          : cumPostGradSurplus >= Math.max(15000, fourYearNetCost * 0.55);
      if (crossed) {
        breakEvenYear = yr;
        breakEvenCalYear = calYear;
        yrMilestones.push("Break-Even Point");
        milestones.push({
          year_index: yr,
          calendar_year: calYear,
          label: "Break-Even Point",
          kind: "break_even",
          detail: `Net career wealth crosses zero/payback in Year ${yr} (${calYear})`,
        });
      }
    }

    if (!hit50k && netWorth >= 50000) {
      hit50k = true;
      yrMilestones.push("+$50k Net Worth");
      milestones.push({
        year_index: yr,
        calendar_year: calYear,
        label: "+$50k Net Worth",
        kind: "net_worth",
        detail: `Net worth crosses +$50,000 ($${Math.round(netWorth).toLocaleString()})`,
      });
    }

    if (!hit100k && netWorth >= 100000) {
      hit100k = true;
      yrMilestones.push("+$100k Net Worth");
      milestones.push({
        year_index: yr,
        calendar_year: calYear,
        label: "+$100k Net Worth",
        kind: "net_worth",
        detail: `Net worth surpasses +$100,000 ($${Math.round(netWorth).toLocaleString()})`,
      });
    }

    trajectory.push({
      year_index: yr,
      calendar_year: calYear,
      phase: "post_grad",
      label: `Yr ${yr} (+${postIdx + 1} Post-Grad)`,
      annual_tuition_and_living: 0,
      annual_hidden_costs: 0,
      annual_free_aid: 0,
      annual_work_income: 0,
      annual_gross_salary: Math.round(grossSalary),
      annual_net_income: Math.round(netIncome),
      annual_living_expense: Math.round(livingExpense),
      annual_loan_payment: Math.round(annualLoanPaid),
      annual_cashflow: Math.round(annualCashflow),
      cumulative_debt: Math.round(remainingDebt),
      cumulative_net_worth: Math.round(netWorth),
      milestones: yrMilestones,
    });
  }

  if (monthsToPayoff === null && totalDebtAtGrad > 1) {
    monthsToPayoff = scheduledMonths;
  }
  const { date: debtFreeDate, yearIndex: debtFreeYearIndex } = formatDebtFreeDate(params.start_year, monthsToPayoff);
  const dtiRatio = startingSalary > 0 ? (totalDebtAtGrad / startingSalary) * 100 : 0;
  const year10NetWorth = trajectory[trajectory.length - 1]?.cumulative_net_worth ?? 0;

  const { score, tier } = computeResilience(
    dtiRatio,
    monthlyBurdenPct,
    year10NetWorth,
    debtFreeYearIndex,
    minPostGradCashflow === Number.POSITIVE_INFINITY ? 0 : minPostGradCashflow
  );

  return {
    offer_id: offer.id,
    offer_name: offer.name,
    short_name: offer.short_name,
    category: offer.category,
    is_international: offer.is_international,
    major: params.major,
    effective_loan_apr: Math.round(effectiveApr * 100) / 100,
    four_year_sticker_cost: Math.round(fourYearSticker),
    four_year_free_aid: Math.round(fourYearFreeAid),
    four_year_work_earnings: Math.round(fourYearWork),
    four_year_family_and_ext_aid: Math.round(fourYearFamilyExt),
    four_year_hidden_costs: Math.round(fourYearHidden),
    four_year_net_cost: Math.round(fourYearNetCost),
    four_year_funding_gap: Math.round(fourYearFundingGap),
    total_debt_at_graduation: Math.round(totalDebtAtGrad),
    accrued_in_school_interest: Math.round(accruedInSchoolInterest),
    total_interest_paid: Math.round(totalInterestPaid),
    monthly_loan_payment: Math.round(monthlyPayment),
    expected_starting_salary: Math.round(startingSalary),
    year_10_salary: Math.round(year10Salary),
    debt_to_income_ratio: Math.round(dtiRatio * 10) / 10,
    monthly_payment_burden_pct: Math.round(monthlyBurdenPct * 10) / 10,
    break_even_year: breakEvenYear,
    break_even_calendar_year: breakEvenCalYear,
    debt_free_date: debtFreeDate,
    debt_free_year_index: debtFreeYearIndex,
    year_10_net_worth: Math.round(year10NetWorth),
    resilience_score: score,
    resilience_tier: tier,
    data_source: "deterministic_model",
    trajectory,
    milestones,
  };
}
