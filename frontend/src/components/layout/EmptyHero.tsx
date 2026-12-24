"use client";

import React from "react";
import { motion } from "framer-motion";
import { ArrowRight, Globe2, Landmark, Plus, ScanSearch, TrendingUp } from "lucide-react";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { SPRING_CONFIG } from "@/lib/utils";

interface EmptyHeroProps {
  onLaunchDemo: () => void;
  onJumpToXRay: () => void;
  onOpenAddOffer: () => void;
  isLoading?: boolean;
}

export function EmptyHero({
  onLaunchDemo,
  onJumpToXRay,
  onOpenAddOffer,
  isLoading = false,
}: EmptyHeroProps) {
  const demoPreviews = [
    {
      badge: "Offer A · Private US",
      title: "Apex University",
      location: "Boston, MA",
      icon: Landmark,
      tone: "crimson" as const,
      metricLabel: "Disguised Debt Alert",
      metricValue: "$22k/yr in loans",
      metricColor: "text-[var(--crimson-text)]",
      desc: "High sticker price and a $32k merit cliff with 9.08% Parent PLUS loans packaged inside financial aid.",
    },
    {
      badge: "Offer B · Public In-State",
      title: "Pacific State University",
      location: "Seattle, WA",
      icon: TrendingUp,
      tone: "slate" as const,
      metricLabel: "10-Year Outlook",
      metricValue: "Fastest debt-free track",
      metricColor: "text-[var(--slate-text)]",
      desc: "Balanced $15.4k tuition, low-APR federal loans, and high resilience against rent or salary shocks.",
    },
    {
      badge: "Offer C · EU International",
      title: "Delft Technical University",
      location: "Delft, Netherlands",
      icon: Globe2,
      tone: "stone" as const,
      metricLabel: "Hidden Costs Layer",
      metricValue: "+$24k visa, flights & FX",
      metricColor: "text-[var(--crimson-text)]",
      desc: "Low headline tuition until mandatory EU insurance, transatlantic flights, and EUR/USD currency exposure apply.",
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:py-20">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={SPRING_CONFIG}
        className="mx-auto max-w-2xl text-center"
      >
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--ink-secondary)]">
          Cosmo Hacks 2026 · Financial Flight Simulator
        </p>

        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-5xl">
          Model your 10-year college{" "}
          <span className="text-[var(--crimson-text)]">financial trajectory</span>
        </h1>

        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
          Compare university offers beyond sticker price. Expose disguised loans in aid letters,
          stress-test against real-world shocks, and close funding gaps with 0/1 Knapsack optimization.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <motion.button
            type="button"
            whileHover={{ scale: 1.015 }}
            whileTap={{ scale: 0.985 }}
            transition={SPRING_CONFIG}
            disabled={isLoading}
            onClick={onLaunchDemo}
            className="group inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--crimson-border)] bg-[var(--crimson-fill)] px-6 py-3 text-sm font-medium text-[var(--on-crimson)] transition-colors hover:bg-[var(--crimson-hover)] sm:w-auto"
          >
            <span>{isLoading ? "Loading Profile..." : "Launch Demo Profile"}</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.015 }}
            whileTap={{ scale: 0.985 }}
            transition={SPRING_CONFIG}
            onClick={onOpenAddOffer}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-3 text-sm font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--crimson-border)] sm:w-auto"
          >
            <Plus className="h-4 w-4 text-[var(--crimson-text)]" />
            <span>Add Your University</span>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.015 }}
            whileTap={{ scale: 0.985 }}
            transition={SPRING_CONFIG}
            onClick={onJumpToXRay}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-3 text-sm font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--border-strong)] sm:w-auto"
          >
            <ScanSearch className="h-4 w-4 text-[var(--ink-secondary)]" />
            <span>Award Letter X-Ray</span>
          </motion.button>
        </div>

        <p className="mt-3 text-xs text-[var(--ink-subtle)]">
          Instant 3-offer demo · No sign-up or API keys required
        </p>
      </motion.div>

      <div className="mt-14 grid grid-cols-1 gap-4 md:grid-cols-3">
        {demoPreviews.map((item, idx) => {
          const Icon = item.icon;
          return (
            <SpotlightCard
              key={item.title}
              tone={item.tone}
              interactive
              delay={idx * 0.05}
              onClick={onLaunchDemo}
              className="flex flex-col justify-between p-6"
            >
              <div>
                <div className="flex items-center justify-between text-[11px] text-[var(--ink-secondary)]">
                  <span>{item.badge}</span>
                  <Icon className="h-4 w-4 text-[var(--ink-secondary)]" />
                </div>

                <h2 className="mt-3 text-base font-semibold text-[var(--ink-primary)]">{item.title}</h2>
                <p className="text-xs text-[var(--ink-subtle)]">{item.location}</p>
                <p className="mt-3 text-xs leading-relaxed text-[var(--ink-secondary)]">{item.desc}</p>
              </div>

              <div className="mt-5 border-t border-[var(--border-subtle)] pt-3">
                <div className="text-[11px] text-[var(--ink-subtle)]">{item.metricLabel}</div>
                <div className={`mt-0.5 text-sm font-semibold tabular-nums-mono ${item.metricColor}`}>
                  {item.metricValue}
                </div>
              </div>
            </SpotlightCard>
          );
        })}
      </div>
    </div>
  );
}
