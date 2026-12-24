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
    <div className="space-y-4 rounded-xl border border-[#4F646F]/12 bg-[#EAE8E3]/70 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-medium text-[#1E2428]">10-Year Timeline Scrubber</div>

        <div className="flex flex-wrap items-center gap-1.5">
          {result.milestones.map((ms) => {
            const Icon = milestoneIcon(ms.label);
            const isHighlighted = ms.year_index === selectedYear;
            const colorClass =
              ms.kind === "graduation"
                ? "border-[#511730]/25 bg-[#511730]/8 text-[#511730]"
                : "border-[#4F646F]/25 bg-[#F5F4F1] text-[#2C3A42]";

            return (
              <button
                key={`${ms.label}-${ms.year_index}`}
                type="button"
                onClick={() => onSelectYear(ms.year_index)}
                title={ms.detail}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-medium transition-all",
                  colorClass,
                  isHighlighted && "border-[#511730] bg-[#511730] text-[#F5F4F1]"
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
                onMouseEnter={() => onSelectYear(pt.year_index)}
                onClick={() => onSelectYear(pt.year_index)}
                className={cn(
                  "relative flex flex-col items-center rounded-lg border px-1.5 py-2 text-center transition-colors",
                  active
                    ? "border-[#511730]/40 text-[#F5F4F1]"
                    : "border-[#4F646F]/12 bg-[#F5F4F1] text-[#4F646F] hover:border-[#4F646F]/35 hover:text-[#1E2428]"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="timelineActiveYear"
                    transition={SPRING_CONFIG}
                    className="absolute inset-0 rounded-lg bg-[#511730]"
                  />
                )}
                <span className="relative z-10 text-[11px] font-semibold tabular-nums-mono">
                  Yr {pt.year_index}
                </span>
                <span
                  className={cn(
                    "relative z-10 text-[10px] tabular-nums-mono",
                    active ? "text-[#D3D0CB]" : "text-[#73828A]"
                  )}
                >
                  {pt.calendar_year}
                </span>
                <span
                  className={cn(
                    "relative z-10 mt-1 h-1.5 w-1.5 rounded-full",
                    hasMilestone
                      ? active
                        ? "bg-[#F5F4F1]"
                        : pt.year_index === 4
                        ? "bg-[#511730]"
                        : "bg-[#4F646F]"
                      : active
                      ? "bg-[#F5F4F1]/25"
                      : "bg-[#D3D0CB]"
                  )}
                />
              </button>
            );
          })}
        </div>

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
            background: `linear-gradient(to right, #4F646F 0%, #4F646F ${((selectedYear - 1) / 9) * 100}%, #D3D0CB ${((selectedYear - 1) / 9) * 100}%, #D3D0CB 100%)`,
          }}
        />
      </div>

      {/* Year Snapshot */}
      {activePoint && (
        <div className="grid grid-cols-2 gap-3 border-t border-[#4F646F]/12 pt-3 sm:grid-cols-4">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-[#73828A]">
              {activePoint.label}
            </div>
            <div className="mt-0.5 text-sm font-semibold text-[#1E2428] tabular-nums-mono">
              {activePoint.calendar_year}
            </div>
          </div>

          <div>
            <div className="text-[10px] uppercase tracking-wider text-[#73828A]">Net Worth</div>
            <div
              className={cn(
                "mt-0.5 text-sm font-semibold",
                activePoint.cumulative_net_worth >= 0 ? "text-[#4F646F]" : "text-[#511730]"
              )}
            >
              <AnimatedNumber value={activePoint.cumulative_net_worth} kind="currency" />
            </div>
          </div>

          <div>
            <div className="text-[10px] uppercase tracking-wider text-[#73828A]">Remaining Debt</div>
            <div className="mt-0.5 text-sm font-semibold text-[#511730]">
              <AnimatedNumber value={activePoint.cumulative_debt} kind="currency" />
            </div>
          </div>

          <div>
            <div className="text-[10px] uppercase tracking-wider text-[#73828A]">
              {activePoint.phase === "post_grad" ? "Gross Salary" : "Annual Outlay"}
            </div>
            <div className="mt-0.5 text-sm font-semibold text-[#1E2428]">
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
