"use client";

export default function HeroTelemetryVisual() {
  return (
    <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-px bg-zinc-800/80">
      {/* Car Division Panel */}
      <div className="relative min-h-[210px] overflow-hidden bg-zinc-900 group">
        <img
          src="https://pexels.com"
          alt="Performance Turbo Car"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-75 group-hover:scale-105 transition duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/45 to-zinc-950/20" />
        <div className="relative h-full p-5 flex flex-col justify-between">
          <div className="flex justify-between items-center">
            <span className="px-2.5 py-1 rounded-md bg-sky-500/20 border border-sky-400/40 backdrop-blur-md text-[10px] font-black uppercase tracking-widest text-sky-300">
              Car Division
            </span>
            <span className="px-2 py-0.5 rounded bg-zinc-950/80 border border-zinc-800 text-[10px] font-bold text-sky-400 telemetry-num">
              AWD • RWD • FWD
            </span>
          </div>
          <div className="pt-16">
            <p className="text-lg font-black uppercase tracking-tight text-white">
              Turbo • Supercharged • V8 • TDI
            </p>
            <p className="text-xs text-zinc-300">24 Dedicated Car Classes & Live RPM Curves</p>
          </div>
        </div>
      </div>

      {/* Motorcycle Division Panel */}
      <div className="relative min-h-[210px] overflow-hidden bg-zinc-900 group">
        <img
          src="https://pexels.com"
          alt="Superbike Motorcycle"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-75 group-hover:scale-105 transition duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/45 to-zinc-950/20" />
        <div className="relative h-full p-5 flex flex-col justify-between">
          <div className="flex justify-between items-center">
            <span className="px-2.5 py-1 rounded-md bg-amber-500/20 border border-amber-400/40 backdrop-blur-md text-[10px] font-black uppercase tracking-widest text-amber-300">
              Motorcycle Division
            </span>
            <span className="px-2 py-0.5 rounded bg-zinc-950/80 border border-zinc-800 text-[10px] font-bold text-amber-400 telemetry-num">
              600cc • 1000cc • Hyperbike
            </span>
          </div>
          <div className="pt-16">
            <p className="text-lg font-black uppercase tracking-tight text-white">
              Supersport • Superbike • Nitrous
            </p>
            <p className="text-xs text-zinc-300">12 Dedicated Bike Classes & Wheel Power Telemetry</p>
          </div>
        </div>
      </div>
    </div>
  );
}
