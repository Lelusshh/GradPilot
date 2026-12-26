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
import { useTheme } from "@/components/theme/ThemeProvider";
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
    <div className="min-w-[220px] rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-3.5 shadow-lg backdrop-blur-md">
      <div className="flex items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-2">
        <div>
          <div className="text-xs font-semibold text-[var(--ink-primary)]">{pt.label}</div>
          <div className="text-[11px] tabular-nums-mono text-[var(--ink-subtle)]">
            {pt.calendar_year}
          </div>
        </div>
        <span
          className={cn(
            "rounded-md px-2 py-0.5 text-[10px] font-medium",
            isPostGrad
              ? "bg-[var(--slate-soft)] text-[var(--slate-text)]"
              : "bg-[var(--crimson-soft)] text-[var(--crimson-text)]"
          )}
        >
          {isPostGrad ? "Post-Grad" : "University"}
        </span>
      </div>

      <div className="mt-2.5 space-y-1.5 text-xs">
        <div className="flex items-center justify-between">
          <span className="text-[var(--ink-secondary)]">Net Worth</span>
          <span
            className={cn(
              "font-semibold tabular-nums-mono",
              pt.cumulative_net_worth >= 0 ? "text-[var(--slate-text)]" : "text-[var(--crimson-text)]"
            )}
          >
            {formatCurrency(pt.cumulative_net_worth)}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[var(--ink-secondary)]">Remaining Debt</span>
          <span className="font-semibold tabular-nums-mono text-[var(--crimson-text)]">
            {formatCurrency(pt.cumulative_debt)}
          </span>
        </div>
        {isPostGrad ? (
          <>
            <div className="flex items-center justify-between">
              <span className="text-[var(--ink-secondary)]">Gross Salary</span>
              <span className="tabular-nums-mono text-[var(--ink-primary)]">
                {formatCurrency(pt.annual_gross_salary)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[var(--ink-secondary)]">Loan Payments / yr</span>
              <span className="tabular-nums-mono text-[var(--crimson-text)]">
                -{formatCurrency(pt.annual_loan_payment)}
              </span>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <span className="text-[var(--ink-secondary)]">Tuition &amp; Living</span>
              <span className="tabular-nums-mono text-[var(--ink-primary)]">
                {formatCurrency(pt.annual_tuition_and_living)}
              </span>
            </div>
            {pt.annual_hidden_costs > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-[var(--ink-secondary)]">Hidden Costs</span>
                <span className="tabular-nums-mono text-[var(--crimson-text)]">
                  +{formatCurrency(pt.annual_hidden_costs)}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="text-[var(--ink-secondary)]">Free Aid</span>
              <span className="tabular-nums-mono text-[var(--slate-text)]">
                -{formatCurrency(pt.annual_free_aid)}
              </span>
            </div>
          </>
        )}
        <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-1.5">
          <span className="text-[var(--ink-secondary)]">Annual Cashflow</span>
          <span
            className={cn(
              "font-semibold tabular-nums-mono",
              pt.annual_cashflow >= 0 ? "text-[var(--slate-text)]" : "text-[var(--crimson-text)]"
            )}
          >
            {pt.annual_cashflow >= 0 ? "+" : ""}
            {formatCurrency(pt.annual_cashflow)}
          </span>
        </div>
      </div>

      {pt.milestones.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1 border-t border-[var(--border-subtle)] pt-2">
          {pt.milestones.map((m) => (
            <span
              key={m}
              className="rounded-full bg-[var(--slate-soft)] px-2 py-0.5 text-[10px] font-medium text-[var(--slate-text)]"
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
  const { isDark } = useTheme();
  const [mode, setMode] = useState<ChartMode>("net_worth");

  const slateStroke = isDark ? "#8FA8B5" : "#4F646F";
  const crimsonStroke = isDark ? "#C84B73" : "#511730";
  const salaryStroke = isDark ? "#D3D0CB" : "#1E2428";
  const tickColor = isDark ? "#A29F99" : "#4F646F";
  const gridColor = isDark ? "rgba(211,208,203,0.09)" : "rgba(79,100,111,0.12)";
  const axisLineColor = isDark ? "rgba(211,208,203,0.16)" : "rgba(79,100,111,0.2)";
  const dotBg = isDark ? "#201F1D" : "#F5F4F1";

  const data = result.trajectory.map((pt) => ({
    ...pt,
    shortYear: `Yr ${pt.year_index}`,
  }));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
            10-Year Trajectory · {result.short_name}
          </h3>
          <p className="text-xs text-[var(--ink-secondary)]">
            4 years university + 6 years career runway
          </p>
        </div>

        <div className="flex items-center gap-0.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-0.5">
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
                  active
                    ? isDark
                      ? "text-[#D3D0CB]"
                      : "text-[#1E2428]"
                    : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="simChartModePill"
                    transition={SPRING_CONFIG}
                    className={cn(
                      "absolute inset-0 rounded-md shadow-sm",
                      isDark ? "bg-[#511730]" : "bg-[#F5F4F1]"
                    )}
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Minimal Legend */}
      <div className="flex flex-wrap items-center gap-4 text-[11px] text-[var(--ink-secondary)]">
        {mode === "net_worth" ? (
          <>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: slateStroke }} />
              Net Worth
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: crimsonStroke }} />
              Remaining Debt
            </span>
          </>
        ) : (
          <>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: slateStroke }} />
              Annual Cashflow
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: salaryStroke }} />
              Gross Salary
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: crimsonStroke }} />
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
                <stop offset="5%" stopColor={slateStroke} stopOpacity={isDark ? 0.28 : 0.22} />
                <stop offset="95%" stopColor={slateStroke} stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="crimsonDebtFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={crimsonStroke} stopOpacity={isDark ? 0.24 : 0.14} />
                <stop offset="95%" stopColor={crimsonStroke} stopOpacity={0.0} />
              </linearGradient>
            </defs>

            <CartesianGrid stroke={gridColor} strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="shortYear"
              tick={{ fill: tickColor, fontSize: 11, fontFamily: "var(--font-jetbrains-mono)" }}
              axisLine={{ stroke: axisLineColor }}
              tickLine={false}
            />
            <YAxis
              tickFormatter={(v: number) => formatCurrency(v, true)}
              tick={{ fill: tickColor, fontSize: 11, fontFamily: "var(--font-jetbrains-mono)" }}
              axisLine={false}
              tickLine={false}
              width={64}
            />
            <Tooltip content={<CustomChartTooltip />} cursor={{ stroke: crimsonStroke, strokeOpacity: 0.35, strokeWidth: 1 }} />

            <ReferenceLine y={0} stroke={axisLineColor} strokeDasharray="4 4" />
            <ReferenceLine
              x="Yr 4"
              stroke={crimsonStroke}
              strokeOpacity={0.5}
              strokeDasharray="4 4"
              label={{
                value: "Grad",
                position: "top",
                fill: crimsonStroke,
                fontSize: 10,
                fontFamily: "var(--font-jetbrains-mono)",
              }}
            />
            <ReferenceLine x={`Yr ${selectedYear}`} stroke={slateStroke} strokeWidth={1.5} />

            {mode === "net_worth" && (
              <Area
                type="monotone"
                dataKey="cumulative_net_worth"
                name="Net Worth"
                stroke={slateStroke}
                strokeWidth={2.5}
                fill="url(#slateNetWorthFill)"
                isAnimationActive={false}
                dot={{ r: 3, fill: slateStroke, strokeWidth: 0 }}
                activeDot={{ r: 5, fill: slateStroke, stroke: dotBg, strokeWidth: 2 }}
              />
            )}
            {mode === "net_worth" && (
              <Area
                type="monotone"
                dataKey="cumulative_debt"
                name="Remaining Debt"
                stroke={crimsonStroke}
                strokeWidth={2}
                strokeDasharray="5 4"
                fill="url(#crimsonDebtFill)"
                isAnimationActive={false}
                dot={{ r: 2.5, fill: crimsonStroke, strokeWidth: 0 }}
                activeDot={{ r: 4, fill: crimsonStroke, stroke: dotBg, strokeWidth: 2 }}
              />
            )}
            {mode === "cashflow" && (
              <Bar
                dataKey="annual_cashflow"
                name="Annual Cashflow"
                fill={slateStroke}
                radius={[4, 4, 0, 0]}
                barSize={20}
                isAnimationActive={false}
              />
            )}
            {mode === "cashflow" && (
              <Line
                type="monotone"
                dataKey="annual_gross_salary"
                name="Gross Salary"
                stroke={salaryStroke}
                strokeWidth={2}
                isAnimationActive={false}
                dot={{ r: 3, fill: salaryStroke }}
              />
            )}
            {mode === "cashflow" && (
              <Line
                type="monotone"
                dataKey="annual_loan_payment"
                name="Annual Loan Payment"
                stroke={crimsonStroke}
                strokeWidth={2}
                strokeDasharray="4 4"
                isAnimationActive={false}
                dot={false}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
