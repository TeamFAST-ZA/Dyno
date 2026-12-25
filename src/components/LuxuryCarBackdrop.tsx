"use client";

export default function LuxuryCarBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-0 flex justify-center overflow-hidden select-none">
      <div className="w-full max-w-7xl relative">
        {/* Studio Overhead Rim-Light & Floor Underglow */}
        <div className="mx-auto w-4/5 h-64 bg-gradient-to-t from-red-600/20 via-amber-500/10 to-transparent blur-3xl" />

        <svg
          viewBox="0 0 1600 400"
          fill="none"
          className="w-full h-auto min-h-[240px] max-h-[410px] opacity-95"
          preserveAspectRatio="xMidYMax meet"
        >
          <defs>
            {/* Studio Overhead Rim Lighting */}
            <linearGradient id="hyperRim" x1="160" y1="180" x2="1440" y2="250" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0" />
              <stop offset="18%" stopColor="#ef4444" stopOpacity="0.95" />
              <stop offset="48%" stopColor="#ffffff" stopOpacity="1" />
              <stop offset="76%" stopColor="#f59e0b" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
            </linearGradient>

            {/* Secondary Body Crease Highlight */}
            <linearGradient id="shoulderLine" x1="260" y1="220" x2="1360" y2="260" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0.1" />
              <stop offset="35%" stopColor="#e4e4e7" stopOpacity="0.7" />
              <stop offset="75%" stopColor="#fbbf24" stopOpacity="0.75" />
              <stop offset="100%" stopColor="#fbbf24" stopOpacity="0.1" />
            </linearGradient>

            {/* Sculpted Satin Obsidian Coachwork */}
            <linearGradient id="coachwork" x1="800" y1="120" x2="800" y2="335" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#27272a" stopOpacity="0.95" />
              <stop offset="45%" stopColor="#121318" stopOpacity="0.98" />
              <stop offset="100%" stopColor="#07080a" stopOpacity="1" />
            </linearGradient>

            {/* Tinted Panoramic Canopy */}
            <linearGradient id="canopyGlass" x1="560" y1="135" x2="980" y2="215" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#09090b" stopOpacity="0.95" />
              <stop offset="50%" stopColor="#1e1b24" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#050507" stopOpacity="0.98" />
            </linearGradient>

            {/* Showroom Floor Reflection */}
            <linearGradient id="showroomFloor" x1="800" y1="325" x2="800" y2="395" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0.32" />
              <stop offset="45%" stopColor="#f59e0b" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#07080a" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Showroom Floor & Horizon Line */}
          <ellipse cx="800" cy="340" rx="690" ry="22" fill="url(#showroomFloor)" />
          <line x1="60" y1="340" x2="1540" y2="340" stroke="#3f3f46" strokeWidth="1.5" />
          <line x1="180" y1="344" x2="1420" y2="344" stroke="#ef4444" strokeOpacity="0.35" strokeWidth="1" />

          {/* Active Aero Rear Wing & Swan-Neck Pylons */}
          <path d="M210 176 L295 186 L290 194 L198 184 Z" fill="#18181b" stroke="#ef4444" strokeWidth="1.8" />
          <path d="M242 188 L254 214 M276 191 L286 214" stroke="#71717a" strokeWidth="2.5" />

          {/* Main Sculpted Hypercar Body Silhouette */}
          <path
            d="M188 308 C186 276 196 244 224 226 C268 206 346 202 436 194 C518 156 594 126 708 122 C822 118 932 134 1036 178 C1142 194 1266 206 1358 228 C1396 238 1418 258 1422 288 L1432 308 L1392 322 L206 322 Z"
            fill="url(#coachwork)"
          />

          {/* Primary Studio Roof & Fender Rim Light */}
          <path
            d="M190 302 C188 272 200 242 228 225 C272 205 348 201 438 193 C520 155 596 126 708 122 C822 118 932 134 1036 178 C1142 194 1266 206 1358 228 C1392 236 1412 254 1418 282"
            stroke="url(#hyperRim)"
            strokeWidth="3.2"
            strokeLinecap="round"
          />

          {/* Panoramic Teardrop Cabin Glass & B-Pillar */}
          <path
            d="M482 194 C544 152 614 134 714 132 C812 130 902 146 994 188 C852 196 636 198 482 194 Z"
            fill="url(#canopyGlass)"
            stroke="url(#shoulderLine)"
            strokeWidth="1.6"
          />
          <path d="M726 133 L708 195" stroke="#27272a" strokeWidth="4" />

          {/* Sculpted Side Intake Channel & Lower Carbon Splitter */}
          <path
            d="M525 268 C610 244 745 236 885 248 L860 284 C735 282 605 284 512 288 Z"
            fill="#07080a"
            stroke="url(#shoulderLine)"
            strokeWidth="1.4"
          />
          <path d="M188 314 L1434 314 L1424 325 L196 325 Z" fill="#09090b" stroke="#52525b" strokeWidth="1" />

          {/* Signature LED Taillight Blade & Laser Headlight */}
          <path d="M196 238 L272 232 L268 240 L194 246 Z" fill="#ef4444" />
          <path d="M1324 238 L1404 252 L1392 260 L1316 246 Z" fill="#fbbf24" />
          <path d="M1344 252 L1410 264 L1404 269 L1338 257 Z" fill="#ffffff" opacity="0.9" />

          {/* Rear Forged Wheel + Carbon Ceramic Rotor + Crimson Caliper */}
          <g transform="translate(396, 312)">
            <circle r="64" fill="#050507" stroke="#3f3f46" strokeWidth="3" />
            <circle r="50" fill="#09090b" stroke="#71717a" strokeWidth="2" />
            <circle r="36" fill="#18181b" stroke="#52525b" strokeDasharray="3 3" strokeWidth="1.5" />
            <path d="M-28 -18 A 34 34 0 0 1 -10 -32" stroke="#ef4444" strokeWidth="7" strokeLinecap="round" />
            <g stroke="#a1a1aa" strokeWidth="2">
              <line x1="0" y1="-48" x2="0" y2="48" />
              <line x1="-48" y1="0" x2="48" y2="0" />
              <line x1="-34" y1="-34" x2="34" y2="34" />
              <line x1="-34" y1="34" x2="34" y2="-34" />
            </g>
            <circle r="11" fill="#09090b" stroke="#ef4444" strokeWidth="2.5" />
          </g>

          {/* Front Forged Wheel + Carbon Ceramic Rotor + Gold Caliper */}
          <g transform="translate(1196, 312)">
            <circle r="64" fill="#050507" stroke="#3f3f46" strokeWidth="3" />
            <circle r="50" fill="#09090b" stroke="#71717a" strokeWidth="2" />
            <circle r="36" fill="#18181b" stroke="#52525b" strokeDasharray="3 3" strokeWidth="1.5" />
            <path d="M12 -32 A 34 34 0 0 1 30 -16" stroke="#f59e0b" strokeWidth="7" strokeLinecap="round" />
            <g stroke="#a1a1aa" strokeWidth="2">
              <line x1="0" y1="-48" x2="0" y2="48" />
              <line x1="-48" y1="0" x2="48" y2="0" />
              <line x1="-34" y1="-34" x2="34" y2="34" />
              <line x1="-34" y1="34" x2="34" y2="-34" />
            </g>
            <circle r="11" fill="#09090b" stroke="#f59e0b" strokeWidth="2.5" />
          </g>
        </svg>
      </div>
    </div>
  );
}
