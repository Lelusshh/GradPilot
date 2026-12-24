"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Globe2, Landmark, Plus, Sparkles, TrendingUp, X } from "lucide-react";
import { FALLBACK_DEMO_DATA } from "@/lib/local-engine";
import type { UniversityOffer } from "@/lib/types";
import { formatCurrency, SPRING_CONFIG } from "@/lib/utils";

interface ExamplesModalProps {
  open: boolean;
  onClose: () => void;
  onLoadAllDemo: () => Promise<void>;
  onAddSingleExample: (offer: UniversityOffer) => Promise<void>;
  isLoading?: boolean;
}

export function ExamplesModal({
  open,
  onClose,
  onLoadAllDemo,
  onAddSingleExample,
  isLoading = false,
}: ExamplesModalProps) {
  const examples = [
    {
      offer: FALLBACK_DEMO_DATA.offers[0],
      tag: "Offer A · Private US",
      highlight: "$22k/yr disguised loans",
      highlightColor: "text-[var(--crimson-text)]",
      icon: Landmark,
      summary:
        "High sticker price ($64.8k tuition) with a $32k merit cliff and 9.08% Parent PLUS loans packaged as financial aid.",
    },
    {
      offer: FALLBACK_DEMO_DATA.offers[1],
      tag: "Offer B · Public In-State",
      highlight: "Fastest debt-free track",
      highlightColor: "text-[var(--slate-text)]",
      icon: TrendingUp,
      summary:
        "Balanced $15.4k in-state tuition, low-APR federal loans, and high resilience against salary or housing shocks.",
    },
    {
      offer: FALLBACK_DEMO_DATA.offers[2],
      tag: "Offer C · EU International",
      highlight: "+$24k visa, flights & FX",
      highlightColor: "text-[var(--crimson-text)]",
      icon: Globe2,
      summary:
        "Low $10.4k headline tuition until mandatory EU insurance, 2x/yr flights, and EUR/USD FX exposure are enabled.",
    },
  ];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={SPRING_CONFIG}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-4">
              <div>
                <h2 className="text-base font-semibold text-[var(--ink-primary)]">
                  Demo Profile &amp; Example Offers
                </h2>
                <p className="text-xs text-[var(--ink-secondary)]">
                  Load all 3 contrasting offers (Maya Chen, CS &apos;30) or add a single example to your workspace
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close examples"
                className="rounded-lg p-1.5 text-[var(--ink-secondary)] hover:bg-[var(--bg-inset)] hover:text-[var(--ink-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* 3 Contrasting Example Cards */}
            <div className="grid flex-1 grid-cols-1 gap-3.5 overflow-y-auto p-6 md:grid-cols-3">
              {examples.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.offer.id}
                    className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-4"
                  >
                    <div>
                      <div className="flex items-center justify-between text-[11px] text-[var(--ink-secondary)]">
                        <span>{item.tag}</span>
                        <Icon className="h-3.5 w-3.5" />
                      </div>
                      <h3 className="mt-2.5 text-sm font-semibold text-[var(--ink-primary)]">
                        {item.offer.short_name}
                      </h3>
                      <p className="text-[11px] text-[var(--ink-subtle)]">{item.offer.location}</p>
                      <p className="mt-2.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                        {item.summary}
                      </p>
                    </div>

                    <div className="mt-4 space-y-3 border-t border-[var(--border-subtle)] pt-3">
                      <div className="flex items-baseline justify-between text-[11px]">
                        <span className="text-[var(--ink-subtle)]">Tuition</span>
                        <span className="font-semibold tabular-nums-mono text-[var(--ink-primary)]">
                          {formatCurrency(item.offer.annual_tuition)}/yr
                        </span>
                      </div>
                      <div className={`text-[11px] font-semibold tabular-nums-mono ${item.highlightColor}`}>
                        {item.highlight}
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await onAddSingleExample(item.offer);
                          onClose();
                        }}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-1.5 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--crimson-border)] hover:text-[var(--crimson-text)]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add Example
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer: 1-Click Load Complete Demo Profile */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] bg-[var(--bg-inset)] px-6 py-4">
              <p className="text-xs text-[var(--ink-secondary)]">
                Want the full side-by-side comparison right away?
              </p>
              <button
                type="button"
                disabled={isLoading}
                onClick={async () => {
                  await onLoadAllDemo();
                  onClose();
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--crimson-border)] bg-[var(--crimson-fill)] px-4 py-2 text-xs font-medium text-[var(--on-crimson)] transition-colors hover:bg-[var(--crimson-hover)] disabled:opacity-60"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>{isLoading ? "Loading Demo..." : "Load All 3 Demo Offers"}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
