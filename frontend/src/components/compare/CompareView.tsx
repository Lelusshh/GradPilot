"use client";

import React from "react";
import {
  Bar,
  BarChart,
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
import { ArrowUpRight, CheckCircle2, Trophy } from "lucide-react";
import { useTheme } from "@/components/theme/ThemeProvider";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import type { SimulationResult, UniversityOffer } from "@/lib/types";
import {
  categoryLabel,
  cn,
  formatCurrency,
  offerAccentHex,
  resilienceBadgeStyle,
} from "@/lib/utils";

interface CompareViewProps {
  offers: UniversityOffer[];
  resultsByOffer: Record<string, SimulationResult>;
  onInspectOffer: (offerId: string) => void;
}

export function CompareView({
  offers,
  resultsByOffer,
  onInspectOffer,
}: CompareViewProps) {
  const { isDark } = useTheme();
  const results = offers.map((o) => resultsByOffer[o.id]).filter(Boolean);
  if (results.length === 0) return null;

  const tickColor = isDark ? "#A29F99" : "#4F646F";
  const gridColor = isDark ? "rgba(211,208,203,0.09)" : "rgba(79,100,111,0.12)";
  const axisLineColor = isDark ? "rgba(211,208,203,0.16)" : "rgba(79,100,111,0.2)";
  const tooltipStyle = {
    backgroundColor: isDark ? "#201F1D" : "#F5F4F1",
    borderColor: isDark ? "rgba(211,208,203,0.22)" : "rgba(79,100,111,0.22)",
    borderRadius: "12px",
    fontSize: "12px",
    color: isDark ? "#D3D0CB" : "#1E2428",
  };

  const bestNetWorth = [...results].sort((a, b) => b.year_10_net_worth - a.year_10_net_worth)[0];
  const lowestDebt = [...results].sort(
    (a, b) => a.total_debt_at_graduation - b.total_debt_at_graduation
  )[0];
  const highestResilience = [...results].sort(
    (a, b) => b.resilience_score - a.resilience_score
  )[0];
  const spread =
    bestNetWorth.year_10_net_worth -
    Math.min(...results.map((r) => r.year_10_net_worth));

  const overlayData = Array.from({ length: 10 }, (_, idx) => {
    const yr = idx + 1;
    const row: Record<string, string | number> = { year: `Yr ${yr}` };
    results.forEach((res) => {
      const pt = res.trajectory[idx];
      if (pt) row[res.offer_id] = pt.cumulative_net_worth;
    });
    return row;
  });

  const barData = results.map((r) => ({
    name: r.short_name,
    "Free Aid": r.four_year_free_aid,
    "Hidden Costs": r.four_year_hidden_costs,
    "Grad Debt": r.total_debt_at_graduation,
  }));

  return (
    <div className="space-y-5">
      <SpotlightCard tone="slate" className="p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--slate-soft)] text-[var(--slate-text)]">
            <Trophy className="h-4 w-4" />
          </div>
          <div>
            <div className="text-[11px] font-medium uppercase tracking-wider text-[var(--ink-secondary)]">
              Portfolio Verdict
            </div>
            <h2 className="mt-0.5 text-base font-semibold text-[var(--ink-primary)]">
              {bestNetWorth.short_name} leads Year-10 net worth by{" "}
              <span className="text-[var(--slate-text)]">
                <AnimatedNumber value={spread} kind="currency" />
              </span>
            </h2>
            <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
              Lowest Debt: <strong className="text-[var(--ink-primary)]">{lowestDebt.short_name}</strong> ·
              Highest Resilience:{" "}
              <strong className="text-[var(--ink-primary)]">
                {highestResilience.short_name} ({highestResilience.resilience_score}/100)
              </strong>
            </p>
          </div>
        </div>
      </SpotlightCard>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {results.map((r, idx) => {
          const accent = offerAccentHex(idx, isDark);
          const isBestNW = r.offer_id === bestNetWorth.offer_id;
          const isLowestDebt = r.offer_id === lowestDebt.offer_id;

          return (
            <SpotlightCard
              key={r.offer_id}
              tone={r.resilience_score >= 68 ? "slate" : "crimson"}
              delay={idx * 0.04}
              className="flex flex-col justify-between p-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[11px] text-[var(--ink-secondary)]">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: accent }} />
                    <span>{categoryLabel(r.category)}</span>
                  </div>
                  <span
                    className={cn(
                      "rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                      resilienceBadgeStyle(r.resilience_tier)
                    )}
                  >
                    <AnimatedNumber value={r.resilience_score} kind="integer" />/100
                  </span>
                </div>

                <h3 className="mt-2.5 text-base font-semibold text-[var(--ink-primary)]">
                  {r.offer_name}
                </h3>

                {(isBestNW || isLowestDebt) && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {isBestNW && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--slate-soft)] px-2 py-0.5 text-[10px] font-medium text-[var(--slate-text)]">
                        <CheckCircle2 className="h-3 w-3" /> Best Net Worth
                      </span>
                    )}
                    {isLowestDebt && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--slate-soft)] px-2 py-0.5 text-[10px] font-medium text-[var(--slate-text)]">
                        <CheckCircle2 className="h-3 w-3" /> Lowest Debt
                      </span>
                    )}
                  </div>
                )}

                <div className="mt-4 space-y-2.5 border-t border-[var(--border-subtle)] pt-4 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--ink-secondary)]">4-Yr Net Cost</span>
                    <span className="font-semibold text-[var(--ink-primary)]">
                      <AnimatedNumber value={r.four_year_net_cost} kind="currency" />
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--ink-secondary)]">4-Yr Free Aid</span>
                    <span className="font-semibold text-[var(--slate-text)]">
                      <AnimatedNumber value={r.four_year_free_aid} kind="currency" />
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--ink-secondary)]">4-Yr Hidden Costs</span>
                    <span className="font-semibold text-[var(--crimson-text)]">
                      +<AnimatedNumber value={r.four_year_hidden_costs} kind="currency" />
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--ink-secondary)]">Debt at Graduation</span>
                    <span className="font-semibold text-[var(--crimson-text)]">
                      <AnimatedNumber value={r.total_debt_at_graduation} kind="currency" />
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--ink-secondary)]">Monthly Payment</span>
                    <span className="font-semibold text-[var(--ink-primary)]">
                      <AnimatedNumber value={r.monthly_loan_payment} kind="currency" suffix="/mo" />
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--ink-secondary)]">Debt-Free Date</span>
                    <span className="font-semibold tabular-nums-mono text-[var(--ink-primary)]">
                      {r.debt_free_date}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-2.5">
                    <span className="font-medium text-[var(--ink-primary)]">Year-10 Net Worth</span>
                    <span
                      className={cn(
                        "text-sm font-bold",
                        r.year_10_net_worth >= 0 ? "text-[var(--slate-text)]" : "text-[var(--crimson-text)]"
                      )}
                    >
                      <AnimatedNumber value={r.year_10_net_worth} kind="currency" />
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onInspectOffer(r.offer_id)}
                className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] py-2 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--crimson-border)] hover:bg-[var(--crimson-fill)] hover:text-[var(--on-crimson)]"
              >
                <span>Open in Simulator</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </SpotlightCard>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <SpotlightCard className="p-6 lg:col-span-7">
          <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
            10-Year Net Worth Overlay
          </h3>
          <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
            Wealth divergence across all compared offers
          </p>

          <div className="mt-4 h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={overlayData} margin={{ top: 10, right: 16, left: 4, bottom: 0 }}>
                <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="year"
                  tick={{ fill: tickColor, fontSize: 11, fontFamily: "var(--font-jetbrains-mono)" }}
                  axisLine={{ stroke: axisLineColor }}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v: number) => formatCurrency(v, true)}
                  tick={{ fill: tickColor, fontSize: 11, fontFamily: "var(--font-jetbrains-mono)" }}
                  axisLine={false}
                  tickLine={false}
                  width={64}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value: number) => [formatCurrency(value), "Net Worth"]}
                />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <ReferenceLine y={0} stroke={axisLineColor} strokeDasharray="4 4" />
                <ReferenceLine x="Yr 4" stroke={isDark ? "#C84B73" : "#511730"} strokeOpacity={0.45} strokeDasharray="4 4" />
                {results.map((r, idx) => (
                  <Line
                    key={r.offer_id}
                    type="monotone"
                    dataKey={r.offer_id}
                    name={r.short_name}
                    stroke={offerAccentHex(idx, isDark)}
                    strokeWidth={2.5}
                    isAnimationActive={false}
                    dot={{ r: 3, fill: offerAccentHex(idx, isDark) }}
                    activeDot={{ r: 5 }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </SpotlightCard>

        <SpotlightCard className="p-6 lg:col-span-5">
          <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
            Aid, Hidden Costs &amp; Debt
          </h3>
          <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
            4-year cumulative breakdown per university
          </p>

          <div className="mt-4 h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 10, right: 10, left: 4, bottom: 0 }}>
                <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: tickColor, fontSize: 11 }}
                  axisLine={{ stroke: axisLineColor }}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v: number) => formatCurrency(v, true)}
                  tick={{ fill: tickColor, fontSize: 11, fontFamily: "var(--font-jetbrains-mono)" }}
                  axisLine={false}
                  tickLine={false}
                  width={60}
                />
                <Tooltip contentStyle={tooltipStyle} formatter={(value: number) => formatCurrency(value)} />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Bar dataKey="Free Aid" fill={isDark ? "#6D8591" : "#4F646F"} radius={[4, 4, 0, 0]} isAnimationActive={false} />
                <Bar dataKey="Hidden Costs" fill={isDark ? "#D3D0CB" : "#9E9A93"} radius={[4, 4, 0, 0]} isAnimationActive={false} />
                <Bar dataKey="Grad Debt" fill={isDark ? "#9E2B53" : "#511730"} radius={[4, 4, 0, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SpotlightCard>
      </div>
    </div>
  );
}
