"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  GitCompareArrows,
  Moon,
  RotateCcw,
  ScanSearch,
  ShieldAlert,
  Sliders,
  Sparkles,
  Sun,
} from "lucide-react";
import { useTheme } from "@/components/theme/ThemeProvider";
import type { WorkspaceTab } from "@/lib/types";
import { cn, SPRING_CONFIG } from "@/lib/utils";

interface TopNavProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  demoLaunched: boolean;
  onLaunchDemo: () => void;
  offerCount: number;
  backendOnline: boolean;
  isLoadingDemo?: boolean;
}

export function TopNav({
  activeTab,
  onSelectTab,
  demoLaunched,
  onLaunchDemo,
  offerCount,
  backendOnline,
  isLoadingDemo = false,
}: TopNavProps) {
  const { isDark, toggleTheme } = useTheme();

  const tabs: { id: WorkspaceTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "simulator", label: "Simulator", icon: Activity },
    { id: "compare", label: `Compare (${Math.max(3, offerCount)})`, icon: GitCompareArrows },
    { id: "xray", label: "X-Ray", icon: ScanSearch },
    { id: "stress-test", label: "Stress-Test", icon: ShieldAlert },
    { id: "gap-closer", label: "Gap-Closer", icon: Sliders },
  ];

  return (
    <header
      style={{ backgroundColor: "var(--bg-header)" }}
      className="sticky top-0 z-40 border-b border-[var(--border-subtle)] backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Minimal Brand Wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab("simulator")}
          className="group flex items-center gap-2.5 text-left focus:outline-none"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--crimson-border)] bg-[var(--crimson-fill)] text-[var(--on-crimson)] transition-transform duration-200 group-hover:scale-[1.03]">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M3 17L9 11L13 14.5L21 6"
                stroke="#D3D0CB"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M15.5 6H21V11.5"
                stroke="#F5F4F1"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <span className="text-sm font-semibold tracking-tight text-[var(--ink-primary)]">
            GradPilot
          </span>
        </button>

        {/* Framer Motion layoutId Segmented Navigation */}
        <nav
          aria-label="Workspace navigation"
          className="order-3 flex w-full items-center gap-0.5 overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-track)] p-1 lg:order-2 lg:w-auto"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id && demoLaunched;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={cn(
                  "relative flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                  active
                    ? isDark
                      ? "text-[#D3D0CB]"
                      : "text-[#1E2428]"
                    : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="activeWorkspaceTab"
                    transition={SPRING_CONFIG}
                    className={cn(
                      "absolute inset-0 rounded-lg shadow-sm",
                      isDark
                        ? "border border-[var(--crimson-border)] bg-[#511730]"
                        : "bg-[#F5F4F1]"
                    )}
                  />
                )}
                <Icon
                  className={cn(
                    "relative z-10 h-3.5 w-3.5",
                    active
                      ? isDark
                        ? "text-[#D3D0CB]"
                        : "text-[#511730]"
                      : "text-[var(--ink-secondary)]"
                  )}
                />
                <span className="relative z-10 whitespace-nowrap">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls: Live Indicator + Theme Toggle + Demo CTA */}
        <div className="order-2 flex items-center gap-2.5 lg:order-3">
          <div
            title={backendOnline ? "FastAPI Backend Connected" : "Local 60fps Engine Active"}
            className="hidden items-center gap-1.5 text-[11px] text-[var(--ink-secondary)] xl:flex"
          >
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                backendOnline ? "bg-[var(--slate-fill)]" : "bg-[var(--crimson-text)]"
              )}
            />
            <span>{backendOnline ? "API Live" : "Local"}</span>
          </div>

          {/* Animated Light / Dark Switch */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            transition={SPRING_CONFIG}
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
            title={isDark ? "Light theme" : "Dark theme (Dust Grey & Crimson)"}
            className="relative flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-primary)] transition-colors hover:border-[var(--crimson-border)] hover:text-[var(--crimson-text)]"
          >
            <AnimatePresence mode="wait" initial={false}>
              {isDark ? (
                <motion.span
                  key="sun"
                  initial={{ rotate: -60, opacity: 0, scale: 0.7 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: 60, opacity: 0, scale: 0.7 }}
                  transition={{ duration: 0.2 }}
                >
                  <Sun className="h-3.5 w-3.5 text-[#D3D0CB]" />
                </motion.span>
              ) : (
                <motion.span
                  key="moon"
                  initial={{ rotate: 60, opacity: 0, scale: 0.7 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: -60, opacity: 0, scale: 0.7 }}
                  transition={{ duration: 0.2 }}
                >
                  <Moon className="h-3.5 w-3.5 text-[#511730]" />
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.015 }}
            whileTap={{ scale: 0.985 }}
            transition={SPRING_CONFIG}
            disabled={isLoadingDemo}
            onClick={onLaunchDemo}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium transition-colors",
              demoLaunched
                ? "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--crimson-border)] hover:text-[var(--crimson-text)]"
                : "border border-[var(--crimson-border)] bg-[var(--crimson-fill)] text-[var(--on-crimson)] hover:bg-[var(--crimson-hover)]"
            )}
          >
            {demoLaunched ? (
              <>
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Demo</span>
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                <span>{isLoadingDemo ? "Loading..." : "Launch Demo Profile"}</span>
              </>
            )}
          </motion.button>
        </div>
      </div>
    </header>
  );
}
