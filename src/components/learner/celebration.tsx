"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Zip } from "@/components/mascots";

const bits = ["★", "●", "▲", "✦", "◆", "✸"];

export function Celebration({ muted }: { muted: boolean }) {
  const reduce = useReducedMotion();
  return (
    <div className="celebration" role="status" aria-label="You did it">
      {!reduce && bits.map((bit, index) => (
        <motion.span
          key={`${bit}-${index}`}
          className="confetti"
          initial={{ y: 40, opacity: 1, x: (index - 2.5) * 36 }}
          animate={{ y: -280 - index * 12, opacity: 0, rotate: index % 2 ? 80 : -80 }}
          transition={{ duration: 1.3, delay: index * 0.05 }}
        >
          {bit}
        </motion.span>
      ))}
      <motion.div
        initial={reduce ? false : { y: 80, scale: 0.6 }}
        animate={reduce ? undefined : { y: -160, scale: 1 }}
        transition={{ type: "spring", stiffness: 120, damping: 12 }}
      >
        <Zip className="celebrate-rocket" title={muted ? "Zip" : "Zip launches"} />
      </motion.div>
    </div>
  );
}
