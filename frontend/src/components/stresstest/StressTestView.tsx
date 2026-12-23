"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  Globe2,
  Home,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  TrendingDown,
  Zap,
} from "lucide-react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { SkeletonBlock } from "@/components/ui/SkeletonLoader";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { api } from "@/lib/api";
import { simulateOfferLocally } from "@/lib/local-engine";
import type {
  ShockConfig,
  SimulationParams,
  StressTestResponse,
  UniversityOffer,
} from "@/lib/types";
import {
  cn,
  formatCurrency,
  offerAccentHex,
  resilienceColorClass,
  SPRING_CONFIG,
} from "@/lib/utils";

interface StressTestViewProps {
  offers: UniversityOffer[];
  params: SimulationParams;
}

function buildLocalStressFallback(
  offers: UniversityOffer[],
  params: SimulationParams,
  shocks: ShockConfig
): StressTestResponse {
  const active: string[] = [];
  if (shocks.lose_merit_year_2) active.push("Lose Merit Scholarship in Year 2");
  if (shocks.salary_drop_15) active.push("Starting Salary -15% Below Major Avg");
  if (shocks.col_increase_10) active.push("Cost of Living / Rent +10%");
  if (shocks.fx_drop_12) active.push("Currency Exchange Drop -12% (FX)");

  const reports = offers.map((offer) => {
    const base = simulateOfferLocally(offer, params);
    const stressed = simulateOfferLocally(offer, params, shocks);
    const impacts: string[] = [];
    if (shocks.lose_merit_year_2) {
      impacts.push(
        offer.merit_scholarship > 0
          ? `Losing $${offer.merit_scholarship.toLocaleString()}/yr merit in Yrs 2–4 adds ~$${(offer.merit_scholarship * 3).toLocaleString()} before interest.`
          : "Zero merit-renewal cliff exposure."
      );
    }
    if (shocks.salary_drop_15) {
      impacts.push(
        `Starting salary drops to $${stressed.expected_starting_salary.toLocaleString()}; payment burden hits ${stressed.monthly_payment_burden_pct.toFixed(1)}% of net pay.`
      );
    }
    if (shocks.col_increase_10) {
      impacts.push("10% rent & living inflation compresses campus budget and post-grad cashflow.");
    }
    if (shocks.fx_drop_12) {
      impacts.push(
        offer.is_international
          ? `12% ${offer.currency_code}/USD FX drop inflates foreign tuition & housing.`
          : "Insulated from foreign currency shock (USD billing)."
      );
    }
    if (impacts.length === 0) impacts.push("Baseline active — toggle shocks above to stress-test durability.");

    const survival: "Safe" | "Watch" | "At Risk" | "Critical" =
      stressed.resilience_score >= 68 && stressed.monthly_payment_burden_pct < 12
        ? "Safe"
        : stressed.resilience_score >= 50 && stressed.monthly_payment_burden_pct < 18
        ? "Watch"
        : stressed.resilience_score >= 32
        ? "At Risk"
        : "Critical";

    return {
      offer_id: offer.id,
      offer_name: offer.name,
      short_name: offer.short_name,
      category: offer.category,
      is_international: offer.is_international,
      baseline_resilience_score: base.resilience_score,
      stressed_resilience_score: stressed.resilience_score,
      resilience_delta: stressed.resilience_score - base.resilience_score,
      stressed_tier: stressed.resilience_tier,
      baseline_debt_at_grad: base.total_debt_at_graduation,
      stressed_debt_at_grad: stressed.total_debt_at_graduation,
      extra_debt: stressed.total_debt_at_graduation - base.total_debt_at_graduation,
      baseline_monthly_payment: base.monthly_loan_payment,
      stressed_monthly_payment: stressed.monthly_loan_payment,
      monthly_payment_delta: stressed.monthly_loan_payment - base.monthly_loan_payment,
      baseline_year10_net_worth: base.year_10_net_worth,
      stressed_year10_net_worth: stressed.year_10_net_worth,
      net_worth_delta: stressed.year_10_net_worth - base.year_10_net_worth,
      baseline_debt_free_date: base.debt_free_date,
      stressed_debt_free_date: stressed.debt_free_date,
      stressed_payment_burden_pct: stressed.monthly_payment_burden_pct,
      shock_impacts: impacts,
      survival_status: survival,
      baseline_trajectory: base.trajectory,
      stressed_trajectory: stressed.trajectory,
    };
  });

  const mostRes = [...reports].sort((a, b) => b.stressed_resilience_score - a.stressed_resilience_score)[0];
  const mostVuln = [...reports].sort((a, b) => a.stressed_resilience_score - b.stressed_resilience_score)[0];

  return {
    active_shocks: active,
    reports,
    most_resilient_offer_id: mostRes.offer_id,
    most_vulnerable_offer_id: mostVuln.offer_id,
    executive_summary:
      active.length === 0
        ? `Baseline flight plan across ${reports.length} offers. Toggle real-world shocks to test survivability.`
        : `Under ${active.length} active shock(s), ${mostRes.short_name} stays strongest (${mostRes.stressed_resilience_score}/100), while ${mostVuln.short_name} falls to ${mostVuln.stressed_resilience_score}/100 (+$${Math.round(mostVuln.extra_debt).toLocaleString()} extra debt).`,
  };
}

