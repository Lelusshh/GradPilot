"use client";

import React from "react";
import { AnimatedNumber } from "./AnimatedNumber";
import { useTheme } from "@/components/theme/ThemeProvider";
import { cn } from "@/lib/utils";

interface SliderControlProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  kind?: "currency" | "percent" | "integer" | "decimal";
  suffix?: string;
  sublabel?: string;
  tone?: "slate" | "crimson" | "emerald" | "amber";
}

export function SliderControl({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  kind = "currency",
  suffix,
  sublabel,
  tone = "slate",
}: SliderControlProps) {
  const { isDark } = useTheme();
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
  const isCrimson = tone === "crimson" || tone === "amber";
  const fillHex = isCrimson ? (isDark ? "#9E2B53" : "#511730") : isDark ? "#6D8591" : "#4F646F";
  const trackHex = isDark ? "#34322F" : "#D3D0CB";

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-2">
        <div className="min-w-0">
          <div className="text-xs font-medium text-[var(--ink-primary)]">{label}</div>
          {sublabel && <div className="truncate text-[11px] text-[var(--ink-secondary)]">{sublabel}</div>}
        </div>
        <div
          className={cn(
            "shrink-0 text-xs font-semibold",
            isCrimson ? "text-[var(--crimson-text)]" : "text-[var(--ink-primary)]"
          )}
        >
          <AnimatedNumber value={value} kind={kind} suffix={suffix} />
        </div>
      </div>

      <div className="relative flex items-center">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className={cn("fintech-slider", isCrimson && "fintech-slider-crimson")}
          style={{
            background: `linear-gradient(to right, ${fillHex} 0%, ${fillHex} ${pct}%, ${trackHex} ${pct}%, ${trackHex} 100%)`,
          }}
        />
      </div>

      <div className="flex justify-between text-[10px] tabular-nums-mono text-[var(--ink-subtle)]">
        <span>
          {kind === "currency" ? `$${min.toLocaleString()}` : `${min}${suffix ?? ""}`}
        </span>
        <span>
          {kind === "currency" ? `$${max.toLocaleString()}` : `${max}${suffix ?? ""}`}
        </span>
      </div>
    </div>
  );
}
