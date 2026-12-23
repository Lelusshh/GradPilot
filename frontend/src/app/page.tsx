"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CompareView } from "@/components/compare/CompareView";
import { GapCloserView } from "@/components/gapcloser/GapCloserView";
import { EmptyHero } from "@/components/layout/EmptyHero";
import { TopNav } from "@/components/layout/TopNav";
import { SimulatorView } from "@/components/simulator/SimulatorView";
import { StressTestView } from "@/components/stresstest/StressTestView";
import { DashboardSkeleton } from "@/components/ui/SkeletonLoader";
import { XRayView } from "@/components/xray/XRayView";
import { api } from "@/lib/api";
import { FALLBACK_DEMO_DATA, simulateOfferLocally } from "@/lib/local-engine";
import type {
  SimulationParams,
  SimulationResult,
  StudentProfile,
  UniversityOffer,
  UniversityOfferBase,
  WorkspaceTab,
} from "@/lib/types";
import { SPRING_CONFIG } from "@/lib/utils";

export default function GradPilotWorkspacePage() {
  const [demoLaunched, setDemoLaunched] = useState(false);
  const [isLoadingDemo, setIsLoadingDemo] = useState(false);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("simulator");

  const [backendOnline, setBackendOnline] = useState(false);
  const [geminiMode, setGeminiMode] = useState<"gemini_vision" | "deterministic_fallback">(
    "deterministic_fallback"
  );

  const [profile, setProfile] = useState<StudentProfile>(FALLBACK_DEMO_DATA.profile);
  const [offers, setOffers] = useState<UniversityOffer[]>(FALLBACK_DEMO_DATA.offers);
  const [activeOfferId, setActiveOfferId] = useState<string>(FALLBACK_DEMO_DATA.offers[0].id);
  const [params, setParams] = useState<SimulationParams>(FALLBACK_DEMO_DATA.default_params);
  const [majors, setMajors] = useState<string[]>(FALLBACK_DEMO_DATA.majors);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    setTimeout(() => {
      setToast((curr) => (curr === message ? null : curr));
    }, 3600);
  }, []);

  // Check backend health silently on mount
  useEffect(() => {
    api
      .health()
      .then((h) => {
        setBackendOnline(h.status === "ok");
        if (h.gemini_mode === "gemini_vision") {
          setGeminiMode("gemini_vision");
        }
      })
      .catch(() => setBackendOnline(false));
  }, []);

  // Launch or reset the 3-offer demo profile in 1 click
  const handleLaunchOrResetDemo = useCallback(async () => {
    setIsLoadingDemo(true);
    try {
      const data = demoLaunched ? await api.resetDemoProfile() : await api.getDemoProfile();
      setBackendOnline(true);
      setProfile(data.profile);
      setOffers(data.offers);
      setActiveOfferId(data.offers[0]?.id ?? FALLBACK_DEMO_DATA.offers[0].id);
      setParams(data.default_params);
      setMajors(data.majors);
      setGeminiMode(data.gemini_mode);
      setDemoLaunched(true);
      showToast(
        demoLaunched
          ? "Demo profile reset to 3 contrasting university offers."
          : "Loaded Maya Chen's 3 contrasting offers — flight telemetry active!"
      );
    } catch {
      // Offline fallback — everything still comes alive instantly!
      setBackendOnline(false);
      setProfile(FALLBACK_DEMO_DATA.profile);
      setOffers(FALLBACK_DEMO_DATA.offers);
      setActiveOfferId(FALLBACK_DEMO_DATA.offers[0].id);
      setParams(FALLBACK_DEMO_DATA.default_params);
      setMajors(FALLBACK_DEMO_DATA.majors);
      setDemoLaunched(true);
      showToast("Loaded 3 contrasting demo offers in instant local engine mode.");
    } finally {
      setIsLoadingDemo(false);
    }
  }, [demoLaunched, showToast]);

  const handleSelectTab = (tab: WorkspaceTab) => {
    if (!demoLaunched) {
      // Auto-load demo state seamlessly if user clicks a top nav tab directly
      setDemoLaunched(true);
      void api
        .getDemoProfile()
        .then((data) => {
          setBackendOnline(true);
          setProfile(data.profile);
          setOffers(data.offers);
          setActiveOfferId(data.offers[0]?.id ?? FALLBACK_DEMO_DATA.offers[0].id);
          setParams(data.default_params);
          setMajors(data.majors);
          setGeminiMode(data.gemini_mode);
        })
        .catch(() => {
          setBackendOnline(false);
        });
    }
    setActiveTab(tab);
  };

  // Instant 60fps simulation across all offers whenever any slider moves
  const resultsByOffer = useMemo<Record<string, SimulationResult>>(() => {
    const map: Record<string, SimulationResult> = {};
    for (const offer of offers) {
      map[offer.id] = simulateOfferLocally(offer, params);
    }
    return map;
  }, [offers, params]);

  // Add decoded Award Letter X-Ray offer into SQLite + live Simulator deck
  const handleAddOfferToSimulator = async (offerPayload: UniversityOfferBase) => {
    let created: UniversityOffer;
    try {
      created = await api.createOffer(offerPayload);
      setBackendOnline(true);
    } catch {
      created = {
        ...offerPayload,
        id: `offer-xray-${Date.now().toString(36)}`,
      };
    }

    setOffers((prev) => [...prev, created]);
    setActiveOfferId(created.id);
    setDemoLaunched(true);
    setActiveTab("simulator");
    showToast(`Added ${created.short_name} from Award Letter X-Ray to your Flight Simulator.`);
  };

  const handleDeleteOffer = async (offerId: string) => {
    try {
      await api.deleteOffer(offerId);
    } catch {
      // Remove locally even if offline
    }
    setOffers((prev) => {
      const next = prev.filter((o) => o.id !== offerId);
      if (activeOfferId === offerId && next.length > 0) {
        setActiveOfferId(next[0].id);
      }
      return next;
    });
    showToast("Removed offer from portfolio.");
  };

  const handleApplyGapPlan = (totalFourYearSavings: number, offerId: string) => {
    setActiveOfferId(offerId);
    setParams((prev) => ({
      ...prev,
      extra_four_year_savings: totalFourYearSavings,
    }));
    setActiveTab("simulator");
    showToast(
      `Applied $${Math.round(totalFourYearSavings).toLocaleString()} Gap-Closer strategy to your 10-year trajectory!`
    );
  };

  return (
    <div className="min-h-screen bg-[#09090B] bg-fintech-grid text-[#FAFAFA]">
      <TopNav
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        demoLaunched={demoLaunched}
        onLaunchDemo={() => void handleLaunchOrResetDemo()}
        offerCount={offers.length}
        backendOnline={backendOnline}
        isLoadingDemo={isLoadingDemo}
      />

      {/* Floating Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.96 }}
            transition={SPRING_CONFIG}
            className="fixed bottom-5 right-5 z-50 max-w-md rounded-xl border border-[#10B981]/40 bg-[#111113]/95 px-4 py-3 text-xs font-medium text-[#FAFAFA] shadow-2xl backdrop-blur-xl"
          >
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#10B981] shadow-[0_0_8px_#10B981]" />
              <span>{toast}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6">
        <AnimatePresence mode="wait">
          {!demoLaunched ? (
            <motion.div
              key="hero"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: -8 }}
              transition={SPRING_CONFIG}
            >
              <EmptyHero
                onLaunchDemo={() => void handleLaunchOrResetDemo()}
                onJumpToXRay={() => handleSelectTab("xray")}
                isLoading={isLoadingDemo}
              />
            </motion.div>
          ) : isLoadingDemo ? (
            <motion.div key="skeleton" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <DashboardSkeleton />
            </motion.div>
          ) : (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={SPRING_CONFIG}
            >
              {activeTab === "simulator" && (
                <SimulatorView
                  profile={profile}
                  offers={offers}
                  activeOfferId={activeOfferId}
                  onSelectOffer={setActiveOfferId}
                  onDeleteOffer={(id) => void handleDeleteOffer(id)}
                  params={params}
                  onChangeParams={setParams}
                  resultsByOffer={resultsByOffer}
                  majors={majors}
                  onJumpToTab={(t) => setActiveTab(t)}
                />
              )}

              {activeTab === "compare" && (
                <CompareView
                  offers={offers}
                  resultsByOffer={resultsByOffer}
                  onInspectOffer={(id) => {
                    setActiveOfferId(id);
                    setActiveTab("simulator");
                  }}
                />
              )}

              {activeTab === "xray" && (
                <XRayView
                  onAddOfferToSimulator={handleAddOfferToSimulator}
                  geminiMode={geminiMode}
                />
              )}

              {activeTab === "stress-test" && (
                <StressTestView offers={offers} params={params} />
              )}

              {activeTab === "gap-closer" && (
                <GapCloserView
                  offers={offers}
                  activeOfferId={activeOfferId}
                  onSelectOffer={setActiveOfferId}
                  params={params}
                  onApplyPlanToSimulator={handleApplyGapPlan}
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="mt-12 border-t border-white/[0.06] py-6">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-2 px-4 text-[11px] text-[#71717A] sm:flex-row sm:px-6">
          <div>
            <span className="font-semibold text-[#A1A1AA]">GradPilot</span> — Built for Cosmo Hacks 2026 (GradBuddy Track &amp; Middle/High School Division)
          </div>
          <div className="tabular-nums-mono">
            Next.js + Framer Motion + NumberFlow + FastAPI + Gemini Vision + 0/1 Knapsack DP
          </div>
        </div>
      </footer>
    </div>
  );
}
