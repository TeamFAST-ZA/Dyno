"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import DriverGarage, { Car } from "@/components/DriverGarage";
import DynoCurveChart from "@/components/DynoCurveChart";
import { generateSampleCurve } from "@/lib/dynoCsv";
import { CAR_COMPETITION_CLASSES, DYNO_COMPETITION_CLASSES, MOTO_COMPETITION_CLASSES, suggestDynoClass } from "@/lib/dynoClasses";

export default function DriverPortalPage() {
  const [user, setUser] = useState<any>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);

  const [cars, setCars] = useState<Car[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [myEntries, setMyEntries] = useState<any[]>([]);
  const [selectedEventId, setSelectedEventId] = useState("");
  const [selectedCarId, setSelectedCarId] = useState("");
  const [compClass, setCompClass] = useState<string>(DYNO_COMPETITION_CLASSES[1]);
  const [entryMessage, setEntryMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [inspectEntryId, setInspectEntryId] = useState<string | null>(null);
  const [driverProfile, setDriverProfile] = useState<any>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [historyDateFilter, setHistoryDateFilter] = useState<string>("ALL");
  const [historyEventFilter, setHistoryEventFilter] = useState<string>("ALL");

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setUser(data.user);
        loadDriverData(data.user.id);
      }
    });
  }, []);

  async function loadDriverData(uid: string) {
    const [{ data: profileRow }, { data: carRows }, { data: eventRows }, { data: entryRows }] = await Promise.all([
      supabase.from("drivers").select("*").eq("id", uid).maybeSingle(),
      supabase.from("driver_cars").select("*").eq("driver_id", uid).order("created_at", { ascending: false }),
      supabase.from("dyno_events").select("*, dyno_systems(name)").order("event_date", { ascending: false }),
      supabase
        .from("dyno_entries")
        .select("*, dyno_events(title, venue_name, event_date, power_unit, correction_factor, dyno_systems(name)), driver_cars(id, make, model, engine_code, drivetrain, aspiration), dyno_runs(run_number, power, torque, curve_data)")
        .eq("driver_id", uid)
        .order("created_at", { ascending: false }),
    ]);

    if (profileRow) setDriverProfile(profileRow);
    if (carRows) {
      setCars(carRows);
      const firstActive = carRows.find((c) => !c.is_archived);
      if (firstActive && !selectedCarId) {
        setSelectedCarId(firstActive.id);
        setCompClass(suggestDynoClass(firstActive));
      }
    }
    if (eventRows && eventRows.length > 0) {
      setEvents(eventRows);
      if (!selectedEventId) setSelectedEventId(eventRows[0].id);
    }
    if (entryRows) {
      setMyEntries(entryRows);
      const firstWithPower = entryRows.find((e) => e.peak_power > 0);
      if (firstWithPower && !inspectEntryId) setInspectEntryId(firstWithPower.id);
    }
  }

  async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setUploadingAvatar(true);

    const ext = file.name.split(".").pop() || "jpg";
    const filePath = `${user.id}-${Date.now()}.${ext}`;

    const { error: upErr } = await supabase.storage
      .from("avatars")
      .upload(filePath, file, { upsert: true });

    if (upErr) {
      setUploadingAvatar(false);
      return alert(`Upload failed: ${upErr.message}`);
    }

    const { data: pub } = supabase.storage.from("avatars").getPublicUrl(filePath);
    const avatarUrl = pub.publicUrl;

    const { error: dbErr } = await supabase
      .from("drivers")
      .upsert([{
        id: user.id,
        full_name: driverProfile?.full_name || user.email.split("@")[0],
        avatar_url: avatarUrl,
      }]);

    setUploadingAvatar(false);
    if (dbErr) return alert(dbErr.message);
    setDriverProfile((prev: any) => ({ ...prev, avatar_url: avatarUrl }));
  }

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault();
    if (isSignUp) {
      const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/driver` } });
      if (error) return alert(error.message);
      if (data.user) {
        await supabase.from("drivers").insert([{ id: data.user.id, full_name: fullName || email.split("@")[0] }]);
        setUser(data.user);
        loadDriverData(data.user.id);
      }
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return alert(error.message);
      if (data.user) {
        setUser(data.user);
        loadDriverData(data.user.id);
      }
    }
  }

  const alreadyEntered = myEntries.some(
    (entry) => entry.event_id === selectedEventId && entry.car_id === selectedCarId
  );

  async function handleEnterEvent(e: React.FormEvent) {
    e.preventDefault();
    setEntryMessage(null);
    if (!selectedEventId || !selectedCarId) {
      setEntryMessage("Please select both an event and an active car.");
      return;
    }
    if (alreadyEntered) {
      setEntryMessage("This car is already entered in the selected dyno event.");
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.from("dyno_entries").insert([
      {
        event_id: selectedEventId,
        driver_id: user.id,
        car_id: selectedCarId,
        competition_class: compClass,
        status: "registered",
      },
    ]);
    setSubmitting(false);

    if (error) {
      setEntryMessage(error.code === "23505" ? "This car is already registered for this dyno event." : `Error: ${error.message}`);
    } else {
      setEntryMessage("Entry confirmed! Your car is now on the dyno day roster.");
      loadDriverData(user.id);
    }
  }
  if (!user) {
    return (
      <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center p-6">
        <form onSubmit={handleAuth} className="w-full max-w-md bg-zinc-900 border border-zinc-800 p-6 rounded-2xl space-y-4">
          <Link href="/" className="text-xs text-zinc-400 hover:text-white">← Back Home</Link>
          <h1 className="text-2xl font-black uppercase">{isSignUp ? "Create Driver Profile" : "Driver Portal Sign In"}</h1>
          {isSignUp && (
            <input required placeholder="Driver Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm" />
          )}
          <input required type="email" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm" />
          <input required type="password" placeholder="Password (min 6 chars)" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm" />
          <button type="submit" className="w-full bg-red-600 text-zinc-950 font-black uppercase text-xs py-3 rounded-lg">
            {isSignUp ? "Register Driver" : "Sign In"}
          </button>
          <button type="button" onClick={() => setIsSignUp(!isSignUp)} className="w-full text-xs text-zinc-400 hover:text-white underline">
            {isSignUp ? "Already registered? Sign in" : "New driver? Create a garage account"}
          </button>
        </form>
      </div>
    );
  }

  const activeCars = cars.filter((c) => !c.is_archived);
  const completedEntries = myEntries.filter((e) => Number(e.peak_power) > 0);
  const totalPullsCount = myEntries.reduce((sum, e) => sum + (e.dyno_runs?.length || (e.peak_power > 0 ? 1 : 0)), 0);

  const carRecords = cars
    .map((car) => {
      const carEntries = completedEntries.filter((e) => e.car_id === car.id);
      if (carEntries.length === 0) return null;
      const bestPowerEntry = [...carEntries].sort((a, b) => Number(b.peak_power) - Number(a.peak_power))[0];
      const bestTorqueEntry = [...carEntries].sort((a, b) => Number(b.peak_torque) - Number(a.peak_torque))[0];
      return {
        car,
        bestPower: bestPowerEntry.peak_power,
        bestPowerUnit: bestPowerEntry.dyno_events?.power_unit || "kW",
        bestPowerEvent: bestPowerEntry.dyno_events?.title,
        bestDynoRig: bestPowerEntry.dyno_events?.dyno_systems?.name,
        bestTorque: bestTorqueEntry.peak_torque,
        bestTorqueUnit: (bestTorqueEntry.dyno_events?.power_unit || "kW") === "WHP" ? "lb-ft" : "Nm",
        eventsCount: carEntries.length,
      };
    })
    .filter(Boolean);

  const inspectedEntry = completedEntries.find((e) => e.id === inspectEntryId) || completedEntries[0] || null;
  const inspectedUnit = inspectedEntry?.dyno_events?.power_unit || "kW";
  const inspectedTorqueUnit = inspectedUnit === "WHP" ? "lb-ft" : "Nm";
  const inspectedCurve =
    inspectedEntry?.curve_data && inspectedEntry.curve_data.length > 1
      ? inspectedEntry.curve_data
      : inspectedEntry
      ? generateSampleCurve(Number(inspectedEntry.peak_power), Number(inspectedEntry.peak_torque))
      : [];

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-6 max-w-5xl mx-auto space-y-8">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div className="flex items-center gap-4">
          <label className="relative group cursor-pointer shrink-0">
            {driverProfile?.avatar_url ? (
              <img
                src={driverProfile.avatar_url}
                alt="Competitor Profile"
                className="w-16 h-16 rounded-2xl object-cover border-2 border-red-500/70 shadow-lg"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-zinc-900 border-2 border-dashed border-zinc-700 group-hover:border-red-500 flex flex-col items-center justify-center text-[10px] font-black uppercase text-zinc-400">
                <span>+ Photo</span>
              </div>
            )}
            <span className="absolute -bottom-1.5 -right-1.5 px-2 py-0.5 rounded-md bg-red-600 text-white text-[9px] font-black uppercase shadow">
              {uploadingAvatar ? "..." : "Edit"}
            </span>
            <input type="file" accept="image/*" onChange={handleAvatarUpload} disabled={uploadingAvatar} className="hidden" />
          </label>
          <div>
            <Link href="/" className="text-xs text-zinc-400 hover:text-white">← Home</Link>
            <h1 className="text-3xl font-black uppercase">Competitor Performance Portal</h1>
          <p className="text-xs text-zinc-400">{driverProfile?.full_name || user.email} • {myEntries.length} Event Entries • {totalPullsCount} Logged Pulls</p>
          </div>
        </div>
        <button onClick={() => supabase.auth.signOut().then(() => setUser(null))} className="px-4 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs font-bold hover:bg-zinc-800">
          Sign Out
        </button>
      </div>

      {carRecords.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-black uppercase text-amber-400">Verified Personal Records (All-Time Fleet Bests)</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {carRecords.map((rec: any) => (
              <div key={rec.car.id} className="bg-gradient-to-br from-zinc-900 to-zinc-950 border border-amber-500/30 rounded-2xl p-5 flex justify-between items-center gap-4">
                <div className="space-y-1">
                  <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-400 text-[10px] font-black uppercase">
                    ★ Personal Record ({rec.eventsCount} {rec.eventsCount === 1 ? "Event" : "Events"})
                  </span>
                  <h3 className="text-xl font-black">{rec.car.make} {rec.car.model}</h3>
                  <p className="text-xs text-zinc-400">{rec.bestPowerEvent} • {rec.bestDynoRig}</p>
                </div>
                <div className="text-right space-y-1">
                  <p className="text-2xl font-black text-red-400">{rec.bestPower} {rec.bestPowerUnit}</p>
                  <p className="text-sm font-bold text-amber-400">{rec.bestTorque} {rec.bestTorqueUnit}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <form onSubmit={handleEnterEvent} className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl space-y-4">
        <h2 className="text-lg font-black uppercase text-red-400">Event Entry Registration</h2>
        {entryMessage && (
          <div className="p-3 rounded-xl bg-red-600/15 border border-red-500/40 text-red-300 text-xs font-semibold">
            {entryMessage}
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <select value={selectedEventId} onChange={(e) => setSelectedEventId(e.target.value)} className="bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm">
            {events.length === 0 && <option value="">No events published yet</option>}
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>{ev.title} ({ev.dyno_systems?.name})</option>
            ))}
          </select>

          <select
            value={selectedCarId}
            onChange={(e) => {
              const id = e.target.value;
              setSelectedCarId(id);
              const picked = activeCars.find((c) => c.id === id);
              if (picked) setCompClass(suggestDynoClass(picked));
            }}
            className="bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm"
          >
            {activeCars.length === 0 && <option value="">Add an active car below first</option>}
            {activeCars.map((car) => (
              <option key={car.id} value={car.id}>{car.make} {car.model} ({car.drivetrain})</option>
            ))}
          </select>

          <select value={compClass} onChange={(e) => setCompClass(e.target.value)} className="bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm">
            <optgroup label="Car Classes">
              {CAR_COMPETITION_CLASSES.map((cls) => (
                <option key={cls} value={cls}>{cls}</option>
              ))}
            </optgroup>
            <optgroup label="Motorcycle Classes">
              {MOTO_COMPETITION_CLASSES.map((cls) => (
                <option key={cls} value={cls}>{cls}</option>
              ))}
            </optgroup>
          </select>
        </div>

        <button
          type="submit"
          disabled={alreadyEntered || submitting || !selectedCarId}
          className="bg-emerald-500 hover:bg-emerald-400 disabled:bg-zinc-800 disabled:text-zinc-500 text-zinc-950 font-black uppercase text-xs px-5 py-2.5 rounded-lg transition"
        >
          {alreadyEntered ? "✓ Car Already Entered in This Event" : submitting ? "Submitting..." : "Confirm Event Registration"}
        </button>
      </form>
      {myEntries.length > 0 && (
        <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl space-y-5">
          <div className="flex flex-wrap justify-between items-center gap-2">
            <h2 className="text-lg font-black uppercase">Official Run Sheet & Performance Traces</h2>
            <div className="flex flex-wrap gap-2">
              <select value={historyDateFilter} onChange={(e) => { setHistoryDateFilter(e.target.value); setHistoryEventFilter("ALL"); }} className="bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-1.5 text-xs font-bold">
                <option value="ALL">All Dates</option>
                {Array.from(new Set(myEntries.map((m) => m.dyno_events?.event_date).filter(Boolean))).map((d) => (<option key={d} value={d}>{d}</option>))}
              </select>
              <select value={historyEventFilter} onChange={(e) => setHistoryEventFilter(e.target.value)} className="bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-1.5 text-xs font-bold text-red-400">
                <option value="ALL">All Events</option>
                {Array.from(new Map(myEntries.filter((m) => historyDateFilter === "ALL" || m.dyno_events?.event_date === historyDateFilter).map((m) => [m.event_id, m.dyno_events?.title])).entries()).map(([id, title]) => (<option key={id} value={id}>{title}</option>))}
              </select>
            </div>
            <span className="text-xs text-zinc-400">Tap any completed event entry to inspect its RPM curve</span>
          </div>

          {inspectedEntry && (
            <DynoCurveChart
              points={inspectedCurve}
              powerUnit={inspectedUnit}
              torqueUnit={inspectedTorqueUnit}
              title={`${inspectedEntry.driver_cars?.make} ${inspectedEntry.driver_cars?.model} @ ${inspectedEntry.dyno_events?.title} (Best Run #${inspectedEntry.run_number})`}
            />
          )}

          <div className="space-y-3">
            {myEntries.filter((ent) => (historyDateFilter === "ALL" || ent.dyno_events?.event_date === historyDateFilter) && (historyEventFilter === "ALL" || ent.event_id === historyEventFilter)).map((ent) => {
              const runs = [...(ent.dyno_runs || [])].sort((a: any, b: any) => a.run_number - b.run_number);
              const u = ent.dyno_events?.power_unit || "kW";
              const isSelected = inspectedEntry?.id === ent.id;
              return (
                <div
                  key={ent.id}
                  onClick={() => ent.peak_power > 0 && setInspectEntryId(ent.id)}
                  className={`p-4 rounded-xl border transition ${
                    ent.peak_power > 0 ? "cursor-pointer" : ""
                  } ${isSelected ? "bg-red-600/10 border-red-500/50" : "bg-zinc-950 border-zinc-800 hover:border-zinc-700"}`}
                >
                  <div className="flex flex-wrap justify-between items-center gap-3">
                    <div>
                      <p className="font-bold text-sm">
                        {ent.driver_cars?.make} {ent.driver_cars?.model}{" "}
                        <span className="text-zinc-400 font-normal">→ {ent.dyno_events?.title}</span>
                      </p>
                      <p className="text-xs text-zinc-400">
                        {ent.dyno_events?.event_date} • {ent.dyno_events?.dyno_systems?.name} ({ent.dyno_events?.correction_factor}) •{" "}
                        <span className="text-amber-400">{ent.competition_class}</span>
                      </p>
                    </div>
                    <div className="text-right">
                      {ent.peak_power > 0 ? (
                        <>
                          <p className="font-black text-red-400 text-base">
                            {ent.peak_power} {u} / {ent.peak_torque} {u === "WHP" ? "lb-ft" : "Nm"}
                          </p>
                          <p className="text-[11px] text-zinc-400">Best on Run #{ent.run_number}</p>
                        </>
                      ) : (
                        <span className="uppercase font-black text-xs text-emerald-400">{ent.status}</span>
                      )}
                    </div>
                  </div>

                  {runs.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3 pt-2.5 border-t border-zinc-800/80">
                      {runs.map((r: any) => (
                        <span
                          key={r.run_number}
                          className={`px-2.5 py-1 rounded text-xs ${
                            r.run_number === ent.run_number
                              ? "bg-red-600/20 text-red-300 font-bold border border-red-500/40"
                              : "bg-zinc-900 text-zinc-400 border border-zinc-800"
                          }`}
                        >
                          Run #{r.run_number}: {r.power} {u} / {r.torque} {r.run_number === ent.run_number && "★"}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <DriverGarage
        driverId={user.id}
        initialCars={cars}
        onCarsUpdated={(updated) => {
          setCars(updated);
          const first = updated.find((c) => !c.is_archived);
          if (first) {
            setSelectedCarId(first.id);
            setCompClass(suggestDynoClass(first));
          }
        }}
      />
    </div>
  );
}
