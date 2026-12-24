import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { OfferCategory, ResilienceTier } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number, compact = false): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";
  if (compact) {
    if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(2)}M`;
    if (abs >= 1_000) return `${sign}$${(abs / 1_000).toFixed(1)}k`;
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatSignedCurrency(value: number): string {
  const formatted = formatCurrency(Math.abs(value));
  if (value > 0) return `+${formatted}`;
  if (value < 0) return `-${formatted}`;
  return formatted;
}

export function resilienceColorClass(score: number): string {
  if (score >= 68) return "text-[var(--slate-text)]";
  if (score >= 50) return "text-[var(--ink-secondary)]";
  return "text-[var(--crimson-text)]";
}

export function resilienceBadgeStyle(tier: ResilienceTier): string {
  switch (tier) {
    case "Antifragile":
    case "Resilient":
      return "bg-[var(--slate-soft)] text-[var(--slate-text)] border-[var(--slate-border)]";
    case "Moderate":
      return "bg-[var(--bg-inset)] text-[var(--ink-secondary)] border-[var(--border-subtle)]";
    case "Strained":
    case "Critical":
      return "bg-[var(--crimson-soft)] text-[var(--crimson-text)] border-[var(--crimson-border)]";
  }
}

export function categoryLabel(category: OfferCategory): string {
  switch (category) {
    case "private_us":
      return "Private US";
    case "public_us":
      return "Public In-State";
    case "international_eu":
      return "Europe Intl";
    case "international_cn":
      return "China Intl";
    default:
      return "Custom Offer";
  }
}

export function offerAccentHex(index: number, isDark = false): string {
  if (isDark) {
    // Crimson Red + Lightened Blue Slate + Dust Grey (#D3D0CB)
    const darkPalette = ["#C84B73", "#8FA8B5", "#D3D0CB", "#9A3357", "#6E8591"];
    return darkPalette[index % darkPalette.length];
  }
  const lightPalette = ["#511730", "#4F646F", "#877C70", "#7D3554", "#31424B"];
  return lightPalette[index % lightPalette.length];
}

export const SPRING_CONFIG = {
  type: "spring" as const,
  stiffness: 320,
  damping: 28,
};
