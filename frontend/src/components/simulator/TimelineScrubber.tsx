"use client";

import React from "react";
import { motion } from "framer-motion";
import { Award, CheckCircle2, Flag, GraduationCap, TrendingUp } from "lucide-react";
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
  const activePoint =
    result.trajectory.find((pt) => pt.year_index === selectedYear) ?? result.trajectory[3];

  const milestoneIcon = (label: string) => {
    if (label.includes("Graduation")) return GraduationCap;
    if (label.includes("Debt-Free")) return CheckCircle2;
    if (label.includes("Break-Even")) return Flag;
    if (label.includes("$")) return TrendingUp;
    return Award;
  };

  return (
    <div className="space-y-4 rounded-xl border border-white/[0.08] bg-[#09090B]/70 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-[#FAFAFA]">
            Interactive 10-Year Timeline Scrubber
          </div>
          <p className="text-[11px] text-[#A1A1AA]">
            Drag or click Years 1–10 to inspect cashflow snapshots and milestone triggers
          </p>
        </div>

        {/* Dynamic Milestone Badges Strip */}
        <div className="flex flex-wrap items-center gap-1.5">
          {result.milestones.map((ms) => {
            const Icon = milestoneIcon(ms.label);
            const isHighlighted = ms.year_index === selectedYear;
            const colorClass =
              ms.kind === "graduation"
                ? "border-[#F59E0B]/35 bg-[#F59E0B]/12 text-[#F59E0B]"
                : ms.kind === "debt_free" || ms.kind === "net_worth"
                ? "border-[#10B981]/35 bg-[#10B981]/12 text-[#10B981]"
                : "border-white/[0.16] bg-white/[0.06] text-[#FAFAFA]";

            return (
              <motion.button
                key={`${ms.label}-${ms.year_index}`}
                type="button"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                transition={SPRING_CONFIG}
                onClick={() => onSelectYear(ms.year_index)}
                title={ms.detail}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-medium transition-all",
                  colorClass,
                  isHighlighted && "ring-2 ring-[#10B981]/60 ring-offset-1 ring-offset-[#09090B]"
                )}
              >
                <Icon className="h-3 w-3" />
                <span>{ms.label}</span>
                <span className="tabular-nums-mono opacity-80">Yr {ms.year_index}</span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Tactile 10-Year Interactive Track */}
      <div className="space-y-2">
        <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10">
          {result.trajectory.map((pt) => {
            const active = pt.year_index === selectedYear;
            const hasMilestone = pt.milestones.length > 0;
            return (
              <button
                key={pt.year_index}
                type="button"
                onMouseEnter={() => onSelectYear(pt.year_index)}
                onClick={() => onSelectYear(pt.year_index)}
                className={cn(
                  "relative flex flex-col items-center rounded-lg border px-1.5 py-2 text-center transition-colors",
                  active
                    ? "border-[#10B981]/50 text-[#FAFAFA]"
                    : "border-white/[0.06] bg-[#111113] text-[#A1A1AA] hover:border-white/[0.15] hover:text-[#FAFAFA]"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="timelineActiveYear"
                    transition={SPRING_CONFIG}
                    className="absolute inset-0 rounded-lg bg-[#10B981]/15"
                  />
                )}
                <span className="relative z-10 text-[11px] font-semibold tabular-nums-mono">
                  Yr {pt.year_index}
                </span>
                <span className="relative z-10 text-[10px] tabular-nums-mono text-[#71717A]">
                  {pt.calendar_year}
                </span>
                <span
                  className={cn(
                    "relative z-10 mt-1 h-1.5 w-1.5 rounded-full",
                    hasMilestone
                      ? pt.year_index === 4
                        ? "bg-[#F59E0B] shadow-[0_0_6px_#F59E0B]"
                        : "bg-[#10B981] shadow-[0_0_6px_#10B981]"
                      : "bg-[#27272A]"
                  )}
                />
              </button>
            );
          })}
        </div>

        {/* Continuous Range Scrubber */}
        <input
          type="range"
          aria-label="Scrub 10-year timeline"
          min={1}
          max={10}
          step={1}
          value={selectedYear}
          onChange={(e) => onSelectYear(parseInt(e.target.value, 10))}
          className="fintech-slider"
          style={{
            background: `linear-gradient(to right, #10B981 0%, #10B981 ${((selectedYear - 1) / 9) * 100}%, #27272A ${((selectedYear - 1) / 9) * 100}%, #27272A 100%)`,
          }}
        />
      </div>

      {/* Selected Year Telemetry Readout */}
      {activePoint && (
        <div className="grid grid-cols-2 gap-3 border-t border-white/[0.08] pt-3 sm:grid-cols-4">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-[#71717A]">
              {activePoint.label}
            </div>
            <div className="mt-0.5 text-sm font-semibold text-[#FAFAFA] tabular-nums-mono">
              {activePoint.calendar_year}{" "}
              <span className="text-[11px] font-normal text-[#A1A1AA]">
                ({activePoint.phase === "university" ? "In School" : "Working"})
              </span>
            </div>
          </div>

          <div>
            <div className="text-[10px] uppercase tracking-wider text-[#71717A]">Net Worth</div>
            <div
              className={cn(
                "mt-0.5 text-sm font-semibold",
                activePoint.cumulative_net_worth >= 0 ? "text-[#10B981]" : "text-[#F43F5E]"
              )}
            >
              <AnimatedNumber value={activePoint.cumulative_net_worth} kind="currency" />
            </div>
          </div>

          <div>
            <div className="text-[10px] uppercase tracking-wider text-[#71717A]">Remaining Debt</div>
            <div className="mt-0.5 text-sm font-semibold text-[#F43F5E]">
              <AnimatedNumber value={activePoint.cumulative_debt} kind="currency" />
            </div>
          </div>

          <div>
            <div className="text-[10px] uppercase tracking-wider text-[#71717A]">
              {activePoint.phase === "post_grad" ? "Gross Salary" : "Annual Cost + Hidden"}
            </div>
            <div className="mt-0.5 text-sm font-semibold text-[#FAFAFA]">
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
