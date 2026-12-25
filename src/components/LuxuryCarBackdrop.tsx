"use client";

export default function LuxuryCarBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 overflow-hidden select-none">
      {/* Ambient Horizon Glow */}
      <div className="mx-auto max-w-6xl h-72 bg-gradient-to-t from-sky-500/10 via-amber-500/5 to-transparent blur-3xl" />

      {/* Wide Aerodynamic Luxury GT / Supercar Silhouette */}
      <svg
        viewBox="0 0 1440 320"
        fill="none"
        xmlns="http://w3.org"
        className="w-full h-auto max-h-[340px] opacity-35"
        preserveAspectRatio="xMidYMax slice"
      >
        <defs>
          <linearGradient id="gtRim" x1="180" y1="140" x2="1260" y2="230" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0" />
            <stop offset="25%" stopColor="#38bdf8" stopOpacity="0.65" />
            <stop offset="55%" stopColor="#e2e8f0" stopOpacity="0.85" />
            <stop offset="82%" stopColor="#fbbf24" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="gtBody" x1="720" y1="120" x2="720" y2="285" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#18181b" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#050507" stopOpacity="0.98" />
          </linearGradient>
          <linearGradient id="floorReflect" x1="720" y1="275" x2="720" y2="320" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#050507" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Ground Reflection & Dyno Roller Line */}
        <ellipse cx="720" cy="284" rx="540" ry="14" fill="url(#floorReflect)" />
        <line x1="80" y1="284" x2="1360" y2="284" stroke="#27272a" strokeWidth="1.5" />

        {/* Sleek GT Supercar Body Fill */}
        <path
          d="M210 256 C215 228 245 208 310 198 C395 184 468 134 575 124 C675 115 785 118 885 144 C965 165 1045 184 1148 196 C1202 202 1232 220 1238 248 L1215 268 L228 268 Z"
          fill="url(#gtBody)"
        />

        {/* Luminous Roofline & Shoulder Highlight */}
        <path
          d="M214 252 C222 226 252 208 315 198 C398 184 470 134 576 124 C676 115 786 118 886 144 C966 165 1046 184 1148 196 C1198 202 1226 218 1234 244"
          stroke="url(#gtRim)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Cabin Greenhouse Glass Line */}
        <path
          d="M465 182 C515 146 575 134 665 133 C745 132 815 144 875 176 C760 182 595 184 465 182 Z"
          fill="#09090b"
          stroke="#38bdf8"
          strokeOpacity="0.35"
          strokeWidth="1.5"
        />

        {/* Side Aero Vent & Headlight/Taillight Signatures */}
        <path d="M565 224 L695 216 L710 232 L575 236 Z" fill="#09090b" stroke="#38bdf8" strokeOpacity="0.3" strokeWidth="1" />
        <path d="M1165 212 L1220 218 L1205 226 L1158 220 Z" fill="#38bdf8" opacity="0.85" />
        <path d="M222 216 L268 210 L262 220 L220 224 Z" fill="#ef4444" opacity="0.85" />

        {/* Rear & Front Forged Wheel Arches */}
        <circle cx="385" cy="264" r="52" fill="#050507" stroke="#3f3f46" strokeWidth="3" />
        <circle cx="385" cy="264" r="34" fill="#09090b" stroke="#38bdf8" strokeOpacity="0.45" strokeWidth="2" />
        <circle cx="1055" cy="264" r="52" fill="#050507" stroke="#3f3f46" strokeWidth="3" />
        <circle cx="1055" cy="264" r="34" fill="#09090b" stroke="#fbbf24" strokeOpacity="0.45" strokeWidth="2" />
      </svg>
    </div>
  );
}
