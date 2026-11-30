type Props = { className?: string; title?: string; rocket?: "mango" | "grape" | "mint" };

const hull: Record<NonNullable<Props["rocket"]>, string> = {
  mango: "#ffb703",
  grape: "#b388ff",
  mint: "#80ed99",
};

export function Zip({ className, title = "Zip the rocket", rocket = "mango" }: Props) {
  return (
    <svg className={className} viewBox="0 0 200 220" role="img" aria-label={title}>
      <path d="M70 150 L40 190 L78 176 Z" fill="#ff6b6b" stroke="#24123a" strokeWidth="6" />
      <path d="M130 150 L160 190 L122 176 Z" fill="#ff6b6b" stroke="#24123a" strokeWidth="6" />
      <path d="M100 18 C138 48 150 100 140 168 L60 168 C50 100 62 48 100 18 Z" fill={hull[rocket]} stroke="#24123a" strokeWidth="7" />
      <ellipse cx="100" cy="108" rx="28" ry="22" fill="#e0fbfc" stroke="#24123a" strokeWidth="6" />
      <circle cx="90" cy="104" r="4" fill="#24123a" />
      <circle cx="112" cy="104" r="4" fill="#24123a" />
      <path d="M92 116 Q100 124 110 116" fill="none" stroke="#24123a" strokeWidth="4" strokeLinecap="round" />
      <path d="M86 168 H114 L100 198 Z" fill="#ff9f1c" stroke="#24123a" strokeWidth="6" />
    </svg>
  );
}

export function Peb({ className, title = "Peb the planet" }: Props) {
  return (
    <svg className={className} viewBox="0 0 200 180" role="img" aria-label={title}>
      <ellipse cx="100" cy="96" rx="78" ry="28" fill="none" stroke="#24123a" strokeWidth="8" />
      <circle cx="100" cy="90" r="58" fill="#ff8fab" stroke="#24123a" strokeWidth="7" />
      <circle cx="78" cy="82" r="6" fill="#24123a" />
      <circle cx="118" cy="82" r="6" fill="#24123a" />
      <path d="M84 104 Q100 118 116 104" fill="none" stroke="#24123a" strokeWidth="5" strokeLinecap="round" />
      <circle cx="64" cy="70" r="7" fill="#ffe66d" stroke="#24123a" strokeWidth="4" />
    </svg>
  );
}

export function Nib({ className, title = "Nib the helmet snail" }: Props) {
  return (
    <svg className={className} viewBox="0 0 200 180" role="img" aria-label={title}>
      <path d="M78 120 C40 120 36 70 78 62 C92 20 150 28 148 78 C176 86 170 128 130 128 Z" fill="#90e0ef" stroke="#24123a" strokeWidth="7" />
      <circle cx="118" cy="78" r="26" fill="#caf0f8" stroke="#24123a" strokeWidth="6" />
      <circle cx="110" cy="76" r="4" fill="#24123a" />
      <circle cx="128" cy="76" r="4" fill="#24123a" />
      <path d="M112 90 Q120 96 128 90" fill="none" stroke="#24123a" strokeWidth="3" strokeLinecap="round" />
      <path d="M70 132 Q100 150 140 132" fill="none" stroke="#24123a" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}

export function Buddy({ name, className, rocket }: { name: string; className?: string; rocket?: Props["rocket"] }) {
  if (name === "peb") return <Peb className={className} />;
  if (name === "nib") return <Nib className={className} />;
  return <Zip className={className} rocket={rocket} />;
}

export function PlanetFace({ tint, glyph }: { tint: string; glyph: string }) {
  return (
    <span className="planet-face" style={{ background: tint }} aria-hidden="true">
      <span>{glyph}</span>
    </span>
  );
}
