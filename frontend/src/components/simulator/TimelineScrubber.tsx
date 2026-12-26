"use client";

import React from "react";
import { motion } from "framer-motion";
import { Award, CheckCircle2, Flag, GraduationCap, TrendingUp } from "lucide-react";
import { useTheme } from "@/components/theme/ThemeProvider";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import type { SimulationResult } from "@/lib/types";
import { cn, SPRING_CONFIG } from "@/lib/utils";

interface TimelineScrubberProps {
  result: SimulationResult;
  selectedYear: number;
  onSelectYear: (yearIndex: number) => void;
}

export function TimelineScrubber({
  result,
  selectedYear,
  onSelectYear,
}: TimelineScrubberProps) {
  const { isDark } = useTheme();
  const activePoint =
    result.trajectory.find((pt) => pt.year_index === selectedYear) ?? result.trajectory[3];

  const milestoneIcon = (label: string) => {
    if (label.includes("Graduation")) return GraduationCap;
    if (label.includes("Debt-Free")) return CheckCircle2;
    if (label.includes("Break-Even")) return Flag;
    if (label.includes("$")) return TrendingUp;
    return Award;
  };

  const fillHex = isDark ? "#6D8591" : "#4F646F";
  const trackHex = isDark ? "#34322F" : "#D3D0CB";

  return (
    <div className="space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-medium text-[var(--ink-primary)]">
          10-Year Timeline Scrubber
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {result.milestones.map((ms) => {
            const Icon = milestoneIcon(ms.label);
            const isHighlighted = ms.year_index === selectedYear;
            const colorClass =
              ms.kind === "graduation"
                ? "border-[var(--crimson-border)] bg-[var(--crimson-soft)] text-[var(--crimson-text)]"
                : "border-[var(--slate-border)] bg-[var(--bg-surface)] text-[var(--slate-text)]";

            return (
              <button
                key={`${ms.label}-${ms.year_index}`}
                type="button"
                onClick={() => onSelectYear(ms.year_index)}
                title={ms.detail}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-medium transition-all",
                  colorClass,
                  isHighlighted && "border-[var(--crimson-border)] bg-[var(--crimson-fill)] text-[var(--on-crimson)]"
                )}
              >
                <Icon className="h-3 w-3" />
                <span>{ms.label}</span>
                <span className="tabular-nums-mono opacity-80">Yr {ms.year_index}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 10-Year Cells */}
      <div className="space-y-2.5">
        <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10">
          {result.trajectory.map((pt) => {
            const active = pt.year_index === selectedYear;
            const hasMilestone = pt.milestones.length > 0;
            return (
              <button
                key={pt.year_index}
                type="button"
                onClick={() => onSelectYear(pt.year_index)}
                className={cn(
                  "relative flex flex-col items-center rounded-lg border px-1.5 py-2 text-center transition-colors",
                  active
                    ? "border-[var(--crimson-border)] text-[var(--on-crimson)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="timelineActiveYear"
                    transition={SPRING_CONFIG}
                    className="absolute inset-0 rounded-lg bg-[var(--crimson-fill)]"
                  />
                )}
                <span className="relative z-10 text-[11px] font-semibold tabular-nums-mono">
                  Yr {pt.year_index}
                </span>
                <span
                  className={cn(
                    "relative z-10 text-[10px] tabular-nums-mono",
                    active ? "text-[#D3D0CB]/80" : "text-[var(--ink-subtle)]"
                  )}
                >
                  {pt.calendar_year}
                </span>
                <span
                  className={cn(
                    "relative z-10 mt-1 h-1.5 w-1.5 rounded-full",
                    hasMilestone
                      ? active
                        ? "bg-[#D3D0CB]"
                        : pt.year_index === 4
                        ? "bg-[var(--crimson-text)]"
                        : "bg-[var(--slate-text)]"
                      : active
                      ? "bg-[#D3D0CB]/25"
                      : "bg-[var(--bg-track)]"
                  )}
                />
              </button>
            );
          })}
        </div>

        <div className="w-full py-1 sm:px-[calc(5%-7.5px)]">
          <input
            type="range"
            aria-label="Scrub 10-year timeline"
            min={1}
            max={10}
            step={1}
            value={selectedYear}
            onChange={(e) => onSelectYear(parseInt(e.target.value, 10))}
            className="fintech-slider block w-full"
            style={{
              background: `linear-gradient(to right, ${fillHex} 0%, ${fillHex} ${((selectedYear - 1) / 9) * 100}%, ${trackHex} ${((selectedYear - 1) / 9) * 100}%, ${trackHex} 100%)`,
            }}
          />
        </div>
      </div>

      {/* Year Snapshot */}
      {activePoint && (
        <div className="grid grid-cols-2 gap-3 border-t border-[var(--border-subtle)] pt-3 sm:grid-cols-4">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-[var(--ink-subtle)]">
              {activePoint.label}
            </div>
            <div className="mt-0.5 text-sm font-semibold text-[var(--ink-primary)] tabular-nums-mono">
              {activePoint.calendar_year}
            </div>
          </div>

          <div>
            <div className="text-[10px] uppercase tracking-wider text-[var(--ink-subtle)]">Net Worth</div>
            <div
              className={cn(
                "mt-0.5 text-sm font-semibold",
                activePoint.cumulative_net_worth >= 0 ? "text-[var(--slate-text)]" : "text-[var(--crimson-text)]"
              )}
            >
              <AnimatedNumber value={activePoint.cumulative_net_worth} kind="currency" />
            </div>
          </div>

          <div>
            <div className="text-[10px] uppercase tracking-wider text-[var(--ink-subtle)]">Remaining Debt</div>
            <div className="mt-0.5 text-sm font-semibold text-[var(--crimson-text)]">
              <AnimatedNumber value={activePoint.cumulative_debt} kind="currency" />
            </div>
          </div>

          <div>
            <div className="text-[10px] uppercase tracking-wider text-[var(--ink-subtle)]">
              {activePoint.phase === "post_grad" ? "Gross Salary" : "Annual Outlay"}
            </div>
            <div className="mt-0.5 text-sm font-semibold text-[var(--ink-primary)]">
              <AnimatedNumber
                value={
                  activePoint.phase === "post_grad"
                    ? activePoint.annual_gross_salary
                    : activePoint.annual_tuition_and_living + activePoint.annual_hidden_costs
                }
                kind="currency"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