export function StressTestView({ offers, params }: StressTestViewProps) {
  const [shocks, setShocks] = useState<ShockConfig>({
    lose_merit_year_2: true,
    salary_drop_15: false,
    col_increase_10: false,
    fx_drop_12: true,
  });
  const [report, setReport] = useState<StressTestResponse | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api
      .runStressTest(offers, params, shocks)
      .then((res) => {
        if (!cancelled) setReport(res);
      })
      .catch(() => {
        if (!cancelled) setReport(buildLocalStressFallback(offers, params, shocks));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [offers, params, shocks]);

  const shockControls: Array<{
    key: keyof ShockConfig;
    title: string;
    subtitle: string;
    tag: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      key: "lose_merit_year_2",
      title: "Lose Merit Scholarship in Year 2",
      subtitle: "Simulates dipping below GPA renewal threshold (3.3+ cliff)",
      tag: "Merit Cliff",
      icon: AlertTriangle,
    },
    {
      key: "salary_drop_15",
      title: "Starting Salary -15% Below Avg",
      subtitle: "Simulates hiring freeze or entry-level recession offer",
      tag: "Career Shock",
      icon: TrendingDown,
    },
    {
      key: "col_increase_10",
      title: "Cost of Living / Rent +10%",
      subtitle: "Simulates campus housing & post-grad urban rent inflation",
      tag: "Inflation",
      icon: Home,
    },
    {
      key: "fx_drop_12",
      title: "Currency Exchange Drop -12%",
      subtitle: "Simulates USD weakening against EUR for international offers",
      tag: "FX Exposure",
      icon: Globe2,
    },
  ];

  const activeCount = Object.values(shocks).filter(Boolean).length;

  // Build chart data comparing stressed 10-year Net Worth across all offers
  const stressChartData = report
    ? Array.from({ length: 10 }, (_, idx) => {
        const row: Record<string, string | number> = { year: `Yr ${idx + 1}` };
        report.reports.forEach((rep) => {
          row[`${rep.offer_id}_stressed`] = rep.stressed_trajectory[idx]?.cumulative_net_worth ?? 0;
          row[`${rep.offer_id}_base`] = rep.baseline_trajectory[idx]?.cumulative_net_worth ?? 0;
        });
        return row;
      })
    : [];

  return (
    <div className="space-y-5">
      {/* Header + Quick Presets */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-[#FAFAFA]">
            Stress-Test Mode &amp; Financial Resilience Engine
          </h2>
          <p className="text-xs text-[#A1A1AA]">
            Deterministic shock simulations powered by FastAPI (`POST /api/simulate/stress-test`) across all compared offers
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setShocks({
                lose_merit_year_2: true,
                salary_drop_15: true,
                col_increase_10: true,
                fx_drop_12: true,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#F43F5E]/35 bg-[#F43F5E]/12 px-3 py-1.5 text-xs font-semibold text-[#F43F5E] transition-colors hover:bg-[#F43F5E]/20"
          >
            <Zap className="h-3.5 w-3.5" />
            Max Turbulence (All 4)
          </button>
          <button
            type="button"
            onClick={() =>
              setShocks({
                lose_merit_year_2: false,
                salary_drop_15: false,
                col_increase_10: false,
                fx_drop_12: false,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#111113] px-3 py-1.5 text-xs font-medium text-[#A1A1AA] hover:text-[#FAFAFA]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear Shocks
          </button>
        </div>
      </div>

      {/* 4 Interactive Shock Toggle Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {shockControls.map((ctrl) => {
          const Icon = ctrl.icon;
          const active = shocks[ctrl.key];
          return (
            <motion.button
              key={ctrl.key}
              type="button"
              whileTap={{ scale: 0.985 }}
              transition={SPRING_CONFIG}
              onClick={() =>
                setShocks((prev) => ({ ...prev, [ctrl.key]: !prev[ctrl.key] }))
              }
              className={cn(
                "flex flex-col justify-between rounded-2xl border p-4 text-left transition-all",
                active
                  ? "border-[#F43F5E]/55 bg-[#F43F5E]/[0.08] shadow-[0_0_24px_-10px_rgba(244,63,94,0.65)]"
                  : "border-white/[0.08] bg-[#111113] hover:border-white/[0.18]"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider",
                    active
                      ? "border-[#F43F5E]/40 bg-[#F43F5E]/15 text-[#F43F5E]"
                      : "border-white/[0.08] bg-[#18181B] text-[#A1A1AA]"
                  )}
                >
                  <Icon className="h-3 w-3" />
                  {ctrl.tag}
                </span>

                {/* Toggle Pill */}
                <span
                  className={cn(
                    "relative inline-flex h-5 w-9 items-center rounded-full transition-colors",
                    active ? "bg-[#F43F5E]" : "bg-[#27272A]"
                  )}
                >
                  <motion.span
                    layout
                    transition={SPRING_CONFIG}
                    className={cn(
                      "inline-block h-3.5 w-3.5 rounded-full bg-[#FAFAFA] shadow",
                      active ? "ml-[18px]" : "ml-[3px]"
                    )}
                  />
                </span>
              </div>

              <div className="mt-3">
                <div className="text-xs font-semibold text-[#FAFAFA]">{ctrl.title}</div>
                <p className="mt-1 text-[11px] leading-relaxed text-[#A1A1AA]">{ctrl.subtitle}</p>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Executive Summary */}
      {!report && loading ? (
        <SkeletonBlock className="h-20 w-full" />
      ) : (
        report && (
          <SpotlightCard
            tone={activeCount === 0 ? "emerald" : "rose"}
            className="p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                {activeCount === 0 ? (
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#10B981]" />
                ) : (
                  <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#F43F5E]" />
                )}
                <div>
                  <div className="text-xs font-semibold text-[#FAFAFA]">
                    {activeCount === 0
                      ? "Baseline Flight Envelope"
                      : `${activeCount} Real-World Shock${activeCount > 1 ? "s" : ""} Active`}
                  </div>
                  <p className="mt-0.5 text-xs text-[#A1A1AA]">{report.executive_summary}</p>
                </div>
              </div>
            </div>
          </SpotlightCard>
        )
      )}

      {/* Resilience Scorecards Across All Offers */}
      {report && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {report.reports.map((item, idx) => {
            const statusStyle =
              item.survival_status === "Safe"
                ? "border-[#10B981]/35 bg-[#10B981]/12 text-[#10B981]"
                : item.survival_status === "Watch"
                ? "border-[#F59E0B]/35 bg-[#F59E0B]/12 text-[#F59E0B]"
                : "border-[#F43F5E]/40 bg-[#F43F5E]/15 text-[#F43F5E]";

            const ringColor =
              item.stressed_resilience_score >= 68
                ? "#10B981"
                : item.stressed_resilience_score >= 50
                ? "#F59E0B"
                : "#F43F5E";

            const circumference = 2 * Math.PI * 26;
            const dashOffset =
              circumference * (1 - item.stressed_resilience_score / 100);

            return (
              <SpotlightCard
                key={item.offer_id}
                tone={
                  item.survival_status === "Safe"
                    ? "emerald"
                    : item.survival_status === "Watch"
                    ? "amber"
                    : "rose"
                }
                delay={idx * 0.04}
                className="p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className={cn("rounded-full border px-2.5 py-0.5 text-[10px] font-semibold", statusStyle)}>
                      {item.survival_status} • {item.stressed_tier}
                    </span>
                    <h3 className="mt-2 text-base font-semibold text-[#FAFAFA]">
                      {item.short_name}
                    </h3>
                    <div className="text-[11px] text-[#71717A]">{item.offer_name}</div>
                  </div>

                  {/* Animated Circular Resilience Gauge */}
                  <div className="relative flex h-16 w-16 shrink-0 items-center justify-center">
                    <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64">
                      <circle
                        cx="32"
                        cy="32"
                        r="26"
                        stroke="#27272A"
                        strokeWidth="5"
                        fill="none"
                      />
                      <motion.circle
                        cx="32"
                        cy="32"
                        r="26"
                        stroke={ringColor}
                        strokeWidth="5"
                        strokeLinecap="round"
                        fill="none"
                        strokeDasharray={circumference}
                        animate={{ strokeDashoffset: dashOffset }}
                        transition={SPRING_CONFIG}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className={cn("text-sm font-bold", resilienceColorClass(item.stressed_resilience_score))}>
                        <AnimatedNumber value={item.stressed_resilience_score} kind="integer" />
                      </span>
                      {item.resilience_delta !== 0 && (
                        <span className="text-[9px] font-mono text-[#F43F5E]">
                          {item.resilience_delta > 0 ? `+${item.resilience_delta}` : item.resilience_delta}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Before -> After Shock Delta Telemetry */}
                <div className="mt-4 space-y-2 border-t border-white/[0.08] pt-3.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[#A1A1AA]">Stressed Grad Debt</span>
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-[#F43F5E]">
                        <AnimatedNumber value={item.stressed_debt_at_grad} kind="currency" />
                      </span>
                      {item.extra_debt > 0 && (
                        <span className="rounded bg-[#F43F5E]/15 px-1.5 py-0.5 text-[10px] font-mono text-[#F43F5E]">
                          +{formatCurrency(item.extra_debt, true)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-[#A1A1AA]">Monthly Loan Burden</span>
                    <span className="font-semibold text-[#FAFAFA]">
                      <AnimatedNumber value={item.stressed_monthly_payment} kind="currency" suffix="/mo" />{" "}
                      <span className="text-[11px] text-[#F59E0B]">
                        (<AnimatedNumber value={item.stressed_payment_burden_pct} kind="percent" />)
                      </span>
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-[#A1A1AA]">Stressed Debt-Free</span>
                    <span className="font-mono text-[#FAFAFA]">{item.stressed_debt_free_date}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-[#A1A1AA]">Year-10 Net Worth</span>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={cn(
                          "font-semibold",
                          item.stressed_year10_net_worth >= 0 ? "text-[#10B981]" : "text-[#F43F5E]"
                        )}
                      >
                        <AnimatedNumber value={item.stressed_year10_net_worth} kind="currency" />
                      </span>
                      {item.net_worth_delta < -100 && (
                        <span className="text-[10px] font-mono text-[#F43F5E]">
                          ({formatCurrency(item.net_worth_delta, true)})
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Specific Shock Impact Callouts */}
                <div className="mt-3.5 space-y-1.5 border-t border-white/[0.06] pt-3">
                  {item.shock_impacts.map((imp, i) => (
                    <div key={i} className="flex items-start gap-2 text-[11px] text-[#A1A1AA]">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#F59E0B]" />
                      <span>{imp}</span>
                    </div>
                  ))}
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      )}

      {/* Stressed Trajectory Comparison Chart */}
      {report && (
        <SpotlightCard className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-[#FAFAFA]">
                Stressed 10-Year Net Worth Curves (Solid) vs. Baseline (Dashed)
              </h3>
              <p className="text-xs text-[#A1A1AA]">
                Visualizes how far each university&apos;s financial trajectory degrades under active real-world shocks
              </p>
            </div>
          </div>

          <div className="mt-4 h-[310px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stressChartData} margin={{ top: 10, right: 16, left: 4, bottom: 0 }}>
                <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="year"
                  tick={{ fill: "#A1A1AA", fontSize: 11, fontFamily: "var(--font-jetbrains-mono)" }}
                  axisLine={{ stroke: "rgba(255,255,255,0.08)" }}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v: number) => formatCurrency(v, true)}
                  tick={{ fill: "#A1A1AA", fontSize: 11, fontFamily: "var(--font-jetbrains-mono)" }}
                  axisLine={false}
                  tickLine={false}
                  width={68}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#111113",
                    borderColor: "rgba(255,255,255,0.12)",
                    borderRadius: "12px",
                    fontSize: "12px",
                  }}
                  formatter={(val: number) => formatCurrency(val)}
                />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <ReferenceLine y={0} stroke="rgba(255,255,255,0.22)" strokeDasharray="4 4" />
                {report.reports.map((rep, idx) => {
                  const color = offerAccentHex(idx);
                  return (
                    <React.Fragment key={rep.offer_id}>
                      <Line
                        type="monotone"
                        dataKey={`${rep.offer_id}_stressed`}
                        name={`${rep.short_name} (Stressed)`}
                        stroke={color}
                        strokeWidth={2.5}
                        dot={{ r: 3, fill: color }}
                      />
                      <Line
                        type="monotone"
                        dataKey={`${rep.offer_id}_base`}
                        name={`${rep.short_name} (Baseline)`}
                        stroke={color}
                        strokeOpacity={0.35}
                        strokeWidth={1.5}
                        strokeDasharray="4 4"
                        dot={false}
                      />
                    </React.Fragment>
                  );
                })}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </SpotlightCard>
      )}
    </div>
  );
}
