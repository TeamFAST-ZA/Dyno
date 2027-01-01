"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { CurvePoint, generateSampleCurve, parseDynoCsv } from "@/lib/dynoCsv";
import { CAR_COMPETITION_CLASSES, MOTO_COMPETITION_CLASSES } from "@/lib/dynoClasses";
import DynoFolderWatcher from "@/components/DynoFolderWatcher";
import { generateEventTimeSlots, parseCustomSlotsInput } from "@/lib/timeSlots";
import { DEFAULT_EVENT_DISCLAIMER } from "@/lib/indemnity";

export default function OwnerControlPanel() {
  const [user, setUser] = useState<any>(null);
  const [ownerProfile, setOwnerProfile] = useState<any>(null);
  const [dynoSystems, setDynoSystems] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [activeEventId, setActiveEventId] = useState<string>("");
  const [queueDateFilter, setQueueDateFilter] = useState<string>("ALL");
  const [isEditingEvent, setIsEditingEvent] = useState(false);
  const [refundingEvent, setRefundingEvent] = useState(false);
  const [editEventForm, setEditEventForm] = useState({
    title: "",
    venue_name: "",
    event_date: "",
    dyno_system_id: 1,
    correction_factor: "SAE",
    power_unit: "kW",
    car_fee: 350,
    moto_fee: 250,
    start_time: "09:00",
    end_time: "17:00",
    slot_duration_mins: 15,
    slot_mode: "auto",
    manual_slots_text: "09:00, 09:20, 09:40, 10:00, 10:30, 11:00",
    event_disclaimer: DEFAULT_EVENT_DISCLAIMER,
  });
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
    car_fee: 350,
    moto_fee: 250,
    start_time: "09:00",
    end_time: "17:00",
    slot_duration_mins: 15,
    slot_mode: "auto",
    manual_slots_text: "",
    event_disclaimer: DEFAULT_EVENT_DISCLAIMER,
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
      .select("*, drivers(full_name), driver_cars(make, model, drivetrain, aspiration), dyno_runs(id, run_number, power, torque, curve_data)")
      .eq("event_id", eventId)
      .order("created_at", { ascending: true });
    if (data) setEntries(data);
  }
  async function handleOwnerAuth(e: React.FormEvent) {
    e.preventDefault();
    if (isSignUp) {
      const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/owner` } });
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

  function startEditingEvent() {
    const current = events.find((ev) => ev.id === activeEventId);
    if (!current) return;
    setEditEventForm({
      title: current.title || "",
      venue_name: current.venue_name || "",
      event_date: current.event_date || "",
      dyno_system_id: current.dyno_system_id || 1,
      correction_factor: current.correction_factor || "SAE",
      power_unit: current.power_unit || "kW",
      car_fee: current.entry_fees?.car_fee ?? 0,
      moto_fee: current.entry_fees?.moto_fee ?? 0,
      start_time: current.start_time || "09:00",
      end_time: current.end_time || "17:00",
      slot_duration_mins: current.slot_duration_mins || 15,
      slot_mode: current.custom_slots?.length > 0 ? "manual" : "auto",
      manual_slots_text: (current.custom_slots || []).join(", "),
      event_disclaimer: current.event_disclaimer || DEFAULT_EVENT_DISCLAIMER,
    });
    setIsEditingEvent(true);
  }

  async function handleUpdateEvent(e: React.FormEvent) {
    e.preventDefault();
    if (!activeEventId) return;
    const { data, error } = await supabase
      .from("dyno_events")
      .update({ title: editEventForm.title, venue_name: editEventForm.venue_name, event_date: editEventForm.event_date, dyno_system_id: editEventForm.dyno_system_id, correction_factor: editEventForm.correction_factor, power_unit: editEventForm.power_unit, entry_fees: { car_fee: Number(editEventForm.car_fee), moto_fee: Number(editEventForm.moto_fee) }, start_time: editEventForm.start_time, end_time: editEventForm.end_time, slot_duration_mins: Number(editEventForm.slot_duration_mins), custom_slots: editEventForm.slot_mode === "manual" ? parseCustomSlotsInput(editEventForm.manual_slots_text) : null, event_disclaimer: editEventForm.event_disclaimer })
      .eq("id", activeEventId)
      .select("*, dyno_systems(name)")
      .single();

    if (error) return alert(error.message);
    if (data) {
      setEvents(events.map((ev) => (ev.id === activeEventId ? data : ev)));
      setIsEditingEvent(false);
    }
  }

  async function handleCancelAndRefundEvent() {
    if (!activeEventId) return;
    const current = events.find((ev) => ev.id === activeEventId);
    const paidEntries = entries.filter((e) => e.payment_status === "paid" && e.paystack_reference);
    const uniqueRefs = Array.from(new Set(paidEntries.map((e) => e.paystack_reference)));

    if (!confirm(`Cancel "${current?.title}" and automatically refund ${uniqueRefs.length} paid Paystack transaction(s)?`)) return;

    setRefundingEvent(true);
    let refundedRefs: string[] = [];
    let failedRefs: any[] = [];

    if (uniqueRefs.length > 0) {
      const res = await fetch("/api/paystack/refund", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ references: uniqueRefs }),
      });
      const data = await res.json();
      if (!res.ok) {
        setRefundingEvent(false);
        return alert(`Paystack Refund Error: ${data.error || "Unknown error"}`);
      }
      refundedRefs = data.refundedRefs || [];
      failedRefs = data.failedRefs || [];
    }

    if (refundedRefs.length > 0) {
      await supabase
        .from("dyno_entries")
        .update({ payment_status: "refunded", status: "cancelled" })
        .in("paystack_reference", refundedRefs);
    }

    await supabase
      .from("dyno_entries")
      .update({ status: "cancelled" })
      .eq("event_id", activeEventId)
      .neq("payment_status", "refunded");

    const { data: updatedEv } = await supabase
      .from("dyno_events")
      .update({ status: "cancelled", is_live: false })
      .eq("id", activeEventId)
      .select("*, dyno_systems(name)")
      .single();

    setRefundingEvent(false);
    if (updatedEv) {
      setEvents(events.map((ev) => (ev.id === activeEventId ? updatedEv : ev)));
    }
    loadEntries(activeEventId);

    if (failedRefs.length > 0) {
      alert(`Event cancelled. ${refundedRefs.length} refund(s) succeeded, ${failedRefs.length} failed (e.g. insufficient Paystack balance): ${failedRefs.map((f) => f.reason).join(", ")}`);
    } else {
      alert(`Event cancelled and ${refundedRefs.length} Paystack transaction(s) refunded automatically.`);
    }
  }

  async function handleDeleteEvent() {
    if (!activeEventId) return;
    if (entries.some((e) => e.payment_status === "paid")) {
      alert("This event has paid competitors and cannot be deleted. Use Cancel & Refund instead.");
      return;
    }
    const current = events.find((ev) => ev.id === activeEventId);
    if (!confirm(`Delete "${current?.title}" and all its entries/runs? This cannot be undone.`)) return;

    const { error } = await supabase.from("dyno_events").delete().eq("id", activeEventId);
    if (error) return alert(error.message);

    const remaining = events.filter((ev) => ev.id !== activeEventId);
    setEvents(remaining);
    setIsEditingEvent(false);
    if (remaining.length > 0) {
      setActiveEventId(remaining[0].id);
      loadEntries(remaining[0].id);
    } else {
      setActiveEventId("");
      setEntries([]);
    }
  }

  async function handleCreateEvent(e: React.FormEvent) {
    e.preventDefault();
    if (!ownerProfile && user) {
      const { data: createdOwner } = await supabase
        .from("dyno_owners")
        .upsert([{
          id: user.id,
          workshop_name: newEvent.venue_name || "Dyno Workshop",
          contact_name: user.email?.split("@")[0] || "Operator",
        }])
        .select()
        .single();
      if (createdOwner) setOwnerProfile(createdOwner);
    }
    const { data, error } = await supabase
      .from("dyno_events")
      .insert([{ title: newEvent.title, venue_name: newEvent.venue_name, event_date: newEvent.event_date, dyno_system_id: newEvent.dyno_system_id, correction_factor: newEvent.correction_factor, power_unit: newEvent.power_unit, entry_fees: { car_fee: Number(newEvent.car_fee), moto_fee: Number(newEvent.moto_fee) }, start_time: newEvent.start_time, end_time: newEvent.end_time, slot_duration_mins: Number(newEvent.slot_duration_mins), custom_slots: newEvent.slot_mode === "manual" ? parseCustomSlotsInput(newEvent.manual_slots_text) : null, event_disclaimer: newEvent.event_disclaimer, owner_id: user.id, is_live: true }])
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

  async function updateClass(entryId: string, competitionClass: string) {
    const { error } = await supabase
      .from("dyno_entries")
      .update({ competition_class: competitionClass, updated_at: new Date().toISOString() })
      .eq("id", entryId);
    if (error) alert(error.message);
    else loadEntries(activeEventId);
  }

  async function updateStatus(entryId: string, status: string) {
    const { error } = await supabase
      .from("dyno_entries")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", entryId);
    if (error) alert(error.message);
    else loadEntries(activeEventId);
  }

  async function logRun(entryId: string, runNumber: number, power: number, torque: number, status: string, curveData?: CurvePoint[]) {
    const finalCurve = curveData && curveData.length > 1 ? curveData : generateSampleCurve(power, torque);
    const { error: runErr } = await supabase
      .from("dyno_runs")
      .upsert([{ entry_id: entryId, run_number: runNumber, power, torque, curve_data: finalCurve }], { onConflict: "entry_id,run_number" });

    if (runErr) return alert(runErr.message);

    await supabase
      .from("dyno_entries")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", entryId);

    loadEntries(activeEventId);
  }

  async function deleteRun(runId: string) {
    const { error } = await supabase.from("dyno_runs").delete().eq("id", runId);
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
          <h1 className="text-3xl font-black uppercase">{ownerProfile?.workshop_name || "Dyno Bay Operations Console"}</h1>
          <p className="text-xs text-zinc-400">{ownerProfile?.city ? `${ownerProfile.city} • ` : ""}{user.email}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {activeEventId && (
            <Link href={`/live/${activeEventId}`} target="_blank" className="bg-red-600 hover:bg-red-500 text-white font-black uppercase text-xs px-4 py-2.5 rounded-xl">
              Open Broadcast Leaderboard ↗
            </Link>
          )}
          <button onClick={() => supabase.auth.signOut().then(() => { setUser(null); setOwnerProfile(null); })} className="px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-bold hover:bg-zinc-800">
            Sign Out
          </button>
        </div>
      </div>

      <form onSubmit={handleCreateEvent} className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl space-y-4">
        <h2 className="text-lg font-black uppercase text-amber-400">Schedule New Dyno Event</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input required placeholder="Event Title (e.g. Saturday Night Dyno Shootout)" value={newEvent.title} onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })} className="bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm" />
          <input required type="date" value={newEvent.event_date} onChange={(e) => setNewEvent({ ...newEvent, event_date: e.target.value })} className="bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm" />
          <input required placeholder="Workshop / Venue Name" value={newEvent.venue_name} onChange={(e) => setNewEvent({ ...newEvent, venue_name: e.target.value })} className="bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm" />
          <select value={newEvent.dyno_system_id} onChange={(e) => setNewEvent({ ...newEvent, dyno_system_id: Number(e.target.value) })} className="bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm font-semibold text-red-400">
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
          <input type="number" min={0} step="10" placeholder="Car Entry Fee (ZAR)" value={newEvent.car_fee} onChange={(e) => setNewEvent({ ...newEvent, car_fee: Number(e.target.value) })} className="bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm" />
          <input type="number" min={0} step="10" placeholder="Moto Entry Fee (ZAR)" value={newEvent.moto_fee} onChange={(e) => setNewEvent({ ...newEvent, moto_fee: Number(e.target.value) })} className="bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm" />
          <div className="flex items-center gap-2 bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs">
            <span className="text-zinc-400 font-bold shrink-0">Start:</span>
            <input required type="time" value={newEvent.start_time} onChange={(e) => setNewEvent({ ...newEvent, start_time: e.target.value })} className="bg-transparent text-white font-bold w-full" />
          </div>
          <div className="flex items-center gap-2 bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs">
            <span className="text-zinc-400 font-bold shrink-0">End:</span>
            <input required type="time" value={newEvent.end_time} onChange={(e) => setNewEvent({ ...newEvent, end_time: e.target.value })} className="bg-transparent text-white font-bold w-full" />
          </div>
          <select value={newEvent.slot_duration_mins} onChange={(e) => setNewEvent({ ...newEvent, slot_duration_mins: Number(e.target.value) })} className="bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm font-semibold text-emerald-400">
            <option value={10}>Slot Duration: 10 Mins</option>
            <option value={15}>Slot Duration: 15 Mins</option>
            <option value={20}>Slot Duration: 20 Mins</option>
            <option value={30}>Slot Duration: 30 Mins</option>
            <option value={45}>Slot Duration: 45 Mins</option>
            <option value={60}>Slot Duration: 60 Mins</option>
          </select>
          <div className="md:col-span-3 bg-zinc-950 border border-zinc-800 rounded-xl p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-black uppercase text-zinc-300">Dyno Run Slot Mode:</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setNewEvent({ ...newEvent, slot_mode: "auto" })}
                  className={`px-3 py-1 rounded-lg text-xs font-bold ${newEvent.slot_mode === "auto" ? "bg-emerald-500 text-zinc-950" : "bg-zinc-900 text-zinc-400"}`}
                >
                  Auto-Generate by Duration
                </button>
                <button
                  type="button"
                  onClick={() => setNewEvent({ ...newEvent, slot_mode: "manual" })}
                  className={`px-3 py-1 rounded-lg text-xs font-bold ${newEvent.slot_mode === "manual" ? "bg-amber-500 text-zinc-950" : "bg-zinc-900 text-zinc-400"}`}
                >
                  Manual Custom Slot Times
                </button>
              </div>
            </div>

            {newEvent.slot_mode === "manual" && (
              <input
                required
                placeholder="Enter custom times separated by commas (e.g. 09:00, 09:20, 09:45, 10:15, 11:00)"
                value={newEvent.manual_slots_text}
                onChange={(e) => setNewEvent({ ...newEvent, manual_slots_text: e.target.value })}
                className="w-full bg-zinc-900 border border-amber-500/40 rounded-lg px-3 py-2 text-sm text-amber-300 font-semibold"
              />
            )}

            <p className="text-xs text-zinc-400">
              Schedule Preview:{" "}
              <strong className="text-emerald-400">
                {generateEventTimeSlots(
                  newEvent.start_time,
                  newEvent.end_time,
                  newEvent.slot_duration_mins,
                  newEvent.slot_mode === "manual" ? parseCustomSlotsInput(newEvent.manual_slots_text) : null
                ).length}{" "}
                available dyno slots
              </strong>{" "}
              ({generateEventTimeSlots(
                newEvent.start_time,
                newEvent.end_time,
                newEvent.slot_duration_mins,
                newEvent.slot_mode === "manual" ? parseCustomSlotsInput(newEvent.manual_slots_text) : null
              ).slice(0, 6).join(", ")}
              {generateEventTimeSlots(
                newEvent.start_time,
                newEvent.end_time,
                newEvent.slot_duration_mins,
                newEvent.slot_mode === "manual" ? parseCustomSlotsInput(newEvent.manual_slots_text) : null
              ).length > 6 ? "..." : ""})
            </p>
          </div>
          <div className="md:col-span-3 space-y-1.5">
            <label className="block text-[10px] font-black uppercase text-amber-400">
              Event Indemnity Waiver & Platform Disclaimer (Shown to Competitors Before Entry)
            </label>
            <textarea
              required
              rows={4}
              value={newEvent.event_disclaimer}
              onChange={(e) => setNewEvent({ ...newEvent, event_disclaimer: e.target.value })}
              className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-zinc-300 leading-relaxed"
            />
          </div>
          <button type="submit" className="md:col-span-3 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black uppercase text-xs rounded-lg px-4 py-3">
            Publish Official Event (Car: R{newEvent.car_fee} • Moto: R{newEvent.moto_fee})
          </button>
        </div>
      </form>
      <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-black uppercase">Active Bay Queue & Performance Upload</h2>
          <div className="flex flex-wrap gap-2">
            <select value={queueDateFilter} onChange={(e) => { const d = e.target.value; setQueueDateFilter(d); const f = events.filter((ev) => d === "ALL" || ev.event_date === d); if (f.length > 0) { setActiveEventId(f[0].id); loadEntries(f[0].id); } }} className="bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-xs font-bold">
              <option value="ALL">All Dates</option>
              {Array.from(new Set(events.map((ev) => ev.event_date).filter(Boolean))).map((d) => (<option key={d} value={d}>{d}</option>))}
            </select>
          <select value={activeEventId} onChange={(e) => { setActiveEventId(e.target.value); setIsEditingEvent(false); loadEntries(e.target.value); }} className="bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm">
            {events.length === 0 && <option value="">No events created yet</option>}
            {events.filter((ev) => queueDateFilter === "ALL" || ev.event_date === queueDateFilter).map((ev) => (
              <option key={ev.id} value={ev.id}>{ev.event_date} — {ev.title} ({ev.dyno_systems?.name})</option>
            ))}
          </select>
            {activeEventId && (
              <>
                <button
                  type="button"
                  onClick={() => (isEditingEvent ? setIsEditingEvent(false) : startEditingEvent())}
                  className="px-3 py-2 rounded-lg bg-zinc-800 hover:bg-amber-500/20 hover:text-amber-300 text-xs font-bold transition"
                >
                  {isEditingEvent ? "Cancel Edit" : "Edit Event"}
                </button>
                {events.find((ev) => ev.id === activeEventId)?.status === "cancelled" ? (
                  <span className="px-3 py-2 rounded-lg bg-red-600/20 border border-red-500/40 text-red-400 text-xs font-black uppercase">
                    Event Cancelled
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={refundingEvent}
                    onClick={handleCancelAndRefundEvent}
                    className="px-3 py-2 rounded-lg bg-amber-500/15 hover:bg-amber-500 text-amber-300 hover:text-zinc-950 border border-amber-500/40 text-xs font-bold transition"
                  >
                    {refundingEvent ? "Refunding..." : "Cancel & Refund"}
                  </button>
                )}
                {!entries.some((e) => e.payment_status === "paid") && (
                  <button
                    type="button"
                    onClick={handleDeleteEvent}
                    className="px-3 py-2 rounded-lg bg-red-500/15 hover:bg-red-600 text-red-400 hover:text-white border border-red-500/30 text-xs font-bold transition"
                  >
                    Delete Event
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        {isEditingEvent && activeEventId && (
          <form onSubmit={handleUpdateEvent} className="bg-zinc-950 border border-amber-500/40 p-4 rounded-xl space-y-3">
            <p className="text-xs font-black uppercase text-amber-400">Edit Selected Event Details</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input required placeholder="Event Title" value={editEventForm.title} onChange={(e) => setEditEventForm({ ...editEventForm, title: e.target.value })} className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm" />
              <input required type="date" value={editEventForm.event_date} onChange={(e) => setEditEventForm({ ...editEventForm, event_date: e.target.value })} className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm" />
              <input required placeholder="Workshop / Venue Name" value={editEventForm.venue_name} onChange={(e) => setEditEventForm({ ...editEventForm, venue_name: e.target.value })} className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm" />
              <select value={editEventForm.dyno_system_id} onChange={(e) => setEditEventForm({ ...editEventForm, dyno_system_id: Number(e.target.value) })} className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-red-400 font-semibold">
                {dynoSystems.map((sys) => (
                  <option key={sys.id} value={sys.id}>{sys.name} — {sys.measurement_type}</option>
                ))}
              </select>
              <select value={editEventForm.correction_factor} onChange={(e) => setEditEventForm({ ...editEventForm, correction_factor: e.target.value })} className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm">
                <option value="SAE">Correction: SAE</option>
                <option value="DIN">Correction: DIN</option>
                <option value="STD">Correction: STD</option>
                <option value="Uncorrected">Uncorrected</option>
              </select>
              <select value={editEventForm.power_unit} onChange={(e) => setEditEventForm({ ...editEventForm, power_unit: e.target.value })} className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm">
                <option value="kW">Power Unit: kW & Nm</option>
                <option value="WHP">Power Unit: WHP & lb-ft</option>
              </select>
              <input type="number" min={0} step="10" placeholder="Car Fee (ZAR)" value={editEventForm.car_fee} onChange={(e) => setEditEventForm({ ...editEventForm, car_fee: Number(e.target.value) })} className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm" />
              <input type="number" min={0} step="10" placeholder="Moto Fee (ZAR)" value={editEventForm.moto_fee} onChange={(e) => setEditEventForm({ ...editEventForm, moto_fee: Number(e.target.value) })} className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm" />
              <div className="md:col-span-3 flex flex-wrap items-center gap-2">
                <select
                  value={editEventForm.slot_mode}
                  onChange={(e) => setEditEventForm({ ...editEventForm, slot_mode: e.target.value })}
                  className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs font-bold text-amber-400"
                >
                  <option value="auto">Slots: Auto-Generate</option>
                  <option value="manual">Slots: Manual Custom Times</option>
                </select>
                {editEventForm.slot_mode === "manual" && (
                  <input
                    placeholder="Custom slot times (e.g. 09:00, 09:20, 09:45, 10:15)"
                    value={editEventForm.manual_slots_text}
                    onChange={(e) => setEditEventForm({ ...editEventForm, manual_slots_text: e.target.value })}
                    className="flex-1 bg-zinc-900 border border-amber-500/40 rounded-lg px-3 py-2 text-xs text-amber-300"
                  />
                )}
              </div>
              <div className="md:col-span-3 space-y-1">
                <label className="block text-[10px] font-black uppercase text-amber-400">Event Indemnity & Platform Disclaimer</label>
                <textarea
                  required
                  rows={3}
                  value={editEventForm.event_disclaimer}
                  onChange={(e) => setEditEventForm({ ...editEventForm, event_disclaimer: e.target.value })}
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-zinc-300"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setIsEditingEvent(false)} className="px-4 py-2 rounded-lg bg-zinc-800 text-xs font-bold">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black uppercase text-xs">
                Save Corrections
              </button>
            </div>
          </form>
        )}
        <DynoFolderWatcher entries={entries} onAutoLogRun={logRun} />

        <div className="space-y-4">
          {entries.length === 0 && <p className="text-xs text-zinc-500">No entries for this event yet.</p>}
          {entries.map((entry) => (
            <EntryControlRow key={entry.id} entry={entry} onStatusChange={updateStatus} onClassChange={updateClass} onLogRun={logRun} onDeleteRun={deleteRun} />
          ))}
        </div>
      </div>
    </div>
  );
}

function EntryControlRow({
  entry,
  onStatusChange,
  onClassChange,
  onLogRun,
  onDeleteRun,
}: {
  entry: any;
  onStatusChange: (id: string, status: string) => void;
  onClassChange: (id: string, competitionClass: string) => void;
  onLogRun: (id: string, runNumber: number, power: number, torque: number, status: string, curveData?: CurvePoint[]) => void;
  onDeleteRun: (runId: string) => void;
}) {
  const sortedRuns = [...(entry.dyno_runs || [])].sort((a, b) => a.run_number - b.run_number);
  const nextRunNum = sortedRuns.length > 0 ? Math.max(...sortedRuns.map((r) => r.run_number)) + 1 : 1;

  const [status, setStatus] = useState(entry.status);
  const [compClass, setCompClass] = useState(entry.competition_class);
  const [runNum, setRunNum] = useState(nextRunNum);
  const [power, setPower] = useState("");
  const [torque, setTorque] = useState("");
  const [csvPoints, setCsvPoints] = useState<CurvePoint[] | undefined>(undefined);
  const [csvFileName, setCsvFileName] = useState("");

  useEffect(() => {
    setStatus(entry.status);
    setCompClass(entry.competition_class);
    setRunNum(nextRunNum);
  }, [entry.status, nextRunNum]);

  async function handleCsvFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const parsed = parseDynoCsv(text);
    if (parsed.points.length < 2) {
      alert("Could not find RPM and Power/Torque columns in that CSV.");
      return;
    }
    setCsvPoints(parsed.points);
    setCsvFileName(`${file.name} (${parsed.points.length} pts)`);
    if (parsed.peakPower > 0) setPower(String(parsed.peakPower));
    if (parsed.peakTorque > 0) setTorque(String(parsed.peakTorque));
  }

  function handleSavePull(e: React.FormEvent) {
    e.preventDefault();
    if (!power) return;
    onLogRun(entry.id, runNum, Number(power), Number(torque || 0), status, csvPoints);
    setPower("");
    setTorque("");
    setCsvPoints(undefined);
    setCsvFileName("");
  }

  return (
    <div className="bg-zinc-950 border border-zinc-800 p-4 rounded-xl space-y-3">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div>
          <p className="font-bold text-base">
            {entry.time_slot && (
              <span className="mr-2 px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-xs font-black performance-num">
                {entry.time_slot}
              </span>
            )}
            {entry.driver_cars?.make} {entry.driver_cars?.model}{" "}
            {entry.peak_power > 0 && (
              <span className="ml-2 text-xs font-black text-red-400">
                Best: {entry.peak_power} / {entry.peak_torque} (Run #{entry.run_number})
              </span>
            )}
          </p>
          <p className="text-xs text-zinc-400">
            {entry.drivers?.full_name} {entry.waiver_signed && <span className="text-emerald-400 font-bold" title={`Signed by ${entry.waiver_signer_name}`}>• Waiver Signed</span>} • <span className="text-amber-400">{entry.competition_class}</span> •{" "}
            <span className={entry.payment_status === "paid" ? "text-emerald-400 font-bold" : entry.payment_status === "pending" ? "text-red-400 font-bold" : "text-zinc-400"}>
              {entry.payment_status === "paid" ? `PAID (R${entry.entry_fee})` : entry.payment_status === "refunded" ? `REFUNDED (R${entry.entry_fee})` : entry.payment_status === "pending" ? `UNPAID (R${entry.entry_fee})` : "FREE ENTRY"}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={compClass}
            onChange={(e) => {
              setCompClass(e.target.value);
              onClassChange(entry.id, e.target.value);
            }}
            title="Reassign Competition Class"
            className="bg-zinc-900 border border-amber-500/40 rounded-lg px-3 py-2 text-xs font-bold text-amber-300 max-w-[240px]"
          >
            {![...CAR_COMPETITION_CLASSES, ...MOTO_COMPETITION_CLASSES].includes(compClass) && (
              <option value={compClass}>{compClass}</option>
            )}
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

          <select
            value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            onStatusChange(entry.id, e.target.value);
          }}
          className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs font-bold uppercase"
        >
          <option value="registered">Registered</option>
          <option value="strapped">On Dynamometer (Staged)</option>
          <option value="running">Pull In Progress</option>
          <option value="completed">Completed</option>
        </select>
        </div>
      </div>

      {sortedRuns.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {sortedRuns.map((r) => {
            const isBest = Number(r.power) === Number(entry.peak_power) && r.power > 0;
            return (
              <div
                key={r.id}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs border ${
                  isBest ? "bg-red-600/15 border-red-500/50 text-red-300 font-bold" : "bg-zinc-900 border-zinc-800 text-zinc-300"
                }`}
              >
                <span>Run #{r.run_number}: {r.power} / {r.torque} {isBest && "★"}</span>
                <button type="button" onClick={() => onDeleteRun(r.id)} className="text-zinc-500 hover:text-red-400 font-bold ml-1">×</button>
              </div>
            );
          })}
        </div>
      )}

      <form onSubmit={handleSavePull} className="grid grid-cols-1 md:grid-cols-5 gap-2 pt-1">
        <select value={runNum} onChange={(e) => setRunNum(Number(e.target.value))} className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs font-bold text-zinc-200">
          {[1, 2, 3, 4, 5].map((n) => (
            <option key={n} value={n}>Run #{n}</option>
          ))}
        </select>
        <input required type="number" step="0.1" placeholder="Power (kW / WHP)" value={power} onChange={(e) => setPower(e.target.value)} className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm font-bold text-red-400" />
        <input type="number" step="0.1" placeholder="Torque (Nm / lb-ft)" value={torque} onChange={(e) => setTorque(e.target.value)} className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm font-bold text-amber-400" />
        <label className="flex items-center justify-center bg-zinc-900 hover:bg-zinc-800 border border-dashed border-zinc-600 rounded-lg px-3 py-2 text-xs font-semibold text-zinc-300 cursor-pointer truncate">
          <input type="file" accept=".csv,.txt" onChange={handleCsvFile} className="hidden" />
          {csvFileName || "Upload Dyno CSV"}
        </label>
        <button type="submit" className="bg-red-600 hover:bg-red-500 text-zinc-950 font-black uppercase text-xs py-2 px-3 rounded-lg">
          + Push Run #{runNum}
        </button>
      </form>
    </div>
  );
}
