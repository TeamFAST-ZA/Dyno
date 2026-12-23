"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import DriverGarage, { Car } from "@/components/DriverGarage";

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
  const [compClass, setCompClass] = useState("4-Cyl Turbo");
  const [entryMessage, setEntryMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setUser(data.user);
        loadDriverData(data.user.id);
      }
    });
  }, []);

  async function loadDriverData(uid: string) {
    const [{ data: carRows }, { data: eventRows }, { data: entryRows }] = await Promise.all([
      supabase.from("driver_cars").select("*").eq("driver_id", uid).order("created_at", { ascending: false }),
      supabase.from("dyno_events").select("*, dyno_systems(name)").order("event_date", { ascending: true }),
      supabase
        .from("dyno_entries")
        .select("*, dyno_events(title, event_date), driver_cars(make, model)")
        .eq("driver_id", uid)
        .order("created_at", { ascending: false }),
    ]);

    if (carRows) {
      setCars(carRows);
      const firstActive = carRows.find((c) => !c.is_archived);
      if (firstActive && !selectedCarId) setSelectedCarId(firstActive.id);
    }
    if (eventRows && eventRows.length > 0) {
      setEvents(eventRows);
      if (!selectedEventId) setSelectedEventId(eventRows[0].id);
    }
    if (entryRows) setMyEntries(entryRows);
  }

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault();
    if (isSignUp) {
      const { data, error } = await supabase.auth.signUp({ email, password });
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
      if (error.code === "23505") {
        setEntryMessage("This car is already registered for this dyno event.");
      } else {
        setEntryMessage(`Error: ${error.message}`);
      }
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
          <button type="submit" className="w-full bg-sky-500 text-zinc-950 font-black uppercase text-xs py-3 rounded-lg">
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

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-6 max-w-5xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <Link href="/" className="text-xs text-zinc-400 hover:text-white">← Home</Link>
          <h1 className="text-3xl font-black uppercase">Driver Paddock</h1>
          <p className="text-xs text-zinc-400">{user.email}</p>
        </div>
        <button onClick={() => supabase.auth.signOut().then(() => setUser(null))} className="px-4 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs font-bold hover:bg-zinc-800">
          Sign Out
        </button>
      </div>

      <form onSubmit={handleEnterEvent} className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl space-y-4">
        <h2 className="text-lg font-black uppercase text-sky-400">Enter Upcoming Dyno Day</h2>
        {entryMessage && (
          <div className="p-3 rounded-xl bg-sky-500/15 border border-sky-500/40 text-sky-300 text-xs font-semibold">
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

          <select value={selectedCarId} onChange={(e) => setSelectedCarId(e.target.value)} className="bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm">
            {activeCars.length === 0 && <option value="">Add an active car below first</option>}
            {activeCars.map((car) => (
              <option key={car.id} value={car.id}>{car.make} {car.model} ({car.drivetrain})</option>
            ))}
          </select>

          <select value={compClass} onChange={(e) => setCompClass(e.target.value)} className="bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm">
            <option value="4-Cyl Turbo">4-Cyl Turbo</option>
            <option value="4-Cyl NA">4-Cyl NA</option>
            <option value="6-Cyl Turbo">6-Cyl Turbo</option>
            <option value="V8 NA / Forced">V8 NA / Forced</option>
            <option value="AWD Street">AWD Street</option>
            <option value="Diesel / TDI">Diesel / TDI</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={alreadyEntered || submitting || !selectedCarId}
          className="bg-emerald-500 hover:bg-emerald-400 disabled:bg-zinc-800 disabled:text-zinc-500 text-zinc-950 font-black uppercase text-xs px-5 py-2.5 rounded-lg transition"
        >
          {alreadyEntered ? "✓ Car Already Entered in This Event" : submitting ? "Submitting..." : "Submit Dyno Entry"}
        </button>

        {myEntries.length > 0 && (
          <div className="pt-4 border-t border-zinc-800 space-y-2">
            <p className="text-xs font-bold uppercase text-zinc-400">Your Registered Dyno Entries</p>
            {myEntries.map((ent) => (
              <div key={ent.id} className="flex justify-between items-center bg-zinc-950 border border-zinc-800 px-3.5 py-2.5 rounded-xl text-xs">
                <span>
                  <strong className="text-white">{ent.driver_cars?.make} {ent.driver_cars?.model}</strong> → {ent.dyno_events?.title} ({ent.competition_class})
                </span>
                <span className="uppercase font-black text-emerald-400">{ent.status}</span>
              </div>
            ))}
          </div>
        )}
      </form>

      <DriverGarage driverId={user.id} initialCars={cars} onCarsUpdated={setCars} />
    </div>
  );
}
