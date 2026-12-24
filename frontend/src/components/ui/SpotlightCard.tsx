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

const TONE_GLOW: Record<SpotlightTone, string> = {
  neutral: "rgba(79, 100, 111, 0.055)",
  slate: "rgba(79, 100, 111, 0.09)",
  emerald: "rgba(79, 100, 111, 0.09)",
  stone: "rgba(135, 124, 112, 0.09)",
  amber: "rgba(135, 124, 112, 0.09)",
  crimson: "rgba(81, 23, 48, 0.075)",
  rose: "rgba(81, 23, 48, 0.075)",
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
      className={cn(
        "relative overflow-hidden rounded-2xl bg-[#F5F4F1] border border-[#4F646F]/[0.15] transition-colors duration-200",
        "shadow-[0_1px_2px_rgba(30,36,40,0.04)]",
        interactive && "cursor-pointer hover:border-[#4F646F]/35",
        className
      )}
    >
      {/* Subtle architectural mouse-following sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px rounded-2xl transition-opacity duration-300"
        style={{
          opacity: hovered ? 1 : 0,
          background: `radial-gradient(380px circle at ${coords.x}px ${coords.y}px, ${TONE_GLOW[tone]}, transparent 65%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}
