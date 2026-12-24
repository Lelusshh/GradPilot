"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Activity,
  GitCompareArrows,
  RotateCcw,
  ScanSearch,
  ShieldAlert,
  Sliders,
  Sparkles,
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
    { id: "compare", label: `Compare (${Math.max(3, offerCount)})`, icon: GitCompareArrows },
    { id: "xray", label: "X-Ray", icon: ScanSearch },
    { id: "stress-test", label: "Stress-Test", icon: ShieldAlert },
    { id: "gap-closer", label: "Gap-Closer", icon: Sliders },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#4F646F]/15 bg-[#E5E3DE]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Minimal Brand Wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab("simulator")}
          className="group flex items-center gap-2.5 text-left focus:outline-none"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#511730] text-[#F5F4F1] transition-transform duration-200 group-hover:scale-[1.03]">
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
          <span className="text-sm font-semibold tracking-tight text-[#1E2428]">GradPilot</span>
        </button>

        {/* Framer Motion layoutId Segmented Navigation */}
        <nav
          aria-label="Workspace navigation"
          className="order-3 flex w-full items-center gap-0.5 overflow-x-auto rounded-xl border border-[#4F646F]/15 bg-[#D3D0CB]/80 p-1 lg:order-2 lg:w-auto"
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
                  active ? "text-[#1E2428]" : "text-[#4F646F] hover:text-[#1E2428]"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="activeWorkspaceTab"
                    transition={SPRING_CONFIG}
                    className="absolute inset-0 rounded-lg bg-[#F5F4F1] shadow-[0_1px_2px_rgba(30,36,40,0.08)]"
                  />
                )}
                <Icon
                  className={cn(
                    "relative z-10 h-3.5 w-3.5",
                    active ? "text-[#511730]" : "text-[#4F646F]"
                  )}
                />
                <span className="relative z-10 whitespace-nowrap">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Minimal Status Dot + Primary Action */}
        <div className="order-2 flex items-center gap-3 lg:order-3">
          <div
            title={backendOnline ? "FastAPI Backend Connected" : "Local 60fps Engine Active"}
            className="hidden items-center gap-1.5 text-[11px] text-[#4F646F] xl:flex"
          >
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                backendOnline ? "bg-[#4F646F]" : "bg-[#511730]"
              )}
            />
            <span>{backendOnline ? "API Live" : "Local"}</span>
          </div>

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
                ? "border border-[#4F646F]/25 bg-[#F5F4F1] text-[#1E2428] hover:border-[#511730]/40 hover:text-[#511730]"
                : "bg-[#511730] text-[#F5F4F1] hover:bg-[#66203E]"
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
