"use client";

export default function LuxuryCarBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-2 z-0 flex justify-center overflow-hidden select-none">
      <div className="w-full max-w-6xl relative">
        <div className="mx-auto w-3/4 h-56 bg-gradient-to-t from-red-600/25 via-amber-500/15 to-transparent blur-3xl" />

        <svg
          viewBox="0 0 1440 340"
          fill="none"
          className="w-full h-auto min-h-[200px] max-h-[360px] opacity-90"
          preserveAspectRatio="xMidYMax meet"
        >
          <defs>
            <linearGradient id="gtRim" x1="180" y1="140" x2="1260" y2="230" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0.25" />
              <stop offset="25%" stopColor="#ef4444" stopOpacity="1" />
              <stop offset="55%" stopColor="#ffffff" stopOpacity="1" />
              <stop offset="82%" stopColor="#f59e0b" stopOpacity="1" />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.25" />
            </linearGradient>
            <linearGradient id="gtBody" x1="720" y1="115" x2="720" y2="295" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#27272a" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#09090b" stopOpacity="0.98" />
            </linearGradient>
            <linearGradient id="floorReflect" x1="720" y1="280" x2="720" y2="335" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#07080a" stopOpacity="0" />
            </linearGradient>
          </defs>

          <ellipse cx="720" cy="292" rx="600" ry="18" fill="url(#floorReflect)" />
          <line x1="40" y1="292" x2="1400" y2="292" stroke="#52525b" strokeWidth="2" />

          <path
            d="M190 264 C196 232 230 210 300 198 C392 182 468 130 578 118 C680 108 792 112 895 140 C978 162 1060 182 1168 196 C1224 203 1254 222 1260 254 L1235 276 L210 276 Z"
            fill="url(#gtBody)"
          />

          <path
            d="M194 260 C202 230 236 210 305 198 C395 182 470 130 580 118 C682 108 794 112 896 140 C980 162 1062 182 1168 196 C1220 203 1248 220 1256 250"
            stroke="url(#gtRim)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          <path
            d="M462 182 C515 144 578 130 670 129 C752 128 824 140 886 175 C768 182 596 184 462 182 Z"
            fill="#09090b"
            stroke="#ef4444"
            strokeOpacity="0.75"
            strokeWidth="2"
          />

          <path d="M565 228 L700 220 L716 236 L575 240 Z" fill="#09090b" stroke="#f59e0b" strokeOpacity="0.65" strokeWidth="1.5" />
          <path d="M1182 214 L1242 221 L1226 230 L1174 223 Z" fill="#f59e0b" />
          <path d="M204 218 L254 212 L248 223 L202 227 Z" fill="#ef4444" />

          <circle cx="378" cy="272" r="54" fill="#07080a" stroke="#71717a" strokeWidth="3.5" />
          <circle cx="378" cy="272" r="35" fill="#09090b" stroke="#ef4444" strokeOpacity="0.85" strokeWidth="2.5" />
          <circle cx="1068" cy="272" r="54" fill="#07080a" stroke="#71717a" strokeWidth="3.5" />
          <circle cx="1068" cy="272" r="35" fill="#09090b" stroke="#f59e0b" strokeOpacity="0.85" strokeWidth="2.5" />
        </svg>
      </div>
    </div>
  );
}
