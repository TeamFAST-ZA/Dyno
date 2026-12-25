"use client";

export default function LuxuryCarBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-0 flex justify-center overflow-hidden select-none">
      {/* Subtle Showroom Floor Spotlight & Horizon Hairline */}
      <div className="w-full max-w-6xl relative h-64 flex flex-col justify-end items-center">
        <div className="w-3/4 h-44 rounded-full bg-gradient-to-r from-red-600/15 via-amber-500/10 to-red-600/15 blur-3xl" />
        <div className="w-full h-px bg-gradient-to-r from-transparent via-zinc-700/60 to-transparent" />
      </div>
    </div>
  );
}
