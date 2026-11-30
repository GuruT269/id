'use client';

import { motion, useReducedMotion } from 'framer-motion';

export function Luma({ greeting = 'Let’s explore' }: { greeting?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className="mascot"
      animate={reduce ? undefined : { y: [0, -12, 0] }}
      transition={reduce ? undefined : { duration: 5, repeat: Infinity, ease: 'easeInOut' }}
      role="img"
      aria-label={`Luma the comet guide. ${greeting}`}
    >
      <svg viewBox="0 0 280 320" width="280" height="320">
        <ellipse cx="150" cy="290" rx="70" ry="12" fill="rgba(0,0,0,.25)" />
        <path d="M40 150c30-80 90-90 120-40" fill="none" stroke="#ffe08a" strokeWidth="8" strokeLinecap="round" opacity="0.8" />
        <circle cx="150" cy="150" r="78" fill="#ffe08a" />
        <path d="M108 132c18-28 64-28 86 2" fill="#1b1740" />
        <circle cx="128" cy="156" r="8" fill="#1b1740" />
        <circle cx="176" cy="156" r="8" fill="#1b1740" />
        <path d="M132 184c12 12 28 12 40 0" fill="none" stroke="#1b1740" strokeWidth="5" strokeLinecap="round" />
        <circle cx="92" cy="78" r="10" fill="#7c5cff" />
        <circle cx="214" cy="92" r="8" fill="#ff8f6b" />
        <rect x="118" y="214" width="22" height="36" rx="10" fill="#7c5cff" />
        <rect x="154" y="214" width="22" height="36" rx="10" fill="#ff8f6b" />
        <text x="140" y="40" textAnchor="middle" fill="#fff7d6" fontSize="16">{greeting}</text>
      </svg>
    </motion.div>
  );
}
