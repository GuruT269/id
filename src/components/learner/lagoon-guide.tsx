"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { PoseId } from "@/lib/yoga";

const arms: Record<PoseId, { left: number; right: number }> = {
  sit: { left: 28, right: -28 },
  reach: { left: -150, right: 150 },
  open: { left: -78, right: 78 },
  rest: { left: 40, right: -40 },
};

export function LagoonGuide({ pose, seated }: { pose: PoseId; seated: boolean }) {
  const reduce = useReducedMotion();
  const poseArms = arms[pose];
  return (
    <svg className="lagoon-guide" viewBox="0 0 280 260" role="img" aria-label={seated ? "Lulo sitting on a chair" : "Lulo standing, with a chair beside them"}>
      {seated ? <rect x="78" y="176" width="124" height="18" rx="8" fill="#ffe66d" stroke="#24123a" strokeWidth="6" /> : <rect x="196" y="150" width="54" height="16" rx="6" fill="#ffe66d" stroke="#24123a" strokeWidth="5" />}
      <rect x="108" y="188" width="14" height="36" rx="4" fill="#24123a" />
      <rect x="158" y="188" width="14" height="36" rx="4" fill="#24123a" />
      <motion.line x1="140" y1="128" x2="78" y2="150" stroke="#24123a" strokeWidth="10" strokeLinecap="round" animate={{ rotate: poseArms.left }} style={{ originX: "140px", originY: "128px" }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 70, damping: 14 }} />
      <motion.line x1="140" y1="128" x2="202" y2="150" stroke="#24123a" strokeWidth="10" strokeLinecap="round" animate={{ rotate: poseArms.right }} style={{ originX: "140px", originY: "128px" }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 70, damping: 14 }} />
      <ellipse cx="140" cy="132" rx="46" ry="40" fill="#90e0ef" stroke="#24123a" strokeWidth="6" />
      <circle cx="140" cy="78" r="36" fill="#caf0f8" stroke="#24123a" strokeWidth="6" />
      <circle cx="128" cy="74" r="4" fill="#24123a" />
      <circle cx="152" cy="74" r="4" fill="#24123a" />
      <path d={pose === "rest" ? "M128 90 Q140 84 152 90" : "M128 88 Q140 98 152 88"} fill="none" stroke="#24123a" strokeWidth="4" strokeLinecap="round" />
      <circle cx="196" cy="46" r="10" fill="#ff8fab" stroke="#24123a" strokeWidth="4" />
    </svg>
  );
}
