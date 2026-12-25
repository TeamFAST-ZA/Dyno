"use client";

import { Suspense, use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import DynoCurveChart from "@/components/DynoCurveChart";
import ClassPodiumCards from "@/components/ClassPodiumCards";
import { generateSampleCurve } from "@/lib/dynoCsv";

function isMotorcycle(entry: any): boolean {
  const cls = String(entry?.competition_class || "");
  const dt = String(entry?.driver_cars?.drivetrain || "");
  return cls.startsWith("Moto:") || dt.includes("(Moto)");
}

function LiveSpectatorContent({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = use(params);
  const router = useRouter();
  const [entries, setEntries] = useState<any[]>([]);
  const [eventInfo, setEventInfo] = useState<any>(null);
  const [allEvents, setAllEvents] = useState<any[]>([]);
  const [filterDate, setFilterDate] = useState<string>("ALL");
  const [vehicleCategory, setVehicleCategory] = useState<"ALL" | "CARS" | "MOTO">("ALL");
  const [selectedClass, setSelectedClass] = useState<string>("ALL");
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);

  async function fetchLiveBoard() {
    const [{ data: ev }, { data: rows }, { data: evList }] = await Promise.all([
      supabase.from("dyno_events").select("*, dyno_systems(name)").eq("id", eventId).single(),
      supabase
        .from("dyno_entries")
        .select("*, drivers(full_name, nickname, avatar_url), driver_cars(make, model, engine_code, drivetrain, aspiration, car_photo_url), dyno_runs(run_number, power, torque, curve_data)")
        .eq("event_id", eventId)
        .order("peak_power", { ascending: false }),
      supabase.from("dyno_events").select("id, title, venue_name, event_date").order("event_date", { ascending: false }),
    ]);
    if (ev) setEventInfo(ev);
    if (rows) setEntries(rows);
    if (evList) setAllEvents(evList);
  }

  useEffect(() => {
    fetchLiveBoard();
    const channel = supabase
      .channel(`live-dyno-${eventId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "dyno_entries", filter: `event_id=eq.${eventId}` }, () => fetchLiveBoard())
      .on("postgres_changes", { event: "*", schema: "public", table: "dyno_runs" }, () => fetchLiveBoard())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [eventId]);

  const availableDates = ["ALL", ...Array.from(new Set(allEvents.map((e) => e.event_date).filter(Boolean)))];
  const filteredEvents = allEvents.filter((e) => filterDate === "ALL" || e.event_date === filterDate);

  const categoryEntries = entries.filter((e) => {
    if (vehicleCategory === "CARS") return !isMotorcycle(e);
    if (vehicleCategory === "MOTO") return isMotorcycle(e);
    return true;
  });

  const classes = ["ALL", ...Array.from(new Set(categoryEntries.map((e) => e.competition_class)))];
  const filteredLeaderboard = categoryEntries.filter(
    (e) => e.peak_power > 0 && (selectedClass === "ALL" || e.competition_class === selectedClass)
  );

  const unit = eventInfo?.power_unit || "kW";
  const torqueUnit = unit === "WHP" ? "lb-ft" : "Nm";
  const onRollersNow = entries.find((e) => e.status === "strapped" || e.status === "running");
  const spotlightEntry = onRollersNow || filteredLeaderboard.find((e) => e.id === selectedEntryId) || filteredLeaderboard[0] || null;
  const spotlightCurve =
    spotlightEntry?.curve_data?.length > 1
      ? spotlightEntry.curve_data
      : spotlightEntry?.peak_power > 0
      ? generateSampleCurve(Number(spotlightEntry.peak_power), Number(spotlightEntry.peak_torque))
      : [];
  return (
    <div className="min-h-screen bg-zinc-950 text-white p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-3 border-b border-zinc-800 pb-4">
        <div>
          <Link href="/" className="text-xs text-zinc-400 hover:text-white">← All Events Lobby</Link>
          <h1 className="text-2xl md:text-4xl font-black uppercase">{eventInfo?.title || "Live Dyno Day"}</h1>
          <p className="text-xs text-zinc-400">
            {eventInfo?.venue_name} • {eventInfo?.event_date} • Hardware: <strong className="text-red-400">{eventInfo?.dyno_systems?.name}</strong> ({eventInfo?.correction_factor})
          </p>
        </div>
        <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 text-xs font-bold">
          ● LIVE PERFORMANCE FEED
        </span>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-2xl grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-[10px] font-black uppercase text-zinc-400 mb-1">Filter Events by Date</label>
          <select
            value={filterDate}
            onChange={(e) => {
              const nextDate = e.target.value;
              setFilterDate(nextDate);
              const matching = allEvents.filter((ev) => nextDate === "ALL" || ev.event_date === nextDate);
              if (matching.length > 0 && !matching.some((m) => m.id === eventId)) router.push(`/live/${matching[0].id}`);
            }}
            className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs font-bold text-zinc-200"
          >
            <option value="ALL">All Event Dates ({allEvents.length})</option>
            {availableDates.filter((d) => d !== "ALL").map((d) => (<option key={d} value={d}>{d}</option>))}
          </select>
        </div>
        <div>
          <label className="block text-[10px] font-black uppercase text-zinc-400 mb-1">Switch Dyno Event</label>
          <select value={eventId} onChange={(e) => router.push(`/live/${e.target.value}`)} className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs font-bold text-red-400">
            {filteredEvents.map((ev) => (<option key={ev.id} value={ev.id}>{ev.event_date} — {ev.title} ({ev.venue_name})</option>))}
          </select>
        </div>
      </div>

      {spotlightEntry && (
        <div className="bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-950 border border-zinc-800 rounded-2xl p-6 space-y-5">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              {onRollersNow?.id === spotlightEntry.id ? (
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600 text-xs font-black uppercase tracking-wider animate-pulse">● Active On Dynamometer</span>
              ) : (
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/20 border border-red-500/40 text-red-400 text-xs font-black uppercase">Performance Trace Analysis (Select a competitor row to inspect)</span>
              )}
              <h2 className="text-3xl font-black mt-2">{spotlightEntry.driver_cars?.make} {spotlightEntry.driver_cars?.model}</h2>
              <p className="text-zinc-300 text-sm">
                Driver: <strong className="text-white">{spotlightEntry.drivers?.full_name}</strong> • Class: <span className="text-amber-400 font-bold">{spotlightEntry.competition_class}</span>
              </p>
            </div>
            <div className="flex gap-4 text-center">
              <div className="bg-zinc-950 border border-zinc-800 px-5 py-3 rounded-xl">
                <p className="text-xs uppercase text-zinc-400 font-bold">Best Power (R{spotlightEntry.run_number})</p>
                <p className="text-3xl font-black text-red-400">{spotlightEntry.peak_power} {unit}</p>
              </div>
              <div className="bg-zinc-950 border border-zinc-800 px-5 py-3 rounded-xl">
                <p className="text-xs uppercase text-zinc-400 font-bold">Peak Torque</p>
                <p className="text-3xl font-black text-amber-400">{spotlightEntry.peak_torque} {torqueUnit}</p>
              </div>
            </div>
          </div>
          <DynoCurveChart points={spotlightCurve} powerUnit={unit} torqueUnit={torqueUnit} title={`${spotlightEntry.driver_cars?.make} ${spotlightEntry.driver_cars?.model} — Run #${spotlightEntry.run_number} Power & Torque Curve`} />
        </div>
      )}

      <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-2xl space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-black uppercase tracking-wider text-zinc-400">Leaderboard Division</span>
          <div className="flex flex-wrap gap-2">
            {[
              { id: "ALL", label: `All Vehicles (${entries.filter((e) => e.peak_power > 0).length})` },
              { id: "CARS", label: `Motor Cars (${entries.filter((e) => e.peak_power > 0 && !isMotorcycle(e)).length})` },
              { id: "MOTO", label: `Motorcycles (${entries.filter((e) => e.peak_power > 0 && isMotorcycle(e)).length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => { setVehicleCategory(tab.id as any); setSelectedClass("ALL"); }}
                className={`px-4 py-2 rounded-xl text-xs font-black uppercase transition ${
                  vehicleCategory === tab.id ? "bg-amber-500 text-zinc-950" : "bg-zinc-950 text-zinc-300 border border-zinc-800 hover:border-amber-500/40"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
        <div className="pt-2 border-t border-zinc-800 flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-black uppercase text-zinc-500 mr-1">Class:</span>
          {classes.map((cls) => (
            <button
              key={cls}
              onClick={() => setSelectedClass(cls)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-black uppercase transition ${
                selectedClass === cls ? "bg-red-600 text-zinc-950" : "bg-zinc-950 text-zinc-400 border border-zinc-800 hover:text-white"
              }`}
            >
              {cls === "ALL" ? `All ${vehicleCategory === "CARS" ? "Car" : vehicleCategory === "MOTO" ? "Motorcycle" : ""} Classes` : cls}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
        <div className="px-4 py-3 bg-zinc-950/70 border-b border-zinc-800 flex justify-between items-center">
          <h3 className="text-sm font-black uppercase text-red-400">
            {selectedClass === "ALL"
              ? `${vehicleCategory === "CARS" ? "Motor Cars" : vehicleCategory === "MOTO" ? "Motorcycles" : "Overall"} Standings`
              : `${selectedClass} Leaderboard`}
          </h3>
          <span className="text-xs font-bold text-zinc-400">{filteredLeaderboard.length} Ranked</span>
        </div>

        <table className="w-full text-left border-collapse">
          <thead className="bg-zinc-950 text-zinc-400 text-xs uppercase">
            <tr>
              <th className="p-4">Pos</th>
              <th className="p-4">Driver / Rider</th>
              <th className="p-4">Vehicle & Run History</th>
              <th className="p-4">Class</th>
              <th className="p-4 text-right">Best Power ({unit})</th>
              <th className="p-4 text-right">Torque ({torqueUnit})</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800 text-sm">
            {filteredLeaderboard.length === 0 && (
              <tr>
                <td colSpan={6} className="p-6 text-center text-zinc-500 text-xs">
                  No completed runs in this division/class yet.
                </td>
              </tr>
            )}
            {filteredLeaderboard.map((row, idx) => {
              const runs = [...(row.dyno_runs || [])].sort((a, b) => a.run_number - b.run_number);
              return (
                <tr
                  key={row.id}
                  onClick={() => setSelectedEntryId(row.id)}
                  className={`cursor-pointer transition ${spotlightEntry?.id === row.id ? "bg-red-600/10" : "hover:bg-zinc-800/40"}`}
                >
                  <td className="p-4 font-black text-lg text-amber-400">#{idx + 1}</td>
                  <td className="p-4 font-bold">
                    <div className="flex items-center gap-2.5">
                      {row.drivers?.avatar_url ? (
                        <img src={row.drivers.avatar_url} alt={row.drivers?.full_name} className="w-8 h-8 rounded-full object-cover border border-zinc-700 shrink-0" />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-xs font-black text-zinc-400 shrink-0">
                          {(row.drivers?.full_name || "D").charAt(0).toUpperCase()}
                        </div>
                      )}
                      <span>{row.drivers?.full_name}</span>
                    </div>
                  </td>
                  <td className="p-4 space-y-1">
                    <div className="flex items-center gap-3">
                      {row.driver_cars?.car_photo_url && (
                        <img src={row.driver_cars.car_photo_url} alt={row.driver_cars?.model} className="w-14 h-10 rounded-lg object-cover border border-zinc-700 shrink-0" />
                      )}
                      <div>
                        <span className="font-semibold block">{row.driver_cars?.make} {row.driver_cars?.model}</span>
                    <span className="block text-xs text-zinc-400">{row.driver_cars?.drivetrain} • {row.driver_cars?.aspiration}</span>
                      </div>
                    </div>
                    {runs.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {runs.map((r: any) => (
                          <span
                            key={r.run_number}
                            className={`px-2 py-0.5 rounded text-[11px] ${
                              r.run_number === row.run_number
                                ? "bg-red-600/20 text-red-300 font-bold border border-red-500/40"
                                : "bg-zinc-950 text-zinc-400 border border-zinc-800"
                            }`}
                          >
                            R{r.run_number}: {r.power}{unit}
                          </span>
                        ))}
                      </div>
                    )}
                  </td>
                  <td className="p-4 text-xs font-bold text-zinc-300">{row.competition_class}</td>
                  <td className="p-4 text-right font-black text-red-400 text-base">
                    {row.peak_power}
                    <span className="block text-[10px] font-normal text-zinc-400">Run #{row.run_number}</span>
                  </td>
                  <td className="p-4 text-right font-bold text-zinc-200">{row.peak_torque}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function LiveSpectatorBoard({ params }: { params: Promise<{ eventId: string }> }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-zinc-950 text-white p-6">Loading Live Dyno Board...</div>}>
      <LiveSpectatorContent params={params} />
    </Suspense>
  );
}
