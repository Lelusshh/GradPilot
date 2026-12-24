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
    <div className="min-w-[220px] rounded-xl border border-[#4F646F]/20 bg-[#F5F4F1]/95 p-3.5 shadow-lg backdrop-blur-md">
      <div className="flex items-center justify-between gap-4 border-b border-[#4F646F]/12 pb-2">
        <div>
          <div className="text-xs font-semibold text-[#1E2428]">{pt.label}</div>
          <div className="text-[11px] tabular-nums-mono text-[#73828A]">
            {pt.calendar_year}
          </div>
        </div>
        <span
          className={cn(
            "rounded-md px-2 py-0.5 text-[10px] font-medium",
            isPostGrad
              ? "bg-[#4F646F]/12 text-[#2C3A42]"
              : "bg-[#D3D0CB]/80 text-[#511730]"
          )}
        >
          {isPostGrad ? "Post-Grad" : "University"}
        </span>
      </div>

      <div className="mt-2.5 space-y-1.5 text-xs">
        <div className="flex items-center justify-between">
          <span className="text-[#4F646F]">Net Worth</span>
          <span
            className={cn(
              "font-semibold tabular-nums-mono",
              pt.cumulative_net_worth >= 0 ? "text-[#4F646F]" : "text-[#511730]"
            )}
          >
            {formatCurrency(pt.cumulative_net_worth)}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[#4F646F]">Remaining Debt</span>
          <span className="font-semibold tabular-nums-mono text-[#511730]">
            {formatCurrency(pt.cumulative_debt)}
          </span>
        </div>
        {isPostGrad ? (
          <>
            <div className="flex items-center justify-between">
              <span className="text-[#4F646F]">Gross Salary</span>
              <span className="tabular-nums-mono text-[#1E2428]">
                {formatCurrency(pt.annual_gross_salary)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#4F646F]">Loan Payments / yr</span>
              <span className="tabular-nums-mono text-[#511730]">
                -{formatCurrency(pt.annual_loan_payment)}
              </span>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <span className="text-[#4F646F]">Tuition &amp; Living</span>
              <span className="tabular-nums-mono text-[#1E2428]">
                {formatCurrency(pt.annual_tuition_and_living)}
              </span>
            </div>
            {pt.annual_hidden_costs > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-[#4F646F]">Hidden Costs</span>
                <span className="tabular-nums-mono text-[#511730]">
                  +{formatCurrency(pt.annual_hidden_costs)}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="text-[#4F646F]">Free Aid</span>
              <span className="tabular-nums-mono text-[#4F646F]">
                -{formatCurrency(pt.annual_free_aid)}
              </span>
            </div>
          </>
        )}
        <div className="flex items-center justify-between border-t border-[#4F646F]/12 pt-1.5">
          <span className="text-[#4F646F]">Annual Cashflow</span>
          <span
            className={cn(
              "font-semibold tabular-nums-mono",
              pt.annual_cashflow >= 0 ? "text-[#4F646F]" : "text-[#511730]"
            )}
          >
            {pt.annual_cashflow >= 0 ? "+" : ""}
            {formatCurrency(pt.annual_cashflow)}
          </span>
        </div>
      </div>

      {pt.milestones.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1 border-t border-[#4F646F]/12 pt-2">
          {pt.milestones.map((m) => (
            <span
              key={m}
              className="rounded-full bg-[#4F646F]/12 px-2 py-0.5 text-[10px] font-medium text-[#2C3A42]"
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
  }));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-[#1E2428]">
            10-Year Trajectory · {result.short_name}
          </h3>
          <p className="text-xs text-[#4F646F]">
            4 years university + 6 years career runway
          </p>
        </div>

        <div className="flex items-center gap-0.5 rounded-lg border border-[#4F646F]/15 bg-[#EAE8E3] p-0.5">
          {[
            { id: "net_worth" as const, label: "Net Worth" },
            { id: "cashflow" as const, label: "Cashflow" },
          ].map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMode(tab.id)}
                className={cn(
                  "relative rounded-md px-3 py-1 text-[11px] font-medium transition-colors",
                  active ? "text-[#1E2428]" : "text-[#4F646F] hover:text-[#1E2428]"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="simChartModePill"
                    transition={SPRING_CONFIG}
                    className="absolute inset-0 rounded-md bg-[#F5F4F1] shadow-[0_1px_2px_rgba(30,36,40,0.08)]"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Minimal Legend */}
      <div className="flex flex-wrap items-center gap-4 text-[11px] text-[#4F646F]">
        {mode === "net_worth" ? (
          <>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#4F646F]" />
              Net Worth
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#511730]" />
              Remaining Debt
            </span>
          </>
        ) : (
          <>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#4F646F]" />
              Annual Cashflow
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#1E2428]" />
              Gross Salary
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#511730]" />
              Loan Payment
            </span>
          </>
        )}
      </div>

      <div className="h-[290px] w-full sm:h-[320px]">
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
              <linearGradient id="slateNetWorthFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#4F646F" stopOpacity={0.22} />
                <stop offset="95%" stopColor="#4F646F" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="crimsonDebtFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#511730" stopOpacity={0.14} />
                <stop offset="95%" stopColor="#511730" stopOpacity={0.0} />
              </linearGradient>
            </defs>

            <CartesianGrid stroke="rgba(79,100,111,0.12)" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="shortYear"
              tick={{ fill: "#4F646F", fontSize: 11, fontFamily: "var(--font-jetbrains-mono)" }}
              axisLine={{ stroke: "rgba(79,100,111,0.2)" }}
              tickLine={false}
            />
            <YAxis
              tickFormatter={(v: number) => formatCurrency(v, true)}
              tick={{ fill: "#4F646F", fontSize: 11, fontFamily: "var(--font-jetbrains-mono)" }}
              axisLine={false}
              tickLine={false}
              width={64}
            />
            <Tooltip content={<CustomChartTooltip />} cursor={{ stroke: "rgba(81,23,48,0.25)", strokeWidth: 1 }} />

            <ReferenceLine y={0} stroke="rgba(79,100,111,0.35)" strokeDasharray="4 4" />
            <ReferenceLine
              x="Yr 4"
              stroke="rgba(81, 23, 48, 0.45)"
              strokeDasharray="4 4"
              label={{
                value: "Grad",
                position: "top",
                fill: "#511730",
                fontSize: 10,
                fontFamily: "var(--font-jetbrains-mono)",
              }}
            />
            <ReferenceLine x={`Yr ${selectedYear}`} stroke="#4F646F" strokeWidth={1.5} />

            {mode === "net_worth" ? (
              <>
                <Area
                  type="monotone"
                  dataKey="cumulative_net_worth"
                  name="Net Worth"
                  stroke="#4F646F"
                  strokeWidth={2.5}
                  fill="url(#slateNetWorthFill)"
                  activeDot={{ r: 5, fill: "#4F646F", stroke: "#F5F4F1", strokeWidth: 2 }}
                />
                <Area
                  type="monotone"
                  dataKey="cumulative_debt"
                  name="Remaining Debt"
                  stroke="#511730"
                  strokeWidth={2}
                  strokeDasharray="5 4"
                  fill="url(#crimsonDebtFill)"
                  activeDot={{ r: 4, fill: "#511730", stroke: "#F5F4F1", strokeWidth: 2 }}
                />
              </>
            ) : (
              <>
                <Bar
                  dataKey="annual_cashflow"
                  name="Annual Cashflow"
                  fill="#4F646F"
                  radius={[4, 4, 0, 0]}
                  barSize={20}
                />
                <Line
                  type="monotone"
                  dataKey="annual_gross_salary"
                  name="Gross Salary"
                  stroke="#1E2428"
                  strokeWidth={2}
                  dot={{ r: 3, fill: "#1E2428" }}
                />
                <Line
                  type="monotone"
                  dataKey="annual_loan_payment"
                  name="Annual Loan Payment"
                  stroke="#511730"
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
