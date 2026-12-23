"use client";

import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import { cn, SPRING_CONFIG } from "@/lib/utils";

type SpotlightTone = "neutral" | "emerald" | "amber" | "rose";

interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  tone?: SpotlightTone;
  onClick?: () => void;
  interactive?: boolean;
  delay?: number;
}

const TONE_GLOW: Record<SpotlightTone, string> = {
  neutral: "rgba(255, 255, 255, 0.065)",
  emerald: "rgba(16, 185, 129, 0.13)",
  amber: "rgba(245, 158, 11, 0.13)",
  rose: "rgba(244, 63, 94, 0.13)",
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
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...SPRING_CONFIG, delay }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onClick}
      className={cn(
        "relative overflow-hidden rounded-2xl bg-[#111113] border border-white/[0.08] transition-colors duration-200",
        "shadow-[0_1px_0_0_rgba(255,255,255,0.04)_inset,0_10px_30px_-15px_rgba(0,0,0,0.75)]",
        interactive && "cursor-pointer hover:border-white/[0.16]",
        className
      )}
    >
      {/* Radial mouse-following spotlight glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px rounded-2xl transition-opacity duration-300"
        style={{
          opacity: hovered ? 1 : 0,
          background: `radial-gradient(420px circle at ${coords.x}px ${coords.y}px, ${TONE_GLOW[tone]}, transparent 65%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}
