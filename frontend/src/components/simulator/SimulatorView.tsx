"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, Globe2, Landmark, Trash2 } from "lucide-react";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { FlightControls } from "./FlightControls";
import { TimelineScrubber } from "./TimelineScrubber";
import { TrajectoryChart } from "./TrajectoryChart";
import type {
  SimulationParams,
  SimulationResult,
  StudentProfile,
  UniversityOffer,
} from "@/lib/types";
import {
  categoryLabel,
  cn,
  resilienceBadgeStyle,
  SPRING_CONFIG,
} from "@/lib/utils";

interface SimulatorViewProps {
  profile: StudentProfile;
  offers: UniversityOffer[];
  activeOfferId: string;
  onSelectOffer: (offerId: string) => void;
  onDeleteOffer: (offerId: string) => void;
  params: SimulationParams;
  onChangeParams: (updater: (prev: SimulationParams) => SimulationParams) => void;
  resultsByOffer: Record<string, SimulationResult>;
  majors: string[];
  onJumpToTab: (tab: "compare" | "stress-test" | "gap-closer" | "xray") => void;
}

export function SimulatorView({
  profile,
  offers,
  activeOfferId,
  onSelectOffer,
  onDeleteOffer,
  params,
  onChangeParams,
  resultsByOffer,
  majors,
  onJumpToTab,
}: SimulatorViewProps) {
  const [selectedYear, setSelectedYear] = useState<number>(4);

  const activeOffer = offers.find((o) => o.id === activeOfferId) ?? offers[0];
  const result = resultsByOffer[activeOffer.id];

  if (!activeOffer || !result) return null;

  const totalFourYearCost = Math.max(1, result.four_year_sticker_cost + result.four_year_hidden_costs);
  const freeAidShare = Math.min(100, (result.four_year_free_aid / totalFourYearCost) * 100);
  const workShare = Math.min(100 - freeAidShare, (result.four_year_work_earnings / totalFourYearCost) * 100);
  const familyShare = Math.min(
    100 - freeAidShare - workShare,
    (result.four_year_family_and_ext_aid / totalFourYearCost) * 100
  );
  const debtShare = Math.max(0, 100 - freeAidShare - workShare - familyShare);

  const disguisedLetterLoans =
    activeOffer.subsidized_loan + activeOffer.unsubsidized_loan + activeOffer.parent_plus_loan;

  return (
    <div className="space-y-5">
      {/* Minimal Profile & Quick Actions Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 text-xs text-[#4F646F]">
          <span className="font-semibold text-[#1E2428]">{profile.name}</span>
          <span>·</span>
          <span>{profile.high_school}</span>
          <span>·</span>
          <span className="tabular-nums-mono">{profile.gpa.toFixed(2)} GPA</span>
          {disguisedLetterLoans > 10000 && (
            <button
              type="button"
              onClick={() => onJumpToTab("xray")}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#511730]/25 bg-[#511730]/[0.07] px-2.5 py-0.5 text-[11px] font-medium text-[#511730] hover:bg-[#511730]/12"
            >
              <AlertTriangle className="h-3 w-3" />
              ${disguisedLetterLoans.toLocaleString()}/yr loans in letter · Audit
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => onJumpToTab("stress-test")}
            className="rounded-lg border border-[#4F646F]/20 bg-[#F5F4F1] px-3 py-1.5 font-medium text-[#4F646F] transition-colors hover:border-[#511730]/40 hover:text-[#511730]"
          >
            Stress-Test →
          </button>
          <button
            type="button"
            onClick={() => onJumpToTab("gap-closer")}
            className="rounded-lg bg-[#511730] px-3 py-1.5 font-medium text-[#F5F4F1] transition-colors hover:bg-[#66203E]"
          >
            Gap-Closer →
          </button>
        </div>
      </div>

      {/* Offer Selector Row */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {offers.map((offer) => {
          const r = resultsByOffer[offer.id];
          const isSelected = offer.id === activeOffer.id;
          return (
            <motion.div
              key={offer.id}
              layout
              transition={SPRING_CONFIG}
              onClick={() => onSelectOffer(offer.id)}
              className={cn(
                "group relative cursor-pointer rounded-2xl border p-4 transition-all",
                isSelected
                  ? "border-[#511730] bg-[#F5F4F1] shadow-[0_2px_10px_rgba(81,23,48,0.08)]"
                  : "border-[#4F646F]/15 bg-[#F5F4F1]/75 hover:border-[#4F646F]/40 hover:bg-[#F5F4F1]"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wider text-[#4F646F]">
                  {offer.is_international ? (
                    <Globe2 className="h-3.5 w-3.5" />
                  ) : (
                    <Landmark className="h-3.5 w-3.5" />
                  )}
                  <span>{categoryLabel(offer.category)}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  {r && (
                    <span
                      className={cn(
                        "rounded-full border px-2 py-0.5 text-[10px] font-semibold tabular-nums-mono",
                        resilienceBadgeStyle(r.resilience_tier)
                      )}
                    >
                      {r.resilience_score}
                    </span>
                  )}
                  {offer.source !== "demo" && offers.length > 1 && (
                    <button
                      type="button"
                      title="Remove offer"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteOffer(offer.id);
                      }}
                      className="rounded p-1 text-[#73828A] opacity-0 transition-opacity hover:text-[#511730] group-hover:opacity-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-2 truncate text-sm font-semibold text-[#1E2428]">{offer.short_name}</div>
              <div className="truncate text-[11px] text-[#73828A]">{offer.location}</div>

              {r && (
                <div className="mt-3 flex items-baseline justify-between border-t border-[#4F646F]/10 pt-2.5 text-xs">
                  <div>
                    <div className="text-[10px] text-[#73828A]">Debt</div>
                    <div className="font-semibold text-[#511730]">
                      <AnimatedNumber value={r.total_debt_at_graduation} kind="currency" />
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-[#73828A]">Yr-10 Net Worth</div>
                    <div
                      className={cn(
                        "font-semibold",
                        r.year_10_net_worth >= 0 ? "text-[#4F646F]" : "text-[#511730]"
                      )}
                    >
                      <AnimatedNumber value={r.year_10_net_worth} kind="currency" />
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* 4 Minimal KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SpotlightCard tone="stone" className="p-5">
          <div className="text-[11px] font-medium uppercase tracking-wider text-[#4F646F]">
            4-Year Net Cost
          </div>
          <div className="mt-2 text-2xl font-semibold text-[#1E2428]">
            <AnimatedNumber value={result.four_year_net_cost} kind="currency" />
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#73828A] tabular-nums-mono">
            <span>
              Aid -<AnimatedNumber value={result.four_year_free_aid} kind="currency" />
            </span>
            <span className="text-[#511730]">
              Hidden +<AnimatedNumber value={result.four_year_hidden_costs} kind="currency" />
            </span>
          </div>
        </SpotlightCard>

        <SpotlightCard tone="crimson" className="p-5">
          <div className="text-[11px] font-medium uppercase tracking-wider text-[#4F646F]">
            Debt at Graduation
          </div>
          <div className="mt-2 text-2xl font-semibold text-[#511730]">
            <AnimatedNumber value={result.total_debt_at_graduation} kind="currency" />
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#4F646F]">
            <span className="font-medium text-[#1E2428]">
              <AnimatedNumber value={result.monthly_loan_payment} kind="currency" suffix="/mo" />
            </span>
            <span className="tabular-nums-mono">
              <AnimatedNumber value={result.monthly_payment_burden_pct} kind="percent" /> of net pay
            </span>
          </div>
        </SpotlightCard>

        <SpotlightCard tone="slate" className="p-5">
          <div className="text-[11px] font-medium uppercase tracking-wider text-[#4F646F]">
            Debt-Free Date
          </div>
          <div className="mt-2 text-2xl font-semibold tabular-nums-mono text-[#1E2428]">
            {result.debt_free_date}
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#73828A]">
            <span>
              Break-even{" "}
              <span className="font-medium text-[#4F646F] tabular-nums-mono">
                {result.break_even_year ? `Yr ${result.break_even_year}` : "Yr 10+"}
              </span>
            </span>
            <span className="tabular-nums-mono">
              <AnimatedNumber value={result.effective_loan_apr} kind="percent" /> APR
            </span>
          </div>
        </SpotlightCard>

        <SpotlightCard
          tone={result.resilience_score >= 68 ? "slate" : "crimson"}
          className="p-5"
        >
          <div className="text-[11px] font-medium uppercase tracking-wider text-[#4F646F]">
            Year-10 Net Worth
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span
              className={cn(
                "text-2xl font-semibold",
                result.year_10_net_worth >= 0 ? "text-[#4F646F]" : "text-[#511730]"
              )}
            >
              <AnimatedNumber value={result.year_10_net_worth} kind="currency" />
            </span>
            <span
              className={cn(
                "rounded-full border px-2 py-0.5 text-[11px] font-semibold",
                resilienceBadgeStyle(result.resilience_tier)
              )}
            >
              <AnimatedNumber value={result.resilience_score} kind="integer" />/100
            </span>
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#73828A]">
            <span>{result.resilience_tier}</span>
            <span className="tabular-nums-mono">
              DTI <AnimatedNumber value={result.debt_to_income_ratio} kind="percent" />
            </span>
          </div>
        </SpotlightCard>
      </div>

      {/* Main Bento Workspace */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          <SpotlightCard className="space-y-5 p-6">
            <TrajectoryChart
              result={result}
              selectedYear={selectedYear}
              onSelectYear={setSelectedYear}
            />
            <TimelineScrubber
              result={result}
              selectedYear={selectedYear}
              onSelectYear={setSelectedYear}
            />
          </SpotlightCard>

          {/* Minimalist 4-Year Financing Composition */}
          <SpotlightCard className="p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-[#1E2428]">
                  4-Year Cost Coverage · {activeOffer.short_name}
                </h3>
                <p className="text-xs text-[#4F646F]">
                  Total outlay{" "}
                  <span className="font-medium text-[#1E2428] tabular-nums-mono">
                    <AnimatedNumber value={totalFourYearCost} kind="currency" />
                  </span>
                </p>
              </div>
              <div className="text-xs text-[#4F646F]">
                Lifetime interest:{" "}
                <span className="font-semibold text-[#511730]">
                  <AnimatedNumber value={result.total_interest_paid} kind="currency" />
                </span>
              </div>
            </div>

            <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-[#D3D0CB]">
              <motion.div
                initial={false}
                animate={{ width: `${freeAidShare}%` }}
                transition={SPRING_CONFIG}
                className="bg-[#4F646F]"
              />
              <motion.div
                initial={false}
                animate={{ width: `${workShare}%` }}
                transition={SPRING_CONFIG}
                className="bg-[#8798A1]"
              />
              <motion.div
                initial={false}
                animate={{ width: `${familyShare}%` }}
                transition={SPRING_CONFIG}
                className="bg-[#B8B4AD]"
              />
              <motion.div
                initial={false}
                animate={{ width: `${debtShare}%` }}
                transition={SPRING_CONFIG}
                className="bg-[#511730]"
              />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div>
                <div className="flex items-center gap-1.5 text-[11px] text-[#4F646F]">
                  <span className="h-2 w-2 rounded-full bg-[#4F646F]" />
                  Free Grants
                </div>
                <div className="mt-1 text-sm font-semibold text-[#1E2428]">
                  <AnimatedNumber value={result.four_year_free_aid} kind="currency" />
                </div>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-[11px] text-[#4F646F]">
                  <span className="h-2 w-2 rounded-full bg-[#8798A1]" />
                  Work-Study
                </div>
                <div className="mt-1 text-sm font-semibold text-[#1E2428]">
                  <AnimatedNumber value={result.four_year_work_earnings} kind="currency" />
                </div>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-[11px] text-[#4F646F]">
                  <span className="h-2 w-2 rounded-full bg-[#B8B4AD]" />
                  Family &amp; Ext.
                </div>
                <div className="mt-1 text-sm font-semibold text-[#1E2428]">
                  <AnimatedNumber value={result.four_year_family_and_ext_aid} kind="currency" />
                </div>
              </div>
              <div>
                <div className="flex items-center gap-1.5 text-[11px] text-[#4F646F]">
                  <span className="h-2 w-2 rounded-full bg-[#511730]" />
                  Borrowed Debt
                </div>
                <div className="mt-1 text-sm font-semibold text-[#511730]">
                  <AnimatedNumber value={result.total_debt_at_graduation} kind="currency" />
                </div>
              </div>
            </div>
          </SpotlightCard>
        </div>

        <div className="lg:col-span-4">
          <FlightControls
            offer={activeOffer}
            params={params}
            result={result}
            majors={majors}
            onChangeParams={onChangeParams}
          />
        </div>
      </div>
    </div>
  );
}
