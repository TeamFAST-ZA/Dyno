"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function OwnerControlPanel() {
  const [user, setUser] = useState<any>(null);
  const [ownerProfile, setOwnerProfile] = useState<any>(null);
  const [dynoSystems, setDynoSystems] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [activeEventId, setActiveEventId] = useState<string>("");
  const [entries, setEntries] = useState<any[]>([]);

  const [isSignUp, setIsSignUp] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [workshopName, setWorkshopName] = useState("");
  const [contactName, setContactName] = useState("");
  const [city, setCity] = useState("");
  const [defaultSystemId, setDefaultSystemId] = useState<number>(1);

  const [newEvent, setNewEvent] = useState({
    title: "",
    venue_name: "",
    event_date: "",
    dyno_system_id: 1,
    correction_factor: "SAE",
    power_unit: "kW",
  });

  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    setNewEvent((prev) => ({ ...prev, event_date: today }));

    supabase.from("dyno_systems").select("*").order("id").then(({ data }) => {
      if (data && data.length > 0) {
        setDynoSystems(data);
        setDefaultSystemId(data[0].id);
      }
    });

    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setUser(data.user);
        loadOwnerData(data.user.id);
      }
    });
  }, []);

  async function loadOwnerData(uid: string) {
    const [{ data: profile }, { data: evs }] = await Promise.all([
      supabase.from("dyno_owners").select("*").eq("id", uid).maybeSingle(),
      supabase.from("dyno_events").select("*, dyno_systems(name)").eq("owner_id", uid).order("created_at", { ascending: false }),
    ]);

    if (profile) {
      setOwnerProfile(profile);
      setNewEvent((prev) => ({
        ...prev,
        venue_name: profile.workshop_name || prev.venue_name,
        dyno_system_id: profile.default_dyno_system_id || prev.dyno_system_id,
      }));
    }

    if (evs && evs.length > 0) {
      setEvents(evs);
      setActiveEventId(evs[0].id);
      loadEntries(evs[0].id);
    }
  }

  async function loadEntries(eventId: string) {
    const { data } = await supabase
      .from("dyno_entries")
      .select("*, drivers(full_name), driver_cars(make, model, drivetrain, aspiration)")
      .eq("event_id", eventId)
      .order("created_at", { ascending: true });
    if (data) setEntries(data);
  }

  async function handleOwnerAuth(e: React.FormEvent) {
    e.preventDefault();
    if (isSignUp) {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) return alert(error.message);
      if (data.user) {
        await supabase.from("dyno_owners").insert([{
          id: data.user.id,
          workshop_name: workshopName,
          contact_name: contactName || email.split("@")[0],
          city,
          default_dyno_system_id: defaultSystemId,
        }]);
        setUser(data.user);
        loadOwnerData(data.user.id);
      }
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return alert(error.message);
      if (data.user) {
        setUser(data.user);
        loadOwnerData(data.user.id);
      }
    }
  }

  async function handleCreateEvent(e: React.FormEvent) {
    e.preventDefault();
    const { data, error } = await supabase
      .from("dyno_events")
      .insert([{ ...newEvent, owner_id: user.id, is_live: true }])
      .select("*, dyno_systems(name)")
      .single();

    if (error) return alert(error.message);
    if (data) {
      setEvents([data, ...events]);
      setActiveEventId(data.id);
      setEntries([]);
      setNewEvent((prev) => ({ ...prev, title: "" }));
    }
  }

  async function updateRunResult(entryId: string, status: string, peakPower: number, peakTorque: number) {
    const { error } = await supabase
      .from("dyno_entries")
      .update({ status, peak_power: peakPower, peak_torque: peakTorque, updated_at: new Date().toISOString() })
      .eq("id", entryId);

    if (error) alert(error.message);
    else loadEntries(activeEventId);
  }
  if (!user) {
    return (
      <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center p-6">
        <form onSubmit={handleOwnerAuth} className="w-full max-w-md bg-zinc-900 border border-zinc-800 p-6 rounded-2xl space-y-4">
          <div className="flex justify-between items-center">
            <Link href="/" className="text-xs text-zinc-400 hover:text-white">← Back Home</Link>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-400 text-[10px] font-black uppercase">Workshop & Dyno Operators</span>
          </div>
          <h1 className="text-2xl font-black uppercase">{isSignUp ? "Register Dyno Workshop" : "Dyno Owner Sign In"}</h1>
          {isSignUp && (
            <>
              <input required placeholder="Workshop Name (e.g. Stikland Performance)" value={workshopName} onChange={(e) => setWorkshopName(e.target.value)} className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm" />
              <div className="grid grid-cols-2 gap-3">
                <input required placeholder="Operator Name" value={contactName} onChange={(e) => setContactName(e.target.value)} className="bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm" />
                <input required placeholder="City / Suburb" value={city} onChange={(e) => setCity(e.target.value)} className="bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm" />
              </div>
              <select value={defaultSystemId} onChange={(e) => setDefaultSystemId(Number(e.target.value))} className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-amber-400 font-semibold">
                {dynoSystems.map((sys) => (
                  <option key={sys.id} value={sys.id}>{sys.name}</option>
                ))}
              </select>
            </>
          )}
          <input required type="email" placeholder="Workshop Email Address" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm" />
          <input required type="password" placeholder="Password (min 6 chars)" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm" />
          <button type="submit" className="w-full bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black uppercase text-xs py-3 rounded-lg transition">
            {isSignUp ? "Create Workshop Account" : "Sign In to Dyno Bay"}
          </button>
          <button type="button" onClick={() => setIsSignUp(!isSignUp)} className="w-full text-xs text-zinc-400 hover:text-white underline">
            {isSignUp ? "Already have a workshop account? Sign in" : "New dyno shop? Register your workshop"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-6 max-w-6xl mx-auto space-y-8">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <Link href="/" className="text-xs text-zinc-400 hover:text-white">← Home</Link>
          <h1 className="text-3xl font-black uppercase">{ownerProfile?.workshop_name || "Dyno Bay Control Center"}</h1>
          <p className="text-xs text-zinc-400">{ownerProfile?.city ? `${ownerProfile.city} • ` : ""}{user.email}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {activeEventId && (
            <Link href={`/live/${activeEventId}`} target="_blank" className="bg-red-600 hover:bg-red-500 text-white font-black uppercase text-xs px-4 py-2.5 rounded-xl">
              Launch Live Spectator Screen ↗
            </Link>
          )}
          <button onClick={() => supabase.auth.signOut().then(() => { setUser(null); setOwnerProfile(null); })} className="px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-bold hover:bg-zinc-800">
            Sign Out
          </button>
        </div>
      </div>

      <form onSubmit={handleCreateEvent} className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl space-y-4">
        <h2 className="text-lg font-black uppercase text-amber-400">Create New Dyno Event</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input required placeholder="Event Title (e.g. Saturday Night Dyno Shootout)" value={newEvent.title} onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })} className="bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm" />
          <input required placeholder="Workshop / Venue Name" value={newEvent.venue_name} onChange={(e) => setNewEvent({ ...newEvent, venue_name: e.target.value })} className="bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm" />
          <select value={newEvent.dyno_system_id} onChange={(e) => setNewEvent({ ...newEvent, dyno_system_id: Number(e.target.value) })} className="bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm font-semibold text-sky-400">
            {dynoSystems.map((sys) => (
              <option key={sys.id} value={sys.id}>{sys.name} — {sys.measurement_type}</option>
            ))}
          </select>
          <select value={newEvent.correction_factor} onChange={(e) => setNewEvent({ ...newEvent, correction_factor: e.target.value })} className="bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm">
            <option value="SAE">Correction: SAE</option>
            <option value="DIN">Correction: DIN</option>
            <option value="STD">Correction: STD</option>
            <option value="Uncorrected">Uncorrected</option>
          </select>
          <select value={newEvent.power_unit} onChange={(e) => setNewEvent({ ...newEvent, power_unit: e.target.value })} className="bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm">
            <option value="kW">Power Unit: kW & Nm</option>
            <option value="WHP">Power Unit: WHP & lb-ft</option>
          </select>
          <button type="submit" className="bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black uppercase text-xs rounded-lg px-4 py-2">
            + Publish Dyno Event
          </button>
        </div>
      </form>

      <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-black uppercase">Live Dyno Bay Queue</h2>
          <select value={activeEventId} onChange={(e) => { setActiveEventId(e.target.value); loadEntries(e.target.value); }} className="bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm">
            {events.length === 0 && <option value="">No events created yet</option>}
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>{ev.title} ({ev.dyno_systems?.name})</option>
            ))}
          </select>
        </div>
        <div className="space-y-3">
          {entries.length === 0 && <p className="text-xs text-zinc-500">No entries for this event yet.</p>}
          {entries.map((entry) => (
            <EntryControlRow key={entry.id} entry={entry} onSave={updateRunResult} />
          ))}
        </div>
      </div>
    </div>
  );
}

