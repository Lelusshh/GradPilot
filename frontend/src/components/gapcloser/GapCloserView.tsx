"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Ban, CheckCircle2, Sparkles } from "lucide-react";
import { useTheme } from "@/components/theme/ThemeProvider";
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
  const { isDark } = useTheme();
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
          setError("Start the FastAPI backend on port 8000 for 0/1 Knapsack optimization.");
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

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
            Gap-Closer · 0/1 Knapsack Optimizer
          </h2>
          <p className="text-xs text-[var(--ink-secondary)]">
            Optimal mix of scholarships, housing stipends, credits, and internships for your effort budget
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-track)] p-1">
          {offers.map((o) => {
            const active = o.id === selectedOffer?.id;
            return (
              <button
                key={o.id}
                type="button"
                onClick={() => onSelectOffer(o.id)}
                className={cn(
                  "relative rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                  active
                    ? isDark
                      ? "text-[#D3D0CB]"
                      : "text-[#1E2428]"
                    : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="gapOfferTab"
                    transition={SPRING_CONFIG}
                    className={cn(
                      "absolute inset-0 rounded-lg shadow-sm",
                      isDark
                        ? "border border-[var(--crimson-border)] bg-[#511730]"
                        : "bg-[#F5F4F1]"
                    )}
                  />
                )}
                <span className="relative z-10">{o.short_name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Controls */}
      <SpotlightCard className="p-5">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <SliderControl
              label="Effort Budget (Knapsack Capacity)"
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
              { label: "Housing Switch", checked: allowHousing, toggle: () => setAllowHousing((v) => !v) },
              { label: "AP/CLEP Credits", checked: allowCredits, toggle: () => setAllowCredits((v) => !v) },
              { label: "Summer Internships", checked: allowInternships, toggle: () => setAllowInternships((v) => !v) },
            ].map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={opt.toggle}
                className={cn(
                  "rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors",
                  opt.checked
                    ? "border-[var(--slate-border)] bg-[var(--slate-fill)] text-[var(--on-slate)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-inset)] text-[var(--ink-secondary)]"
                )}
              >
                {opt.label}
              </button>
            ))}

            {excludedIds.length > 0 && (
              <button
                type="button"
                onClick={() => setExcludedIds([])}
                className="rounded-xl border border-[var(--crimson-border)] bg-[var(--crimson-soft)] px-3 py-1.5 text-xs font-medium text-[var(--crimson-text)]"
              >
                Restore ({excludedIds.length})
              </button>
            )}
          </div>
        </div>
      </SpotlightCard>

      {error && (
        <div className="rounded-xl border border-[var(--crimson-border)] bg-[var(--crimson-soft)] p-4 text-xs text-[var(--crimson-text)]">
          {error}
        </div>
      )}

      {!solution && loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <SkeletonBlock className="h-24" />
          <SkeletonBlock className="h-24" />
          <SkeletonBlock className="h-24" />
          <SkeletonBlock className="h-24" />
        </div>
      ) : (
        solution && (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <SpotlightCard tone="slate" className="p-5">
                <div className="text-[11px] font-medium uppercase tracking-wider text-[var(--ink-secondary)]">
                  Gap Closed
                </div>
                <div className="mt-1.5 text-2xl font-semibold text-[var(--slate-text)]">
                  <AnimatedNumber value={solution.total_gap_closed} kind="currency" />
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-track)]">
                  <motion.div
                    initial={false}
                    animate={{ width: `${solution.gap_coverage_pct}%` }}
                    transition={SPRING_CONFIG}
                    className="h-full bg-[#4F646F]"
                  />
                </div>
                <div className="mt-1 flex justify-between text-[11px] tabular-nums-mono text-[var(--ink-subtle)]">
                  <span>
                    <AnimatedNumber value={solution.gap_coverage_pct} kind="percent" />
                  </span>
                  <span>
                    {solution.total_effort_used}/{solution.max_effort_budget} pts
                  </span>
                </div>
              </SpotlightCard>

              <SpotlightCard tone="crimson" className="p-5">
                <div className="text-[11px] font-medium uppercase tracking-wider text-[var(--ink-secondary)]">
                  Optimized Debt
                </div>
                <div className="mt-1.5 text-2xl font-semibold text-[var(--ink-primary)]">
                  <AnimatedNumber value={solution.optimized_debt_at_grad} kind="currency" />
                </div>
                <div className="mt-1.5 text-[11px] text-[var(--ink-subtle)]">
                  From{" "}
                  <span className="line-through tabular-nums-mono text-[var(--crimson-text)]">
                    {formatCurrency(solution.original_debt_at_grad)}
                  </span>
                </div>
              </SpotlightCard>

              <SpotlightCard tone="slate" className="p-5">
                <div className="text-[11px] font-medium uppercase tracking-wider text-[var(--ink-secondary)]">
                  Interest Avoided
                </div>
                <div className="mt-1.5 text-2xl font-semibold text-[var(--slate-text)]">
                  <AnimatedNumber value={solution.projected_interest_saved} kind="currency" />
                </div>
                <div className="mt-1.5 text-[11px] text-[var(--ink-subtle)]">
                  Payment{" "}
                  <span className="font-medium text-[var(--ink-primary)]">
                    <AnimatedNumber value={solution.optimized_monthly_payment} kind="currency" suffix="/mo" />
                  </span>
                </div>
              </SpotlightCard>

              <SpotlightCard tone="stone" className="p-5">
                <div className="text-[11px] font-medium uppercase tracking-wider text-[var(--ink-secondary)]">
                  Resilience Lift
                </div>
                <div className="mt-1.5 flex items-baseline gap-2 text-2xl font-semibold">
                  <span className="text-lg text-[var(--ink-subtle)] line-through tabular-nums-mono">
                    {solution.original_resilience_score}
                  </span>
                  <ArrowRight className="h-4 w-4 text-[var(--slate-text)]" />
                  <span className="text-[var(--slate-text)]">
                    <AnimatedNumber value={solution.optimized_resilience_score} kind="integer" />
                  </span>
                </div>
                <div className="mt-1.5 text-[11px] tabular-nums-mono text-[var(--ink-subtle)]">
                  {solution.optimized_debt_free_date}
                </div>
              </SpotlightCard>
            </div>

            <SpotlightCard tone="slate" className="p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ink-primary)]">
                    <span>Optimal Knapsack Strategy</span>
                    <span className="font-mono text-[10px] font-normal text-[var(--ink-subtle)]">
                      {solution.knapsack_dp_states} DP states
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--ink-secondary)]">{solution.optimization_summary}</p>
                </div>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.985 }}
                  transition={SPRING_CONFIG}
                  onClick={() =>
                    onApplyPlanToSimulator(solution.total_gap_closed, solution.offer_id)
                  }
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[var(--crimson-border)] bg-[var(--crimson-fill)] px-4 py-2.5 text-xs font-medium text-[var(--on-crimson)] hover:bg-[var(--crimson-hover)]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Apply Plan to Simulator</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </motion.button>
              </div>
            </SpotlightCard>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {solution.available_levers.map((lever) => (
                <SpotlightCard
                  key={lever.id}
                  tone={lever.selected ? "slate" : "neutral"}
                  className={cn(
                    "p-4 transition-opacity",
                    lever.selected ? "border-[var(--slate-border)]" : "opacity-60 hover:opacity-95"
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {lever.selected ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--slate-fill)] px-2 py-0.5 text-[10px] font-medium text-[var(--on-slate)]">
                            <CheckCircle2 className="h-3 w-3" /> Selected
                          </span>
                        ) : (
                          <span className="rounded-full bg-[var(--bg-inset)] px-2 py-0.5 text-[10px] text-[var(--ink-subtle)]">
                            Skipped
                          </span>
                        )}
                        <span className="rounded-full bg-[var(--bg-inset)] px-2 py-0.5 text-[10px] capitalize text-[var(--ink-secondary)]">
                          {lever.category}
                        </span>
                      </div>

                      <h4 className="text-sm font-semibold text-[var(--ink-primary)]">{lever.name}</h4>
                    </div>

                    <div className="text-right">
                      <div className="text-base font-semibold text-[var(--slate-text)]">
                        +<AnimatedNumber value={lever.four_year_value} kind="currency" />
                      </div>
                      <div className="text-[10px] font-mono text-[var(--ink-subtle)]">
                        {lever.effort_points} pts · ${lever.roi_per_effort.toLocaleString()}/pt
                      </div>
                    </div>
                  </div>

                  <p className="mt-2 text-xs text-[var(--ink-secondary)]">{lever.description}</p>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2.5 text-[11px]">
                    <span className="text-[var(--ink-subtle)]">{lever.feasibility_note}</span>
                    <button
                      type="button"
                      onClick={() => toggleExclude(lever.id)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[var(--border-subtle)] px-2 py-0.5 text-[10px] text-[var(--ink-secondary)] hover:border-[var(--crimson-border)] hover:text-[var(--crimson-text)]"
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
