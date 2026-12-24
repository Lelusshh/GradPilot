"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CompareView } from "@/components/compare/CompareView";
import { GapCloserView } from "@/components/gapcloser/GapCloserView";
import { EmptyHero } from "@/components/layout/EmptyHero";
import { ExamplesModal } from "@/components/layout/ExamplesModal";
import { TopNav } from "@/components/layout/TopNav";
import { AddOfferModal } from "@/components/simulator/AddOfferModal";
import { ProfileEditorModal } from "@/components/simulator/ProfileEditorModal";
import { SimulatorView } from "@/components/simulator/SimulatorView";
import { StressTestView } from "@/components/stresstest/StressTestView";
import { DashboardSkeleton } from "@/components/ui/SkeletonLoader";
import { XRayView } from "@/components/xray/XRayView";
import { api } from "@/lib/api";
import { FALLBACK_DEMO_DATA, simulateOfferLocally } from "@/lib/local-engine";
import type { CatalogUniversity } from "@/lib/university-catalog";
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
  const [workspaceActive, setWorkspaceActive] = useState(false);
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

  const [addOfferOpen, setAddOfferOpen] = useState(false);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [examplesOpen, setExamplesOpen] = useState(false);

  const showToast = useCallback((message: string) => {
    setToast(message);
    setTimeout(() => {
      setToast((curr) => (curr === message ? null : curr));
    }, 3400);
  }, []);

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

  const handleLoadAllDemo = useCallback(async () => {
    setIsLoadingDemo(true);
    try {
      const data = await api.resetDemoProfile();
      setBackendOnline(true);
      setProfile(data.profile);
      setOffers(data.offers);
      setActiveOfferId(data.offers[0]?.id ?? FALLBACK_DEMO_DATA.offers[0].id);
      setParams(data.default_params);
      setMajors(data.majors);
      setGeminiMode(data.gemini_mode);
      setWorkspaceActive(true);
      setActiveTab("simulator");
      showToast("Loaded all 3 demo offers (Maya Chen).");
    } catch {
      setBackendOnline(false);
      setProfile(FALLBACK_DEMO_DATA.profile);
      setOffers(FALLBACK_DEMO_DATA.offers);
      setActiveOfferId(FALLBACK_DEMO_DATA.offers[0].id);
      setParams(FALLBACK_DEMO_DATA.default_params);
      setMajors(FALLBACK_DEMO_DATA.majors);
      setWorkspaceActive(true);
      setActiveTab("simulator");
      showToast("Loaded 3 demo offers in local engine mode.");
    } finally {
      setIsLoadingDemo(false);
    }
  }, [showToast]);

  const handleAddSingleExample = async (exampleOffer: UniversityOffer) => {
    if (!workspaceActive) {
      setOffers([exampleOffer]);
      setActiveOfferId(exampleOffer.id);
      setWorkspaceActive(true);
      setActiveTab("simulator");
      showToast(`Loaded example: ${exampleOffer.short_name}.`);
      return;
    }

    const exists = offers.some((o) => o.id === exampleOffer.id);
    if (exists) {
      setActiveOfferId(exampleOffer.id);
      setActiveTab("simulator");
      showToast(`Switched to ${exampleOffer.short_name}.`);
      return;
    }

    setOffers((prev) => [...prev, exampleOffer]);
    setActiveOfferId(exampleOffer.id);
    setActiveTab("simulator");
    showToast(`Added example: ${exampleOffer.short_name}.`);
  };

  const handleSelectTab = (tab: WorkspaceTab) => {
    if (!workspaceActive) {
      setWorkspaceActive(true);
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
        .catch(() => setBackendOnline(false));
    }
    setActiveTab(tab);
  };

  const resultsByOffer = useMemo<Record<string, SimulationResult>>(() => {
    const map: Record<string, SimulationResult> = {};
    for (const offer of offers) {
      map[offer.id] = simulateOfferLocally(offer, params);
    }
    return map;
  }, [offers, params]);

  const handleAddOfferToSimulator = async (offerPayload: UniversityOfferBase) => {
    let created: UniversityOffer;
    try {
      created = await api.createOffer(offerPayload);
      setBackendOnline(true);
    } catch {
      created = {
        ...offerPayload,
        id: `offer-custom-${Date.now().toString(36)}`,
      };
    }

    if (!workspaceActive) {
      // Starting fresh with the user's own university offer
      setOffers([created]);
    } else {
      setOffers((prev) => [...prev, created]);
    }
    setActiveOfferId(created.id);
    setWorkspaceActive(true);
    setActiveTab("simulator");
    showToast(`Added ${created.short_name} to simulator.`);
  };

  const handleAddCatalogUniversity = async (uni: CatalogUniversity) => {
    const existing = workspaceActive
      ? offers.find((o) => o.name === uni.offer.name)
      : undefined;
    if (existing) {
      setActiveOfferId(existing.id);
      setActiveTab("simulator");
      showToast(`Switched to ${existing.short_name}.`);
      return;
    }
    await handleAddOfferToSimulator(uni.offer);
  };

  const handleDeleteOffer = async (offerId: string) => {
    try {
      await api.deleteOffer(offerId);
    } catch {}
    setOffers((prev) => {
      const next = prev.filter((o) => o.id !== offerId);
      if (activeOfferId === offerId && next.length > 0) {
        setActiveOfferId(next[0].id);
      }
      return next;
    });
    showToast("Removed offer.");
  };

  const handleApplyGapPlan = (totalFourYearSavings: number, offerId: string) => {
    setActiveOfferId(offerId);
    setParams((prev) => ({
      ...prev,
      extra_four_year_savings: totalFourYearSavings,
    }));
    setActiveTab("simulator");
    showToast(
      `Applied $${Math.round(totalFourYearSavings).toLocaleString()} savings to trajectory.`
    );
  };

  const handleUpdateProfile = async (updated: {
    name: string;
    high_school: string;
    gpa: number;
    intended_major: string;
  }) => {
    try {
      const saved = await api.updateProfile(updated);
      setProfile(saved);
      setBackendOnline(true);
    } catch {
      setProfile((prev) => ({ ...prev, ...updated }));
    }
    setParams((prev) => ({ ...prev, major: updated.intended_major }));
    showToast(`Profile updated for ${updated.name}.`);
  };

  return (
    <div className="min-h-screen bg-editorial-canvas text-[var(--ink-primary)]">
      <TopNav
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        demoLaunched={workspaceActive}
        onOpenExamples={() => setExamplesOpen(true)}
        offerCount={offers.length}
        backendOnline={backendOnline}
      />

      {/* Minimal Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={SPRING_CONFIG}
            className="fixed bottom-5 right-5 z-50 max-w-sm rounded-xl border border-[var(--crimson-border)] bg-[var(--crimson-fill)] px-4 py-2.5 text-xs font-medium text-[var(--on-crimson)] shadow-lg"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      <main className="mx-auto max-w-[1360px] px-4 py-7 sm:px-6">
        <AnimatePresence mode="wait">
          {!workspaceActive ? (
            <motion.div
              key="hero"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: -6 }}
              transition={SPRING_CONFIG}
            >
              <EmptyHero
                onOpenExamples={() => setExamplesOpen(true)}
                onJumpToXRay={() => handleSelectTab("xray")}
                onOpenAddOffer={() => setAddOfferOpen(true)}
                onSelectCatalogUniversity={handleAddCatalogUniversity}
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
              initial={{ opacity: 0, y: 6 }}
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
                  onOpenAddOffer={() => setAddOfferOpen(true)}
                  onOpenEditProfile={() => setEditProfileOpen(true)}
                  onOpenExamples={() => setExamplesOpen(true)}
                  onAddCatalogUniversity={handleAddCatalogUniversity}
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

      <ExamplesModal
        open={examplesOpen}
        onClose={() => setExamplesOpen(false)}
        onLoadAllDemo={handleLoadAllDemo}
        onAddSingleExample={handleAddSingleExample}
        isLoading={isLoadingDemo}
      />

      <AddOfferModal
        open={addOfferOpen}
        onClose={() => setAddOfferOpen(false)}
        onSubmit={handleAddOfferToSimulator}
      />

      <ProfileEditorModal
        open={editProfileOpen}
        profile={profile}
        majors={majors}
        onClose={() => setEditProfileOpen(false)}
        onSave={handleUpdateProfile}
      />

      <footer className="mt-14 border-t border-[var(--border-subtle)] py-5">
        <div className="mx-auto flex max-w-[1360px] items-center justify-center px-4 text-center text-[11px] text-[var(--ink-secondary)] sm:px-6">
          <span>GradPilot · Cosmo Hacks 2026</span>
        </div>
      </footer>
    </div>
  );
}
