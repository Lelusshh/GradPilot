"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  CalendarCheck2,
  Globe2,
  Landmark,
  ShieldCheck,
  Trash2,
  TrendingUp,
  Wallet,
} from "lucide-react";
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
  resilienceColorClass,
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

  // Cost composition bar shares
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
      {/* Student Profile & Active Offer Selector Strip */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="rounded-xl border border-white/[0.08] bg-[#111113] px-3 py-1.5 text-xs">
            <span className="font-semibold text-[#FAFAFA]">{profile.name}</span>
            <span className="mx-2 text-[#27272A]">|</span>
            <span className="text-[#A1A1AA]">{profile.high_school}</span>
            <span className="mx-2 text-[#27272A]">|</span>
            <span className="tabular-nums-mono text-[#10B981]">{profile.gpa.toFixed(2)} GPA</span>
          </div>
          {disguisedLetterLoans > 10000 && (
            <button
              type="button"
              onClick={() => onJumpToTab("xray")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#F43F5E]/30 bg-[#F43F5E]/10 px-3 py-1.5 text-xs font-medium text-[#F43F5E] transition-colors hover:bg-[#F43F5E]/20"
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>
                ${disguisedLetterLoans.toLocaleString()}/yr packaged loans detected — Audit in X-Ray
              </span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onJumpToTab("stress-test")}
            className="rounded-lg border border-[#F59E0B]/30 bg-[#F59E0B]/10 px-3 py-1.5 text-xs font-medium text-[#F59E0B] transition-colors hover:bg-[#F59E0B]/20"
          >
            Stress-Test Shocks →
          </button>
          <button
            type="button"
            onClick={() => onJumpToTab("gap-closer")}
            className="rounded-lg border border-[#10B981]/30 bg-[#10B981]/10 px-3 py-1.5 text-xs font-medium text-[#10B981] transition-colors hover:bg-[#10B981]/20"
          >
            Optimize Gap-Closer →
          </button>
        </div>
      </div>

      {/* Contrasting Offer Switcher Cards */}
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
                  ? "border-[#10B981]/60 bg-[#111113] shadow-[0_0_24px_-10px_rgba(16,185,129,0.55)]"
                  : "border-white/[0.08] bg-[#111113]/75 hover:border-white/[0.18]"
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  {offer.is_international ? (
                    <Globe2 className="h-4 w-4 text-[#F59E0B]" />
                  ) : (
                    <Landmark
                      className={cn(
                        "h-4 w-4",
                        offer.category === "public_us" ? "text-[#10B981]" : "text-[#F43F5E]"
                      )}
                    />
                  )}
                  <span className="text-[10px] font-medium uppercase tracking-wider text-[#A1A1AA]">
                    {categoryLabel(offer.category)}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  {r && (
                    <span
                      className={cn(
                        "rounded-full border px-2 py-0.5 text-[10px] font-semibold tabular-nums-mono",
                        resilienceBadgeStyle(r.resilience_tier)
                      )}
                    >
                      {r.resilience_score}/100
                    </span>
                  )}
                  {offer.source !== "demo" && offers.length > 1 && (
                    <button
                      type="button"
                      title="Remove imported offer"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteOffer(offer.id);
                      }}
                      className="rounded-md p-1 text-[#71717A] opacity-0 transition-opacity hover:bg-[#F43F5E]/15 hover:text-[#F43F5E] group-hover:opacity-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-2 truncate text-sm font-semibold text-[#FAFAFA]">{offer.short_name}</div>
              <div className="truncate text-[11px] text-[#71717A]">{offer.location}</div>

              {r && (
                <div className="mt-3 flex items-baseline justify-between border-t border-white/[0.06] pt-2.5 text-xs">
                  <div>
                    <span className="text-[10px] text-[#71717A]">Grad Debt</span>
                    <div className="font-semibold text-[#F43F5E]">
                      <AnimatedNumber value={r.total_debt_at_graduation} kind="currency" />
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-[#71717A]">Yr-10 Net Worth</span>
                    <div
                      className={cn(
                        "font-semibold",
                        r.year_10_net_worth >= 0 ? "text-[#10B981]" : "text-[#F43F5E]"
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

      {/* 4-Card KPI Telemetry Bento Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SpotlightCard tone="amber" className="p-4">
          <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
            <span>4-Year Total Net Cost</span>
            <Wallet className="h-4 w-4 text-[#F59E0B]" />
          </div>
          <div className="mt-2 text-2xl font-semibold text-[#FAFAFA]">
            <AnimatedNumber value={result.four_year_net_cost} kind="currency" />
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[11px]">
            <span className="text-[#10B981] tabular-nums-mono">
              Free Aid: -<AnimatedNumber value={result.four_year_free_aid} kind="currency" />
            </span>
            <span className="text-[#F59E0B] tabular-nums-mono">
              Hidden: +<AnimatedNumber value={result.four_year_hidden_costs} kind="currency" />
            </span>
          </div>
        </SpotlightCard>

        <SpotlightCard tone="rose" className="p-4">
          <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
            <span>Total Debt at Graduation</span>
            <AlertTriangle className="h-4 w-4 text-[#F43F5E]" />
          </div>
          <div className="mt-2 text-2xl font-semibold text-[#F43F5E]">
            <AnimatedNumber value={result.total_debt_at_graduation} kind="currency" />
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#A1A1AA]">
            <span>
              Payment:{" "}
              <span className="font-semibold text-[#FAFAFA]">
                <AnimatedNumber value={result.monthly_loan_payment} kind="currency" suffix="/mo" />
              </span>
            </span>
            <span className="tabular-nums-mono text-[#F59E0B]">
              <AnimatedNumber value={result.monthly_payment_burden_pct} kind="percent" /> of net pay
            </span>
          </div>
        </SpotlightCard>

        <SpotlightCard tone="emerald" className="p-4">
          <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
            <span>Debt-Free Date &amp; Break-Even</span>
            <CalendarCheck2 className="h-4 w-4 text-[#10B981]" />
          </div>
          <div className="mt-2 text-2xl font-semibold tabular-nums-mono text-[#FAFAFA]">
            {result.debt_free_date}
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#A1A1AA]">
            <span>
              Break-Even:{" "}
              <span className="font-semibold text-[#10B981] tabular-nums-mono">
                {result.break_even_year
                  ? `Year ${result.break_even_year} (${result.break_even_calendar_year})`
                  : "Year 10+"}
              </span>
            </span>
            <span className="tabular-nums-mono">
              APR <AnimatedNumber value={result.effective_loan_apr} kind="percent" />
            </span>
          </div>
        </SpotlightCard>

        <SpotlightCard
          tone={result.resilience_score >= 68 ? "emerald" : result.resilience_score >= 50 ? "amber" : "rose"}
          className="p-4"
        >
          <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
            <span>Year-10 Net Worth &amp; Resilience</span>
            <ShieldCheck className={cn("h-4 w-4", resilienceColorClass(result.resilience_score))} />
          </div>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span
              className={cn(
                "text-2xl font-semibold",
                result.year_10_net_worth >= 0 ? "text-[#10B981]" : "text-[#F43F5E]"
              )}
            >
              <AnimatedNumber value={result.year_10_net_worth} kind="currency" />
            </span>
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold",
                resilienceBadgeStyle(result.resilience_tier)
              )}
            >
              <AnimatedNumber value={result.resilience_score} kind="integer" />
              <span className="text-[10px] opacity-80">/100</span>
            </span>
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#A1A1AA]">
            <span>
              Tier: <span className="font-medium text-[#FAFAFA]">{result.resilience_tier}</span>
            </span>
            <span className="tabular-nums-mono">
              DTI <AnimatedNumber value={result.debt_to_income_ratio} kind="percent" />
            </span>
          </div>
        </SpotlightCard>
      </div>

      {/* Main Workspace Grid: Left 8 Cols (Chart + Scrubber + Funding Bar) | Right 4 Cols (Flight Controls) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          <SpotlightCard className="p-5 space-y-5">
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

          {/* 4-Year Funding Composition Breakdown */}
          <SpotlightCard className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-[#FAFAFA]">
                  4-Year Cost Coverage Anatomy — {activeOffer.name}
                </h3>
                <p className="text-xs text-[#A1A1AA]">
                  How your{" "}
                  <span className="tabular-nums-mono text-[#FAFAFA]">
                    <AnimatedNumber value={totalFourYearCost} kind="currency" />
                  </span>{" "}
                  total 4-year outlay (sticker + hidden costs) is financed
                </p>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-[#A1A1AA]">
                <TrendingUp className="h-3.5 w-3.5 text-[#10B981]" />
                <span>
                  Lifetime Interest:{" "}
                  <span className="font-semibold text-[#F43F5E]">
                    <AnimatedNumber value={result.total_interest_paid} kind="currency" />
                  </span>
                </span>
              </div>
            </div>

            {/* Segmented Horizontal Progress Bar */}
            <div className="mt-4 flex h-3.5 w-full overflow-hidden rounded-full bg-[#27272A]">
              <motion.div
                initial={false}
                animate={{ width: `${freeAidShare}%` }}
                transition={SPRING_CONFIG}
                className="bg-[#10B981]"
                title="Free Money (Grants & Scholarships)"
              />
              <motion.div
                initial={false}
                animate={{ width: `${workShare}%` }}
                transition={SPRING_CONFIG}
                className="bg-[#F59E0B]"
                title="Work-Study Earnings"
              />
              <motion.div
                initial={false}
                animate={{ width: `${familyShare}%` }}
                transition={SPRING_CONFIG}
                className="bg-[#FAFAFA]/80"
                title="Family & External Aid + Applied Gap-Closer"
              />
              <motion.div
                initial={false}
                animate={{ width: `${debtShare}%` }}
                transition={SPRING_CONFIG}
                className="bg-[#F43F5E]"
                title="Borrowed Debt"
              />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-white/[0.06] bg-[#09090B]/70 p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-[#A1A1AA]">
                  <span className="h-2 w-2 rounded-full bg-[#10B981]" />
                  Free Grants
                </div>
                <div className="mt-1 text-sm font-semibold text-[#10B981]">
                  <AnimatedNumber value={result.four_year_free_aid} kind="currency" />
                </div>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-[#09090B]/70 p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-[#A1A1AA]">
                  <span className="h-2 w-2 rounded-full bg-[#F59E0B]" />
                  Work-Study
                </div>
                <div className="mt-1 text-sm font-semibold text-[#F59E0B]">
                  <AnimatedNumber value={result.four_year_work_earnings} kind="currency" />
                </div>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-[#09090B]/70 p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-[#A1A1AA]">
                  <span className="h-2 w-2 rounded-full bg-[#FAFAFA]" />
                  Family &amp; Ext.
                </div>
                <div className="mt-1 text-sm font-semibold text-[#FAFAFA]">
                  <AnimatedNumber value={result.four_year_family_and_ext_aid} kind="currency" />
                </div>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-[#09090B]/70 p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-[#A1A1AA]">
                  <span className="h-2 w-2 rounded-full bg-[#F43F5E]" />
                  Debt Principal + Int.
                </div>
                <div className="mt-1 text-sm font-semibold text-[#F43F5E]">
                  <AnimatedNumber value={result.total_debt_at_graduation} kind="currency" />
                </div>
              </div>
            </div>
          </SpotlightCard>
        </div>

        {/* Right Column: Flight Controls */}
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
