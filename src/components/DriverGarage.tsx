"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export interface Car {
  id: string;
  make: string;
  model: string;
  year: number | null;
  engine_code: string | null;
  drivetrain: string;
  aspiration: string;
  is_archived: boolean;
}

export default function DriverGarage({
  driverId,
  initialCars,
  onCarsUpdated,
}: {
  driverId: string;
  initialCars: Car[];
  onCarsUpdated?: (cars: Car[]) => void;
}) {
  const [cars, setCars] = useState<Car[]>(initialCars);
  useEffect(() => { setCars(initialCars); }, [initialCars]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [form, setForm] = useState({
    make: "",
    model: "",
    year: 2022,
    engine_code: "",
    drivetrain: "RWD",
    aspiration: "Turbo",
  });

  const activeCars = cars.filter((c) => !c.is_archived);
  const archivedCars = cars.filter((c) => c.is_archived);
  const isAtLimit = activeCars.length >= 5;

  function syncCars(updated: Car[]) {
    setCars(updated);
    onCarsUpdated?.(updated);
  }

  async function handleAddCar(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    if (isAtLimit) {
      setErrorMsg("5-car active limit reached. Archive a car below before adding another.");
      return;
    }
    const { data, error } = await supabase
      .from("driver_cars")
      .insert([{ ...form, driver_id: driverId, is_archived: false }])
      .select()
      .single();

    if (error) setErrorMsg(error.message);
    else if (data) {
      syncCars([data, ...cars]);
      setForm({ make: "", model: "", year: 2022, engine_code: "", drivetrain: "RWD", aspiration: "Turbo" });
    }
  }

  async function toggleArchive(car: Car) {
    setErrorMsg(null);
    const nextArchivedState = !car.is_archived;
    if (!nextArchivedState && isAtLimit) {
      setErrorMsg("Cannot restore car: You already have 5 active cars. Archive one first.");
      return;
    }
    const { error } = await supabase
      .from("driver_cars")
      .update({ is_archived: nextArchivedState })
      .eq("id", car.id);

    if (error) setErrorMsg(error.message);
    else syncCars(cars.map((c) => (c.id === car.id ? { ...c, is_archived: nextArchivedState } : c)));
  }

  return (
    <div className="space-y-6 bg-zinc-900 text-zinc-100 p-6 rounded-2xl border border-zinc-800">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-black uppercase tracking-wide">Driver Garage</h2>
        <span className={`px-3 py-1 rounded-full text-xs font-bold ${isAtLimit ? "bg-amber-500/20 text-amber-400 border border-amber-500/40" : "bg-emerald-500/20 text-emerald-400"}`}>
          {activeCars.length} / 5 Active Slots Used
        </span>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-red-300 text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleAddCar} className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-zinc-950 p-4 rounded-xl border border-zinc-800">
        <input required placeholder="Make (e.g. BMW, VW, Toyota)" value={form.make} onChange={(e) => setForm({ ...form, make: e.target.value })} className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm" />
        <input required placeholder="Model (e.g. M3, Golf 8 R, Supra)" value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm" />
        <input placeholder="Engine Code (e.g. S58, EA888, 2JZ)" value={form.engine_code} onChange={(e) => setForm({ ...form, engine_code: e.target.value })} className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm" />
        <select value={form.drivetrain} onChange={(e) => setForm({ ...form, drivetrain: e.target.value })} className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm">
          <option value="RWD">RWD</option>
          <option value="FWD">FWD</option>
          <option value="AWD">AWD</option>
          <option value="Chain (Moto)">Chain (Motorcycle)</option>
          <option value="Belt (Moto)">Belt (Motorcycle)</option>
          <option value="Shaft (Moto)">Shaft (Motorcycle)</option>
        </select>
        <select value={form.aspiration} onChange={(e) => setForm({ ...form, aspiration: e.target.value })} className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm">
          <option value="Turbo">Turbocharged</option>
          <option value="NA">Naturally Aspirated (NA)</option>
          <option value="Supercharged">Supercharged</option>
          <option value="Twincharged">Twincharged</option>
          <option value="EV/Hybrid">EV / Hybrid</option>
        </select>
        <button type="submit" disabled={isAtLimit} className="bg-sky-500 hover:bg-sky-400 disabled:bg-zinc-800 disabled:text-zinc-500 text-zinc-950 font-black uppercase text-xs rounded-lg px-4 py-2 transition">
          {isAtLimit ? "Garage Full (Archive 1)" : "+ Add Car to Garage"}
        </button>
      </form>

      <div className="space-y-2">
        <h3 className="text-xs font-bold uppercase text-zinc-400">Active Fleet (Eligible for Event Entries)</h3>
        {activeCars.length === 0 && <p className="text-xs text-zinc-500 italic">No active cars yet. Add your first car above.</p>}
        {activeCars.map((car) => (
          <div key={car.id} className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-950 border border-zinc-800">
            <div>
              <p className="font-bold text-sm">{car.make} {car.model} <span className="text-zinc-400 font-normal">({car.engine_code || "Stock"})</span></p>
              <p className="text-xs text-zinc-400">{car.drivetrain} • {car.aspiration}</p>
            </div>
            <button onClick={() => toggleArchive(car)} className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-amber-500/20 hover:text-amber-300 text-xs font-semibold transition">
              Archive Car
            </button>
          </div>
        ))}
      </div>

      {archivedCars.length > 0 && (
        <div className="space-y-2 pt-4 border-t border-zinc-800">
          <h3 className="text-xs font-bold uppercase text-zinc-500">Archived Cars ({archivedCars.length})</h3>
          {archivedCars.map((car) => (
            <div key={car.id} className="flex items-center justify-between p-3 rounded-xl bg-zinc-950/50 border border-zinc-800/60 opacity-75">
              <p className="text-sm text-zinc-400">{car.make} {car.model} ({car.drivetrain} • {car.aspiration})</p>
              <button onClick={() => toggleArchive(car)} disabled={isAtLimit} className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-emerald-500/20 hover:text-emerald-300 disabled:opacity-40 text-xs font-semibold transition">
                Restore to Active
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