function EntryControlRow({ entry, onSave }: { entry: any; onSave: (id: string, status: string, power: number, torque: number) => void }) {
  const [status, setStatus] = useState(entry.status);
  const [power, setPower] = useState<number>(entry.peak_power || 0);
  const [torque, setTorque] = useState<number>(entry.peak_torque || 0);

  return (
    <div className="grid grid-cols-1 md:grid-cols-6 gap-3 items-center bg-zinc-950 border border-zinc-800 p-4 rounded-xl">
      <div className="md:col-span-2">
        <p className="font-bold text-sm">{entry.driver_cars?.make} {entry.driver_cars?.model}</p>
        <p className="text-xs text-zinc-400">{entry.drivers?.full_name} • <span className="text-amber-400">{entry.competition_class}</span></p>
      </div>
      <select value={status} onChange={(e) => setStatus(e.target.value)} className="bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-2 text-xs font-bold uppercase">
        <option value="registered">Registered</option>
        <option value="strapped">Strapped (On Rollers)</option>
        <option value="running">Running Pull</option>
        <option value="completed">Completed</option>
      </select>
      <input type="number" step="0.1" placeholder="Peak Power" value={power} onChange={(e) => setPower(Number(e.target.value))} className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-right font-bold text-sky-400" />
      <input type="number" step="0.1" placeholder="Peak Torque" value={torque} onChange={(e) => setTorque(Number(e.target.value))} className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-right font-bold text-amber-400" />
      <button onClick={() => onSave(entry.id, status, power, torque)} className="bg-sky-500 hover:bg-sky-400 text-zinc-950 font-black uppercase text-xs py-2.5 px-3 rounded-lg">
        Push Live
      </button>
    </div>
  );
}
