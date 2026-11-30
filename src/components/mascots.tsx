type MascotProps = { className?: string; title?: string };

export function Kite({ className, title = 'Kite, a comet companion' }: MascotProps) {
  return (
    <svg className={className} viewBox="0 0 160 120" role="img" aria-label={title}>
      <path d="M78 62 C40 70 18 84 8 98 C36 86 58 78 78 74 C98 86 124 96 152 104 C132 82 108 68 78 62 Z" fill="#ffc857" opacity="0.85" />
      <ellipse cx="78" cy="58" rx="28" ry="24" fill="#fff4d2" />
      <ellipse cx="78" cy="62" rx="22" ry="16" fill="#ffe08a" />
      <circle cx="70" cy="54" r="3.2" fill="#1c140c" />
      <circle cx="88" cy="54" r="3.2" fill="#1c140c" />
      <path d="M72 66 Q78 71 86 66" fill="none" stroke="#1c140c" strokeWidth="2" strokeLinecap="round" />
      <circle cx="96" cy="40" r="4" fill="#5eead4" />
    </svg>
  );
}

export function Mira({ className, title = 'Mira, a moon moth' }: MascotProps) {
  return (
    <svg className={className} viewBox="0 0 160 120" role="img" aria-label={title}>
      <path d="M80 58 C48 20 12 34 20 62 C28 88 58 78 80 66 Z" fill="#c4b5fd" />
      <path d="M80 58 C112 20 148 34 140 62 C132 88 102 78 80 66 Z" fill="#a78bfa" />
      <ellipse cx="80" cy="64" rx="16" ry="22" fill="#f8f4ff" />
      <circle cx="74" cy="60" r="2.4" fill="#1c140c" />
      <circle cx="86" cy="60" r="2.4" fill="#1c140c" />
      <path d="M76 70 Q80 74 84 70" fill="none" stroke="#1c140c" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M80 44 Q74 28 80 18" fill="none" stroke="#5eead4" strokeWidth="2" />
      <circle cx="80" cy="16" r="3" fill="#ffc857" />
    </svg>
  );
}

export function Bram({ className, title = 'Bram, a star tortoise' }: MascotProps) {
  return (
    <svg className={className} viewBox="0 0 160 120" role="img" aria-label={title}>
      <path d="M80 28 L108 44 L108 76 L80 92 L52 76 L52 44 Z" fill="#1f6f5b" />
      <path d="M80 40 L96 50 L96 72 L80 82 L64 72 L64 50 Z" fill="#f3efe6" />
      <circle cx="118" cy="70" r="14" fill="#d7efe4" />
      <circle cx="114" cy="68" r="2" fill="#1c140c" />
      <circle cx="123" cy="68" r="2" fill="#1c140c" />
      <path d="M46 78 Q34 86 40 96" fill="none" stroke="#1f6f5b" strokeWidth="4" strokeLinecap="round" />
      <path d="M58 90 Q52 104 64 106" fill="none" stroke="#1f6f5b" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

export function Companion({ name, className }: { name: string; className?: string }) {
  if (name === 'mira') return <Mira className={className} />;
  if (name === 'bram') return <Bram className={className} />;
  return <Kite className={className} />;
}
