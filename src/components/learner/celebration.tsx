"use client";

import { motion, useReducedMotion } from "framer-motion";

export function Celebration({ muted }: { muted: boolean }) {
  const reduce = useReducedMotion();
  return (
    <div className="celebration" role="status" aria-label={muted ? "Finished" : "Finished"}>
      {Array.from({ length: 8 }, (_, index) => (
        <motion.span
          key={index}
          className="light-mote"
          initial={reduce ? false : { opacity: 0, scale: 0.4 }}
          animate={reduce ? undefined : { opacity: [0, 1, 0], scale: 1.4, y: -40 - index * 6 }}
          transition={{ duration: 1.4, delay: index * 0.05 }}
        />
      ))}
    </div>
  );
}
