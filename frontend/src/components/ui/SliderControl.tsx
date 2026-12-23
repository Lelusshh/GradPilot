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
  tone?: "emerald" | "amber";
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
  tone = "emerald",
}: SliderControlProps) {
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
  const fillHex = tone === "amber" ? "#F59E0B" : "#10B981";

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-xs font-medium text-[#FAFAFA]">{label}</div>
          {sublabel && <div className="text-[11px] text-[#A1A1AA] truncate">{sublabel}</div>}
        </div>
        <div
          className={cn(
            "shrink-0 rounded-md border px-2 py-0.5 text-xs font-semibold",
            tone === "amber"
              ? "border-[#F59E0B]/25 bg-[#F59E0B]/10 text-[#F59E0B]"
              : "border-white/[0.08] bg-[#18181B] text-[#FAFAFA]"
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
            tone === "amber" && "fintech-slider-amber"
          )}
          style={{
            background: `linear-gradient(to right, ${fillHex} 0%, ${fillHex} ${pct}%, #27272A ${pct}%, #27272A 100%)`,
          }}
        />
      </div>

      <div className="flex justify-between text-[10px] tabular-nums-mono text-[#71717A]">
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
