"use client";

export default function ClassPodiumCards({
  entries,
  unit = "kW",
  torqueUnit = "Nm",
  divisionLabel,
  selectedEntryId,
  onSelectEntry,
}: {
  entries: any[];
  unit?: string;
  torqueUnit?: string;
  divisionLabel: string;
  selectedEntryId?: string | null;
  onSelectEntry: (id: string) => void;
}) {
  const topThree = entries.slice(0, 3);
  if (topThree.length === 0) return null;

  const tiers = [
    {
      rank: "1ST PLACE",
      badge: "GOLD",
      border: "border-amber-400/70",
      bg: "from-amber-500/20 via-zinc-900 to-zinc-950",
      accent: "text-amber-400",
      pill: "bg-amber-400 text-zinc-950",
    },
    {
      rank: "2ND PLACE",
      badge: "SILVER",
      border: "border-zinc-300/60",
      bg: "from-zinc-400/15 via-zinc-900 to-zinc-950",
      accent: "text-zinc-200",
      pill: "bg-zinc-200 text-zinc-950",
    },
    {
      rank: "3RD PLACE",
      badge: "BRONZE",
      border: "border-orange-500/60",
      bg: "from-orange-500/15 via-zinc-900 to-zinc-950",
      accent: "text-orange-400",
      pill: "bg-orange-400 text-zinc-950",
    },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-black uppercase tracking-widest text-zinc-400">
          Official Podium Leaders • <span className="text-white">{divisionLabel}</span>
        </h3>
        <span className="text-[11px] text-zinc-500">Select a podium card to inspect power curve</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {topThree.map((row, idx) => {
          const tier = tiers[idx];
          const isSelected = selectedEntryId === row.id;
          return (
            <button
              key={row.id}
              type="button"
              onClick={() => onSelectEntry(row.id)}
              className={`text-left rounded-2xl p-5 bg-gradient-to-br ${tier.bg} border ${tier.border} ${
                isSelected ? "ring-2 ring-red-500/70" : "hover:brightness-110"
              } transition shadow-lg flex flex-col justify-between gap-4`}
            >
              <div className="flex items-center justify-between gap-2 w-full">
                <span className={`px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider ${tier.pill}`}>
                  {tier.rank} • {tier.badge}
                </span>
                <span className="text-[11px] font-bold text-zinc-400 performance-num">
                  Run #{row.run_number}
                </span>
              </div>

              {row.driver_cars?.car_photo_url && (
                <img
                  src={row.driver_cars.car_photo_url}
                  alt={row.driver_cars?.model}
                  className="w-full h-32 object-cover rounded-xl border border-zinc-800"
                />
              )}

              <div>
                <p className="text-lg font-black uppercase tracking-tight text-white leading-snug">
                  {row.driver_cars?.make} {row.driver_cars?.model}
                </p>
                <div className="flex items-center gap-2 mt-1.5">
                  {row.drivers?.avatar_url ? (
                    <img src={row.drivers.avatar_url} alt={row.drivers?.full_name} className="w-6 h-6 rounded-full object-cover border border-zinc-700" />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-zinc-800 flex items-center justify-center text-[10px] font-black text-zinc-300">
                      {(row.drivers?.full_name || "D").charAt(0).toUpperCase()}
                    </div>
                  )}
                  <p className="text-xs font-semibold text-zinc-300">{row.drivers?.full_name}</p>
                </div>
                <p className="text-[11px] text-zinc-400 mt-1 truncate">
                  {row.competition_class}
                </p>
              </div>

              <div className="pt-3 border-t border-zinc-800/80 flex items-baseline justify-between w-full performance-num">
                <div>
                  <span className="text-[10px] uppercase font-bold text-zinc-500 block">Peak Power</span>
                  <span className={`text-2xl font-black ${tier.accent}`}>
                    {row.peak_power} <span className="text-xs font-bold">{unit}</span>
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold text-zinc-500 block">Peak Torque</span>
                  <span className="text-base font-black text-zinc-200">
                    {row.peak_torque} <span className="text-xs font-normal text-zinc-400">{torqueUnit}</span>
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
