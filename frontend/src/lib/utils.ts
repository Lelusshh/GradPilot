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
  if (score >= 68) return "text-[#4F646F]";
  if (score >= 50) return "text-[#7A6B5D]";
  return "text-[#511730]";
}

export function resilienceBadgeStyle(tier: ResilienceTier): string {
  switch (tier) {
    case "Antifragile":
    case "Resilient":
      return "bg-[#4F646F]/12 text-[#2F4049] border-[#4F646F]/25";
    case "Moderate":
      return "bg-[#D3D0CB]/60 text-[#47433E] border-[#4F646F]/20";
    case "Strained":
    case "Critical":
      return "bg-[#511730]/10 text-[#511730] border-[#511730]/25";
  }
}

export function categoryLabel(category: OfferCategory): string {
  switch (category) {
    case "private_us":
      return "Private US";
    case "public_us":
      return "Public In-State";
    case "international_eu":
      return "EU International";
    default:
      return "Custom Offer";
  }
}

export function offerAccentHex(index: number): string {
  // Purely harmonized around Crimson Violet (#511730), Blue Slate (#4F646F), and Warm Dust Stone
  const palette = ["#511730", "#4F646F", "#877C70", "#7D3554", "#31424B"];
  return palette[index % palette.length];
}

export const SPRING_CONFIG = {
  type: "spring" as const,
  stiffness: 320,
  damping: 28,
};
