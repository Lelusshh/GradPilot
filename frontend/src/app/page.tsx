"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CompareView } from "@/components/compare/CompareView";
import { GapCloserView } from "@/components/gapcloser/GapCloserView";
import { EmptyHero } from "@/components/layout/EmptyHero";
import { TopNav } from "@/components/layout/TopNav";
import { AddOfferModal } from "@/components/simulator/AddOfferModal";
import { ProfileEditorModal } from "@/components/simulator/ProfileEditorModal";
import { SimulatorView } from "@/components/simulator/SimulatorView";
import { StressTestView } from "@/components/stresstest/StressTestView";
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

const BLANK_PROFILE: StudentProfile = {
  id: "default-student",
  name: "",
  high_school: "",
  graduation_year: 2026,
  intended_major: "Computer Science",
  gpa: 3.8,
  sai_efc: 10000,
  family_annual_contribution: 9000,
  external_scholarships_annual: 2500,
};

export default function GradPilotWorkspacePage() {
  const [workspaceActive, setWorkspaceActive] = useState(false);
  const [profileConfigured, setProfileConfigured] = useState(false);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("simulator");

  const [backendOnline, setBackendOnline] = useState(false);
  const [geminiMode, setGeminiMode] = useState<"gemini_vision" | "deterministic_fallback">(
    "deterministic_fallback"
  );

  const [profile, setProfile] = useState<StudentProfile>(BLANK_PROFILE);
  const [offers, setOffers] = useState<UniversityOffer[]>([]);
  const [activeOfferId, setActiveOfferId] = useState<string>("");
  const [params, setParams] = useState<SimulationParams>(FALLBACK_DEMO_DATA.default_params);
  const [majors] = useState<string[]>(FALLBACK_DEMO_DATA.majors);
  const [toast, setToast] = useState<string | null>(null);

  const [addOfferOpen, setAddOfferOpen] = useState(false);
  const [editProfileOpen, setEditProfileOpen] = useState(false);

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

  const handleSelectTab = (tab: WorkspaceTab) => {
    if (tab === "xray") {
      setWorkspaceActive(true);
      setActiveTab("xray");
      return;
    }
    if (offers.length === 0) {
      // Guide user cleanly back to hero or custom offer if no university picked yet
      setWorkspaceActive(false);
      setActiveTab("simulator");
      showToast("Pick a university or add your own offer first.");
      return;
    }
    setWorkspaceActive(true);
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

    const wasEmpty = offers.length === 0;
    setOffers((prev) => [...prev, created]);
    setActiveOfferId(created.id);
    setWorkspaceActive(true);
    setActiveTab("simulator");

    // Prompt user to enter their own name & profile immediately instead of showing a fake persona
    if (wasEmpty && !profileConfigured) {
      setEditProfileOpen(true);
    } else {
      showToast(`Added ${created.short_name} to simulator.`);
    }
  };

  const handleAddCatalogUniversity = async (uni: CatalogUniversity) => {
    const existing = offers.find((o) => o.name === uni.offer.name);
    if (existing) {
      setActiveOfferId(existing.id);
      setWorkspaceActive(true);
      setActiveTab("simulator");
      if (!profileConfigured) {
        setEditProfileOpen(true);
      } else {
        showToast(`Switched to ${existing.short_name}.`);
      }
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
      if (next.length === 0) {
        setWorkspaceActive(false);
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
    setProfileConfigured(true);
    setParams((prev) => ({ ...prev, major: updated.intended_major }));
    showToast(`Profile saved for ${updated.name}.`);
  };

  const activeOffer = offers.find((o) => o.id === activeOfferId) ?? offers[0];

  return (
    <div className="min-h-screen bg-editorial-canvas text-[var(--ink-primary)]">
      <TopNav
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onGoHome={() => setWorkspaceActive(false)}
        workspaceActive={workspaceActive}
        onOpenAddOffer={() => setAddOfferOpen(true)}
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
                onJumpToXRay={() => handleSelectTab("xray")}
                onOpenAddOffer={() => setAddOfferOpen(true)}
                onSelectCatalogUniversity={handleAddCatalogUniversity}
              />
            </motion.div>
          ) : (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={SPRING_CONFIG}
            >
              {activeTab === "simulator" && offers.length > 0 && (
                <SimulatorView
                  profile={profile}
                  profileConfigured={profileConfigured}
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
                  onAddCatalogUniversity={handleAddCatalogUniversity}
                />
              )}

              {activeTab === "compare" && offers.length > 0 && (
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

              {activeTab === "stress-test" && offers.length > 0 && (
                <StressTestView offers={offers} params={params} />
              )}

              {activeTab === "gap-closer" && offers.length > 0 && (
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

      <AddOfferModal
        open={addOfferOpen}
        onClose={() => setAddOfferOpen(false)}
        onSubmit={handleAddOfferToSimulator}
      />

      <ProfileEditorModal
        open={editProfileOpen}
        isFirstTime={!profileConfigured}
        selectedUniversityName={activeOffer?.short_name}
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
