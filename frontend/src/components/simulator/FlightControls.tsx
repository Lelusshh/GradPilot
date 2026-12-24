"use client";

import React from "react";
import { motion } from "framer-motion";
import { Building2, Eye, EyeOff, Home, Plane, RotateCcw, Sparkles, Users } from "lucide-react";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { SliderControl } from "@/components/ui/SliderControl";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import type { HousingMode, SimulationParams, SimulationResult, UniversityOffer } from "@/lib/types";
import { cn, SPRING_CONFIG } from "@/lib/utils";

interface FlightControlsProps {
  offer: UniversityOffer;
  params: SimulationParams;
  result: SimulationResult;
  majors: string[];
  onChangeParams: (updater: (prev: SimulationParams) => SimulationParams) => void;
}

export function FlightControls({
  offer,
  params,
  result,
  majors,
  onChangeParams,
}: FlightControlsProps) {
  const effectiveApr = params.loan_apr ?? offer.default_loan_apr;
  const annualWorkIncome = Math.round(
    params.work_study_hours_per_week * params.work_study_hourly_wage * 32
  );

  const housingOptions: {
    id: HousingMode;
    label: string;
    cost: number;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: "dorm", label: "Dorm", cost: offer.annual_housing_dorm, icon: Building2 },
    { id: "shared", label: "Shared", cost: offer.annual_housing_shared, icon: Users },
    { id: "family", label: "Family", cost: offer.annual_housing_family, icon: Home },
  ];

  const hiddenSubToggles: Array<{
    key: "visa_fees" | "health_insurance" | "flights" | "tuition_inflation" | "currency_buffer";
    label: string;
    detail: string;
  }> = [
    {
      key: "tuition_inflation",
      label: `Tuition Inflation (+${offer.hidden_costs.tuition_inflation_pct}%/yr)`,
      detail: "Yrs 2–4",
    },
    {
      key: "flights",
      label: "Round-Trip Flights (2x/yr)",
      detail: `$${offer.hidden_costs.flights_annual.toLocaleString()}/yr`,
    },
    {
      key: "health_insurance",
      label: "Intl Health Insurance",
      detail: `$${offer.hidden_costs.intl_health_insurance_annual.toLocaleString()}/yr`,
    },
    {
      key: "visa_fees",
      label: "Visa & Permits",
      detail: `$${offer.hidden_costs.visa_fees_total.toLocaleString()}`,
    },
    {
      key: "currency_buffer",
      label: `FX Buffer (${offer.hidden_costs.currency_buffer_pct}%)`,
      detail: offer.is_international ? `${offer.currency_code}/USD` : "USD",
    },
  ];

  return (
    <SpotlightCard className="p-5">
      <div className="flex items-center justify-between border-b border-[#4F646F]/12 pb-3.5">
        <h3 className="text-sm font-semibold text-[#1E2428]">Flight Controls</h3>
        <span className="text-[11px] tabular-nums-mono text-[#4F646F]">
          {result.data_source === "gradbuddy_api" ? "GradBuddy API" : "GradBuddy Model"}
        </span>
      </div>

      <div className="mt-4 space-y-5">
        {/* Applied Gap-Closer Banner */}
        {params.extra_four_year_savings > 0 && (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-[#4F646F]/25 bg-[#4F646F]/[0.08] px-3 py-2.5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-[#511730]" />
              <div>
                <div className="text-[11px] font-semibold text-[#1E2428]">Gap-Closer Active</div>
                <div className="text-[11px] text-[#4F646F] tabular-nums-mono">
                  -<AnimatedNumber value={params.extra_four_year_savings} kind="currency" /> 4-yr gap
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                onChangeParams((prev) => ({ ...prev, extra_four_year_savings: 0 }))
              }
              className="rounded-md border border-[#4F646F]/20 bg-[#F5F4F1] px-2 py-1 text-[10px] text-[#4F646F] hover:text-[#511730]"
            >
              Clear
            </button>
          </div>
        )}

        {/* Major Selector */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="major-select" className="text-xs font-medium text-[#1E2428]">
              Intended Major
            </label>
            <span className="text-[11px] tabular-nums-mono text-[#4F646F]">
              Start <AnimatedNumber value={result.expected_starting_salary} kind="currency" />
            </span>
          </div>
          <select
            id="major-select"
            value={params.major}
            onChange={(e) =>
              onChangeParams((prev) => ({ ...prev, major: e.target.value }))
            }
            className="w-full rounded-xl border border-[#4F646F]/20 bg-[#EAE8E3]/70 px-3 py-2 text-xs text-[#1E2428] outline-none transition-colors focus:border-[#511730]"
          >
            {majors.map((m) => (
              <option key={m} value={m} className="bg-[#F5F4F1] text-[#1E2428]">
                {m}
              </option>
            ))}
          </select>
        </div>

        {/* Housing Mode */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-[#1E2428]">Housing</span>
          <div className="grid grid-cols-3 gap-1 rounded-xl border border-[#4F646F]/15 bg-[#EAE8E3] p-1">
            {housingOptions.map((opt) => {
              const Icon = opt.icon;
              const active = params.housing_mode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    onChangeParams((prev) => ({ ...prev, housing_mode: opt.id }))
                  }
                  className={cn(
                    "relative flex flex-col items-center rounded-lg px-2 py-2 text-center transition-colors",
                    active ? "text-[#1E2428]" : "text-[#4F646F] hover:text-[#1E2428]"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="housingModePill"
                      transition={SPRING_CONFIG}
                      className="absolute inset-0 rounded-lg bg-[#F5F4F1] shadow-[0_1px_2px_rgba(30,36,40,0.08)]"
                    />
                  )}
                  <Icon
                    className={cn(
                      "relative z-10 h-3.5 w-3.5",
                      active ? "text-[#511730]" : "text-[#4F646F]"
                    )}
                  />
                  <span className="relative z-10 mt-1 text-[11px] font-medium">{opt.label}</span>
                  <span className="relative z-10 text-[10px] tabular-nums-mono text-[#73828A]">
                    ${(opt.cost / 1000).toFixed(1)}k
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Work-Study */}
        <div className="space-y-4 border-t border-[#4F646F]/12 pt-4">
          <SliderControl
            label="Work-Study Hours"
            sublabel={`$${annualWorkIncome.toLocaleString()}/yr (32 wks)`}
            value={params.work_study_hours_per_week}
            min={0}
            max={20}
            step={1}
            kind="integer"
            suffix=" hrs/wk"
            tone="slate"
            onChange={(val) =>
              onChangeParams((prev) => ({ ...prev, work_study_hours_per_week: val }))
            }
          />
          <SliderControl
            label="Hourly Wage"
            value={params.work_study_hourly_wage}
            min={12}
            max={32}
            step={1}
            kind="currency"
            suffix="/hr"
            tone="slate"
            onChange={(val) =>
              onChangeParams((prev) => ({ ...prev, work_study_hourly_wage: val }))
            }
          />
        </div>

        {/* Family & Scholarships */}
        <div className="space-y-4 border-t border-[#4F646F]/12 pt-4">
          <SliderControl
            label="Family Contribution"
            value={params.family_annual_contribution}
            min={0}
            max={45000}
            step={500}
            kind="currency"
            suffix="/yr"
            onChange={(val) =>
              onChangeParams((prev) => ({ ...prev, family_annual_contribution: val }))
            }
          />

          <SliderControl
            label="External Scholarships"
            value={params.external_scholarships_annual}
            min={0}
            max={20000}
            step={500}
            kind="currency"
            suffix="/yr"
            onChange={(val) =>
              onChangeParams((prev) => ({ ...prev, external_scholarships_annual: val }))
            }
          />
        </div>

        {/* Loan Terms */}
        <div className="space-y-4 border-t border-[#4F646F]/12 pt-4">
          <div className="space-y-1">
            <SliderControl
              label="Loan APR"
              sublabel={
                params.loan_apr === null
                  ? `${offer.short_name} default (${offer.default_loan_apr}%)`
                  : "Custom override"
              }
              value={effectiveApr}
              min={2.5}
              max={12.0}
              step={0.1}
              kind="percent"
              tone="crimson"
              onChange={(val) =>
                onChangeParams((prev) => ({ ...prev, loan_apr: val }))
              }
            />
            {params.loan_apr !== null && (
              <button
                type="button"
                onClick={() => onChangeParams((prev) => ({ ...prev, loan_apr: null }))}
                className="inline-flex items-center gap-1 text-[11px] text-[#4F646F] hover:text-[#511730]"
              >
                <RotateCcw className="h-3 w-3" />
                Reset to per-offer APR
              </button>
            )}
          </div>

          <SliderControl
            label="Repayment Term"
            value={params.repayment_term_years}
            min={5}
            max={20}
            step={1}
            kind="integer"
            suffix=" yrs"
            onChange={(val) =>
              onChangeParams((prev) => ({ ...prev, repayment_term_years: val }))
            }
          />
        </div>

        {/* Hidden Costs Layer */}
        <div className="rounded-xl border border-[#511730]/18 bg-[#511730]/[0.04] p-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Plane className="h-4 w-4 text-[#511730]" />
              <div>
                <div className="text-xs font-semibold text-[#1E2428]">Hidden Costs Layer</div>
                <div className="text-[11px] tabular-nums-mono text-[#511730]">
                  +<AnimatedNumber value={result.four_year_hidden_costs} kind="currency" /> / 4 yrs
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onChangeParams((prev) => ({
                  ...prev,
                  hidden_costs: { ...prev.hidden_costs, enabled: !prev.hidden_costs.enabled },
                }))
              }
              className={cn(
                "inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors",
                params.hidden_costs.enabled
                  ? "border-[#511730]/35 bg-[#511730] text-[#F5F4F1]"
                  : "border-[#4F646F]/20 bg-[#F5F4F1] text-[#4F646F]"
              )}
            >
              {params.hidden_costs.enabled ? (
                <>
                  <Eye className="h-3 w-3" /> On
                </>
              ) : (
                <>
                  <EyeOff className="h-3 w-3" /> Off
                </>
              )}
            </button>
          </div>

          {params.hidden_costs.enabled && (
            <div className="mt-3 space-y-1 border-t border-[#511730]/12 pt-2.5">
              {hiddenSubToggles.map((item) => {
                const checked = params.hidden_costs[item.key];
                return (
                  <label
                    key={item.key}
                    className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-1 py-1 text-[11px] hover:bg-[#511730]/[0.04]"
                  >
                    <span className="flex items-center gap-2 text-[#1E2428]">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) =>
                          onChangeParams((prev) => ({
                            ...prev,
                            hidden_costs: {
                              ...prev.hidden_costs,
                              [item.key]: e.target.checked,
                            },
                          }))
                        }
                        className="h-3.5 w-3.5 rounded accent-[#511730]"
                      />
                      <span>{item.label}</span>
                    </span>
                    <span className="tabular-nums-mono text-[10px] text-[#73828A]">{item.detail}</span>
                  </label>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </SpotlightCard>
  );
}
