"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  Globe2,
  Landmark,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { useTheme } from "@/components/theme/ThemeProvider";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { UniversityDropdown } from "@/components/ui/UniversityDropdown";
import type { CatalogUniversity } from "@/lib/university-catalog";
import { FlightControls } from "./FlightControls";
import { GradBuddyLiveCard } from "./GradBuddyLiveCard";
import { TimelineScrubber } from "./TimelineScrubber";
import { TrajectoryChart } from "./TrajectoryChart";
import type {
  SimulationParams,
  SimulationResult,
  StudentProfile,
  UniversityOffer,
} from "@/lib/types";
import {
  cn,
  resilienceBadgeStyle,
  SPRING_CONFIG,
} from "@/lib/utils";

interface SimulatorViewProps {
  profile: StudentProfile;
  profileConfigured: boolean;
  offers: UniversityOffer[];
  activeOfferId: string;
  onSelectOffer: (offerId: string) => void;
  onDeleteOffer: (offerId: string) => void;
  params: SimulationParams;
  onChangeParams: (updater: (prev: SimulationParams) => SimulationParams) => void;
  resultsByOffer: Record<string, SimulationResult>;
  majors: string[];
  onJumpToTab: (tab: "compare" | "stress-test" | "gap-closer" | "xray") => void;
  onOpenAddOffer: () => void;
  onOpenEditProfile: () => void;
  onAddCatalogUniversity: (uni: CatalogUniversity) => Promise<void>;
}

