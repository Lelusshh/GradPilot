"use client";

import React from "react";
import { motion } from "framer-motion";
import { Building2, Eye, EyeOff, Home, Plane, RotateCcw, Users, Sparkles } from "lucide-react";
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
      detail: "Compounds Years 2–4",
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
      label: "Visa & Residence Permits",
      detail: `$${offer.hidden_costs.visa_fees_total.toLocaleString()} total`,
    },
    {
      key: "currency_buffer",
      label: `FX Currency Buffer (${offer.hidden_costs.currency_buffer_pct}%)`,
      detail: offer.is_international ? `${offer.currency_code}/USD spread` : "Domestic USD",
    },
  ];

  return (
    <SpotlightCard className="p-5">
      <div className="flex items-center justify-between border-b border-white/[0.08] pb-3.5">
        <div>
          <h3 className="text-sm font-semibold text-[#FAFAFA]">Flight Controls</h3>
          <p className="text-[11px] text-[#A1A1AA]">
            Live 60fps assumptions across all offers
          </p>
        </div>
        <span className="rounded-md border border-[#10B981]/25 bg-[#10B981]/10 px-2 py-0.5 text-[10px] font-medium tabular-nums-mono text-[#10B981]">
          {result.data_source === "gradbuddy_api" ? "GradBuddy API" : "GradBuddy Model"}
        </span>
      </div>

      <div className="mt-4 space-y-5">
        {/* Applied Gap-Closer Banner */}
        {params.extra_four_year_savings > 0 && (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-[#10B981]/30 bg-[#10B981]/10 px-3 py-2.5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#10B981]" />
              <div>
                <div className="text-[11px] font-semibold text-[#10B981]">Gap-Closer Plan Active</div>
                <div className="text-[11px] text-[#FAFAFA] tabular-nums-mono">
                  -<AnimatedNumber value={params.extra_four_year_savings} kind="currency" /> 4-yr gap
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                onChangeParams((prev) => ({ ...prev, extra_four_year_savings: 0 }))
              }
              className="rounded-md border border-white/[0.12] bg-[#09090B] px-2 py-1 text-[10px] text-[#A1A1AA] hover:text-[#FAFAFA]"
            >
              Clear
            </button>
          </div>
        )}

        {/* Major Selector */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="major-select" className="text-xs font-medium text-[#FAFAFA]">
              Intended Major (Salary Curve)
            </label>
            <span className="text-[11px] tabular-nums-mono text-[#10B981]">
              Start: <AnimatedNumber value={result.expected_starting_salary} kind="currency" />
            </span>
          </div>
          <select
            id="major-select"
            value={params.major}
            onChange={(e) =>
              onChangeParams((prev) => ({ ...prev, major: e.target.value }))
            }
            className="w-full rounded-xl border border-white/[0.1] bg-[#09090B] px-3 py-2 text-xs text-[#FAFAFA] outline-none transition-colors focus:border-[#10B981]/60"
          >
            {majors.map((m) => (
              <option key={m} value={m} className="bg-[#111113] text-[#FAFAFA]">
                {m}
              </option>
            ))}
          </select>
        </div>

        {/* Housing Mode Segmented Control */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#FAFAFA]">Housing Mode</span>
            <span className="text-[11px] text-[#A1A1AA]">
              {params.housing_mode === "dorm"
                ? "On-Campus Dorm"
                : params.housing_mode === "shared"
                ? "Shared Off-Campus"
                : "Living with Family"}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1 rounded-xl border border-white/[0.08] bg-[#09090B] p-1">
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
                    active ? "text-[#FAFAFA]" : "text-[#A1A1AA] hover:text-[#FAFAFA]"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="housingModePill"
                      transition={SPRING_CONFIG}
                      className="absolute inset-0 rounded-lg border border-white/[0.12] bg-[#27272A]"
                    />
                  )}
                  <Icon
                    className={cn(
                      "relative z-10 h-3.5 w-3.5",
                      active ? "text-[#10B981]" : "text-[#A1A1AA]"
                    )}
                  />
                  <span className="relative z-10 mt-1 text-[11px] font-medium">{opt.label}</span>
                  <span className="relative z-10 text-[10px] tabular-nums-mono text-[#71717A]">
                    ${(opt.cost / 1000).toFixed(1)}k/yr
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Work-Study Sliders */}
        <div className="space-y-4 rounded-xl border border-white/[0.06] bg-[#09090B]/60 p-3.5">
          <SliderControl
            label="Work-Study / Part-Time"
            sublabel={`Earns $${annualWorkIncome.toLocaleString()}/yr (32 wks)`}
            value={params.work_study_hours_per_week}
            min={0}
            max={20}
            step={1}
            kind="integer"
            suffix=" hrs/wk"
            tone="amber"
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
            tone="amber"
            onChange={(val) =>
              onChangeParams((prev) => ({ ...prev, work_study_hourly_wage: val }))
            }
          />
        </div>

        {/* Funding & Aid Sliders */}
        <div className="space-y-4">
          <SliderControl
            label="Family Annual Contribution"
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
        <div className="space-y-4 border-t border-white/[0.08] pt-4">
          <div className="space-y-1">
            <SliderControl
              label="Blended Loan APR"
              sublabel={
                params.loan_apr === null
                  ? `Using ${offer.short_name} default (${offer.default_loan_apr}%)`
                  : "Custom override across offers"
              }
              value={effectiveApr}
              min={2.5}
              max={12.0}
              step={0.1}
              kind="percent"
              onChange={(val) =>
                onChangeParams((prev) => ({ ...prev, loan_apr: val }))
              }
            />
            {params.loan_apr !== null && (
              <button
                type="button"
                onClick={() => onChangeParams((prev) => ({ ...prev, loan_apr: null }))}
                className="inline-flex items-center gap-1 text-[11px] text-[#A1A1AA] hover:text-[#10B981]"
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
        <div className="rounded-xl border border-[#F59E0B]/25 bg-[#F59E0B]/[0.05] p-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Plane className="h-4 w-4 text-[#F59E0B]" />
              <div>
                <div className="text-xs font-semibold text-[#FAFAFA]">Hidden Costs Layer</div>
                <div className="text-[11px] tabular-nums-mono text-[#F59E0B]">
                  +<AnimatedNumber value={result.four_year_hidden_costs} kind="currency" /> over 4 yrs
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
                "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors",
                params.hidden_costs.enabled
                  ? "border-[#F59E0B]/40 bg-[#F59E0B]/15 text-[#F59E0B]"
                  : "border-white/[0.1] bg-[#18181B] text-[#A1A1AA]"
              )}
            >
              {params.hidden_costs.enabled ? (
                <>
                  <Eye className="h-3.5 w-3.5" /> ON
                </>
              ) : (
                <>
                  <EyeOff className="h-3.5 w-3.5" /> OFF
                </>
              )}
            </button>
          </div>

          {params.hidden_costs.enabled && (
            <div className="mt-3 space-y-1.5 border-t border-[#F59E0B]/15 pt-2.5">
              {hiddenSubToggles.map((item) => {
                const checked = params.hidden_costs[item.key];
                return (
                  <label
                    key={item.key}
                    className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-1.5 py-1 text-[11px] hover:bg-white/[0.03]"
                  >
                    <span className="flex items-center gap-2 text-[#FAFAFA]">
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
                        className="h-3.5 w-3.5 rounded border-white/20 bg-[#09090B] accent-[#F59E0B]"
                      />
                      <span>{item.label}</span>
                    </span>
                    <span className="tabular-nums-mono text-[10px] text-[#A1A1AA]">{item.detail}</span>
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
