"use client";

export default function LuxuryCarBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 overflow-hidden select-none">
      {/* Ambient Crimson & Gold Horizon Glow */}
      <div className="mx-auto max-w-6xl h-80 bg-gradient-to-t from-red-600/20 via-amber-500/10 to-transparent blur-3xl" />

      {/* Wide Aerodynamic Luxury GT / Supercar Silhouette */}
      <svg
        viewBox="0 0 1440 340"
        fill="none"
        className="w-full h-auto min-h-[220px] max-h-[380px] opacity-75"
        preserveAspectRatio="xMidYMax slice"
      >
        <defs>
          <linearGradient id="gtRim" x1="180" y1="140" x2="1260" y2="230" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ef4444" stopOpacity="0.1" />
            <stop offset="25%" stopColor="#ef4444" stopOpacity="0.9" />
            <stop offset="55%" stopColor="#f8fafc" stopOpacity="0.95" />
            <stop offset="82%" stopColor="#f59e0b" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.1" />
          </linearGradient>
          <linearGradient id="gtBody" x1="720" y1="115" x2="720" y2="295" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1f2128" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#07080a" stopOpacity="0.99" />
          </linearGradient>
          <linearGradient id="floorReflect" x1="720" y1="280" x2="720" y2="335" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ef4444" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#07080a" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Ground Reflection & Dyno Roller Line */}
        <ellipse cx="720" cy="292" rx="580" ry="18" fill="url(#floorReflect)" />
        <line x1="40" y1="292" x2="1400" y2="292" stroke="#3f3f46" strokeWidth="1.5" />

        {/* Sleek GT Supercar Body Fill */}
        <path
          d="M190 264 C196 232 230 210 300 198 C392 182 468 130 578 118 C680 108 792 112 895 140 C978 162 1060 182 1168 196 C1224 203 1254 222 1260 254 L1235 276 L210 276 Z"
          fill="url(#gtBody)"
        />

        {/* Luminous Roofline & Shoulder Highlight */}
        <path
          d="M194 260 C202 230 236 210 305 198 C395 182 470 130 580 118 C682 108 794 112 896 140 C980 162 1062 182 1168 196 C1220 203 1248 220 1256 250"
          stroke="url(#gtRim)"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Cabin Greenhouse Glass Line */}
        <path
          d="M462 182 C515 144 578 130 670 129 C752 128 824 140 886 175 C768 182 596 184 462 182 Z"
          fill="#09090b"
          stroke="#ef4444"
          strokeOpacity="0.55"
          strokeWidth="1.75"
        />

        {/* Side Aero Vent & Headlight/Taillight Signatures */}
        <path d="M565 228 L700 220 L716 236 L575 240 Z" fill="#09090b" stroke="#f59e0b" strokeOpacity="0.45" strokeWidth="1.2" />
        <path d="M1182 214 L1242 221 L1226 230 L1174 223 Z" fill="#f59e0b" opacity="0.95" />
        <path d="M204 218 L254 212 L248 223 L202 227 Z" fill="#ef4444" opacity="0.95" />

        {/* Rear & Front Forged Wheel Arches */}
        <circle cx="378" cy="272" r="54" fill="#07080a" stroke="#52525b" strokeWidth="3.5" />
        <circle cx="378" cy="272" r="35" fill="#09090b" stroke="#ef4444" strokeOpacity="0.65" strokeWidth="2.2" />
        <circle cx="1068" cy="272" r="54" fill="#07080a" stroke="#52525b" strokeWidth="3.5" />
        <circle cx="1068" cy="272" r="35" fill="#09090b" stroke="#f59e0b" strokeOpacity="0.65" strokeWidth="2.2" />
      </svg>
    </div>
  );
}
