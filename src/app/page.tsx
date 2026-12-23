import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center p-6 text-center space-y-8">
      <div className="space-y-3 max-w-2xl">
        <span className="px-3 py-1 rounded-full bg-sky-500/15 border border-sky-500/30 text-sky-400 text-xs font-black uppercase tracking-wider">
          Live Dyno Telemetry & Event Platform
        </span>
        <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tight">
          Dyno Day Live
        </h1>
        <p className="text-zinc-400 text-sm md:text-base">
          Manage your 5-car garage, enter upcoming dyno shootouts, select your dyno hardware rig, and stream live power & torque leaderboards to spectators.
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-4">
        <Link href="/driver" className="px-6 py-3.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-zinc-950 font-black uppercase text-xs tracking-wide transition">
          Driver Portal & Garage
        </Link>
        <Link href="/owner" className="px-6 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black uppercase text-xs tracking-wide transition">
          Dyno Owner Control
        </Link>
      </div>
    </div>
  );
}
