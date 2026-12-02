interface LogoProps {
  size?: number;
  className?: string;
}

/**
 * The mark: a hexagonal badge holding a neural "T" — the T of Terence,
 * wired like a synapse. Orbit ring, nodes and a cyan spark keep it alive.
 */
export function Logo({ size = 40, className = "" }: LogoProps) {
  return (
    <span
      className={`logo ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" role="presentation" focusable="false">
        <defs>
          <linearGradient id="logo-shell" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#3b1e6e" />
            <stop offset="0.55" stopColor="#160b2c" />
            <stop offset="1" stopColor="#07060f" />
          </linearGradient>
          <linearGradient id="logo-stroke" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#c4b5fd" />
            <stop offset="0.45" stopColor="#8b5cf6" />
            <stop offset="0.8" stopColor="#ec4899" />
            <stop offset="1" stopColor="#22d3ee" />
          </linearGradient>
          <linearGradient id="logo-glyph" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.35" stopColor="#d8b4fe" />
            <stop offset="0.72" stopColor="#a78bfa" />
            <stop offset="1" stopColor="#22d3ee" />
          </linearGradient>
          <filter id="logo-glow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="2.1" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect
          x="2"
          y="2"
          width="60"
          height="60"
          rx="18"
          fill="url(#logo-shell)"
          stroke="url(#logo-stroke)"
          strokeWidth="1.6"
        />

        <g className="logo-ring" opacity="0.7">
          <circle
            cx="32"
            cy="32"
            r="23"
            fill="none"
            stroke="url(#logo-stroke)"
            strokeWidth="0.9"
            strokeDasharray="3 7"
            strokeLinecap="round"
          />
          <circle cx="32" cy="9" r="1.9" fill="#22d3ee" />
        </g>

        <g filter="url(#logo-glow)" stroke="url(#logo-glyph)" strokeLinecap="round" fill="none">
          <path d="M17 19.5 H47" strokeWidth="5.4" />
          <path d="M32 18.5 V45" strokeWidth="5.4" />
          <path d="M32 35.5 L24.5 43.5" strokeWidth="2.6" opacity="0.85" />
          <path d="M32 35.5 L39.5 43.5" strokeWidth="2.6" opacity="0.85" />
        </g>

        <circle cx="24.5" cy="44" r="2.1" fill="#f472b6" />
        <circle cx="39.5" cy="44" r="2.1" fill="#a3e635" />
        <circle cx="47" cy="19.5" r="2.3" fill="#22d3ee" />
      </svg>
    </span>
  );
}
