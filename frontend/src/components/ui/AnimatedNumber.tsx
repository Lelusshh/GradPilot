"use client";

import React from "react";
import NumberFlow, { type Format } from "@number-flow/react";
import { cn } from "@/lib/utils";

interface AnimatedNumberProps {
  value: number;
  kind?: "currency" | "percent" | "integer" | "decimal";
  prefix?: string;
  suffix?: string;
  className?: string;
  signDisplay?: "auto" | "always" | "exceptZero" | "never";
}

export function AnimatedNumber({
  value,
  kind = "currency",
  prefix,
  suffix,
  className,
  signDisplay = "auto",
}: AnimatedNumberProps) {
  const safeVal = Number.isFinite(value) ? value : 0;

  let format: Format;
  if (kind === "currency") {
    format = {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
      signDisplay,
    };
  } else if (kind === "percent") {
    format = {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
      signDisplay,
    };
  } else if (kind === "decimal") {
    format = {
      minimumFractionDigits: 1,
      maximumFractionDigits: 2,
      signDisplay,
    };
  } else {
    format = {
      maximumFractionDigits: 0,
      signDisplay,
    };
  }

  return (
    <NumberFlow
      value={safeVal}
      format={format}
      prefix={prefix}
      suffix={suffix ?? (kind === "percent" ? "%" : undefined)}
      transformTiming={{ duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }}
      spinTiming={{ duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }}
      className={cn("tabular-nums-mono inline-flex items-baseline", className)}
    />
  );
}
