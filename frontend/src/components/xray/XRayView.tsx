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
  Sparkles,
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
    subtitle: "Classic 'Parent PLUS Masking' Offer Letter — 44% Disguised Debt",
    university_name: "Vanguard Institute of Technology",
    sticker_price: 85400,
    headline_aid: 58200,
    preview_lines: [
      "Estimated Cost of Attendance (2026-2027): $85,400",
      "TOTAL FINANCIAL AID AWARDED: $58,200 (Congratulations!)",
      "• Presidential Scholars Award: $26,000 | Access Grant: $4,200",
      "• Federal Parent PLUS Loan Option (9.08%): $20,000",
    ],
    trap_teaser: "Disguises $25,500/yr in high-interest loans (incl. 9.08% Parent PLUS) as 'Financial Aid'.",
  },
  {
    id: "sample-berlin-global",
    title: "Humboldt Global Engineering College (EU Track)",
    subtitle: "Low-Tuition International Offer with Unlisted Visa, Insurance & Flight Costs",
    university_name: "Humboldt Global Engineering College",
    sticker_price: 21600,
    headline_aid: 4500,
    preview_lines: [
      "Non-EU Undergraduate Admission & Fee Statement (2026-2027)",
      "Annual Program Tuition: $7,800 | Housing Estimate: $12,600",
      "• DAAD STEM Stipend: $3,500 | Intl Education Loan (7.1%): $5,000",
      "*Excludes visa deposit, mandatory EU insurance, and flights.",
    ],
    trap_teaser: "Omits ~$5,400/yr in mandatory visa, EU health insurance, flights, and EUR/USD FX spread.",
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
      .catch(() => {
        // Use fallback samples cleanly
      });
  }, []);

  const runSampleScan = async (sample: SampleLetterSummary) => {
    setError(null);
    setAddedToSim(false);
    setIsScanning(true);
    setScanLabel(sample.university_name);

    try {
      const [analysis] = await Promise.all([
        api.analyzeXRaySample(sample.id),
        new Promise((r) => setTimeout(r, 950)),
      ]);
      setResult(analysis);
    } catch {
      setError("Could not reach backend X-Ray endpoint. Make sure FastAPI is running on port 8000.");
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
        new Promise((r) => setTimeout(r, 1100)),
      ]);
      setResult(analysis);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to analyze uploaded award letter.");
    } finally {
      setIsScanning(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void runFileUploadScan(file);
    }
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
      {/* Header Banner */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-[#FAFAFA]">
            Award Letter X-Ray — AI Financial Aid Forensic Decoder
          </h2>
          <p className="text-xs text-[#A1A1AA]">
            Upload any university offer letter (PNG, JPG, PDF, TXT) or test one of our built-in trap letters to separate Free Money from Disguised Debt.
          </p>
        </div>
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/[0.1] bg-[#111113] px-3 py-1 text-[11px] text-[#A1A1AA]">
          <Sparkles className="h-3.5 w-3.5 text-[#10B981]" />
          {geminiMode === "gemini_vision" ? "Gemini Vision Live" : "Gemini Vision + Offline Fallback"}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left 5 Columns: Dropzone + 2 One-Click Samples */}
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
                "group relative flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-5 py-8 text-center transition-all",
                dragActive
                  ? "border-[#10B981] bg-[#10B981]/10"
                  : "border-white/[0.12] bg-[#09090B]/70 hover:border-[#10B981]/50 hover:bg-[#111113]"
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
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#10B981]/30 bg-[#10B981]/10 transition-transform group-hover:scale-105">
                <UploadCloud className="h-6 w-6 text-[#10B981]" />
              </div>
              <div className="mt-3 text-sm font-semibold text-[#FAFAFA]">
                Drop Financial Aid Award Letter Here
              </div>
              <p className="mt-1 text-xs text-[#A1A1AA]">
                Supports PNG, JPG, PDF, or TXT • Max 12MB
              </p>
              <span className="mt-3 rounded-lg border border-white/[0.1] bg-[#18181B] px-3 py-1 text-[11px] font-medium text-[#FAFAFA]">
                Browse Files
              </span>
            </div>
          </SpotlightCard>

          {/* 2 Built-In One-Click Sample Letters */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                1-Click Sample Award Letters
              </h3>
              <span className="text-[11px] text-[#71717A]">Instant judge test</span>
            </div>

            {samples.map((sample) => (
              <SpotlightCard
                key={sample.id}
                tone={sample.id.includes("vanguard") ? "rose" : "amber"}
                interactive
                onClick={() => void runSampleScan(sample)}
                className="p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <FileText
                      className={cn(
                        "mt-0.5 h-4 w-4 shrink-0",
                        sample.id.includes("vanguard") ? "text-[#F43F5E]" : "text-[#F59E0B]"
                      )}
                    />
                    <div>
                      <div className="text-xs font-semibold text-[#FAFAFA]">{sample.title}</div>
                      <div className="mt-0.5 text-[11px] text-[#A1A1AA]">{sample.subtitle}</div>
                    </div>
                  </div>
                </div>

                {/* Mini Letter Preview */}
                <div className="mt-3 rounded-lg border border-white/[0.06] bg-[#09090B] p-2.5 font-mono text-[10px] leading-relaxed text-[#A1A1AA]">
                  {sample.preview_lines.slice(0, 4).map((line, idx) => (
                    <div key={idx} className="truncate">
                      {line}
                    </div>
                  ))}
                </div>

                <div className="mt-3 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#F59E0B]">{sample.trap_teaser}</span>
                  <span className="shrink-0 rounded-lg border border-[#10B981]/40 bg-[#10B981]/12 px-2.5 py-1 text-[11px] font-semibold text-[#10B981]">
                    Scan X-Ray →
                  </span>
                </div>
              </SpotlightCard>
            ))}
          </div>
        </div>

        {/* Right 7 Columns: Scanning Laser Animation OR Forensic Dissection Output */}
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            {isScanning ? (
              <motion.div
                key="scanning"
                initial={{ opacity: 0, scale: 0.99 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={SPRING_CONFIG}
              >
                <SpotlightCard tone="emerald" className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <ScanSearch className="h-5 w-5 animate-pulse text-[#10B981]" />
                      <div>
                        <div className="text-sm font-semibold text-[#FAFAFA]">
                          Running Forensic X-Ray Scan
                        </div>
                        <div className="text-xs text-[#A1A1AA]">
                          Inspecting: <span className="text-[#FAFAFA]">{scanLabel}</span>
                        </div>
                      </div>
                    </div>
                    <span className="rounded-full border border-[#10B981]/30 bg-[#10B981]/10 px-2.5 py-0.5 text-[11px] font-mono text-[#10B981]">
                      SCANNING
                    </span>
                  </div>

                  {/* Animated Scanning Laser Viewport */}
                  <div className="relative mt-5 h-[260px] overflow-hidden rounded-xl border border-white/[0.1] bg-[#09090B] p-5">
                    {/* Laser beam */}
                    <div className="animate-scan-laser pointer-events-none absolute left-0 right-0 z-20 h-0.5 bg-gradient-to-r from-transparent via-[#10B981] to-transparent shadow-[0_0_22px_5px_rgba(16,185,129,0.65)]" />
                    <div className="animate-scan-laser pointer-events-none absolute left-0 right-0 z-10 h-14 -translate-y-7 bg-gradient-to-b from-transparent via-[#10B981]/12 to-transparent" />

                    {/* Shimmering dark document lines */}
                    <div className="space-y-3">
                      <SkeletonBlock className="h-5 w-2/3" />
                      <SkeletonBlock className="h-3.5 w-1/2" />
                      <div className="grid grid-cols-3 gap-3 pt-2">
                        <SkeletonBlock className="h-16" />
                        <SkeletonBlock className="h-16" />
                        <SkeletonBlock className="h-16" />
                      </div>
                      <SkeletonBlock className="h-4 w-full" />
                      <SkeletonBlock className="h-4 w-5/6" />
                      <SkeletonBlock className="h-4 w-3/4" />
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[11px] text-[#A1A1AA]">
                    <div className="rounded-lg border border-white/[0.06] bg-[#09090B] py-2 text-[#10B981]">
                      1. OCR &amp; Line Extraction
                    </div>
                    <div className="rounded-lg border border-white/[0.06] bg-[#09090B] py-2 text-[#F59E0B]">
                      2. Grant vs. Loan Split
                    </div>
                    <div className="rounded-lg border border-white/[0.06] bg-[#09090B] py-2 text-[#F43F5E]">
                      3. APR &amp; Trap Audit
                    </div>
                  </div>
                </SpotlightCard>
              </motion.div>
            ) : result ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={SPRING_CONFIG}
                className="space-y-4"
              >
                {/* Clarity & Trap Alert Hero Banner */}
                <SpotlightCard
                  tone={result.disguised_debt_pct >= 25 ? "rose" : "emerald"}
                  className="p-5"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                            result.disguised_debt_pct >= 25
                              ? "border-[#F43F5E]/40 bg-[#F43F5E]/15 text-[#F43F5E]"
                              : "border-[#10B981]/40 bg-[#10B981]/15 text-[#10B981]"
                          )}
                        >
                          <AlertOctagon className="h-3.5 w-3.5" />
                          Clarity Grade {result.clarity_grade} ({result.clarity_score}/100)
                        </span>
                        <span className="rounded-full border border-white/[0.08] bg-[#18181B] px-2.5 py-0.5 text-[11px] text-[#A1A1AA]">
                          {result.academic_year} •{" "}
                          {result.parser_mode === "gemini_vision"
                            ? "Gemini Vision"
                            : "Deterministic Forensic Engine"}
                        </span>
                      </div>

                      <h3 className="text-lg font-semibold text-[#FAFAFA]">
                        {result.university_name}
                      </h3>
                      <p className="text-xs font-medium leading-relaxed text-[#F43F5E]">
                        {result.headline_alert}
                      </p>
                    </div>

                    {/* 1-Click Add to Simulator CTA */}
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      transition={SPRING_CONFIG}
                      disabled={adding || addedToSim}
                      onClick={() => void handleAddOffer()}
                      className={cn(
                        "inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all",
                        addedToSim
                          ? "border border-[#10B981]/40 bg-[#10B981]/15 text-[#10B981]"
                          : "border border-[#10B981]/70 bg-[#10B981] text-[#09090B] shadow-[0_0_24px_-6px_rgba(16,185,129,0.75)] hover:bg-[#34D399]"
                      )}
                    >
                      {addedToSim ? (
                        <>
                          <CheckCircle2 className="h-4 w-4" /> Added to Simulator
                        </>
                      ) : (
                        <>
                          <PlusCircle className="h-4 w-4" />
                          {adding ? "Adding..." : "Add to Simulator"}
                        </>
                      )}
                    </motion.button>
                  </div>

                  {/* 4 Semantic Dissection Buckets */}
                  <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div className="rounded-xl border border-[#10B981]/25 bg-[#10B981]/[0.06] p-3">
                      <div className="text-[11px] text-[#10B981]">Free Money</div>
                      <div className="mt-1 text-lg font-semibold text-[#10B981]">
                        <AnimatedNumber value={result.free_money_total} kind="currency" />
                      </div>
                      <div className="text-[10px] text-[#A1A1AA]">Grants &amp; Scholarships</div>
                    </div>

                    <div className="rounded-xl border border-[#F59E0B]/25 bg-[#F59E0B]/[0.06] p-3">
                      <div className="text-[11px] text-[#F59E0B]">Work-Study</div>
                      <div className="mt-1 text-lg font-semibold text-[#F59E0B]">
                        <AnimatedNumber value={result.work_study_total} kind="currency" />
                      </div>
                      <div className="text-[10px] text-[#A1A1AA]">Earned Aid</div>
                    </div>

                    <div className="rounded-xl border border-[#F43F5E]/30 bg-[#F43F5E]/[0.08] p-3">
                      <div className="text-[11px] text-[#F43F5E]">Disguised Debt</div>
                      <div className="mt-1 text-lg font-semibold text-[#F43F5E]">
                        <AnimatedNumber value={result.disguised_debt_total} kind="currency" />
                      </div>
                      <div className="text-[10px] tabular-nums-mono text-[#F43F5E]/90">
                        <AnimatedNumber value={result.disguised_debt_pct} kind="percent" /> of &quot;Aid&quot;
                      </div>
                    </div>

                    <div className="rounded-xl border border-white/[0.1] bg-[#09090B]/70 p-3">
                      <div className="text-[11px] text-[#A1A1AA]">True Out-of-Pocket</div>
                      <div className="mt-1 text-lg font-semibold text-[#FAFAFA]">
                        <AnimatedNumber value={result.true_out_of_pocket} kind="currency" />
                      </div>
                      <div className="text-[10px] tabular-nums-mono text-[#71717A]">
                        Sticker: {formatCurrency(result.sticker_price)}
                      </div>
                    </div>
                  </div>

                  {/* Reported Aid Reality Composition Bar */}
                  <div className="mt-4">
                    <div className="mb-1.5 flex items-center justify-between text-[11px] text-[#A1A1AA]">
                      <span>
                        What the school calls &quot;Total Financial Aid&quot; ({formatCurrency(result.reported_aid_total)})
                      </span>
                      <span className="tabular-nums-mono text-[#F43F5E]">
                        {result.disguised_debt_pct.toFixed(1)}% is repayable debt
                      </span>
                    </div>
                    <div className="flex h-3 w-full overflow-hidden rounded-full bg-[#27272A]">
                      <div style={{ width: `${freePct}%` }} className="bg-[#10B981]" />
                      <div style={{ width: `${wsPct}%` }} className="bg-[#F59E0B]" />
                      <div style={{ width: `${debtPct}%` }} className="bg-[#F43F5E]" />
                    </div>
                  </div>
                </SpotlightCard>

                {/* Trap Alerts */}
                <SpotlightCard className="p-5">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                    Detected Financial Traps &amp; Fine Print
                  </h4>
                  <div className="mt-3 space-y-2.5">
                    {result.trap_alerts.map((alert, idx) => {
                      const Icon =
                        alert.severity === "critical"
                          ? AlertOctagon
                          : alert.severity === "warning"
                          ? AlertTriangle
                          : Info;
                      const style =
                        alert.severity === "critical"
                          ? "border-[#F43F5E]/30 bg-[#F43F5E]/[0.07] text-[#F43F5E]"
                          : alert.severity === "warning"
                          ? "border-[#F59E0B]/30 bg-[#F59E0B]/[0.07] text-[#F59E0B]"
                          : "border-[#10B981]/25 bg-[#10B981]/[0.06] text-[#10B981]";
                      return (
                        <div
                          key={idx}
                          className={cn("flex items-start gap-3 rounded-xl border p-3.5", style)}
                        >
                          <Icon className="mt-0.5 h-4 w-4 shrink-0" />
                          <div>
                            <div className="text-xs font-semibold">{alert.title}</div>
                            <p className="mt-0.5 text-xs text-[#FAFAFA]/85">{alert.detail}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </SpotlightCard>

                {/* Line-by-Line Forensic Audit Table */}
                <SpotlightCard className="p-5">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                    Line-by-Line X-Ray Audit
                  </h4>
                  <div className="mt-3 divide-y divide-white/[0.06]">
                    {result.line_items.map((item, idx) => {
                      const badge =
                        item.bucket === "free_money"
                          ? { label: "Free Money", cls: "border-[#10B981]/30 bg-[#10B981]/12 text-[#10B981]" }
                          : item.bucket === "work_study"
                          ? { label: "Work-Study", cls: "border-[#F59E0B]/30 bg-[#F59E0B]/12 text-[#F59E0B]" }
                          : item.bucket === "disguised_debt"
                          ? { label: "Disguised Debt", cls: "border-[#F43F5E]/35 bg-[#F43F5E]/15 text-[#F43F5E]" }
                          : { label: "Billed Cost", cls: "border-white/[0.1] bg-[#18181B] text-[#A1A1AA]" };

                      return (
                        <div
                          key={idx}
                          className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-medium text-[#FAFAFA]">{item.label}</span>
                              <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-medium", badge.cls)}>
                                {badge.label}
                              </span>
                              {item.apr && (
                                <span className="rounded-md bg-[#F43F5E]/15 px-1.5 py-0.5 text-[10px] font-mono font-semibold text-[#F43F5E]">
                                  {item.apr}% APR
                                </span>
                              )}
                            </div>
                            {item.note && (
                              <div className="mt-0.5 text-[11px] text-[#71717A]">{item.note}</div>
                            )}
                          </div>
                          <div className="font-semibold tabular-nums-mono text-[#FAFAFA]">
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
                className="flex h-full min-h-[420px] flex-col items-center justify-center rounded-2xl border border-dashed border-white/[0.1] bg-[#111113]/50 p-8 text-center"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/[0.08] bg-[#18181B]">
                  <ScanSearch className="h-7 w-7 text-[#10B981]" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-[#FAFAFA]">
                  Ready to X-Ray an Award Letter
                </h3>
                <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#A1A1AA]">
                  Click one of the two sample offer letters on the left to watch GradPilot expose
                  Parent PLUS masking and hidden international costs, or drop your own letter PDF/image.
                </p>
                {error && (
                  <div className="mt-4 rounded-xl border border-[#F43F5E]/30 bg-[#F43F5E]/10 px-4 py-2 text-xs text-[#F43F5E]">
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
