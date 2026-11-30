"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { PoseId } from "@/lib/yoga";

const lift: Record<PoseId, number> = { sit: 0, reach: -18, open: 0, rest: 8 };

export function LagoonGuide({ pose, seated }: { pose: PoseId; seated: boolean }) {
  const reduce = useReducedMotion();
  return (
    <div className="glass-guide" aria-label={seated ? "Seated guide" : "Standing guide, chair nearby"}>
      <motion.span className="glass-guide-ring" animate={reduce ? undefined : { y: lift[pose], scale: pose === "open" ? 1.08 : 1 }} transition={{ type: "spring", stiffness: 80, damping: 16 }} />
      {seated && <span className="glass-guide-seat" />}
    </div>
  );
}
