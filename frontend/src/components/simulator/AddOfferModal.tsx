"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Globe2, Plus, X } from "lucide-react";
import { UniversityDropdown } from "@/components/ui/UniversityDropdown";
import type { OfferCategory, UniversityOfferBase } from "@/lib/types";
import type { CatalogUniversity } from "@/lib/university-catalog";
import { cn, formatCurrency, SPRING_CONFIG } from "@/lib/utils";

interface AddOfferModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (offer: UniversityOfferBase) => Promise<void>;
}

interface OfferDraft {
  name: string;
  short_name: string;
  location: string;
  category: OfferCategory;
  is_international: boolean;
  annual_tuition: number;
  annual_fees: number;
  annual_housing_dorm: number;
  annual_housing_shared: number;
  annual_housing_family: number;
  annual_books_misc: number;
  merit_scholarship: number;
  need_grant: number;
  work_study_award: number;
  subsidized_loan: number;
  unsubsidized_loan: number;
  parent_plus_loan: number;
  default_loan_apr: number;
  visa_fees_total: number;
  intl_health_insurance_annual: number;
  flights_annual: number;
  tuition_inflation_pct: number;
  currency_buffer_pct: number;
}

const PRESETS: Record<string, OfferDraft> = {
  blank: {
    name: "",
    short_name: "",
    location: "",
    category: "custom",
    is_international: false,
    annual_tuition: 24000,
    annual_fees: 1200,
    annual_housing_dorm: 13500,
    annual_housing_shared: 9500,
    annual_housing_family: 3000,
    annual_books_misc: 1200,
    merit_scholarship: 6000,
    need_grant: 2000,
    work_study_award: 2000,
    subsidized_loan: 3500,
    unsubsidized_loan: 2000,
    parent_plus_loan: 0,
    default_loan_apr: 6.2,
    visa_fees_total: 0,
    intl_health_insurance_annual: 0,
    flights_annual: 600,
    tuition_inflation_pct: 4.0,
    currency_buffer_pct: 0,
  },
  us_private: {
    name: "Northbridge University",
    short_name: "Northbridge",
    location: "New York, NY",
    category: "private_us",
    is_international: false,
    annual_tuition: 62000,
    annual_fees: 2000,
    annual_housing_dorm: 18500,
    annual_housing_shared: 13200,
    annual_housing_family: 4000,
    annual_books_misc: 1500,
    merit_scholarship: 28000,
    need_grant: 6500,
    work_study_award: 3000,
    subsidized_loan: 3500,
    unsubsidized_loan: 2000,
    parent_plus_loan: 12000,
    default_loan_apr: 7.4,
    visa_fees_total: 0,
    intl_health_insurance_annual: 0,
    flights_annual: 800,
    tuition_inflation_pct: 4.5,
    currency_buffer_pct: 0,
  },
  eu_intl: {
    name: "Technical University of Munich",
    short_name: "TU Munich",
    location: "Munich, Germany",
    category: "international_eu",
    is_international: true,
    annual_tuition: 6500,
    annual_fees: 450,
    annual_housing_dorm: 11800,
    annual_housing_shared: 8900,
    annual_housing_family: 5500,
    annual_books_misc: 1100,
    merit_scholarship: 2000,
    need_grant: 0,
    work_study_award: 0,
    subsidized_loan: 0,
    unsubsidized_loan: 4000,
    parent_plus_loan: 0,
    default_loan_apr: 6.0,
    visa_fees_total: 1250,
    intl_health_insurance_annual: 1650,
    flights_annual: 2400,
    tuition_inflation_pct: 3.5,
    currency_buffer_pct: 5.0,
  },
};

