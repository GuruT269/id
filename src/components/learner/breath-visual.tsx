"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { BreathKind } from "@/lib/yoga";

export function BreathVisual({ kind, phase }: { kind: BreathKind; phase: "in" | "out" }) {
  const reduce = useReducedMotion();
  const scale = reduce ? 1 : phase === "in" ? 1.12 : 0.92;
  const className = kind === "flower" ? "lagoon-flower" : "lagoon-orb";
  return (
    <motion.div
      className={className}
      aria-hidden="true"
      animate={{ scale }}
      transition={reduce ? { duration: 0 } : { duration: 4, ease: "easeInOut" }}
    />
  );
}
