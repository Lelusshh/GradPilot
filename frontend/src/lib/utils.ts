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
  if (score >= 68) return "text-[#10B981]";
  if (score >= 50) return "text-[#F59E0B]";
  return "text-[#F43F5E]";
}

export function resilienceBadgeStyle(tier: ResilienceTier): string {
  switch (tier) {
    case "Antifragile":
    case "Resilient":
      return "bg-[#10B981]/12 text-[#10B981] border-[#10B981]/25";
    case "Moderate":
      return "bg-[#F59E0B]/12 text-[#F59E0B] border-[#F59E0B]/25";
    case "Strained":
    case "Critical":
      return "bg-[#F43F5E]/12 text-[#F43F5E] border-[#F43F5E]/25";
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
  const palette = ["#F43F5E", "#10B981", "#F59E0B", "#FAFAFA", "#A1A1AA"];
  return palette[index % palette.length];
}

export const SPRING_CONFIG = {
  type: "spring" as const,
  stiffness: 320,
  damping: 28,
};
