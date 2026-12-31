"use client";

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, ChevronDown, GraduationCap, Plus, Search, X } from "lucide-react";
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
  selectedOfferNames?: string[];
  onCreateCustom?: () => void;
}

type RegionFilter = "all" | UniversityRegion;

const REGION_TABS: Array<{ id: RegionFilter; label: string }> = [
  { id: "all", label: "All" },
  { id: "usa", label: "USA" },
  { id: "europe", label: "Europe" },
  { id: "china", label: "China" },
  { id: "global", label: "Global" },
];

const REGION_HEADINGS: Record<UniversityRegion, string> = {
  usa: "United States",
  europe: "Europe & UK",
  china: "China & Hong Kong",
  global: "Canada & Asia-Pacific",
};

const REGION_ORDER: UniversityRegion[] = ["usa", "europe", "china", "global"];

export function UniversityDropdown({
  onSelect,
  label = "Pick University",
  fullWidth = false,
  buttonClassName,
  selectedOfferNames = [],
  onCreateCustom,
}: UniversityDropdownProps) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [region, setRegion] = useState<RegionFilter>("all");
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const tabLayoutId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    setMounted(true);
  }, []);

  const selectedSet = useMemo(
    () => new Set(selectedOfferNames.map((n) => n.trim().toLowerCase())),
    [selectedOfferNames]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return UNIVERSITY_CATALOG.filter((item) => {
      if (region !== "all" && item.region !== region) return false;
      if (!q) return true;
      const haystack = [
        item.offer.name,
        item.offer.short_name,
        item.offer.location,
        item.tagline,
        item.region,
        ...(item.keywords ?? []),
      ]
        .join(" ")
        .toLowerCase();
      return q.split(/\s+/).every((token) => haystack.includes(token));
    });
  }, [region, query]);

  const showGrouped = region === "all" && query.trim() === "";

  const groupedSections = useMemo(() => {
    if (!showGrouped) return [];
    let runningIndex = 0;
    return REGION_ORDER.map((reg) => {
      const items = filtered
        .filter((u) => u.region === reg)
        .map((uni) => ({ uni, flatIndex: runningIndex++ }));
      return { region: reg, heading: REGION_HEADINGS[reg], items };
    }).filter((sec) => sec.items.length > 0);
  }, [filtered, showGrouped]);

  useEffect(() => {
    setActiveIndex(0);
  }, [region, query, open]);

  useEffect(() => {
    if (!open) return;
    const raf = requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => cancelAnimationFrame(raf);
  }, [open]);

  const handleClose = useCallback(() => {
    setOpen(false);
    setQuery("");
  }, []);

  const handlePick = useCallback(
    async (item: CatalogUniversity) => {
      handleClose();
      await onSelect(item);
    },
    [handleClose, onSelect]
  );

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        handleClose();
        return;
      }
      if (filtered.length === 0) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((prev) => {
          const next = (prev + 1) % filtered.length;
          itemRefs.current[next]?.scrollIntoView({ block: "nearest" });
          return next;
        });
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((prev) => {
          const next = (prev - 1 + filtered.length) % filtered.length;
          itemRefs.current[next]?.scrollIntoView({ block: "nearest" });
          return next;
        });
      } else if (e.key === "Enter") {
        e.preventDefault();
        const chosen = filtered[activeIndex];
        if (chosen) {
          void handlePick(chosen);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [open, filtered, activeIndex, handleClose, handlePick]);

  const activeItem = filtered[activeIndex] ?? null;

  const renderRow = (item: CatalogUniversity, index: number) => {
    const isActive = index === activeIndex;
    const isAdded =
      selectedSet.has(item.offer.name.toLowerCase()) ||
      selectedSet.has(item.offer.short_name.toLowerCase());

    return (
      <button
        key={item.id}
        ref={(el) => {
          itemRefs.current[index] = el;
        }}
        type="button"
        onMouseEnter={() => setActiveIndex(index)}
        onClick={() => void handlePick(item)}
        className={cn(
          "group flex w-full items-center justify-between gap-4 rounded-xl px-3.5 py-2.5 text-left transition-colors",
          isActive ? "bg-[var(--bg-inset)]" : "hover:bg-[var(--bg-inset)]/60"
        )}
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "truncate text-[13px] font-medium transition-colors",
                isActive ? "text-[var(--crimson-text)]" : "text-[var(--ink-primary)]"
              )}
            >
              {item.offer.short_name}
            </span>
            {isAdded && (
              <span className="inline-flex shrink-0 items-center gap-0.5 rounded-md bg-[var(--slate-soft)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--slate-text)]">
                <Check className="h-2.5 w-2.5" />
                Added
              </span>
            )}
          </div>
          <div className="mt-0.5 truncate text-[11px] text-[var(--ink-subtle)]">
            {item.offer.location}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <span className="text-xs tabular-nums-mono text-[var(--ink-secondary)]">
            {item.offer.annual_tuition === 0 ? (
              <span className="font-medium text-[var(--slate-text)]">Free</span>
            ) : (
              <>
                <span className="font-medium text-[var(--ink-primary)]">
                  {formatCurrency(item.offer.annual_tuition)}
                </span>
                <span className="text-[10px] text-[var(--ink-subtle)]">/yr</span>
              </>
            )}
          </span>
          <ArrowRight
            className={cn(
              "h-3.5 w-3.5 transition-all",
              isActive
                ? "translate-x-0 text-[var(--crimson-text)] opacity-100"
                : "-translate-x-1 text-[var(--ink-subtle)] opacity-0"
            )}
          />
        </div>
      </button>
    );
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={cn(
          "inline-flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 py-1.5 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--crimson-border)] hover:text-[var(--crimson-text)]",
          fullWidth && "w-full px-3.5 py-2.5",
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

      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                onClick={handleClose}
                className="fixed inset-0 z-[70] flex items-start justify-center bg-black/35 px-4 pt-[11vh] backdrop-blur-[3px] sm:pt-[13vh]"
              >
                <motion.div
                  role="dialog"
                  aria-modal="true"
                  aria-label="Pick university"
                  initial={{ opacity: 0, y: -10, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.985 }}
                  transition={SPRING_CONFIG}
                  onClick={(e) => e.stopPropagation()}
                  className="flex w-full max-w-[540px] flex-col overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-left shadow-2xl"
                >
                  {/* Minimal Borderless Search Header */}
                  <div className="flex items-center gap-2.5 border-b border-[var(--border-subtle)] px-4 py-3.5">
                    <Search className="h-4 w-4 shrink-0 text-[var(--ink-subtle)]" />
                    <input
                      ref={inputRef}
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search 55 universities, city, or country..."
                      className="w-full bg-transparent text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-subtle)] outline-none"
                    />
                    {query && (
                      <button
                        type="button"
                        onClick={() => {
                          setQuery("");
                          inputRef.current?.focus();
                        }}
                        aria-label="Clear search"
                        className="rounded-md p-1 text-[var(--ink-subtle)] transition-colors hover:bg-[var(--bg-inset)] hover:text-[var(--ink-primary)]"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleClose}
                      aria-label="Close picker"
                      className="hidden rounded-md border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[var(--ink-subtle)] transition-colors hover:text-[var(--ink-primary)] sm:inline-block"
                    >
                      Esc
                    </button>
                  </div>

                  {/* Quiet Region Filter Bar */}
                  <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-3 py-2">
                    <div className="flex items-center gap-0.5 overflow-x-auto">
                      {REGION_TABS.map((tab) => {
                        const active = region === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setRegion(tab.id)}
                            className={cn(
                              "relative rounded-lg px-2.5 py-1 text-xs font-medium transition-colors",
                              active
                                ? "text-[var(--on-crimson)]"
                                : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                            )}
                          >
                            {active && (
                              <motion.span
                                layoutId={`uni-region-${tabLayoutId}`}
                                transition={SPRING_CONFIG}
                                className="absolute inset-0 rounded-lg bg-[var(--crimson-fill)]"
                              />
                            )}
                            <span className="relative z-10">{tab.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    <span className="shrink-0 pr-1 text-[11px] tabular-nums-mono text-[var(--ink-subtle)]">
                      {filtered.length}
                    </span>
                  </div>

                  {/* Clean Scrollable University List */}
                  <div className="h-[370px] max-h-[54vh] overflow-y-auto p-2">
                    {filtered.length === 0 ? (
                      <div className="flex h-full flex-col items-center justify-center px-6 text-center">
                        <p className="text-xs text-[var(--ink-secondary)]">
                          No universities found for &quot;{query}&quot;
                        </p>
                        {onCreateCustom && (
                          <button
                            type="button"
                            onClick={() => {
                              handleClose();
                              onCreateCustom();
                            }}
                            className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-[var(--crimson-border)] bg-[var(--crimson-soft)] px-3 py-1.5 text-xs font-medium text-[var(--crimson-text)] transition-opacity hover:opacity-90"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            <span>Add custom university</span>
                          </button>
                        )}
                      </div>
                    ) : showGrouped ? (
                      <div className="space-y-3">
                        {groupedSections.map((section) => (
                          <div key={section.region}>
                            <div className="px-3.5 pb-1 pt-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--ink-subtle)]">
                              {section.heading}
                            </div>
                            <div className="space-y-0.5">
                              {section.items.map(({ uni, flatIndex }) => renderRow(uni, flatIndex))}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-0.5">
                        {filtered.map((item, idx) => renderRow(item, idx))}
                      </div>
                    )}
                  </div>

                  {/* Calm Context Footer */}
                  <div className="flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] bg-[var(--bg-inset)]/60 px-4 py-2 text-[11px] text-[var(--ink-subtle)]">
                    <span className="truncate">
                      {activeItem ? activeItem.tagline : "Tuition estimates in USD · editable anytime"}
                    </span>
                    <span className="hidden shrink-0 items-center gap-2 tabular-nums-mono text-[10px] sm:inline-flex">
                      <span>↑↓ navigate</span>
                      <span>·</span>
                      <span>↵ select</span>
                    </span>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