export function AddOfferModal({ open, onClose, onSubmit }: AddOfferModalProps) {
  const [draft, setDraft] = useState<OfferDraft>(PRESETS.blank);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateField = <K extends keyof OfferDraft>(key: K, value: OfferDraft[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const applyCatalogUniversity = (uni: CatalogUniversity) => {
    const o = uni.offer;
    setDraft({
      name: o.name,
      short_name: o.short_name,
      location: o.location,
      category: o.category,
      is_international: o.is_international,
      annual_tuition: o.annual_tuition,
      annual_fees: o.annual_fees,
      annual_housing_dorm: o.annual_housing_dorm,
      annual_housing_shared: o.annual_housing_shared,
      annual_housing_family: o.annual_housing_family,
      annual_books_misc: o.annual_books_misc,
      merit_scholarship: o.merit_scholarship,
      need_grant: o.need_grant,
      work_study_award: o.work_study_award,
      subsidized_loan: o.subsidized_loan,
      unsubsidized_loan: o.unsubsidized_loan,
      parent_plus_loan: o.parent_plus_loan,
      default_loan_apr: o.default_loan_apr,
      visa_fees_total: o.hidden_costs.visa_fees_total,
      intl_health_insurance_annual: o.hidden_costs.intl_health_insurance_annual,
      flights_annual: o.hidden_costs.flights_annual,
      tuition_inflation_pct: o.hidden_costs.tuition_inflation_pct,
      currency_buffer_pct: o.hidden_costs.currency_buffer_pct,
    });
  };

  const num = (v: string) => {
    const parsed = parseFloat(v);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  };

  const sticker =
    draft.annual_tuition + draft.annual_fees + draft.annual_housing_dorm + draft.annual_books_misc;
  const freeAid = draft.merit_scholarship + draft.need_grant;
  const netPerYear = Math.max(0, sticker - freeAid);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.name.trim()) {
      setError("Enter a university name.");
      return;
    }
    setError(null);
    setSubmitting(true);

    const shortName =
      draft.short_name.trim() ||
      draft.name
        .trim()
        .split(" ")
        .slice(0, 2)
        .join(" ")
        .slice(0, 24);

    const payload: UniversityOfferBase = {
      name: draft.name.trim(),
      short_name: shortName,
      location: draft.location.trim() || (draft.is_international ? "International" : "United States"),
      category: draft.category,
      is_international: draft.is_international,
      currency_code:
        draft.category === "international_cn"
          ? "CNY"
          : draft.is_international
          ? "EUR"
          : "USD",
      annual_tuition: draft.annual_tuition,
      annual_fees: draft.annual_fees,
      annual_housing_dorm: draft.annual_housing_dorm,
      annual_housing_shared: draft.annual_housing_shared,
      annual_housing_family: draft.annual_housing_family,
      annual_books_misc: draft.annual_books_misc,
      merit_scholarship: draft.merit_scholarship,
      need_grant: draft.need_grant,
      work_study_award: draft.work_study_award,
      subsidized_loan: draft.subsidized_loan,
      unsubsidized_loan: draft.unsubsidized_loan,
      parent_plus_loan: draft.parent_plus_loan,
      default_loan_apr: draft.default_loan_apr,
      hidden_costs: {
        visa_fees_total: draft.is_international ? draft.visa_fees_total : 0,
        intl_health_insurance_annual: draft.is_international ? draft.intl_health_insurance_annual : 0,
        flights_annual: draft.flights_annual,
        tuition_inflation_pct: draft.tuition_inflation_pct,
        currency_buffer_pct: draft.is_international ? draft.currency_buffer_pct : 0,
      },
      salary_premium_multiplier:
        draft.category === "private_us" ? 1.05 : draft.category === "international_eu" ? 0.96 : 1.0,
      source: "manual",
      notes: "Custom offer added by student.",
    };

    try {
      await onSubmit(payload);
      setDraft(PRESETS.blank);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save offer.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls =
    "w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 py-2 text-xs text-[var(--ink-primary)] outline-none transition-colors focus:border-[var(--crimson-border)]";
  const labelCls = "block text-[11px] font-medium text-[var(--ink-secondary)] mb-1";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={SPRING_CONFIG}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-4">
              <div>
                <h2 className="text-base font-semibold text-[var(--ink-primary)]">
                  Add Custom University Offer
                </h2>
                <p className="text-xs text-[var(--ink-secondary)]">
                  Enter your own tuition, grants, loans, and international costs
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-[var(--ink-secondary)] hover:bg-[var(--bg-inset)] hover:text-[var(--ink-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Form Body */}
            <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-1 flex-col overflow-hidden">
              <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
                {/* Popular University Autofill Dropdown */}
                <div className="space-y-2">
                  <div className="text-[11px] font-medium uppercase tracking-wider text-[var(--ink-secondary)]">
                    Autofill from Popular Universities (USA · Europe · China)
                  </div>
                  <UniversityDropdown
                    fullWidth
                    label={draft.name ? `Selected: ${draft.short_name || draft.name}` : "Choose a University (MIT, Stanford, ETH Zurich, Tsinghua...)"}
                    actionHint="Fill"
                    onSelect={applyCatalogUniversity}
                  />
                </div>

                {/* Section 1: Identity */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className={labelCls}>University Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. University of Michigan or ETH Zurich"
                      value={draft.name}
                      onChange={(e) => updateField("name", e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Short Label (for charts)</label>
                    <input
                      type="text"
                      placeholder="e.g. UMich"
                      value={draft.short_name}
                      onChange={(e) => updateField("short_name", e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>City / Country</label>
                    <input
                      type="text"
                      placeholder="e.g. Ann Arbor, MI"
                      value={draft.location}
                      onChange={(e) => updateField("location", e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>University Type</label>
                    <select
                      value={draft.category}
                      onChange={(e) => {
                        const cat = e.target.value as OfferCategory;
                        updateField("category", cat);
                        if (cat === "international_eu" || cat === "international_cn") {
                          updateField("is_international", true);
                        }
                      }}
                      className={inputCls}
                    >
                      <option value="custom">Custom Offer</option>
                      <option value="private_us">Private US</option>
                      <option value="public_us">Public In-State</option>
                      <option value="international_eu">Europe International</option>
                      <option value="international_cn">China International</option>
                    </select>
                  </div>
                  <div className="flex items-end pb-1">
                    <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-inset)] px-3 py-2 text-xs text-[var(--ink-primary)] w-full">
                      <input
                        type="checkbox"
                        checked={draft.is_international}
                        onChange={(e) => updateField("is_international", e.target.checked)}
                        className="h-3.5 w-3.5 accent-[#511730]"
                      />
                      <Globe2 className="h-3.5 w-3.5 text-[var(--ink-secondary)]" />
                      <span>International (Visa / FX costs)</span>
                    </label>
                  </div>
                </div>

                {/* Section 2: Annual Costs & Grants */}
                <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
                  <div className="text-[11px] font-medium uppercase tracking-wider text-[var(--ink-secondary)]">
                    Annual Costs &amp; Free Aid ($/yr)
                  </div>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    <div>
                      <label className={labelCls}>Tuition / yr</label>
                      <input
                        type="number"
                        min={0}
                        step={500}
                        value={draft.annual_tuition}
                        onChange={(e) => updateField("annual_tuition", num(e.target.value))}
                        className={cn(inputCls, "tabular-nums-mono")}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Dorm Housing / yr</label>
                      <input
                        type="number"
                        min={0}
                        step={500}
                        value={draft.annual_housing_dorm}
                        onChange={(e) => {
                          const dorm = num(e.target.value);
                          setDraft((prev) => ({
                            ...prev,
                            annual_housing_dorm: dorm,
                            annual_housing_shared: Math.round(dorm * 0.72),
                            annual_housing_family: Math.round(dorm * 0.25),
                          }));
                        }}
                        className={cn(inputCls, "tabular-nums-mono")}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Fees &amp; Books / yr</label>
                      <input
                        type="number"
                        min={0}
                        step={100}
                        value={draft.annual_fees + draft.annual_books_misc}
                        onChange={(e) => {
                          const total = num(e.target.value);
                          setDraft((prev) => ({
                            ...prev,
                            annual_fees: Math.round(total * 0.55),
                            annual_books_misc: Math.round(total * 0.45),
                          }));
                        }}
                        className={cn(inputCls, "tabular-nums-mono")}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Merit Scholarship / yr</label>
                      <input
                        type="number"
                        min={0}
                        step={500}
                        value={draft.merit_scholarship}
                        onChange={(e) => updateField("merit_scholarship", num(e.target.value))}
                        className={cn(inputCls, "tabular-nums-mono")}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Need-Based Grant / yr</label>
                      <input
                        type="number"
                        min={0}
                        step={500}
                        value={draft.need_grant}
                        onChange={(e) => updateField("need_grant", num(e.target.value))}
                        className={cn(inputCls, "tabular-nums-mono")}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Default Loan APR (%)</label>
                      <input
                        type="number"
                        min={0}
                        max={20}
                        step={0.1}
                        value={draft.default_loan_apr}
                        onChange={(e) => updateField("default_loan_apr", num(e.target.value))}
                        className={cn(inputCls, "tabular-nums-mono")}
                      />
                    </div>
                  </div>
                </div>

                {/* Section 3: Packaged Loans & Hidden Costs */}
                <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
                  <div className="text-[11px] font-medium uppercase tracking-wider text-[var(--ink-secondary)]">
                    Loans in Offer &amp; Hidden Costs
                  </div>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    <div>
                      <label className={labelCls}>Parent PLUS / Private Loan</label>
                      <input
                        type="number"
                        min={0}
                        step={500}
                        value={draft.parent_plus_loan}
                        onChange={(e) => updateField("parent_plus_loan", num(e.target.value))}
                        className={cn(inputCls, "tabular-nums-mono")}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Flights / yr</label>
                      <input
                        type="number"
                        min={0}
                        step={100}
                        value={draft.flights_annual}
                        onChange={(e) => updateField("flights_annual", num(e.target.value))}
                        className={cn(inputCls, "tabular-nums-mono")}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Tuition Inflation (%/yr)</label>
                      <input
                        type="number"
                        min={0}
                        max={12}
                        step={0.5}
                        value={draft.tuition_inflation_pct}
                        onChange={(e) => updateField("tuition_inflation_pct", num(e.target.value))}
                        className={cn(inputCls, "tabular-nums-mono")}
                      />
                    </div>

                    {draft.is_international && (
                      <>
                        <div>
                          <label className={labelCls}>Visa &amp; Permits (Total)</label>
                          <input
                            type="number"
                            min={0}
                            step={100}
                            value={draft.visa_fees_total}
                            onChange={(e) => updateField("visa_fees_total", num(e.target.value))}
                            className={cn(inputCls, "tabular-nums-mono")}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Intl Health Ins. / yr</label>
                          <input
                            type="number"
                            min={0}
                            step={100}
                            value={draft.intl_health_insurance_annual}
                            onChange={(e) =>
                              updateField("intl_health_insurance_annual", num(e.target.value))
                            }
                            className={cn(inputCls, "tabular-nums-mono")}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>FX Buffer (%)</label>
                          <input
                            type="number"
                            min={0}
                            max={15}
                            step={0.5}
                            value={draft.currency_buffer_pct}
                            onChange={(e) => updateField("currency_buffer_pct", num(e.target.value))}
                            className={cn(inputCls, "tabular-nums-mono")}
                          />
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {error && (
                  <div className="rounded-xl border border-[var(--crimson-border)] bg-[var(--crimson-soft)] px-3 py-2 text-xs text-[var(--crimson-text)]">
                    {error}
                  </div>
                )}
              </div>

              {/* Sticky Preview + Submit Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] bg-[var(--bg-inset)] px-6 py-4">
                <div className="flex flex-wrap items-center gap-4 text-xs tabular-nums-mono">
                  <div>
                    <span className="text-[var(--ink-subtle)]">Sticker </span>
                    <span className="font-semibold text-[var(--ink-primary)]">
                      {formatCurrency(sticker)}/yr
                    </span>
                  </div>
                  <div>
                    <span className="text-[var(--ink-subtle)]">Free Aid </span>
                    <span className="font-semibold text-[var(--slate-text)]">
                      -{formatCurrency(freeAid)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[var(--ink-subtle)]">Net </span>
                    <span className="font-semibold text-[var(--crimson-text)]">
                      {formatCurrency(netPerYear)}/yr
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--crimson-border)] bg-[var(--crimson-fill)] px-4 py-2 text-xs font-medium text-[var(--on-crimson)] hover:bg-[var(--crimson-hover)] disabled:opacity-60"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{submitting ? "Saving..." : "Add Offer"}</span>
                  </button>
                </div>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
