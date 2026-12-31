"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  FileText,
  Info,
  PlusCircle,
  ScanSearch,
  UploadCloud,
} from "lucide-react";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { SkeletonBlock } from "@/components/ui/SkeletonLoader";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { api } from "@/lib/api";
import type {
  SampleLetterSummary,
  UniversityOfferBase,
  XRayAnalysisResult,
} from "@/lib/types";
import { cn, formatCurrency, SPRING_CONFIG } from "@/lib/utils";

interface XRayViewProps {
  onAddOfferToSimulator: (offer: UniversityOfferBase) => Promise<void>;
  geminiMode: "gemini_vision" | "deterministic_fallback";
}

const FALLBACK_SAMPLES: SampleLetterSummary[] = [
  {
    id: "sample-vanguard-private",
    title: "Vanguard Institute of Technology (Private US)",
    subtitle: "Parent PLUS masking · 44% disguised debt",
    university_name: "Vanguard Institute of Technology",
    sticker_price: 85400,
    headline_aid: 58200,
    preview_lines: [
      "Estimated Cost of Attendance (2026-2027): $85,400",
      "TOTAL FINANCIAL AID AWARDED: $58,200",
      "• Presidential Scholars Award: $26,000 | Access Grant: $4,200",
      "• Federal Parent PLUS Loan (9.08%): $20,000",
    ],
    trap_teaser: "Disguises $25,500/yr in high-interest loans as Financial Aid.",
  },
  {
    id: "sample-berlin-global",
    title: "Humboldt Global Engineering College (EU Track)",
    subtitle: "Unlisted visa, EU insurance & flights",
    university_name: "Humboldt Global Engineering College",
    sticker_price: 21600,
    headline_aid: 4500,
    preview_lines: [
      "Non-EU Undergraduate Fee Statement (2026-2027)",
      "Annual Tuition: $7,800 | Housing Estimate: $12,600",
      "• DAAD STEM Stipend: $3,500 | Intl Loan (7.1%): $5,000",
      "*Excludes visa deposit, mandatory EU insurance, and flights.",
    ],
    trap_teaser: "Omits ~$5,400/yr in mandatory visa, EU health insurance, and FX spread.",
  },
];

