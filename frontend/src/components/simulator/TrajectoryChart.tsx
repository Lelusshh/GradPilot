"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { SimulationResult, TrajectoryPoint } from "@/lib/types";
import { cn, formatCurrency, SPRING_CONFIG } from "@/lib/utils";

interface TrajectoryChartProps {
  result: SimulationResult;
  selectedYear: number;
  onSelectYear: (yearIndex: number) => void;
}

type ChartMode = "net_worth" | "cashflow";

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: TrajectoryPoint }>;
}

function CustomChartTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || !payload.length) return null;
  const pt = payload[0].payload;
  const isPostGrad = pt.phase === "post_grad";

  return (
    <div className="min-w-[230px] rounded-xl border border-white/[0.12] bg-[#111113]/95 p-3.5 shadow-2xl backdrop-blur-xl">
      <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] pb-2">
        <div>
          <div className="text-xs font-semibold text-[#FAFAFA]">{pt.label}</div>
          <div className="text-[11px] tabular-nums-mono text-[#A1A1AA]">
            Calendar Year {pt.calendar_year}
          </div>
        </div>
        <span
          className={cn(
            "rounded-md border px-1.5 py-0.5 text-[10px] font-medium",
            isPostGrad
              ? "border-[#10B981]/30 bg-[#10B981]/10 text-[#10B981]"
              : "border-[#F59E0B]/30 bg-[#F59E0B]/10 text-[#F59E0B]"
          )}
        >
          {isPostGrad ? "Post-Grad" : "University"}
        </span>
      </div>

      <div className="mt-2.5 space-y-1.5 text-xs">
        <div className="flex items-center justify-between">
          <span className="text-[#A1A1AA]">Net Worth</span>
          <span
            className={cn(
              "font-semibold tabular-nums-mono",
              pt.cumulative_net_worth >= 0 ? "text-[#10B981]" : "text-[#F43F5E]"
            )}
          >
            {formatCurrency(pt.cumulative_net_worth)}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[#A1A1AA]">Remaining Debt</span>
          <span className="font-semibold tabular-nums-mono text-[#F43F5E]">
            {formatCurrency(pt.cumulative_debt)}
          </span>
        </div>
        {isPostGrad ? (
          <>
            <div className="flex items-center justify-between">
              <span className="text-[#A1A1AA]">Gross Salary</span>
              <span className="tabular-nums-mono text-[#FAFAFA]">
                {formatCurrency(pt.annual_gross_salary)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#A1A1AA]">Loan Payments / yr</span>
              <span className="tabular-nums-mono text-[#F59E0B]">
                -{formatCurrency(pt.annual_loan_payment)}
              </span>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <span className="text-[#A1A1AA]">Tuition + Living</span>
              <span className="tabular-nums-mono text-[#FAFAFA]">
                {formatCurrency(pt.annual_tuition_and_living)}
              </span>
            </div>
            {pt.annual_hidden_costs > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-[#A1A1AA]">Hidden Costs</span>
                <span className="tabular-nums-mono text-[#F59E0B]">
                  +{formatCurrency(pt.annual_hidden_costs)}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="text-[#A1A1AA]">Free Aid</span>
              <span className="tabular-nums-mono text-[#10B981]">
                -{formatCurrency(pt.annual_free_aid)}
              </span>
            </div>
          </>
        )}
        <div className="flex items-center justify-between border-t border-white/[0.06] pt-1.5">
          <span className="text-[#A1A1AA]">Annual Cashflow</span>
          <span
            className={cn(
              "font-semibold tabular-nums-mono",
              pt.annual_cashflow >= 0 ? "text-[#10B981]" : "text-[#F43F5E]"
            )}
          >
            {pt.annual_cashflow >= 0 ? "+" : ""}
            {formatCurrency(pt.annual_cashflow)}
          </span>
        </div>
      </div>

      {pt.milestones.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1 border-t border-white/[0.08] pt-2">
          {pt.milestones.map((m) => (
            <span
              key={m}
              className="rounded-full border border-[#10B981]/30 bg-[#10B981]/15 px-2 py-0.5 text-[10px] font-medium text-[#10B981]"
            >
              {m}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export function TrajectoryChart({
  result,
  selectedYear,
  onSelectYear,
}: TrajectoryChartProps) {
  const [mode, setMode] = useState<ChartMode>("net_worth");

  const data = result.trajectory.map((pt) => ({
    ...pt,
    shortYear: `Yr ${pt.year_index}`,
    negDebt: -pt.cumulative_debt,
  }));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-[#FAFAFA]">
            10-Year Financial Trajectory ({result.short_name})
          </h3>
          <p className="text-xs text-[#A1A1AA]">
            4 years university + 6 years career runway • Click any year to inspect telemetry
          </p>
        </div>

        {/* Segmented Chart Mode Switch */}
        <div className="flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#09090B] p-1">
          {[
            { id: "net_worth" as const, label: "Net Worth & Debt" },
            { id: "cashflow" as const, label: "Cashflow & Salary" },
          ].map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMode(tab.id)}
                className={cn(
                  "relative rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors",
                  active ? "text-[#FAFAFA]" : "text-[#A1A1AA] hover:text-[#FAFAFA]"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="simChartModePill"
                    transition={SPRING_CONFIG}
                    className="absolute inset-0 rounded-md border border-white/[0.1] bg-[#27272A]"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-[11px] text-[#A1A1AA]">
        {mode === "net_worth" ? (
          <>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#10B981]" />
              Cumulative Net Worth
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#F43F5E]" />
              Remaining Loan Balance
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-sm bg-[#F59E0B]/70" />
              Graduation Boundary (Yr 4)
            </span>
          </>
        ) : (
          <>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#10B981]" />
              Annual Net Cashflow
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#FAFAFA]" />
              Post-Grad Gross Salary
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#F59E0B]" />
              Annual Loan Payment
            </span>
          </>
        )}
      </div>

      <div className="h-[300px] w-full sm:h-[330px]">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={data}
            margin={{ top: 12, right: 12, left: 4, bottom: 0 }}
            onClick={(state) => {
              if (state && typeof state.activeTooltipIndex === "number") {
                const pt = data[state.activeTooltipIndex];
                if (pt) onSelectYear(pt.year_index);
              }
            }}
          >
            <defs>
              <linearGradient id="emeraldNetWorthFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10B981" stopOpacity={0.32} />
                <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="roseDebtFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#F43F5E" stopOpacity={0.22} />
                <stop offset="95%" stopColor="#F43F5E" stopOpacity={0.0} />
              </linearGradient>
            </defs>

            <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="shortYear"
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
            <Tooltip content={<CustomChartTooltip />} cursor={{ stroke: "rgba(255,255,255,0.18)", strokeWidth: 1 }} />

            <ReferenceLine y={0} stroke="rgba(255,255,255,0.22)" strokeDasharray="4 4" />
            <ReferenceLine
              x="Yr 4"
              stroke="rgba(245, 158, 11, 0.55)"
              strokeDasharray="4 4"
              label={{
                value: "Grad",
                position: "top",
                fill: "#F59E0B",
                fontSize: 10,
                fontFamily: "var(--font-jetbrains-mono)",
              }}
            />
            <ReferenceLine
              x={`Yr ${selectedYear}`}
              stroke="rgba(16, 185, 129, 0.7)"
              strokeWidth={1.5}
            />

            {mode === "net_worth" ? (
              <>
                <Area
                  type="monotone"
                  dataKey="cumulative_net_worth"
                  name="Net Worth"
                  stroke="#10B981"
                  strokeWidth={2.5}
                  fill="url(#emeraldNetWorthFill)"
                  activeDot={{ r: 5, fill: "#10B981", stroke: "#09090B", strokeWidth: 2 }}
                />
                <Area
                  type="monotone"
                  dataKey="cumulative_debt"
                  name="Remaining Debt"
                  stroke="#F43F5E"
                  strokeWidth={2}
                  strokeDasharray="5 4"
                  fill="url(#roseDebtFill)"
                  activeDot={{ r: 4, fill: "#F43F5E", stroke: "#09090B", strokeWidth: 2 }}
                />
              </>
            ) : (
              <>
                <Bar
                  dataKey="annual_cashflow"
                  name="Annual Cashflow"
                  fill="#10B981"
                  radius={[4, 4, 0, 0]}
                  barSize={22}
                />
                <Line
                  type="monotone"
                  dataKey="annual_gross_salary"
                  name="Gross Salary"
                  stroke="#FAFAFA"
                  strokeWidth={2.2}
                  dot={{ r: 3, fill: "#FAFAFA" }}
                />
                <Line
                  type="monotone"
                  dataKey="annual_loan_payment"
                  name="Annual Loan Payment"
                  stroke="#F59E0B"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  dot={false}
                />
              </>
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
