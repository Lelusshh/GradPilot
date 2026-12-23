"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Globe2,
  Landmark,
  ScanSearch,
  ShieldAlert,
  Sliders,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { SPRING_CONFIG } from "@/lib/utils";

interface EmptyHeroProps {
  onLaunchDemo: () => void;
  onJumpToXRay: () => void;
  isLoading?: boolean;
}

export function EmptyHero({ onLaunchDemo, onJumpToXRay, isLoading = false }: EmptyHeroProps) {
  const demoPreviews = [
    {
      badge: "Offer A • Private US",
      title: "Apex University",
      location: "Boston, MA",
      icon: Landmark,
      tone: "rose" as const,
      metricLabel: "Headline Aid vs True Debt",
      metricValue: "$22k/yr Disguised Loans",
      metricColor: "text-[#F43F5E]",
      desc: "Massive $64.8k sticker & $32k merit cliff — includes a 9.08% Parent PLUS loan hidden inside 'Financial Aid'.",
    },
    {
      badge: "Offer B • Public In-State",
      title: "Pacific State University",
      location: "Seattle, WA",
      icon: TrendingUp,
      tone: "emerald" as const,
      metricLabel: "10-Year Financial Outlook",
      metricValue: "Fastest Debt-Free Track",
      metricColor: "text-[#10B981]",
      desc: "Moderate $15.4k tuition, low-APR federal loans, and high resilience against salary or housing shocks.",
    },
    {
      badge: "Offer C • EU International",
      title: "Delft Technical University",
      location: "Delft, Netherlands",
      icon: Globe2,
      tone: "amber" as const,
      metricLabel: "Hidden Costs Layer",
      metricValue: "+$24k Visa / Flights / FX",
      metricColor: "text-[#F59E0B]",
      desc: "Ultra-low $10.4k headline tuition — until mandatory EU insurance, 2x flights/yr, and EUR/USD FX risk activate.",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={SPRING_CONFIG}
        className="mx-auto max-w-3xl text-center"
      >
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#10B981]/25 bg-[#10B981]/10 px-3 py-1 text-xs font-medium text-[#10B981]">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Cosmo Hacks 2026 • GradBuddy Track &amp; Student Life Division</span>
        </div>

        <h1 className="text-4xl font-semibold tracking-tight text-[#FAFAFA] sm:text-5xl lg:text-6xl">
          The Financial{" "}
          <span className="bg-gradient-to-r from-[#10B981] via-[#34D399] to-[#FAFAFA] bg-clip-text text-transparent">
            Flight Simulator
          </span>{" "}
          for College Decisions
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#A1A1AA] sm:text-lg">
          Stop guessing with static tuition calculators. Model 10-year net worth trajectories,
          X-Ray hidden Parent PLUS loans out of financial aid letters, stress-test offers against
          real-world shocks, and close tuition gaps with 0/1 Knapsack optimization.
        </p>

        {/* Primary Judge Hook CTAs */}
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={SPRING_CONFIG}
            disabled={isLoading}
            onClick={onLaunchDemo}
            className="animate-pulse-glow group inline-flex w-full items-center justify-center gap-2.5 rounded-xl border border-[#10B981]/70 bg-[#10B981] px-6 py-3.5 text-sm font-semibold text-[#09090B] shadow-[0_0_32px_-4px_rgba(16,185,129,0.7)] transition-colors hover:bg-[#34D399] sm:w-auto"
          >
            <Sparkles className="h-4 w-4" />
            <span>{isLoading ? "Initializing Telemetry..." : "Launch Demo Profile (3 Contrasting Offers)"}</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={SPRING_CONFIG}
            onClick={onJumpToXRay}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/[0.12] bg-[#111113] px-5 py-3.5 text-sm font-medium text-[#FAFAFA] transition-colors hover:border-white/[0.22] hover:bg-[#18181B] sm:w-auto"
          >
            <ScanSearch className="h-4 w-4 text-[#F59E0B]" />
            <span>Try Award Letter X-Ray</span>
          </motion.button>
        </div>

        <p className="mt-3 text-xs text-[#71717A]">
          Zero sign-up • Zero API keys required • Loads Maya Chen (CS &apos;30, 3.92 GPA) instantaneously
        </p>
      </motion.div>

      {/* 3 Contrasting Demo Offers Bento Preview */}
      <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-3">
        {demoPreviews.map((item, idx) => {
          const Icon = item.icon;
          return (
            <SpotlightCard
              key={item.title}
              tone={item.tone}
              interactive
              delay={idx * 0.06}
              onClick={onLaunchDemo}
              className="p-5"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-md border border-white/[0.08] bg-[#18181B] px-2 py-0.5 text-[11px] font-medium text-[#A1A1AA]">
                  {item.badge}
                </span>
                <Icon className={`h-4 w-4 ${item.metricColor}`} />
              </div>

              <h2 className="mt-3.5 text-lg font-semibold text-[#FAFAFA]">{item.title}</h2>
              <p className="text-xs text-[#71717A]">{item.location}</p>
              <p className="mt-3 text-xs leading-relaxed text-[#A1A1AA]">{item.desc}</p>

              <div className="mt-4 border-t border-white/[0.08] pt-3">
                <div className="text-[11px] text-[#71717A]">{item.metricLabel}</div>
                <div className={`mt-0.5 text-sm font-semibold tabular-nums-mono ${item.metricColor}`}>
                  {item.metricValue}
                </div>
              </div>
            </SpotlightCard>
          );
        })}
      </div>

      {/* Capability Strip */}
      <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="flex items-start gap-3 rounded-xl border border-white/[0.06] bg-[#111113]/60 p-4">
          <ScanSearch className="mt-0.5 h-4 w-4 shrink-0 text-[#F43F5E]" />
          <div>
            <div className="text-xs font-semibold text-[#FAFAFA]">AI Award Letter X-Ray</div>
            <p className="mt-0.5 text-[11px] text-[#A1A1AA]">
              Gemini Vision dissects grants vs disguised loans &amp; flags Parent PLUS traps.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3 rounded-xl border border-white/[0.06] bg-[#111113]/60 p-4">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
          <div>
            <div className="text-xs font-semibold text-[#FAFAFA]">Deterministic Shock Stress-Test</div>
            <p className="mt-0.5 text-[11px] text-[#A1A1AA]">
              Simulate losing merit aid, -15% salary, +10% rent, or -12% FX drop simultaneously.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3 rounded-xl border border-white/[0.06] bg-[#111113]/60 p-4">
          <Sliders className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
          <div>
            <div className="text-xs font-semibold text-[#FAFAFA]">0/1 Knapsack Gap-Closer</div>
            <p className="mt-0.5 text-[11px] text-[#A1A1AA]">
              Dynamic programming picks the optimal mix of scholarships, RA stipends &amp; credits.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
