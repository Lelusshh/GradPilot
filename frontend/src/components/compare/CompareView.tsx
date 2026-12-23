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
import { ArrowUpRight, Award, CheckCircle2, ShieldCheck, Trophy } from "lucide-react";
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
  const results = offers.map((o) => resultsByOffer[o.id]).filter(Boolean);
  if (results.length === 0) return null;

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

  // Build unified 10-year overlay chart dataset
  const overlayData = Array.from({ length: 10 }, (_, idx) => {
    const yr = idx + 1;
    const row: Record<string, string | number> = {
      year: `Yr ${yr}`,
    };
    results.forEach((res) => {
      const pt = res.trajectory[idx];
      if (pt) {
        row[res.offer_id] = pt.cumulative_net_worth;
      }
    });
    return row;
  });

  // Build 4-year cost breakdown bar dataset
  const barData = results.map((r) => ({
    name: r.short_name,
    "Free Aid": r.four_year_free_aid,
    "Hidden Costs": r.four_year_hidden_costs,
    "Grad Debt": r.total_debt_at_graduation,
  }));

  return (
    <div className="space-y-5">
      {/* Executive Verdict Banner */}
      <SpotlightCard tone="emerald" className="p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#10B981]/30 bg-[#10B981]/15">
              <Trophy className="h-5 w-5 text-[#10B981]" />
            </div>
            <div>
              <div className="text-xs font-medium uppercase tracking-wider text-[#10B981]">
                Multi-Offer Financial Verdict
              </div>
              <h2 className="mt-0.5 text-base font-semibold text-[#FAFAFA]">
                {bestNetWorth.short_name} leads Year-10 Net Worth by{" "}
                <span className="text-[#10B981]">
                  <AnimatedNumber value={spread} kind="currency" />
                </span>
              </h2>
              <p className="mt-1 text-xs text-[#A1A1AA]">
                Lowest Debt: <strong className="text-[#FAFAFA]">{lowestDebt.short_name}</strong> •
                Highest Resilience:{" "}
                <strong className="text-[#FAFAFA]">
                  {highestResilience.short_name} ({highestResilience.resilience_score}/100)
                </strong>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#10B981]/25 bg-[#10B981]/10 px-3 py-1.5 text-xs text-[#10B981]">
              <Award className="h-3.5 w-3.5" />
              Best ROI: {bestNetWorth.short_name}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#18181B] px-3 py-1.5 text-xs text-[#FAFAFA]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#10B981]" />
              Safest: {highestResilience.short_name}
            </span>
          </div>
        </div>
      </SpotlightCard>

      {/* Multi-Offer Side-by-Side Bento Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {results.map((r, idx) => {
          const accent = offerAccentHex(idx);
          const isBestNW = r.offer_id === bestNetWorth.offer_id;
          const isLowestDebt = r.offer_id === lowestDebt.offer_id;

          return (
            <SpotlightCard
              key={r.offer_id}
              tone={r.resilience_score >= 68 ? "emerald" : r.resilience_score >= 50 ? "amber" : "rose"}
              delay={idx * 0.05}
              className="flex flex-col justify-between p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: accent }}
                    />
                    <span className="text-[11px] font-medium text-[#A1A1AA]">
                      {categoryLabel(r.category)}
                    </span>
                  </div>
                  <span
                    className={cn(
                      "rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                      resilienceBadgeStyle(r.resilience_tier)
                    )}
                  >
                    <AnimatedNumber value={r.resilience_score} kind="integer" />/100 •{" "}
                    {r.resilience_tier}
                  </span>
                </div>

                <h3 className="mt-2.5 text-lg font-semibold text-[#FAFAFA]">{r.offer_name}</h3>

                <div className="mt-2 flex flex-wrap gap-1.5">
                  {isBestNW && (
                    <span className="inline-flex items-center gap-1 rounded-md border border-[#10B981]/30 bg-[#10B981]/12 px-2 py-0.5 text-[10px] font-medium text-[#10B981]">
                      <CheckCircle2 className="h-3 w-3" /> #1 Year-10 Net Worth
                    </span>
                  )}
                  {isLowestDebt && (
                    <span className="inline-flex items-center gap-1 rounded-md border border-[#10B981]/30 bg-[#10B981]/12 px-2 py-0.5 text-[10px] font-medium text-[#10B981]">
                      <CheckCircle2 className="h-3 w-3" /> Lowest Debt
                    </span>
                  )}
                  {r.four_year_hidden_costs > 12000 && (
                    <span className="inline-flex items-center gap-1 rounded-md border border-[#F59E0B]/30 bg-[#F59E0B]/12 px-2 py-0.5 text-[10px] font-medium text-[#F59E0B]">
                      High Hidden Costs
                    </span>
                  )}
                </div>

                {/* Metric Grid */}
                <div className="mt-4 space-y-2.5 border-t border-white/[0.08] pt-4 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[#A1A1AA]">4-Yr Net Cost</span>
                    <span className="font-semibold text-[#FAFAFA]">
                      <AnimatedNumber value={r.four_year_net_cost} kind="currency" />
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#A1A1AA]">4-Yr Free Aid</span>
                    <span className="font-semibold text-[#10B981]">
                      <AnimatedNumber value={r.four_year_free_aid} kind="currency" />
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#A1A1AA]">4-Yr Hidden Costs</span>
                    <span className="font-semibold text-[#F59E0B]">
                      +<AnimatedNumber value={r.four_year_hidden_costs} kind="currency" />
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#A1A1AA]">Debt at Graduation</span>
                    <span className="font-semibold text-[#F43F5E]">
                      <AnimatedNumber value={r.total_debt_at_graduation} kind="currency" />
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#A1A1AA]">Monthly Loan Payment</span>
                    <span className="font-semibold text-[#FAFAFA]">
                      <AnimatedNumber value={r.monthly_loan_payment} kind="currency" suffix="/mo" />
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#A1A1AA]">Debt-Free Date</span>
                    <span className="font-semibold tabular-nums-mono text-[#FAFAFA]">
                      {r.debt_free_date}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-white/[0.08] pt-2.5">
                    <span className="font-medium text-[#FAFAFA]">Year-10 Net Worth</span>
                    <span
                      className={cn(
                        "text-sm font-bold",
                        r.year_10_net_worth >= 0 ? "text-[#10B981]" : "text-[#F43F5E]"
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
                className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#09090B] py-2 text-xs font-medium text-[#FAFAFA] transition-colors hover:border-[#10B981]/40 hover:bg-[#18181B]"
              >
                <span>Open in Flight Simulator</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#10B981]" />
              </button>
            </SpotlightCard>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* 10-Year Multi-Offer Net Worth Race */}
        <SpotlightCard className="p-5 lg:col-span-7">
          <h3 className="text-sm font-semibold text-[#FAFAFA]">
            10-Year Net Worth Overlay Across All Offers
          </h3>
          <p className="mt-0.5 text-xs text-[#A1A1AA]">
            Tracks wealth divergence from Freshman Year through +6 Years Post-Graduation
          </p>

          <div className="mt-4 h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={overlayData} margin={{ top: 10, right: 16, left: 4, bottom: 0 }}>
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
                  width={66}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#111113",
                    borderColor: "rgba(255,255,255,0.12)",
                    borderRadius: "12px",
                    fontSize: "12px",
                  }}
                  formatter={(value: number) => [formatCurrency(value), "Net Worth"]}
                />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <ReferenceLine y={0} stroke="rgba(255,255,255,0.22)" strokeDasharray="4 4" />
                <ReferenceLine x="Yr 4" stroke="rgba(245,158,11,0.4)" strokeDasharray="4 4" />
                {results.map((r, idx) => (
                  <Line
                    key={r.offer_id}
                    type="monotone"
                    dataKey={r.offer_id}
                    name={r.short_name}
                    stroke={offerAccentHex(idx)}
                    strokeWidth={2.5}
                    dot={{ r: 3, fill: offerAccentHex(idx) }}
                    activeDot={{ r: 5 }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </SpotlightCard>

        {/* 4-Year Aid vs Hidden Costs vs Debt */}
        <SpotlightCard className="p-5 lg:col-span-5">
          <h3 className="text-sm font-semibold text-[#FAFAFA]">
            Free Aid vs. Hidden Costs vs. Graduation Debt
          </h3>
          <p className="mt-0.5 text-xs text-[#A1A1AA]">
            Exposes why high-grant offers can still leave the largest debt load
          </p>

          <div className="mt-4 h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 10, right: 10, left: 4, bottom: 0 }}>
                <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#A1A1AA", fontSize: 11 }}
                  axisLine={{ stroke: "rgba(255,255,255,0.08)" }}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v: number) => formatCurrency(v, true)}
                  tick={{ fill: "#A1A1AA", fontSize: 11, fontFamily: "var(--font-jetbrains-mono)" }}
                  axisLine={false}
                  tickLine={false}
                  width={62}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#111113",
                    borderColor: "rgba(255,255,255,0.12)",
                    borderRadius: "12px",
                    fontSize: "12px",
                  }}
                  formatter={(value: number) => formatCurrency(value)}
                />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Bar dataKey="Free Aid" fill="#10B981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Hidden Costs" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Grad Debt" fill="#F43F5E" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SpotlightCard>
      </div>
    </div>
  );
}
