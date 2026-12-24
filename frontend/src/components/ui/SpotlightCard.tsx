"use client";

import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import { cn, SPRING_CONFIG } from "@/lib/utils";

type SpotlightTone = "neutral" | "slate" | "crimson" | "stone" | "emerald" | "amber" | "rose";

interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  tone?: SpotlightTone;
  onClick?: () => void;
  interactive?: boolean;
  delay?: number;
}

const TONE_VAR: Record<SpotlightTone, string> = {
  neutral: "var(--spotlight-neutral)",
  slate: "var(--spotlight-slate)",
  emerald: "var(--spotlight-slate)",
  stone: "var(--spotlight-stone)",
  amber: "var(--spotlight-stone)",
  crimson: "var(--spotlight-crimson)",
  rose: "var(--spotlight-crimson)",
};

export function SpotlightCard({
  children,
  className,
  tone = "neutral",
  onClick,
  interactive = false,
  delay = 0,
}: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    setCoords({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...SPRING_CONFIG, delay }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onClick}
      style={{ boxShadow: "var(--card-shadow)" }}
      className={cn(
        "relative overflow-hidden rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] transition-colors duration-200",
        interactive && "cursor-pointer hover:border-[var(--border-strong)]",
        className
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px rounded-2xl transition-opacity duration-300"
        style={{
          opacity: hovered ? 1 : 0,
          background: `radial-gradient(380px circle at ${coords.x}px ${coords.y}px, ${TONE_VAR[tone]}, transparent 65%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}