export function XRayView({ onAddOfferToSimulator, geminiMode }: XRayViewProps) {
  const [samples, setSamples] = useState<SampleLetterSummary[]>(FALLBACK_SAMPLES);
  const [isScanning, setIsScanning] = useState(false);
  const [scanLabel, setScanLabel] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [result, setResult] = useState<XRayAnalysisResult | null>(null);
  const [addedToSim, setAddedToSim] = useState(false);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    api
      .listXRaySamples()
      .then((data) => {
        if (data.length > 0) setSamples(data);
      })
      .catch(() => {});
  }, []);

  const runSampleScan = async (sample: SampleLetterSummary) => {
    setError(null);
    setAddedToSim(false);
    setIsScanning(true);
    setScanLabel(sample.university_name);

    try {
      const [analysis] = await Promise.all([
        api.analyzeXRaySample(sample.id),
        new Promise((r) => setTimeout(r, 900)),
      ]);
      setResult(analysis);
    } catch {
      setError("Backend X-Ray service unavailable. Ensure FastAPI is running on port 8000.");
    } finally {
      setIsScanning(false);
    }
  };

  const runFileUploadScan = async (file: File) => {
    setError(null);
    setAddedToSim(false);
    setIsScanning(true);
    setScanLabel(file.name);

    try {
      const [analysis] = await Promise.all([
        api.analyzeXRayUpload(file),
        new Promise((r) => setTimeout(r, 1000)),
      ]);
      setResult(analysis);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to analyze award letter.");
    } finally {
      setIsScanning(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void runFileUploadScan(file);
  };

  const handleAddOffer = async () => {
    if (!result || adding) return;
    setAdding(true);
    try {
      await onAddOfferToSimulator(result.recommended_offer);
      setAddedToSim(true);
    } finally {
      setAdding(false);
    }
  };

  const reportedTotal = Math.max(1, result?.reported_aid_total ?? 1);
  const freePct = result ? (result.free_money_total / reportedTotal) * 100 : 0;
  const wsPct = result ? (result.work_study_total / reportedTotal) * 100 : 0;
  const debtPct = result ? (result.disguised_debt_total / reportedTotal) * 100 : 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-[var(--ink-primary)]">Award Letter X-Ray</h2>
          <p className="text-xs text-[var(--ink-secondary)]">
            Separate true grants from disguised loans in any financial aid offer
          </p>
        </div>
        <span className="text-[11px] text-[var(--ink-secondary)]">
          {geminiMode === "gemini_vision" ? "Gemini Vision Live" : "Deterministic Parser · Ready"}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <SpotlightCard className="p-5">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={cn(
                "flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-5 py-8 text-center transition-colors",
                dragActive
                  ? "border-[var(--crimson-border)] bg-[var(--crimson-soft)]"
                  : "border-[var(--border-strong)] bg-[var(--bg-inset)] hover:border-[var(--crimson-border)]"
              )}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".png,.jpg,.jpeg,.webp,.pdf,.txt"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (file) void runFileUploadScan(file);
                }}
              />
              <UploadCloud className="h-6 w-6 text-[var(--ink-secondary)]" />
              <div className="mt-2.5 text-sm font-medium text-[var(--ink-primary)]">
                Drop Award Letter Here
              </div>
              <p className="mt-1 text-xs text-[var(--ink-subtle)]">PNG, JPG, PDF, or TXT · Max 12MB</p>
            </div>
          </SpotlightCard>

          <div className="space-y-3">
            <div className="text-[11px] font-medium uppercase tracking-wider text-[var(--ink-secondary)]">
              Sample Letters
            </div>

            {samples.map((sample) => (
              <SpotlightCard
                key={sample.id}
                tone="crimson"
                interactive
                onClick={() => void runSampleScan(sample)}
                className="p-4"
              >
                <div className="flex items-start gap-2.5">
                  <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[var(--crimson-text)]" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[var(--ink-primary)]">{sample.title}</div>
                    <div className="mt-0.5 text-[11px] text-[var(--ink-secondary)]">{sample.subtitle}</div>
                  </div>
                </div>

                <div className="mt-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-2.5 font-mono text-[10px] leading-relaxed text-[var(--ink-secondary)]">
                  {sample.preview_lines.slice(0, 3).map((line, idx) => (
                    <div key={idx} className="truncate">
                      {line}
                    </div>
                  ))}
                </div>

                <div className="mt-3 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[var(--crimson-text)]">{sample.trap_teaser}</span>
                  <span className="shrink-0 text-[11px] font-semibold text-[var(--ink-primary)]">
                    Scan →
                  </span>
                </div>
              </SpotlightCard>
            ))}
          </div>
        </div>

        <div className="space-y-4 lg:col-span-7">
          {error && (
            <div className="rounded-xl border border-[var(--crimson-border)] bg-[var(--crimson-soft)] px-4 py-3 text-xs text-[var(--crimson-text)]">
              {error}
            </div>
          )}
          <AnimatePresence mode="wait">
            {isScanning ? (
              <motion.div
                key="scanning"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={SPRING_CONFIG}
              >
                <SpotlightCard className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-semibold text-[var(--ink-primary)]">
                        Auditing Award Letter
                      </div>
                      <div className="text-xs text-[var(--ink-secondary)]">{scanLabel}</div>
                    </div>
                    <span className="rounded-full border border-[var(--crimson-border)] bg-[var(--crimson-soft)] px-2.5 py-0.5 text-[10px] font-mono font-semibold text-[var(--crimson-text)]">
                      SCANNING
                    </span>
                  </div>

                  {/* Crimson Laser Scan Viewport */}
                  <div className="relative mt-5 h-[250px] overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-5">
                    <div className="animate-scan-laser pointer-events-none absolute left-0 right-0 z-20 h-0.5 bg-gradient-to-r from-transparent via-[#B83B64] to-transparent shadow-[0_0_18px_3px_rgba(184,59,100,0.6)]" />
                    <div className="animate-scan-laser pointer-events-none absolute left-0 right-0 z-10 h-12 -translate-y-6 bg-gradient-to-b from-transparent via-[#511730]/20 to-transparent" />

                    <div className="space-y-3">
                      <SkeletonBlock className="h-5 w-2/3" />
                      <SkeletonBlock className="h-3.5 w-1/2" />
                      <div className="grid grid-cols-3 gap-3 pt-2">
                        <SkeletonBlock className="h-16" />
                        <SkeletonBlock className="h-16" />
                        <SkeletonBlock className="h-16" />
                      </div>
                      <SkeletonBlock className="h-4 w-full" />
                      <SkeletonBlock className="h-4 w-4/5" />
                    </div>
                  </div>
                </SpotlightCard>
              </motion.div>
            ) : result ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={SPRING_CONFIG}
                className="space-y-4"
              >
                <SpotlightCard tone="crimson" className="p-6">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        <span className="rounded-full border border-[var(--crimson-border)] bg-[var(--crimson-soft)] px-2.5 py-0.5 font-semibold text-[var(--crimson-text)]">
                          Clarity Grade {result.clarity_grade} ({result.clarity_score}/100)
                        </span>
                        <span className="text-[var(--ink-subtle)]">{result.academic_year}</span>
                      </div>

                      <h3 className="text-lg font-semibold text-[var(--ink-primary)]">
                        {result.university_name}
                      </h3>
                      <p className="text-xs font-medium leading-relaxed text-[var(--crimson-text)]">
                        {result.headline_alert}
                      </p>
                    </div>

                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.015 }}
                      whileTap={{ scale: 0.985 }}
                      transition={SPRING_CONFIG}
                      disabled={adding || addedToSim}
                      onClick={() => void handleAddOffer()}
                      className={cn(
                        "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs font-medium transition-colors",
                        addedToSim
                          ? "border-[var(--slate-border)] bg-[var(--slate-soft)] text-[var(--slate-text)]"
                          : "border-[var(--crimson-border)] bg-[var(--crimson-fill)] text-[var(--on-crimson)] hover:bg-[var(--crimson-hover)]"
                      )}
                    >
                      {addedToSim ? (
                        <>
                          <CheckCircle2 className="h-4 w-4" /> Added
                        </>
                      ) : (
                        <>
                          <PlusCircle className="h-4 w-4" />
                          {adding ? "Adding..." : "Add to Simulator"}
                        </>
                      )}
                    </motion.button>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div className="rounded-xl border border-[var(--slate-border)] bg-[var(--slate-soft)] p-3">
                      <div className="text-[11px] text-[var(--slate-text)]">Free Money</div>
                      <div className="mt-1 text-lg font-semibold text-[var(--slate-text)]">
                        <AnimatedNumber value={result.free_money_total} kind="currency" />
                      </div>
                    </div>

                    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3">
                      <div className="text-[11px] text-[var(--ink-secondary)]">Work-Study</div>
                      <div className="mt-1 text-lg font-semibold text-[var(--ink-primary)]">
                        <AnimatedNumber value={result.work_study_total} kind="currency" />
                      </div>
                    </div>

                    <div className="rounded-xl border border-[var(--crimson-border)] bg-[var(--crimson-soft)] p-3">
                      <div className="text-[11px] text-[var(--crimson-text)]">Disguised Debt</div>
                      <div className="mt-1 text-lg font-semibold text-[var(--crimson-text)]">
                        <AnimatedNumber value={result.disguised_debt_total} kind="currency" />
                      </div>
                    </div>

                    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
                      <div className="text-[11px] text-[var(--ink-secondary)]">Out-of-Pocket</div>
                      <div className="mt-1 text-lg font-semibold text-[var(--ink-primary)]">
                        <AnimatedNumber value={result.true_out_of_pocket} kind="currency" />
                      </div>
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="mb-1.5 flex items-center justify-between text-[11px] text-[var(--ink-secondary)]">
                      <span>Reported Aid ({formatCurrency(result.reported_aid_total)})</span>
                      <span className="tabular-nums-mono font-medium text-[var(--crimson-text)]">
                        {result.disguised_debt_pct.toFixed(1)}% repayable debt
                      </span>
                    </div>
                    <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-track)]">
                      <div style={{ width: `${freePct}%` }} className="bg-[#4F646F]" />
                      <div style={{ width: `${wsPct}%` }} className="bg-[#D3D0CB]" />
                      <div style={{ width: `${debtPct}%` }} className="bg-[#511730] dark:bg-[#9E2B53]" />
                    </div>
                  </div>
                </SpotlightCard>

                <SpotlightCard className="p-5">
                  <h4 className="text-[11px] font-medium uppercase tracking-wider text-[var(--ink-secondary)]">
                    Detected Fine Print
                  </h4>
                  <div className="mt-3 space-y-2.5">
                    {result.trap_alerts.map((alert, idx) => {
                      const Icon =
                        alert.severity === "critical"
                          ? AlertOctagon
                          : alert.severity === "warning"
                          ? AlertTriangle
                          : Info;
                      const isCrit = alert.severity === "critical";
                      return (
                        <div
                          key={idx}
                          className={cn(
                            "flex items-start gap-3 rounded-xl border p-3.5",
                            isCrit
                              ? "border-[var(--crimson-border)] bg-[var(--crimson-soft)] text-[var(--crimson-text)]"
                              : "border-[var(--border-subtle)] bg-[var(--bg-inset)] text-[var(--ink-primary)]"
                          )}
                        >
                          <Icon className="mt-0.5 h-4 w-4 shrink-0" />
                          <div>
                            <div className="text-xs font-semibold">{alert.title}</div>
                            <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">{alert.detail}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </SpotlightCard>

                <SpotlightCard className="p-5">
                  <h4 className="text-[11px] font-medium uppercase tracking-wider text-[var(--ink-secondary)]">
                    Line-Item Breakdown
                  </h4>
                  <div className="mt-3 divide-y divide-[var(--border-subtle)]">
                    {result.line_items.map((item, idx) => {
                      const badge =
                        item.bucket === "free_money"
                          ? { label: "Grant", cls: "bg-[var(--slate-soft)] text-[var(--slate-text)]" }
                          : item.bucket === "work_study"
                          ? { label: "Work-Study", cls: "bg-[var(--bg-track)] text-[var(--ink-primary)]" }
                          : item.bucket === "disguised_debt"
                          ? { label: "Loan", cls: "bg-[var(--crimson-soft)] text-[var(--crimson-text)]" }
                          : { label: "Cost", cls: "bg-[var(--bg-inset)] text-[var(--ink-secondary)]" };

                      return (
                        <div
                          key={idx}
                          className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-medium text-[var(--ink-primary)]">{item.label}</span>
                              <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-medium", badge.cls)}>
                                {badge.label}
                              </span>
                              {item.apr && (
                                <span className="font-mono text-[10px] font-semibold text-[var(--crimson-text)]">
                                  {item.apr}% APR
                                </span>
                              )}
                            </div>
                            {item.note && (
                              <div className="mt-0.5 text-[11px] text-[var(--ink-subtle)]">{item.note}</div>
                            )}
                          </div>
                          <div className="font-semibold tabular-nums-mono text-[var(--ink-primary)]">
                            {formatCurrency(item.amount)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </SpotlightCard>
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex h-full min-h-[380px] flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)]/60 p-8 text-center"
              >
                <ScanSearch className="h-7 w-7 text-[var(--ink-secondary)]" />
                <h3 className="mt-3 text-sm font-semibold text-[var(--ink-primary)]">
                  Select a Sample or Upload a Letter
                </h3>
                <p className="mt-1 max-w-sm text-xs text-[var(--ink-secondary)]">
                  GradPilot extracts every line item, flags Parent PLUS loans disguised as aid, and imports directly into your simulator.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
