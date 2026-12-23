"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Activity,
  GitCompareArrows,
  ScanSearch,
  ShieldAlert,
  Sparkles,
  Sliders,
  RotateCcw,
} from "lucide-react";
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
  const tabs: { id: WorkspaceTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "simulator", label: "Simulator", icon: Activity },
    { id: "compare", label: `Compare ${Math.max(3, offerCount)} Offers`, icon: GitCompareArrows },
    { id: "xray", label: "Award Letter X-Ray", icon: ScanSearch },
    { id: "stress-test", label: "Stress-Test", icon: ShieldAlert },
    { id: "gap-closer", label: "Gap-Closer", icon: Sliders },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#09090B]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onSelectTab("simulator")}
          className="group flex items-center gap-2.5 text-left focus:outline-none"
        >
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[#10B981]/30 bg-[#10B981]/10 shadow-[0_0_20px_-4px_rgba(16,185,129,0.45)] transition-transform duration-200 group-hover:scale-105">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M3 17L9 11L13 14.5L21 6"
                stroke="#10B981"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M15.5 6H21V11.5"
                stroke="#FAFAFA"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold tracking-tight text-[#FAFAFA]">GradPilot</span>
              <span className="hidden rounded-full border border-white/[0.08] bg-[#18181B] px-1.5 py-0.5 text-[10px] font-medium text-[#A1A1AA] sm:inline-block">
                Flight Sim v2.6
              </span>
            </div>
            <p className="hidden text-[11px] text-[#A1A1AA] md:block">
              10-Year College Financial Telemetry
            </p>
          </div>
        </button>

        {/* Framer Motion layoutId Segmented Tabs */}
        <nav
          aria-label="Workspace navigation"
          className="order-3 flex w-full items-center gap-1 overflow-x-auto rounded-xl border border-white/[0.08] bg-[#111113] p-1 lg:order-2 lg:w-auto"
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
                  active ? "text-[#FAFAFA]" : "text-[#A1A1AA] hover:text-[#FAFAFA]"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="activeWorkspaceTab"
                    transition={SPRING_CONFIG}
                    className="absolute inset-0 rounded-lg border border-white/[0.12] bg-[#27272A]/90 shadow-sm"
                  />
                )}
                <Icon
                  className={cn(
                    "relative z-10 h-3.5 w-3.5",
                    active ? "text-[#10B981]" : "text-[#A1A1AA]"
                  )}
                />
                <span className="relative z-10 whitespace-nowrap">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls: Live Status + Prominent Glowing Launch Demo Button */}
        <div className="order-2 flex items-center gap-2.5 lg:order-3">
          <div
            title={
              backendOnline
                ? "FastAPI Backend & SQLite Connected"
                : "Running on Local 60fps Engine Mirror (Start backend on :8000 for persistence)"
            }
            className="hidden items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#111113] px-2.5 py-1 text-[11px] text-[#A1A1AA] xl:flex"
          >
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                backendOnline ? "bg-[#10B981] shadow-[0_0_8px_#10B981]" : "bg-[#F59E0B]"
              )}
            />
            <span>{backendOnline ? "FastAPI Live" : "Local Engine"}</span>
          </div>

          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={SPRING_CONFIG}
            disabled={isLoadingDemo}
            onClick={onLaunchDemo}
            className={cn(
              "relative inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all",
              demoLaunched
                ? "border border-[#10B981]/35 bg-[#10B981]/12 text-[#10B981] hover:bg-[#10B981]/20"
                : "animate-pulse-glow border border-[#10B981]/60 bg-[#10B981] text-[#09090B] shadow-[0_0_24px_-4px_rgba(16,185,129,0.65)] hover:bg-[#34D399]"
            )}
          >
            {demoLaunched ? (
              <>
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Demo Profile</span>
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                <span>{isLoadingDemo ? "Loading Flight Deck..." : "Launch Demo Profile"}</span>
              </>
            )}
          </motion.button>
        </div>
      </div>
    </header>
  );
}
