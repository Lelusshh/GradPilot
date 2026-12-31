"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ExternalLink, RefreshCw, Sparkles } from "lucide-react";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { SkeletonBlock } from "@/components/ui/SkeletonLoader";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { api } from "@/lib/api";
import type { GradBuddyPlanResult, SimulationParams, UniversityOffer } from "@/lib/types";
import { cn } from "@/lib/utils";

interface GradBuddyLiveCardProps {
  offer: UniversityOffer;
  params: SimulationParams;
}

export function GradBuddyLiveCard({ offer, params }: GradBuddyLiveCardProps) {
  const [plan, setPlan] = useState<GradBuddyPlanResult | null>(null);
  const [loading, setLoading] = useState(false);
  const requestIdRef = useRef(0);

  const fetchPlan = useCallback(async () => {
    const reqId = ++requestIdRef.current;
    setLoading(true);
    try {
      const res = await api.getGradBuddyPlan(offer, params);
      if (reqId === requestIdRef.current) {
        setPlan(res);
      }
    } catch {
      if (reqId === requestIdRef.current) {
        setPlan({
          available: false,
          engine: "highs-wasm",
          version: "",
          outcome_kind: "offline",
          title: "",
          lead: "",
          details: [],
          fixes: [],
          total_borrowed: 0,
          total_cost: 0,
          minimum_total_cost: 0,
          savings_vs_minimum: 0,
          matched_college_name: offer.name,
          exact_ipeds_match: false,
          error: "Start backend on :8000 to sync live GradBuddy Plan API.",
        });
      }
    } finally {
      if (reqId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [offer, params]);

  // Debounced live sync with plan.gradbuddy.io whenever offer or flight params settle
  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchPlan();
    }, 550);
    return () => window.clearTimeout(timer);
  }, [
    fetchPlan,
    offer.id,
    params.major,
    params.housing_mode,
    params.work_study_hours_per_week,
    params.work_study_hourly_wage,
    params.family_annual_contribution,
    params.external_scholarships_annual,
    params.loan_apr,
    params.repayment_term_years,
    params.extra_four_year_savings,
    params.hidden_costs.enabled,
    params.hidden_costs.visa_fees,
    params.hidden_costs.health_insurance,
    params.hidden_costs.flights,
    params.hidden_costs.tuition_inflation,
  ]);

  return (
    <SpotlightCard tone={plan?.outcome_kind === "no-plan" ? "crimson" : "slate"} className="p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "h-2 w-2 rounded-full",
              plan?.available ? "bg-[#10B981] shadow-[0_0_8px_#10B981]" : "bg-[var(--ink-subtle)]"
            )}
          />
          <span className="text-xs font-semibold text-[var(--ink-primary)]">
            GradBuddy Plan API
          </span>
          <span className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--ink-secondary)]">
            {plan?.available ? `plan.gradbuddy.io · ${plan.engine}` : "Syncing..."}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={loading}
            onClick={() => void fetchPlan()}
            title="Refresh live GradBuddy Plan"
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-2 py-1 text-[11px] text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)] disabled:opacity-50"
          >
            <RefreshCw className={cn("h-3 w-3", loading && "animate-spin")} />
            <span>Sync</span>
          </button>

          {plan?.available && plan.share_url && (
            <a
              href={plan.share_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--crimson-border)] bg-[var(--crimson-fill)] px-3 py-1.5 text-xs font-medium text-[var(--on-crimson)] transition-colors hover:bg-[var(--crimson-hover)]"
            >
              <span>Open in GradBuddy</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>

      {loading && !plan ? (
        <div className="mt-3 space-y-2">
          <SkeletonBlock className="h-4 w-3/4" />
          <SkeletonBlock className="h-3 w-full" />
        </div>
      ) : plan?.available ? (
        <div className="mt-3 space-y-2.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h4
              className={cn(
                "text-sm font-semibold",
                plan.outcome_kind === "no-plan"
                  ? "text-[var(--crimson-text)]"
                  : "text-[var(--ink-primary)]"
              )}
            >
              {plan.title}
            </h4>
            {plan.savings_vs_minimum > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#10B981]/30 bg-[#10B981]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#10B981]">
                <Sparkles className="h-3 w-3" />
                Saves <AnimatedNumber value={plan.savings_vs_minimum} kind="currency" /> vs minimums
              </span>
            )}
          </div>

          {plan.lead && (
            <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">{plan.lead}</p>
          )}

          {plan.fixes.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {plan.fixes.slice(0, 2).map((fix, idx) => (
                <span
                  key={idx}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-2.5 py-1 text-[11px] text-[var(--ink-secondary)]"
                >
                  <strong className="text-[var(--ink-primary)]">{fix.title}:</strong>{" "}
                  {fix.amount || fix.body}
                </span>
              ))}
            </div>
          )}
        </div>
      ) : (
        <p className="mt-2.5 text-xs text-[var(--ink-subtle)]">
          {plan?.error || "Connect backend to fetch live HiGHS-WASM optimization and signed GradBuddy share link."}
        </p>
      )}
    </SpotlightCard>
  );
}
