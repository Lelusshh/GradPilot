"use client";

import React from "react";
import { AnimatedNumber } from "./AnimatedNumber";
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
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
  const isCrimson = tone === "crimson" || tone === "amber";
  const fillHex = isCrimson ? "#511730" : "#4F646F";

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-2">
        <div className="min-w-0">
          <div className="text-xs font-medium text-[#1E2428]">{label}</div>
          {sublabel && <div className="truncate text-[11px] text-[#4F646F]">{sublabel}</div>}
        </div>
        <div
          className={cn(
            "shrink-0 text-xs font-semibold",
            isCrimson ? "text-[#511730]" : "text-[#1E2428]"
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
          className={cn(
            "fintech-slider",
            isCrimson && "fintech-slider-crimson"
          )}
          style={{
            background: `linear-gradient(to right, ${fillHex} 0%, ${fillHex} ${pct}%, #D3D0CB ${pct}%, #D3D0CB 100%)`,
          }}
        />
      </div>

      <div className="flex justify-between text-[10px] tabular-nums-mono text-[#73828A]">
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
