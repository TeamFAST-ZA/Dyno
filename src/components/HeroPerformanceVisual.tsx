"use client";

export default function HeroPerformanceVisual() {
  return (
    <div className="lg:col-span-5 bg-gradient-to-br from-zinc-900/95 via-zinc-950 to-zinc-950 border-t lg:border-t-0 lg:border-l border-zinc-800/90 p-7 md:p-9 flex flex-col justify-between gap-6">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-black uppercase tracking-widest text-zinc-400">
          Platform Specifications
        </span>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[10px] font-black uppercase text-emerald-400">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          Live Sync
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="p-4 rounded-2xl bg-zinc-950/90 border border-zinc-800/90 space-y-1">
          <span className="text-[10px] font-black uppercase tracking-wider text-red-500">Car Division</span>
          <p className="text-2xl font-black text-white telemetry-num">24 Classes</p>
          <p className="text-[11px] text-zinc-400">NA • Turbo • V8 • TDI • AWD</p>
        </div>

        <div className="p-4 rounded-2xl bg-zinc-950/90 border border-zinc-800/90 space-y-1">
          <span className="text-[10px] font-black uppercase tracking-wider text-amber-400">Moto Division</span>
          <p className="text-2xl font-black text-white telemetry-num">12 Classes</p>
          <p className="text-[11px] text-zinc-400">400cc • 600cc • 1000cc • Hyper</p>
        </div>

        <div className="p-4 rounded-2xl bg-zinc-950/90 border border-zinc-800/90 space-y-1">
          <span className="text-[10px] font-black uppercase tracking-wider text-zinc-400">Dyno Hardware</span>
          <p className="text-2xl font-black text-white telemetry-num">27 Rigs</p>
          <p className="text-[11px] text-zinc-400">Dynojet • Mainline • HyperPower</p>
        </div>

        <div className="p-4 rounded-2xl bg-zinc-950/90 border border-zinc-800/90 space-y-1">
          <span className="text-[10px] font-black uppercase tracking-wider text-zinc-400">Competitor Fleet</span>
          <p className="text-2xl font-black text-white telemetry-num">5 Vehicles</p>
          <p className="text-[11px] text-zinc-400">Auto-Class • PB Records • Archive</p>
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-gradient-to-r from-red-600/10 via-zinc-950 to-amber-500/10 border border-zinc-800/80 flex items-center justify-between text-xs">
        <span className="font-bold text-zinc-300">Correction Standards</span>
        <span className="font-black text-amber-400 telemetry-num">SAE • DIN • STD • kW / WHP</span>
      </div>
    </div>
  );
}
