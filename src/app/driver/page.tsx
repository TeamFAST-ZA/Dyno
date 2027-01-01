"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import DriverGarage, { Car } from "@/components/DriverGarage";
import DynoCurveChart from "@/components/DynoCurveChart";
import { generateSampleCurve } from "@/lib/dynoCsv";
import { CAR_COMPETITION_CLASSES, MOTO_COMPETITION_CLASSES, suggestDynoClass } from "@/lib/dynoClasses";
import { getVehicleEntryFee } from "@/lib/eventPricing";
import { generateEventTimeSlots } from "@/lib/timeSlots";
import { DEFAULT_EVENT_DISCLAIMER } from "@/lib/indemnity";

function DriverPortalContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [user, setUser] = useState<any>(null);
  const [driverProfile, setDriverProfile] = useState<any>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);

  const [cars, setCars] = useState<Car[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [myEntries, setMyEntries] = useState<any[]>([]);
  const [selectedEventId, setSelectedEventId] = useState("");
  const [selectedCarIds, setSelectedCarIds] = useState<string[]>([]);
  const [carClasses, setCarClasses] = useState<Record<string, string>>({});
  const [carSlots, setCarSlots] = useState<Record<string, string>>({});
  const [takenSlots, setTakenSlots] = useState<string[]>([]);
  const [waiverAccepted, setWaiverAccepted] = useState<boolean>(false);
  const [waiverSignature, setWaiverSignature] = useState<string>("");
  const [entryMessage, setEntryMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [inspectEntryId, setInspectEntryId] = useState<string | null>(null);
  const [historyDateFilter, setHistoryDateFilter] = useState<string>("ALL");
  const [historyEventFilter, setHistoryEventFilter] = useState<string>("ALL");

  async function loadTakenSlots(evId: string) {
    if (!evId) return;
    const { data } = await supabase
      .from("dyno_entries")
      .select("time_slot")
      .eq("event_id", evId)
      .in("payment_status", ["paid", "free"])
      .not("time_slot", "is", null);
    setTakenSlots((data || []).map((r: any) => r.time_slot).filter(Boolean));
  }

  useEffect(() => {
    if (selectedEventId) loadTakenSlots(selectedEventId);
  }, [selectedEventId]);

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      if (data.user) {
        setUser(data.user);
        const ref = searchParams.get("reference") || searchParams.get("trxref");
        if (ref) {
          await verifyPaystackPayment(ref, data.user.id);
        } else {
          loadDriverData(data.user.id);
        }
      }
    });
  }, []);

  async function verifyPaystackPayment(reference: string, uid: string) {
    setEntryMessage("Verifying Paystack payment...");
    try {
      const res = await fetch(`/api/paystack/verify?reference=${encodeURIComponent(reference)}`);
      const result = await res.json();
      if (result.verified) {
        await supabase
          .from("dyno_entries")
          .update({ payment_status: "paid" })
          .eq("paystack_reference", reference);
        setEntryMessage(`Payment confirmed (R${result.amountZar})! All selected vehicles are officially entered.`);
      } else {
        setEntryMessage("Payment was not completed. Your entries remain pending until paid.");
      }
    } catch {
      setEntryMessage("Could not verify Paystack reference automatically.");
    }
    router.replace("/driver");
    loadDriverData(uid);
  }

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
      const classMap: Record<string, string> = {};
      carRows.forEach((c) => { classMap[c.id] = suggestDynoClass(c); });
      setCarClasses((prev) => ({ ...classMap, ...prev }));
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
    const { error: upErr } = await supabase.storage.from("avatars").upload(filePath, file, { upsert: true });
    if (upErr) {
      setUploadingAvatar(false);
      return alert(`Upload failed: ${upErr.message}`);
    }
    const { data: pub } = supabase.storage.from("avatars").getPublicUrl(filePath);
    const avatarUrl = pub.publicUrl;
    await supabase.from("drivers").upsert([{ id: user.id, full_name: driverProfile?.full_name || user.email.split("@")[0], avatar_url: avatarUrl }]);
    setUploadingAvatar(false);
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

  function toggleCarSelection(carId: string) {
    setSelectedCarIds((prev) => (prev.includes(carId) ? prev.filter((id) => id !== carId) : [...prev, carId]));
  }

  const currentEvent = events.find((ev) => ev.id === selectedEventId);
  const activeCars = cars.filter((c) => !c.is_archived);
  const alreadyEnteredIds = new Set(myEntries.filter((m) => m.event_id === selectedEventId).map((m) => m.car_id));
  const eligibleSelectedCars = activeCars.filter((c) => selectedCarIds.includes(c.id) && !alreadyEnteredIds.has(c.id));

  const totalZar = eligibleSelectedCars.reduce((sum, car) => {
    const cls = carClasses[car.id] || suggestDynoClass(car);
    return sum + getVehicleEntryFee(car, cls, currentEvent?.entry_fees);
  }, 0);

  async function handleMultiVehicleCheckout(e: React.FormEvent) {
    e.preventDefault();
    setEntryMessage(null);
    if (!selectedEventId || eligibleSelectedCars.length === 0) {
      setEntryMessage("Select at least one eligible vehicle to register.");
      return;
    }
    if (!waiverAccepted || waiverSignature.trim().length < 2) {
      setEntryMessage("You must read the Event Indemnity & Platform Disclaimer, tick the agreement box, and type your full name as a digital signature.");
      return;
    }

    const eventSlots = generateEventTimeSlots(currentEvent?.start_time, currentEvent?.end_time, currentEvent?.slot_duration_mins, currentEvent?.custom_slots);
    if (eventSlots.length > 0) {
      const chosenSlots = eligibleSelectedCars.map((c) => carSlots[c.id] || "");
      if (chosenSlots.some((s) => !s)) {
        setEntryMessage("Please select a dyno run time slot for each checked vehicle.");
        return;
      }
      if (new Set(chosenSlots).size !== chosenSlots.length) {
        setEntryMessage("Each vehicle in your registration must have a different dyno time slot.");
        return;
      }
      if (chosenSlots.some((s) => takenSlots.includes(s))) {
        setEntryMessage("One of your selected time slots was just booked. Please pick another open slot.");
        loadTakenSlots(selectedEventId);
        return;
      }
    }

    setSubmitting(true);
    const reference = `DP-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    const isPaidEvent = totalZar > 0;

    const rowsToInsert = eligibleSelectedCars.map((car) => {
      const cls = carClasses[car.id] || suggestDynoClass(car);
      const fee = getVehicleEntryFee(car, cls, currentEvent?.entry_fees);
      return {
        event_id: selectedEventId,
        driver_id: user.id,
        car_id: car.id,
        competition_class: cls,
        time_slot: carSlots[car.id] || null,
        waiver_signed: true,
        waiver_signer_name: waiverSignature.trim(),
        waiver_signed_at: new Date().toISOString(),
        status: "registered",
        entry_fee: fee,
        payment_status: isPaidEvent ? "pending" : "free",
        paystack_reference: isPaidEvent ? reference : null,
      };
    });

    const { data: insertedRows, error } = await supabase.from("dyno_entries").insert(rowsToInsert).select("id");
    if (error) {
      setSubmitting(false);
      setEntryMessage(error.code === "23505" ? "That vehicle or time slot is already booked. Please choose another open slot." : error.message);
      return;
    }

    if (!isPaidEvent) {
      setSubmitting(false);
      setSelectedCarIds([]);
      setEntryMessage(`Confirmed! ${eligibleSelectedCars.length} vehicle(s) registered for free.`);
      loadDriverData(user.id);
      return;
    }

    const res = await fetch("/api/paystack/initialize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: user.email,
        amountZar: totalZar,
        reference,
        callbackUrl: `${window.location.origin}/driver`,
        metadata: {
          driver_id: user.id,
          event_id: selectedEventId,
          vehicle_count: eligibleSelectedCars.length,
          entry_ids: (insertedRows || []).map((r) => r.id),
        },
      }),
    });

    const payData = await res.json();
    setSubmitting(false);

    if (!res.ok || !payData.authorization_url) {
      setEntryMessage(`Paystack Error: ${payData.error || "Unable to start checkout."}`);
      loadDriverData(user.id);
      return;
    }

    window.location.href = payData.authorization_url;
  }
  if (!user) {
    return (
      <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center p-6">
        <form onSubmit={handleAuth} className="w-full max-w-md bg-zinc-900 border border-zinc-800 p-6 rounded-2xl space-y-4">
          <Link href="/" className="text-xs text-zinc-400 hover:text-white">← Back Home</Link>
          <h1 className="text-2xl font-black uppercase">{isSignUp ? "Create Competitor Profile" : "Competitor Sign In"}</h1>
          {isSignUp && <input required placeholder="Competitor Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm" />}
          <input required type="email" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm" />
          <input required type="password" placeholder="Password (min 6 chars)" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm" />
          <button type="submit" className="w-full bg-red-600 text-white font-black uppercase text-xs py-3 rounded-lg">{isSignUp ? "Register Competitor" : "Sign In"}</button>
          <button type="button" onClick={() => setIsSignUp(!isSignUp)} className="w-full text-xs text-zinc-400 hover:text-white underline">{isSignUp ? "Already registered? Sign in" : "New competitor? Create an account"}</button>
        </form>
      </div>
    );
  }

  const completedEntries = myEntries.filter((e) => Number(e.peak_power) > 0);
  const totalPullsCount = myEntries.reduce((sum, e) => sum + (e.dyno_runs?.length || (e.peak_power > 0 ? 1 : 0)), 0);
  const inspectedEntry = completedEntries.find((e) => e.id === inspectEntryId) || completedEntries[0] || null;
  const inspectedUnit = inspectedEntry?.dyno_events?.power_unit || "kW";
  const inspectedTorqueUnit = inspectedUnit === "WHP" ? "lb-ft" : "Nm";
  const inspectedCurve = inspectedEntry?.curve_data?.length > 1 ? inspectedEntry.curve_data : inspectedEntry ? generateSampleCurve(Number(inspectedEntry.peak_power), Number(inspectedEntry.peak_torque)) : [];

  return (
    <div className="min-h-screen text-white p-6 max-w-5xl mx-auto space-y-8">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div className="flex items-center gap-4">
          <label className="relative group cursor-pointer shrink-0">
            {driverProfile?.avatar_url ? (
              <img src={driverProfile.avatar_url} alt="Profile" className="w-16 h-16 rounded-2xl object-cover border-2 border-red-500/70" />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-zinc-900 border-2 border-dashed border-zinc-700 flex items-center justify-center text-[10px] font-black uppercase text-zinc-400">+ Photo</div>
            )}
            <span className="absolute -bottom-1.5 -right-1.5 px-2 py-0.5 rounded-md bg-red-600 text-white text-[9px] font-black uppercase">{uploadingAvatar ? "..." : "Edit"}</span>
            <input type="file" accept="image/*" onChange={handleAvatarUpload} disabled={uploadingAvatar} className="hidden" />
          </label>
          <div>
            <h1 className="text-3xl font-black uppercase">Competitor Performance Portal</h1>
            <p className="text-xs text-zinc-400">{driverProfile?.full_name || user.email} • {myEntries.length} Entries • {totalPullsCount} Pulls</p>
          </div>
        </div>
        <button onClick={() => supabase.auth.signOut().then(() => setUser(null))} className="px-4 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-xs font-bold hover:bg-zinc-800">Sign Out</button>
      </div>

      <form onSubmit={handleMultiVehicleCheckout} className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl space-y-5">
        <div className="flex flex-wrap justify-between items-center gap-2">
          <div>
            <h2 className="text-lg font-black uppercase text-red-400">Event Entry Registration (Single or Multi-Vehicle)</h2>
            <p className="text-xs text-zinc-400">Select one or more vehicles from your fleet to calculate combined entry fees in a single checkout</p>
          </div>
          {currentEvent && (
            <span className="px-3 py-1 rounded-lg bg-zinc-950 border border-zinc-800 text-xs font-bold text-amber-400">
              Event Rates: Car R{currentEvent.entry_fees?.car_fee || 0} • Moto R{currentEvent.entry_fees?.moto_fee || 0}
            </span>
          )}
        </div>

        {entryMessage && <div className="p-3 rounded-xl bg-red-600/15 border border-red-500/40 text-red-300 text-xs font-semibold">{entryMessage}</div>}

        <div>
          <label className="block text-[10px] font-black uppercase text-zinc-400 mb-1">1. Select Official Event</label>
          <select value={selectedEventId} onChange={(e) => { setSelectedEventId(e.target.value); setSelectedCarIds([]); }} className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2.5 text-sm font-semibold">
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.event_date} — {ev.title} ({ev.dyno_systems?.name}) • Car: R{ev.entry_fees?.car_fee || 0} / Moto: R{ev.entry_fees?.moto_fee || 0}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2.5">
          <label className="block text-[10px] font-black uppercase text-zinc-400">2. Select Vehicles & Verify Classes</label>
          {activeCars.length === 0 && <p className="text-xs text-zinc-500 italic">Add a vehicle to your fleet below first.</p>}
          {activeCars.map((car) => {
            const isEntered = alreadyEnteredIds.has(car.id);
            const checked = selectedCarIds.includes(car.id);
            const cls = carClasses[car.id] || suggestDynoClass(car);
            const fee = getVehicleEntryFee(car, cls, currentEvent?.entry_fees);
            return (
              <div key={car.id} className={`p-3.5 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${checked ? "bg-red-600/10 border-red-500/50" : "bg-zinc-950 border-zinc-800"}`}>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" disabled={isEntered} checked={checked} onChange={() => toggleCarSelection(car.id)} className="w-4 h-4 accent-red-600" />
                  <div>
                    <p className="font-bold text-sm">{car.make} {car.model} {isEntered && <span className="text-emerald-400 text-xs">(Already Registered)</span>}</p>
                    <p className="text-xs text-zinc-400">{car.drivetrain} • {car.aspiration}</p>
                  </div>
                </label>

                <div className="flex items-center gap-3">
                  <select
                    disabled={isEntered}
                    value={cls}
                    onChange={(e) => setCarClasses({ ...carClasses, [car.id]: e.target.value })}
                    className="bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs font-semibold max-w-[220px]"
                  >
                    <optgroup label="Car Classes">
                      {CAR_COMPETITION_CLASSES.map((c) => (<option key={c} value={c}>{c}</option>))}
                    </optgroup>
                    <optgroup label="Motorcycle Classes">
                      {MOTO_COMPETITION_CLASSES.map((c) => (<option key={c} value={c}>{c}</option>))}
                    </optgroup>
                  </select>
                  <select
                    disabled={isEntered}
                    value={carSlots[car.id] || ""}
                    onChange={(e) => setCarSlots({ ...carSlots, [car.id]: e.target.value })}
                    className="bg-zinc-900 border border-emerald-500/40 rounded-lg px-2.5 py-1.5 text-xs font-bold text-emerald-400"
                  >
                    <option value="">Select Run Slot...</option>
                    {generateEventTimeSlots(currentEvent?.start_time, currentEvent?.end_time, currentEvent?.slot_duration_mins, currentEvent?.custom_slots).map((slot) => {
                      const isTakenByOther = takenSlots.includes(slot);
                      const isTakenInCart = Object.entries(carSlots).some(
                        ([otherId, otherSlot]) => otherId !== car.id && selectedCarIds.includes(otherId) && otherSlot === slot
                      );
                      const disabled = isTakenByOther || isTakenInCart;
                      return (
                        <option key={slot} value={slot} disabled={disabled}>
                          {slot} {isTakenByOther ? "(Booked)" : isTakenInCart ? "(Selected)" : "(Open)"}
                        </option>
                      );
                    })}
                  </select>
                  <span className="font-black text-sm text-amber-400 min-w-[60px] text-right">R{fee}</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-zinc-950 border border-amber-500/30 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-wider text-amber-400">
              3. Mandatory Event Indemnity & Platform Disclaimer
            </span>
            <span className="text-[10px] font-bold uppercase text-zinc-500">Digital Waiver Required</span>
          </div>

          <div className="max-h-36 overflow-y-auto p-3 rounded-lg bg-zinc-900/90 border border-zinc-800 text-xs text-zinc-300 whitespace-pre-line leading-relaxed">
            {currentEvent?.event_disclaimer || DEFAULT_EVENT_DISCLAIMER}
          </div>

          <label className="flex items-start gap-2.5 cursor-pointer text-xs text-zinc-200">
            <input
              type="checkbox"
              checked={waiverAccepted}
              onChange={(e) => setWaiverAccepted(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-red-600 shrink-0"
            />
            <span>
              I have read and agree to the <strong>Event Terms & Indemnity Waiver</strong>. I accept full responsibility for any mechanical damage, loss, or injury, and acknowledge that <strong>DynoPro Live</strong> is solely an online entry & timing platform and has no involvement in or liability for this event.
            </span>
          </label>

          <input
            required
            placeholder="Type your Full Legal Name as Digital Signature *"
            value={waiverSignature}
            onChange={(e) => setWaiverSignature(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder:text-zinc-500"
          />
        </div>

        <div className="pt-3 border-t border-zinc-800 flex flex-wrap justify-between items-center gap-4">
          <div>
            <p className="text-xs text-zinc-400 uppercase font-bold">Combined Total ({eligibleSelectedCars.length} Vehicle{eligibleSelectedCars.length === 1 ? "" : "s"})</p>
            <p className="text-2xl font-black text-white">R {totalZar.toFixed(2)} ZAR</p>
          </div>
          <button
            type="submit"
            disabled={eligibleSelectedCars.length === 0 || submitting}
            className="bg-emerald-500 hover:bg-emerald-400 disabled:bg-zinc-800 disabled:text-zinc-500 text-zinc-950 font-black uppercase text-xs px-6 py-3.5 rounded-xl transition"
          >
            {submitting
              ? "Processing..."
              : totalZar > 0
              ? `Pay R${totalZar.toFixed(2)} via Paystack & Register →`
              : `Confirm Free Registration (${eligibleSelectedCars.length})`}
          </button>
        </div>
      </form>
      {myEntries.length > 0 && (
        <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-2xl space-y-5">
          <div className="flex flex-wrap justify-between items-center gap-2">
            <h2 className="text-lg font-black uppercase">Official Run Sheet & Power Curves</h2>
            <div className="flex flex-wrap gap-2">
              <select value={historyDateFilter} onChange={(e) => { setHistoryDateFilter(e.target.value); setHistoryEventFilter("ALL"); }} className="bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-1.5 text-xs font-bold">
                <option value="ALL">All Dates</option>
                {Array.from(new Set(myEntries.map((m) => m.dyno_events?.event_date).filter(Boolean))).map((d) => (<option key={d} value={d}>{d}</option>))}
              </select>
              <select value={historyEventFilter} onChange={(e) => setHistoryEventFilter(e.target.value)} className="bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-1.5 text-xs font-bold text-red-400">
                <option value="ALL">All Events</option>
                {Array.from(new Map(myEntries.map((m) => [m.event_id, m.dyno_events?.title])).entries()).map(([id, title]) => (<option key={id} value={id}>{title}</option>))}
              </select>
            </div>
          </div>

          {inspectedEntry && (
            <DynoCurveChart points={inspectedCurve} powerUnit={inspectedUnit} torqueUnit={inspectedTorqueUnit} title={`${inspectedEntry.driver_cars?.make} ${inspectedEntry.driver_cars?.model} — Run #${inspectedEntry.run_number}`} />
          )}

          <div className="space-y-2.5">
            {myEntries
              .filter((ent) => (historyDateFilter === "ALL" || ent.dyno_events?.event_date === historyDateFilter) && (historyEventFilter === "ALL" || ent.event_id === historyEventFilter))
              .map((ent) => (
                <div key={ent.id} onClick={() => ent.peak_power > 0 && setInspectEntryId(ent.id)} className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 flex flex-wrap justify-between items-center gap-3 cursor-pointer">
                  <div>
                    <p className="font-bold text-sm">{ent.driver_cars?.make} {ent.driver_cars?.model} → <span className="text-zinc-400">{ent.dyno_events?.title}</span></p>
                    <p className="text-xs text-zinc-400">{ent.dyno_events?.event_date} {ent.time_slot ? `• Slot ${ent.time_slot}` : ""} • {ent.competition_class}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-2.5 py-0.5 rounded text-[10px] font-black uppercase ${ent.payment_status === "paid" ? "bg-emerald-500/15 text-emerald-400" : ent.payment_status === "pending" ? "bg-red-500/15 text-red-400" : "bg-zinc-800 text-zinc-400"}`}>
                      {ent.payment_status === "paid" ? `Paid R${ent.entry_fee}` : ent.payment_status === "refunded" ? `Refunded R${ent.entry_fee}` : ent.payment_status === "pending" ? `Pending R${ent.entry_fee}` : "Free"}
                    </span>
                    {ent.peak_power > 0 && <span className="font-black text-red-400 text-sm">{ent.peak_power} {ent.dyno_events?.power_unit || "kW"}</span>}
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      <DriverGarage driverId={user.id} initialCars={cars} onCarsUpdated={setCars} />
    </div>
  );
}

export default function DriverPortalPage() {
  return (
    <Suspense fallback={<div className="p-8 text-zinc-400 text-sm">Loading Competitor Portal...</div>}>
      <DriverPortalContent />
    </Suspense>
  );
}
