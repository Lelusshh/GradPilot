"use client";

import React from "react";
import { motion } from "framer-motion";
import { BookOpen, Plus, ScanSearch } from "lucide-react";
import { SPRING_CONFIG } from "@/lib/utils";

interface EmptyHeroProps {
  onOpenExamples: () => void;
  onJumpToXRay: () => void;
  onOpenAddOffer: () => void;
  isLoading?: boolean;
}

export function EmptyHero({
  onOpenExamples,
  onJumpToXRay,
  onOpenAddOffer,
  isLoading = false,
}: EmptyHeroProps) {
  return (
    <div className="mx-auto flex min-h-[68vh] max-w-3xl flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={SPRING_CONFIG}
        className="w-full"
      >
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--ink-secondary)]">
          GradPilot · Financial Flight Simulator
        </p>

        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-[var(--ink-primary)] sm:text-5xl">
          Model your 10-year college{" "}
          <span className="text-[var(--crimson-text)]">financial trajectory</span>
        </h1>

        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
          Add your own university offers, expose disguised loans in financial aid letters,
          stress-test against real-world shocks, and close funding gaps with 0/1 Knapsack optimization.
        </p>

        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <motion.button
            type="button"
            whileHover={{ scale: 1.015 }}
            whileTap={{ scale: 0.985 }}
            transition={SPRING_CONFIG}
            onClick={onOpenAddOffer}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--crimson-border)] bg-[var(--crimson-fill)] px-6 py-3 text-sm font-medium text-[var(--on-crimson)] transition-colors hover:bg-[var(--crimson-hover)] sm:w-auto"
          >
            <Plus className="h-4 w-4" />
            <span>Add Your University</span>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.015 }}
            whileTap={{ scale: 0.985 }}
            transition={SPRING_CONFIG}
            disabled={isLoading}
            onClick={onOpenExamples}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-5 py-3 text-sm font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--crimson-border)] hover:text-[var(--crimson-text)] sm:w-auto"
          >
            <BookOpen className="h-4 w-4 text-[var(--crimson-text)]" />
            <span>{isLoading ? "Loading..." : "Examples / Demo"}</span>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.015 }}
            whileTap={{ scale: 0.985 }}
            transition={SPRING_CONFIG}
            onClick={onJumpToXRay}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-3 text-sm font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)] sm:w-auto"
          >
            <ScanSearch className="h-4 w-4" />
            <span>X-Ray Letter</span>
          </motion.button>
        </div>

        <p className="mt-4 text-xs text-[var(--ink-subtle)]">
          Start with your own numbers or open curated examples anytime
        </p>
      </motion.div>
    </div>
  );
}