export function SimulatorView({
  profile,
  profileConfigured,
  offers,
  activeOfferId,
  onSelectOffer,
  onDeleteOffer,
  params,
  onChangeParams,
  resultsByOffer,
  majors,
  onJumpToTab,
  onOpenAddOffer,
  onOpenEditProfile,
  onAddCatalogUniversity,
}: SimulatorViewProps) {
  const { isDark } = useTheme();
  const [selectedYear, setSelectedYear] = useState<number>(4);

  const activeOffer = offers.find((o) => o.id === activeOfferId) ?? offers[0];
  const result = resultsByOffer[activeOffer?.id];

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
    <div className="space-y-4">
      {/* Top Workspace Control Bar: Accented Edit Profile + Offer Switcher + Examples */}
      <SpotlightCard className="z-30 overflow-visible p-4">
        <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
          {/* Student Profile + Accented Edit CTA */}
          <div className="flex flex-wrap items-center gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-[var(--ink-primary)]">
                  {profileConfigured ? profile.name : "Your Student Profile"}
                </span>
                {profileConfigured && (
                  <span className="rounded-md bg-[var(--bg-inset)] px-1.5 py-0.5 text-[11px] font-medium tabular-nums-mono text-[var(--ink-secondary)]">
                    {profile.gpa.toFixed(2)} GPA
                  </span>
                )}
              </div>
              <div className="text-xs text-[var(--ink-secondary)]">
                {profileConfigured
                  ? `${profile.high_school} · ${params.major}`
                  : `Add your name & school · ${params.major}`}
              </div>
            </div>

            {/* Strongly Accented Crimson Edit Button */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              transition={SPRING_CONFIG}
              onClick={onOpenEditProfile}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--crimson-border)] bg-[var(--crimson-fill)] px-3.5 py-2 text-xs font-semibold text-[var(--on-crimson)] shadow-sm transition-colors hover:bg-[var(--crimson-hover)]"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>{profileConfigured ? "Edit Profile" : "Set Up Profile"}</span>
            </motion.button>
          </div>

          {/* Right Quick Actions */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <UniversityDropdown
              label="Universities"
              align="right"
              selectedOfferNames={offers.map((o) => o.name)}
              onCreateCustom={onOpenAddOffer}
              onSelect={onAddCatalogUniversity}
            />
            <button
              type="button"
              onClick={onOpenAddOffer}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 py-1.5 font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--slate-border)]"
            >
              <Plus className="h-3.5 w-3.5 text-[var(--slate-text)]" />
              <span>Add Offer</span>
            </button>
            <button
              type="button"
              onClick={() => onJumpToTab("stress-test")}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 font-medium text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
            >
              Stress-Test →
            </button>
            <button
              type="button"
              onClick={() => onJumpToTab("gap-closer")}
              className="rounded-xl border border-[var(--slate-border)] bg-[var(--slate-soft)] px-3 py-1.5 font-medium text-[var(--slate-text)] transition-opacity hover:opacity-90"
            >
              Gap-Closer →
            </button>
          </div>
        </div>

        {/* Compact Horizontal Offer Tabs */}
        <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] pt-3.5">
          {offers.map((offer) => {
            const r = resultsByOffer[offer.id];
            const isSelected = offer.id === activeOffer.id;
            return (
              <div
                key={offer.id}
                onClick={() => onSelectOffer(offer.id)}
                className={cn(
                  "group relative flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs transition-all",
                  isSelected
                    ? isDark
                      ? "border-[var(--crimson-border)] bg-[#511730] text-[#D3D0CB]"
                      : "border-[#511730] bg-[#511730] text-[#F5F4F1]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-inset)] text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
                )}
              >
                {offer.is_international ? (
                  <Globe2 className="h-3.5 w-3.5 shrink-0 opacity-80" />
                ) : (
                  <Landmark className="h-3.5 w-3.5 shrink-0 opacity-80" />
                )}
                <span className="font-medium">{offer.short_name}</span>
                {r && (
                  <span
                    className={cn(
                      "rounded-md px-1.5 py-0.5 text-[10px] font-semibold tabular-nums-mono",
                      isSelected
                        ? "bg-white/15 text-[#F5F4F1]"
                        : "bg-[var(--bg-surface)] text-[var(--ink-secondary)]"
                    )}
                  >
                    {r.resilience_score}
                  </span>
                )}
                {offers.length > 1 && (
                  <button
                    type="button"
                    title="Remove offer"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteOffer(offer.id);
                    }}
                    className={cn(
                      "rounded p-0.5 transition-opacity",
                      isSelected
                        ? "text-[#D3D0CB]/75 hover:text-white"
                        : "text-[var(--ink-subtle)] opacity-0 hover:text-[var(--crimson-text)] group-hover:opacity-100"
                    )}
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                )}
              </div>
            );
          })}

          {disguisedLetterLoans > 10000 && (
            <button
              type="button"
              onClick={() => onJumpToTab("xray")}
              className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-[var(--crimson-border)] bg-[var(--crimson-soft)] px-2.5 py-1 text-[11px] font-medium text-[var(--crimson-text)] hover:opacity-90"
            >
              <AlertTriangle className="h-3 w-3" />
              ${disguisedLetterLoans.toLocaleString()}/yr loans in letter · X-Ray
            </button>
          )}
        </div>
      </SpotlightCard>

      {/* 4 Compact Above-the-Fold KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        <SpotlightCard tone="stone" className="p-4">
          <div className="text-[11px] font-medium uppercase tracking-wider text-[var(--ink-secondary)]">
            4-Year Net Cost
          </div>
          <div className="mt-1.5 text-2xl font-semibold text-[var(--ink-primary)]">
            <AnimatedNumber value={result.four_year_net_cost} kind="currency" />
          </div>
          <div className="mt-1 flex items-center justify-between text-[11px] text-[var(--ink-subtle)] tabular-nums-mono">
            <span>Aid -<AnimatedNumber value={result.four_year_free_aid} kind="currency" /></span>
            <span className="text-[var(--crimson-text)]">
              +<AnimatedNumber value={result.four_year_hidden_costs} kind="currency" /> hidden
            </span>
          </div>
        </SpotlightCard>

        <SpotlightCard tone="crimson" className="p-4">
          <div className="text-[11px] font-medium uppercase tracking-wider text-[var(--ink-secondary)]">
            Debt at Graduation
          </div>
          <div className="mt-1.5 text-2xl font-semibold text-[var(--crimson-text)]">
            <AnimatedNumber value={result.total_debt_at_graduation} kind="currency" />
          </div>
          <div className="mt-1 flex items-center justify-between text-[11px] text-[var(--ink-secondary)]">
            <span className="font-medium text-[var(--ink-primary)]">
              <AnimatedNumber value={result.monthly_loan_payment} kind="currency" suffix="/mo" />
            </span>
            <span className="tabular-nums-mono">
              <AnimatedNumber value={result.monthly_payment_burden_pct} kind="percent" /> net pay
            </span>
          </div>
        </SpotlightCard>

        <SpotlightCard tone="slate" className="p-4">
          <div className="text-[11px] font-medium uppercase tracking-wider text-[var(--ink-secondary)]">
            Debt-Free Date
          </div>
          <div className="mt-1.5 text-2xl font-semibold tabular-nums-mono text-[var(--ink-primary)]">
            {result.debt_free_date}
          </div>
          <div className="mt-1 flex items-center justify-between text-[11px] text-[var(--ink-subtle)]">
            <span>
              Break-even{" "}
              <span className="font-medium text-[var(--slate-text)] tabular-nums-mono">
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
          className="p-4"
        >
          <div className="text-[11px] font-medium uppercase tracking-wider text-[var(--ink-secondary)]">
            Year-10 Net Worth
          </div>
          <div className="mt-1.5 flex items-baseline justify-between gap-2">
            <span
              className={cn(
                "text-2xl font-semibold",
                result.year_10_net_worth >= 0 ? "text-[var(--slate-text)]" : "text-[var(--crimson-text)]"
              )}
            >
              <AnimatedNumber value={result.year_10_net_worth} kind="currency" />
            </span>
            <span
              className={cn(
                "rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                resilienceBadgeStyle(result.resilience_tier)
              )}
            >
              <AnimatedNumber value={result.resilience_score} kind="integer" />/100
            </span>
          </div>
          <div className="mt-1 flex items-center justify-between text-[11px] text-[var(--ink-subtle)]">
            <span>{result.resilience_tier}</span>
            <span className="tabular-nums-mono">
              DTI <AnimatedNumber value={result.debt_to_income_ratio} kind="percent" />
            </span>
          </div>
        </SpotlightCard>
      </div>

      {/* Main Split Workspace: Left 8 Cols (Unified Chart + Scrubber + Funding Bar + GradBuddy Live) | Right 4 Cols (Flight Controls) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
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

            {/* Integrated 4-Year Financing Strip */}
            <div className="border-t border-[var(--border-subtle)] pt-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                <span className="font-semibold text-[var(--ink-primary)]">
                  4-Year Coverage ({activeOffer.short_name}) ·{" "}
                  <span className="tabular-nums-mono font-normal text-[var(--ink-secondary)]">
                    <AnimatedNumber value={totalFourYearCost} kind="currency" />
                  </span>
                </span>
                <span className="text-[var(--ink-secondary)]">
                  Lifetime interest:{" "}
                  <span className="font-semibold text-[var(--crimson-text)]">
                    <AnimatedNumber value={result.total_interest_paid} kind="currency" />
                  </span>
                </span>
              </div>

              <div className="mt-3 flex h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-track)]">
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
                  className="bg-[#D3D0CB]"
                />
                <motion.div
                  initial={false}
                  animate={{ width: `${debtShare}%` }}
                  transition={SPRING_CONFIG}
                  className="bg-[#511730] dark:bg-[#9E2B53]"
                />
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                <div>
                  <div className="text-[11px] text-[var(--ink-subtle)]">Free Grants</div>
                  <div className="font-semibold text-[var(--ink-primary)]">
                    <AnimatedNumber value={result.four_year_free_aid} kind="currency" />
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[var(--ink-subtle)]">Work-Study</div>
                  <div className="font-semibold text-[var(--ink-primary)]">
                    <AnimatedNumber value={result.four_year_work_earnings} kind="currency" />
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[var(--ink-subtle)]">Family &amp; Ext.</div>
                  <div className="font-semibold text-[var(--ink-primary)]">
                    <AnimatedNumber value={result.four_year_family_and_ext_aid} kind="currency" />
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[var(--ink-subtle)]">Borrowed Debt</div>
                  <div className="font-semibold text-[var(--crimson-text)]">
                    <AnimatedNumber value={result.total_debt_at_graduation} kind="currency" />
                  </div>
                </div>
              </div>
            </div>
          </SpotlightCard>

          <GradBuddyLiveCard offer={activeOffer} params={params} />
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
