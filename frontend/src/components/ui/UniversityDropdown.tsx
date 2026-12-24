"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Globe2, GraduationCap, Plus, Search } from "lucide-react";
import {
  UNIVERSITY_CATALOG,
  type CatalogUniversity,
  type UniversityRegion,
} from "@/lib/university-catalog";
import { cn, formatCurrency, SPRING_CONFIG } from "@/lib/utils";

interface UniversityDropdownProps {
  onSelect: (uni: CatalogUniversity) => void | Promise<void>;
  label?: string;
  align?: "left" | "right" | "center";
  fullWidth?: boolean;
  actionHint?: string;
  buttonClassName?: string;
}

type RegionFilter = "all" | UniversityRegion;

const REGION_TABS: Array<{ id: RegionFilter; label: string }> = [
  { id: "all", label: "All (18)" },
  { id: "usa", label: "USA" },
  { id: "europe", label: "Europe" },
  { id: "china", label: "China" },
];

const REGION_BADGE: Record<UniversityRegion, string> = {
  usa: "USA",
  europe: "Europe",
  china: "China",
};

export function UniversityDropdown({
  onSelect,
  label = "Popular Universities",
  align = "left",
  fullWidth = false,
  actionHint = "Add",
  buttonClassName,
}: UniversityDropdownProps) {
  const [open, setOpen] = useState(false);
  const [region, setRegion] = useState<RegionFilter>("all");
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return UNIVERSITY_CATALOG.filter((item) => {
      if (region !== "all" && item.region !== region) return false;
      if (!q) return true;
      return (
        item.offer.name.toLowerCase().includes(q) ||
        item.offer.short_name.toLowerCase().includes(q) ||
        item.offer.location.toLowerCase().includes(q) ||
        item.tagline.toLowerCase().includes(q)
      );
    });
  }, [region, query]);

  const alignClass =
    align === "right"
      ? "right-0"
      : align === "center"
      ? "left-1/2 -translate-x-1/2"
      : "left-0";

  return (
    <div ref={containerRef} className={cn("relative", fullWidth ? "w-full" : "inline-block")}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className={cn(
          "inline-flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--crimson-border)] hover:text-[var(--crimson-text)]",
          fullWidth && "w-full py-2.5 px-3.5",
          open && "border-[var(--crimson-border)] text-[var(--crimson-text)]",
          buttonClassName
        )}
      >
        <span className="inline-flex items-center gap-1.5 truncate">
          <GraduationCap className="h-3.5 w-3.5 shrink-0 text-[var(--crimson-text)]" />
          <span className="truncate">{label}</span>
        </span>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 shrink-0 text-[var(--ink-secondary)] transition-transform duration-200",
            open && "rotate-180 text-[var(--crimson-text)]"
          )}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={SPRING_CONFIG}
            className={cn(
              "absolute z-50 mt-2 overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-left shadow-2xl",
              fullWidth ? "left-0 right-0 w-full" : "w-[340px] sm:w-[390px]",
              !fullWidth && alignClass
            )}
          >
            {/* Region Filter Tabs */}
            <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-inset)] p-2.5 space-y-2">
              <div className="grid grid-cols-4 gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-track)] p-0.5">
                {REGION_TABS.map((tab) => {
                  const active = region === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setRegion(tab.id)}
                      className={cn(
                        "rounded-lg py-1 text-[11px] font-medium transition-colors",
                        active
                          ? "bg-[var(--crimson-fill)] text-[var(--on-crimson)] shadow-sm"
                          : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                      )}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Search Input */}
              <div className="relative flex items-center">
                <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[var(--ink-subtle)]" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search MIT, ETH Zurich, Tsinghua, Oxford..."
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-1.5 pl-8 pr-3 text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-subtle)] outline-none focus:border-[var(--crimson-border)]"
                />
              </div>
            </div>

            {/* Scrollable University List */}
            <div className="max-h-[300px] divide-y divide-[var(--border-subtle)] overflow-y-auto">
              {filtered.length === 0 ? (
                <div className="px-4 py-6 text-center text-xs text-[var(--ink-subtle)]">
                  No universities matching &quot;{query}&quot;
                </div>
              ) : (
                filtered.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={async () => {
                      await onSelect(item);
                      setOpen(false);
                      setQuery("");
                    }}
                    className="group flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-[var(--bg-inset)]"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-xs font-semibold text-[var(--ink-primary)] group-hover:text-[var(--crimson-text)]">
                          {item.offer.short_name}
                        </span>
                        <span className="shrink-0 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-wider text-[var(--ink-secondary)]">
                          {REGION_BADGE[item.region]}
                        </span>
                        {item.offer.is_international && (
                          <Globe2 className="h-3 w-3 shrink-0 text-[var(--ink-subtle)]" />
                        )}
                      </div>
                      <div className="mt-0.5 truncate text-[11px] text-[var(--ink-secondary)]">
                        {item.offer.location} · {item.tagline}
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <div className="text-xs font-semibold tabular-nums-mono text-[var(--ink-primary)]">
                        {formatCurrency(item.offer.annual_tuition)}/yr
                      </div>
                      <div className="inline-flex items-center gap-0.5 text-[10px] font-medium text-[var(--crimson-text)] opacity-80 group-hover:opacity-100">
                        <Plus className="h-2.5 w-2.5" />
                        <span>{actionHint}</span>
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
