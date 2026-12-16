export function AmbientBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none"
    >
      {/* Layered Pastel Mint-Sky Atmospheric Orbs */}
      <div className="ambient-orb ambient-orb-mint" />
      <div className="ambient-orb ambient-orb-sky" />
      <div className="ambient-orb ambient-orb-teal" />

      {/* Fine Architectural Grid & Topographic Contour Curves */}
      <svg
        className="absolute inset-0 w-full h-full opacity-70"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
      >
        <defs>
          <pattern
            id="fincraft-grid"
            width="64"
            height="64"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 64 0 L 0 0 0 64"
              fill="none"
              stroke="rgba(5, 150, 105, 0.045)"
              strokeWidth="1"
            />
          </pattern>
          <linearGradient id="ribbon-grad-1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(16, 185, 129, 0.14)" />
            <stop offset="50%" stopColor="rgba(14, 165, 233, 0.10)" />
            <stop offset="100%" stopColor="rgba(20, 184, 166, 0.04)" />
          </linearGradient>
          <linearGradient id="ribbon-grad-2" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(56, 189, 248, 0.12)" />
            <stop offset="100%" stopColor="rgba(16, 185, 129, 0.04)" />
          </linearGradient>
        </defs>

        <rect width="100%" height="100%" fill="url(#fincraft-grid)" />

        {/* Architectural Flowing Vault Arches */}
        <path
          d="M -120 260 C 240 120, 560 420, 980 220 C 1260 85, 1460 190, 1720 120"
          fill="none"
          stroke="url(#ribbon-grad-1)"
          strokeWidth="2"
        />
        <path
          d="M -80 310 C 280 170, 600 470, 1020 270 C 1300 135, 1500 240, 1760 170"
          fill="none"
          stroke="url(#ribbon-grad-2)"
          strokeWidth="1.5"
        />
        <circle
          cx="88%"
          cy="18%"
          r="210"
          fill="none"
          stroke="rgba(5, 150, 105, 0.06)"
          strokeWidth="1.25"
        />
        <circle
          cx="88%"
          cy="18%"
          r="150"
          fill="none"
          stroke="rgba(14, 165, 233, 0.06)"
          strokeWidth="1"
          strokeDasharray="6 8"
        />
        <circle
          cx="10%"
          cy="82%"
          r="240"
          fill="none"
          stroke="rgba(20, 184, 166, 0.055)"
          strokeWidth="1.25"
        />
      </svg>
    </div>
  );
}
