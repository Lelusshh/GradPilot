"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Ban,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { SkeletonBlock } from "@/components/ui/SkeletonLoader";
import { SliderControl } from "@/components/ui/SliderControl";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { api } from "@/lib/api";
import type {
  GapCloserResponse,
  SimulationParams,
  UniversityOffer,
} from "@/lib/types";
import { cn, formatCurrency, SPRING_CONFIG } from "@/lib/utils";

interface GapCloserViewProps {
  offers: UniversityOffer[];
  activeOfferId: string;
  onSelectOffer: (offerId: string) => void;
  params: SimulationParams;
  onApplyPlanToSimulator: (totalFourYearSavings: number, offerId: string) => void;
}

export function GapCloserView({
  offers,
  activeOfferId,
  onSelectOffer,
  params,
  onApplyPlanToSimulator,
}: GapCloserViewProps) {
  const [effortBudget, setEffortBudget] = useState<number>(12);
  const [allowHousing, setAllowHousing] = useState(true);
  const [allowCredits, setAllowCredits] = useState(true);
  const [allowInternships, setAllowInternships] = useState(true);
  const [excludedIds, setExcludedIds] = useState<string[]>([]);
  const [solution, setSolution] = useState<GapCloserResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedOffer = offers.find((o) => o.id === activeOfferId) ?? offers[0];

  useEffect(() => {
    if (!selectedOffer) return;
    let cancelled = false;
    setLoading(true);
    setError(null);

    api
      .optimizeGapCloser({
        offer: selectedOffer,
        params,
        max_effort_budget: effortBudget,
        allow_housing_change: allowHousing,
        allow_credit_acceleration: allowCredits,
        allow_internships: allowInternships,
        excluded_lever_ids: excludedIds,
      })
      .then((res) => {
        if (!cancelled) setSolution(res);
      })
      .catch(() => {
        if (!cancelled) {
          setError("Start the FastAPI backend on port 8000 to execute live 0/1 Knapsack optimization.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedOffer, params, effortBudget, allowHousing, allowCredits, allowInternships, excludedIds]);

  const toggleExclude = (leverId: string) => {
    setExcludedIds((prev) =>
      prev.includes(leverId) ? prev.filter((id) => id !== leverId) : [...prev, leverId]
    );
  };

  const categoryColor: Record<string, string> = {
    scholarship: "border-[#10B981]/30 bg-[#10B981]/12 text-[#10B981]",
    income: "border-[#F59E0B]/30 bg-[#F59E0B]/12 text-[#F59E0B]",
    housing: "border-white/[0.14] bg-white/[0.06] text-[#FAFAFA]",
    academic: "border-[#10B981]/25 bg-[#10B981]/10 text-[#34D399]",
    finance: "border-[#F59E0B]/25 bg-[#F59E0B]/10 text-[#FBBF24]",
  };

  return (
    <div className="space-y-5">
      {/* Header + Offer Picker */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold text-[#FAFAFA]">
              Gap-Closer — 0/1 Knapsack Tuition Optimization Engine
            </h2>
            <span className="hidden items-center gap-1 rounded-full border border-[#10B981]/30 bg-[#10B981]/10 px-2.5 py-0.5 text-[10px] font-mono text-[#10B981] sm:inline-flex">
              <Cpu className="h-3 w-3" /> Exact DP Solver
            </span>
          </div>
          <p className="text-xs text-[#A1A1AA]">
            Finds the globally optimal combination of scholarships, RA stipends, credit acceleration, and paid internships for your effort budget.
          </p>
        </div>

        {/* Select which university gap to solve */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#111113] p-1">
          {offers.map((o) => {
            const active = o.id === selectedOffer?.id;
            return (
              <button
                key={o.id}
                type="button"
                onClick={() => onSelectOffer(o.id)}
                className={cn(
                  "relative rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                  active ? "text-[#FAFAFA]" : "text-[#A1A1AA] hover:text-[#FAFAFA]"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="gapOfferTab"
                    transition={SPRING_CONFIG}
                    className="absolute inset-0 rounded-lg border border-white/[0.12] bg-[#27272A]"
                  />
                )}
                <span className="relative z-10">{o.short_name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Constraints & Effort Budget Control Bar */}
      <SpotlightCard className="p-5">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <SliderControl
              label="Student Effort Bandwidth Budget (Knapsack Capacity)"
              sublabel="Higher capacity unlocks more high-yield levers like RA stipends & AP/CLEP fast-track"
              value={effortBudget}
              min={4}
              max={24}
              step={1}
              kind="integer"
              suffix=" pts"
              onChange={setEffortBudget}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 lg:col-span-7 lg:justify-end">
            {[
              { label: "Housing Optimization", checked: allowHousing, toggle: () => setAllowHousing((v) => !v) },
              { label: "AP/CLEP Credit Fast-Track", checked: allowCredits, toggle: () => setAllowCredits((v) => !v) },
              { label: "Paid Summer Internships", checked: allowInternships, toggle: () => setAllowInternships((v) => !v) },
            ].map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={opt.toggle}
                className={cn(
                  "rounded-xl border px-3 py-2 text-xs font-medium transition-colors",
                  opt.checked
                    ? "border-[#10B981]/40 bg-[#10B981]/12 text-[#10B981]"
                    : "border-white/[0.08] bg-[#09090B] text-[#A1A1AA]"
                )}
              >
                {opt.checked ? "✓ " : "✕ "}
                {opt.label}
              </button>
            ))}

            {excludedIds.length > 0 && (
              <button
                type="button"
                onClick={() => setExcludedIds([])}
                className="rounded-xl border border-[#F59E0B]/30 bg-[#F59E0B]/10 px-3 py-2 text-xs font-medium text-[#F59E0B]"
              >
                Restore {excludedIds.length} Excluded
              </button>
            )}
          </div>
        </div>
      </SpotlightCard>

      {error && (
        <div className="rounded-xl border border-[#F43F5E]/30 bg-[#F43F5E]/10 p-4 text-xs text-[#F43F5E]">
          {error}
        </div>
      )}

      {!solution && loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <SkeletonBlock className="h-28" />
          <SkeletonBlock className="h-28" />
          <SkeletonBlock className="h-28" />
          <SkeletonBlock className="h-28" />
        </div>
      ) : (
        solution && (
          <>
            {/* Optimization Output KPI Bento Strip */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <SpotlightCard tone="emerald" className="p-4">
                <div className="text-xs text-[#A1A1AA]">Optimal 4-Year Gap Closed</div>
                <div className="mt-1.5 text-2xl font-semibold text-[#10B981]">
                  <AnimatedNumber value={solution.total_gap_closed} kind="currency" />
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#27272A]">
                  <motion.div
                    initial={false}
                    animate={{ width: `${solution.gap_coverage_pct}%` }}
                    transition={SPRING_CONFIG}
                    className="h-full bg-[#10B981]"
                  />
                </div>
                <div className="mt-1 flex justify-between text-[11px] tabular-nums-mono text-[#A1A1AA]">
                  <span>
                    <AnimatedNumber value={solution.gap_coverage_pct} kind="percent" /> covered
                  </span>
                  <span>
                    {solution.total_effort_used}/{solution.max_effort_budget} effort pts
                  </span>
                </div>
              </SpotlightCard>

              <SpotlightCard tone="rose" className="p-4">
                <div className="text-xs text-[#A1A1AA]">Graduation Debt Reduction</div>
                <div className="mt-1.5 flex items-baseline gap-2">
                  <span className="text-2xl font-semibold text-[#FAFAFA]">
                    <AnimatedNumber value={solution.optimized_debt_at_grad} kind="currency" />
                  </span>
                </div>
                <div className="mt-1.5 text-[11px] text-[#A1A1AA]">
                  Down from{" "}
                  <span className="line-through tabular-nums-mono text-[#F43F5E]">
                    {formatCurrency(solution.original_debt_at_grad)}
                  </span>{" "}
                  (<span className="font-semibold text-[#10B981]">-{formatCurrency(solution.debt_reduction)}</span>)
                </div>
              </SpotlightCard>

              <SpotlightCard tone="emerald" className="p-4">
                <div className="text-xs text-[#A1A1AA]">Lifetime Loan Interest Avoided</div>
                <div className="mt-1.5 text-2xl font-semibold text-[#10B981]">
                  <AnimatedNumber value={solution.projected_interest_saved} kind="currency" />
                </div>
                <div className="mt-1.5 text-[11px] text-[#A1A1AA]">
                  Monthly Payment:{" "}
                  <span className="font-semibold text-[#FAFAFA]">
                    <AnimatedNumber value={solution.optimized_monthly_payment} kind="currency" suffix="/mo" />
                  </span>
                </div>
              </SpotlightCard>

              <SpotlightCard tone="amber" className="p-4">
                <div className="text-xs text-[#A1A1AA]">Resilience &amp; Debt-Free Upgrade</div>
                <div className="mt-1.5 flex items-baseline gap-2 text-2xl font-semibold">
                  <span className="text-[#A1A1AA] line-through text-lg tabular-nums-mono">
                    {solution.original_resilience_score}
                  </span>
                  <ArrowRight className="h-4 w-4 text-[#10B981]" />
                  <span className="text-[#10B981]">
                    <AnimatedNumber value={solution.optimized_resilience_score} kind="integer" />
                    <span className="text-xs font-normal text-[#A1A1AA]">/100</span>
                  </span>
                </div>
                <div className="mt-1.5 text-[11px] tabular-nums-mono text-[#FAFAFA]">
                  Debt-Free: {solution.optimized_debt_free_date}
                </div>
              </SpotlightCard>
            </div>

            {/* Optimization Executive Summary + Apply CTA */}
            <SpotlightCard tone="emerald" className="p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#10B981]/30 bg-[#10B981]/12">
                    <TrendingUp className="h-5 w-5 text-[#10B981]" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-[#10B981]">
                        Optimal Knapsack Strategy Ready
                      </span>
                      <span className="rounded border border-white/[0.08] bg-[#09090B] px-1.5 py-0.5 text-[10px] font-mono text-[#71717A]">
                        {solution.knapsack_dp_states} DP states evaluated
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#FAFAFA]">{solution.optimization_summary}</p>
                  </div>
                </div>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  transition={SPRING_CONFIG}
                  onClick={() =>
                    onApplyPlanToSimulator(solution.total_gap_closed, solution.offer_id)
                  }
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#10B981]/70 bg-[#10B981] px-4 py-2.5 text-xs font-semibold text-[#09090B] shadow-[0_0_24px_-6px_rgba(16,185,129,0.75)] hover:bg-[#34D399]"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Apply Plan to Flight Simulator</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </motion.button>
              </div>
            </SpotlightCard>

            {/* Knapsack Lever Cards Grid */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {solution.available_levers.map((lever) => (
                <SpotlightCard
                  key={lever.id}
                  tone={lever.selected ? "emerald" : "neutral"}
                  className={cn(
                    "p-4 transition-opacity",
                    lever.selected
                      ? "border-[#10B981]/45"
                      : "opacity-65 hover:opacity-95"
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {lever.selected ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#10B981]/40 bg-[#10B981]/15 px-2 py-0.5 text-[10px] font-semibold text-[#10B981]">
                            <CheckCircle2 className="h-3 w-3" /> OPTIMAL PICK
                          </span>
                        ) : (
                          <span className="rounded-full border border-white/[0.08] bg-[#18181B] px-2 py-0.5 text-[10px] text-[#71717A]">
                            Skipped (Budget)
                          </span>
                        )}
                        <span
                          className={cn(
                            "rounded-full border px-2 py-0.5 text-[10px] font-medium capitalize",
                            categoryColor[lever.category] ?? "border-white/10 text-[#A1A1AA]"
                          )}
                        >
                          {lever.category}
                        </span>
                      </div>

                      <h4 className="text-sm font-semibold text-[#FAFAFA]">{lever.name}</h4>
                    </div>

                    <div className="text-right">
                      <div className="text-base font-bold text-[#10B981]">
                        +<AnimatedNumber value={lever.four_year_value} kind="currency" />
                      </div>
                      <div className="text-[10px] font-mono text-[#A1A1AA]">
                        {lever.effort_points} pts • ${lever.roi_per_effort.toLocaleString()}/pt
                      </div>
                    </div>
                  </div>

                  <p className="mt-2 text-xs text-[#A1A1AA]">{lever.description}</p>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/[0.06] pt-2.5 text-[11px]">
                    <span className="text-[#71717A]">{lever.feasibility_note}</span>
                    <button
                      type="button"
                      onClick={() => toggleExclude(lever.id)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-md border border-white/[0.08] bg-[#09090B] px-2 py-1 text-[10px] text-[#A1A1AA] hover:border-[#F43F5E]/40 hover:text-[#F43F5E]"
                    >
                      <Ban className="h-3 w-3" />
                      Exclude
                    </button>
                  </div>
                </SpotlightCard>
              ))}
            </div>
          </>
        )
      )}
    </div>
  );
}
