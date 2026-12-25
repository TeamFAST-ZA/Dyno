"use client";

export default function HeroTelemetryVisual() {
  return (
    <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-px bg-zinc-800/90">
      {/* Car Division Live Telemetry Card */}
      <div className="relative min-h-[225px] overflow-hidden bg-gradient-to-br from-sky-950/70 via-zinc-950 to-zinc-950 p-5 flex flex-col justify-between group">
        {/* Background Dyno Power/Torque Curve & Silhouette */}
        <svg viewBox="0 0 500 220" className="absolute inset-0 w-full h-full object-cover opacity-55 group-hover:scale-105 transition duration-700" preserveAspectRatio="none">
          <defs>
            <linearGradient id="carGlow" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#09090b" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect width="500" height="220" fill="url(#carGlow)" />
          <g stroke="#1e293b" strokeWidth="1">
            <line x1="0" y1="55" x2="500" y2="55" />
            <line x1="0" y1="110" x2="500" y2="110" />
            <line x1="0" y1="165" x2="500" y2="165" />
            <line x1="125" y1="0" x2="125" y2="220" />
            <line x1="250" y1="0" x2="250" y2="220" />
            <line x1="375" y1="0" x2="375" y2="220" />
          </g>
          {/* Live Power & Torque Trace */}
          <path d="M20 185 Q140 165 240 105 T475 28" fill="none" stroke="#38bdf8" strokeWidth="3.5" />
          <path d="M20 155 Q150 95 270 82 T475 95" fill="none" stroke="#fbbf24" strokeWidth="2.5" strokeDasharray="6 4" />
          {/* Sleek Coupe Fastback Silhouette */}
          <path d="M155 168 L175 136 L235 126 L290 96 L385 96 L442 126 L482 135 L490 162 L472 174 L165 174 Z" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
          <circle cx="222" cy="174" r="24" fill="#09090b" stroke="#38bdf8" strokeWidth="3" />
          <circle cx="425" cy="174" r="24" fill="#09090b" stroke="#38bdf8" strokeWidth="3" />
        </svg>

        <div className="relative z-10 flex justify-between items-center">
          <span className="px-2.5 py-1 rounded-md bg-sky-500/20 border border-sky-400/40 backdrop-blur-md text-[10px] font-black uppercase tracking-widest text-sky-300">
            Car Division
          </span>
          <span className="px-2.5 py-1 rounded-md bg-zinc-950/90 border border-zinc-800 text-[11px] font-black text-sky-400 telemetry-num">
            542 kW • 780 Nm
          </span>
        </div>

        <div className="relative z-10 pt-14">
          <p className="text-lg font-black uppercase tracking-tight text-white">
            Turbo • Supercharged • V8 • TDI
          </p>
          <p className="text-xs text-zinc-400">24 Dedicated Car Classes & Live RPM Curves</p>
        </div>
      </div>

      {/* Motorcycle Division Live Telemetry Card */}
      <div className="relative min-h-[225px] overflow-hidden bg-gradient-to-br from-amber-950/60 via-zinc-950 to-zinc-950 p-5 flex flex-col justify-between group">
        <svg viewBox="0 0 500 220" className="absolute inset-0 w-full h-full object-cover opacity-55 group-hover:scale-105 transition duration-700" preserveAspectRatio="none">
          <defs>
            <linearGradient id="motoGlow" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#09090b" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect width="500" height="220" fill="url(#motoGlow)" />
          <g stroke="#27272a" strokeWidth="1">
            <line x1="0" y1="55" x2="500" y2="55" />
            <line x1="0" y1="110" x2="500" y2="110" />
            <line x1="0" y1="165" x2="500" y2="165" />
            <line x1="165" y1="0" x2="165" y2="220" />
            <line x1="335" y1="0" x2="335" y2="220" />
          </g>
          {/* High-RPM Superbike Power Trace (14,500 RPM) */}
          <path d="M20 190 Q175 160 285 95 T480 22" fill="none" stroke="#fbbf24" strokeWidth="3.5" />
          <path d="M20 165 Q190 120 310 105 T480 112" fill="none" stroke="#38bdf8" strokeWidth="2.5" strokeDasharray="6 4" />
          {/* Superbike Silhouette */}
          <circle cx="235" cy="170" r="28" fill="#09090b" stroke="#fbbf24" strokeWidth="3" />
          <circle cx="415" cy="170" r="28" fill="#09090b" stroke="#fbbf24" strokeWidth="3" />
          <path d="M235 170 L300 152 L365 154 L415 170" stroke="#71717a" strokeWidth="4" />
          <path d="M215 112 L272 126 L318 106 L372 106 L418 128 L396 152 L292 156 Z" fill="#18181b" stroke="#fbbf24" strokeWidth="2" />
          <path d="M386 114 L415 170" stroke="#f59e0b" strokeWidth="4" />
        </svg>

        <div className="relative z-10 flex justify-between items-center">
          <span className="px-2.5 py-1 rounded-md bg-amber-500/20 border border-amber-400/40 backdrop-blur-md text-[10px] font-black uppercase tracking-widest text-amber-300">
            Motorcycle Division
          </span>
          <span className="px-2.5 py-1 rounded-md bg-zinc-950/90 border border-zinc-800 text-[11px] font-black text-amber-400 telemetry-num">
            158 kW @ 14,200 RPM
          </span>
        </div>

        <div className="relative z-10 pt-14">
          <p className="text-lg font-black uppercase tracking-tight text-white">
            Supersport • Superbike • Hyperbike
          </p>
          <p className="text-xs text-zinc-400">12 Dedicated Bike Classes & Wheel Power Telemetry</p>
        </div>
      </div>
    </div>
  );
}
