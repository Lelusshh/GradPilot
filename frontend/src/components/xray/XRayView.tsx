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
          <h2 className="text-lg font-semibold text-[#1E2428]">Award Letter X-Ray</h2>
          <p className="text-xs text-[#4F646F]">
            Separate true grants from disguised loans in any financial aid offer
          </p>
        </div>
        <span className="text-[11px] text-[#4F646F]">
          {geminiMode === "gemini_vision" ? "Gemini Vision Live" : "Gemini Vision · Offline Ready"}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Upload + 2 Sample Letters */}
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
                  ? "border-[#511730] bg-[#511730]/[0.06]"
                  : "border-[#4F646F]/30 bg-[#EAE8E3]/60 hover:border-[#511730]/60"
              )}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".png,.jpg,.jpeg,.webp,.pdf,.txt"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void runFileUploadScan(file);
                }}
              />
              <UploadCloud className="h-6 w-6 text-[#4F646F]" />
              <div className="mt-2.5 text-sm font-medium text-[#1E2428]">
                Drop Award Letter Here
              </div>
              <p className="mt-1 text-xs text-[#73828A]">PNG, JPG, PDF, or TXT · Max 12MB</p>
            </div>
          </SpotlightCard>

          <div className="space-y-3">
            <div className="text-[11px] font-medium uppercase tracking-wider text-[#4F646F]">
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
                  <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[#511730]" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#1E2428]">{sample.title}</div>
                    <div className="mt-0.5 text-[11px] text-[#4F646F]">{sample.subtitle}</div>
                  </div>
                </div>

                <div className="mt-3 rounded-lg border border-[#4F646F]/12 bg-[#EAE8E3]/70 p-2.5 font-mono text-[10px] leading-relaxed text-[#4F646F]">
                  {sample.preview_lines.slice(0, 3).map((line, idx) => (
                    <div key={idx} className="truncate">
                      {line}
                    </div>
                  ))}
                </div>

                <div className="mt-3 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#511730]">{sample.trap_teaser}</span>
                  <span className="shrink-0 text-[11px] font-semibold text-[#1E2428]">
                    Scan →
                  </span>
                </div>
              </SpotlightCard>
            ))}
          </div>
        </div>

        {/* Right: Scanner OR Forensic Report */}
        <div className="lg:col-span-7">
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
                      <div className="text-sm font-semibold text-[#1E2428]">
                        Auditing Award Letter
                      </div>
                      <div className="text-xs text-[#4F646F]">{scanLabel}</div>
                    </div>
                    <span className="rounded-full bg-[#511730]/10 px-2.5 py-0.5 text-[10px] font-mono font-semibold text-[#511730]">
                      SCANNING
                    </span>
                  </div>

                  {/* Crimson Laser Scan Viewport */}
                  <div className="relative mt-5 h-[250px] overflow-hidden rounded-xl border border-[#4F646F]/18 bg-[#EAE8E3] p-5">
                    <div className="animate-scan-laser pointer-events-none absolute left-0 right-0 z-20 h-0.5 bg-gradient-to-r from-transparent via-[#511730] to-transparent shadow-[0_0_16px_3px_rgba(81,23,48,0.45)]" />
                    <div className="animate-scan-laser pointer-events-none absolute left-0 right-0 z-10 h-12 -translate-y-6 bg-gradient-to-b from-transparent via-[#511730]/10 to-transparent" />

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
                        <span className="rounded-full border border-[#511730]/25 bg-[#511730]/10 px-2.5 py-0.5 font-semibold text-[#511730]">
                          Clarity Grade {result.clarity_grade} ({result.clarity_score}/100)
                        </span>
                        <span className="text-[#73828A]">{result.academic_year}</span>
                      </div>

                      <h3 className="text-lg font-semibold text-[#1E2428]">
                        {result.university_name}
                      </h3>
                      <p className="text-xs font-medium leading-relaxed text-[#511730]">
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
                        "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-medium transition-colors",
                        addedToSim
                          ? "border border-[#4F646F]/25 bg-[#4F646F]/12 text-[#2C3A42]"
                          : "bg-[#511730] text-[#F5F4F1] hover:bg-[#66203E]"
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

                  {/* 4 Clean Buckets */}
                  <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div className="rounded-xl border border-[#4F646F]/20 bg-[#4F646F]/[0.07] p-3">
                      <div className="text-[11px] text-[#4F646F]">Free Money</div>
                      <div className="mt-1 text-lg font-semibold text-[#2C3A42]">
                        <AnimatedNumber value={result.free_money_total} kind="currency" />
                      </div>
                    </div>

                    <div className="rounded-xl border border-[#4F646F]/15 bg-[#EAE8E3] p-3">
                      <div className="text-[11px] text-[#4F646F]">Work-Study</div>
                      <div className="mt-1 text-lg font-semibold text-[#1E2428]">
                        <AnimatedNumber value={result.work_study_total} kind="currency" />
                      </div>
                    </div>

                    <div className="rounded-xl border border-[#511730]/25 bg-[#511730]/[0.07] p-3">
                      <div className="text-[11px] text-[#511730]">Disguised Debt</div>
                      <div className="mt-1 text-lg font-semibold text-[#511730]">
                        <AnimatedNumber value={result.disguised_debt_total} kind="currency" />
                      </div>
                    </div>

                    <div className="rounded-xl border border-[#4F646F]/15 bg-[#F5F4F1] p-3">
                      <div className="text-[11px] text-[#4F646F]">Out-of-Pocket</div>
                      <div className="mt-1 text-lg font-semibold text-[#1E2428]">
                        <AnimatedNumber value={result.true_out_of_pocket} kind="currency" />
                      </div>
                    </div>
                  </div>

                  {/* Reported Aid Split */}
                  <div className="mt-4">
                    <div className="mb-1.5 flex items-center justify-between text-[11px] text-[#4F646F]">
                      <span>Reported Aid ({formatCurrency(result.reported_aid_total)})</span>
                      <span className="tabular-nums-mono font-medium text-[#511730]">
                        {result.disguised_debt_pct.toFixed(1)}% repayable debt
                      </span>
                    </div>
                    <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[#D3D0CB]">
                      <div style={{ width: `${freePct}%` }} className="bg-[#4F646F]" />
                      <div style={{ width: `${wsPct}%` }} className="bg-[#9E9A93]" />
                      <div style={{ width: `${debtPct}%` }} className="bg-[#511730]" />
                    </div>
                  </div>
                </SpotlightCard>

                {/* Alerts */}
                <SpotlightCard className="p-5">
                  <h4 className="text-[11px] font-medium uppercase tracking-wider text-[#4F646F]">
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
                              ? "border-[#511730]/25 bg-[#511730]/[0.05] text-[#511730]"
                              : "border-[#4F646F]/15 bg-[#EAE8E3]/60 text-[#2C3A42]"
                          )}
                        >
                          <Icon className="mt-0.5 h-4 w-4 shrink-0" />
                          <div>
                            <div className="text-xs font-semibold">{alert.title}</div>
                            <p className="mt-0.5 text-xs text-[#4F646F]">{alert.detail}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </SpotlightCard>

                {/* Line Items */}
                <SpotlightCard className="p-5">
                  <h4 className="text-[11px] font-medium uppercase tracking-wider text-[#4F646F]">
                    Line-Item Breakdown
                  </h4>
                  <div className="mt-3 divide-y divide-[#4F646F]/10">
                    {result.line_items.map((item, idx) => {
                      const badge =
                        item.bucket === "free_money"
                          ? { label: "Grant", cls: "bg-[#4F646F]/12 text-[#2C3A42]" }
                          : item.bucket === "work_study"
                          ? { label: "Work-Study", cls: "bg-[#D3D0CB] text-[#1E2428]" }
                          : item.bucket === "disguised_debt"
                          ? { label: "Loan", cls: "bg-[#511730]/12 text-[#511730]" }
                          : { label: "Cost", cls: "bg-[#EAE8E3] text-[#4F646F]" };

                      return (
                        <div
                          key={idx}
                          className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-medium text-[#1E2428]">{item.label}</span>
                              <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-medium", badge.cls)}>
                                {badge.label}
                              </span>
                              {item.apr && (
                                <span className="font-mono text-[10px] font-semibold text-[#511730]">
                                  {item.apr}% APR
                                </span>
                              )}
                            </div>
                            {item.note && (
                              <div className="mt-0.5 text-[11px] text-[#73828A]">{item.note}</div>
                            )}
                          </div>
                          <div className="font-semibold tabular-nums-mono text-[#1E2428]">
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
                className="flex h-full min-h-[380px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#4F646F]/25 bg-[#F5F4F1]/60 p-8 text-center"
              >
                <ScanSearch className="h-7 w-7 text-[#4F646F]" />
                <h3 className="mt-3 text-sm font-semibold text-[#1E2428]">
                  Select a Sample or Upload a Letter
                </h3>
                <p className="mt-1 max-w-sm text-xs text-[#4F646F]">
                  GradPilot extracts every line item, flags Parent PLUS loans disguised as aid, and imports directly into your simulator.
                </p>
                {error && (
                  <div className="mt-4 rounded-xl border border-[#511730]/25 bg-[#511730]/10 px-4 py-2 text-xs text-[#511730]">
                    {error}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
