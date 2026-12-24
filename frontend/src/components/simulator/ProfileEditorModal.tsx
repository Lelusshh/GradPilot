"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, X } from "lucide-react";
import type { StudentProfile } from "@/lib/types";
import { cn, SPRING_CONFIG } from "@/lib/utils";

interface ProfileEditorModalProps {
  open: boolean;
  profile: StudentProfile;
  majors: string[];
  onClose: () => void;
  onSave: (updated: {
    name: string;
    high_school: string;
    gpa: number;
    intended_major: string;
  }) => Promise<void>;
}

export function ProfileEditorModal({
  open,
  profile,
  majors,
  onClose,
  onSave,
}: ProfileEditorModalProps) {
  const [name, setName] = useState(profile.name);
  const [highSchool, setHighSchool] = useState(profile.high_school);
  const [gpa, setGpa] = useState(profile.gpa);
  const [major, setMajor] = useState(profile.intended_major);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setName(profile.name);
      setHighSchool(profile.high_school);
      setGpa(profile.gpa);
      setMajor(profile.intended_major);
    }
  }, [open, profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await onSave({
        name: name.trim(),
        high_school: highSchool.trim() || "Independent Applicant",
        gpa: Math.max(0, Math.min(5, Number(gpa) || 0)),
        intended_major: major,
      });
      onClose();
    } finally {
      setSaving(false);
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
            className="w-full max-w-md overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-4">
              <div>
                <h2 className="text-base font-semibold text-[var(--ink-primary)]">
                  Student Profile
                </h2>
                <p className="text-xs text-[var(--ink-secondary)]">
                  Personalize your profile and target major
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close profile editor"
                className="rounded-lg p-1.5 text-[var(--ink-secondary)] hover:bg-[var(--bg-inset)] hover:text-[var(--ink-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={(e) => void handleSubmit(e)}>
              <div className="space-y-4 px-6 py-5">
                <div>
                  <label className={labelCls}>Your Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Alex Petrov"
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className={labelCls}>School / High School</label>
                  <input
                    type="text"
                    value={highSchool}
                    onChange={(e) => setHighSchool(e.target.value)}
                    placeholder="e.g. Lincoln High School"
                    className={inputCls}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelCls}>GPA (0.0 – 5.0)</label>
                    <input
                      type="number"
                      min={0}
                      max={5}
                      step={0.01}
                      value={gpa}
                      onChange={(e) => setGpa(parseFloat(e.target.value) || 0)}
                      className={cn(inputCls, "tabular-nums-mono")}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Intended Major</label>
                    <select
                      value={major}
                      onChange={(e) => setMajor(e.target.value)}
                      className={inputCls}
                    >
                      {majors.map((m) => (
                        <option key={m} value={m} className="bg-[var(--bg-surface)]">
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-inset)] px-6 py-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--crimson-border)] bg-[var(--crimson-fill)] px-4 py-2 text-xs font-medium text-[var(--on-crimson)] hover:bg-[var(--crimson-hover)] disabled:opacity-60"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>{saving ? "Saving..." : "Save Profile"}</span>
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
