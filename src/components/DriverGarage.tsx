"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export interface Car {
  id: string;
  vehicle_type?: string;
  make: string;
  model: string;
  year: number | null;
  cylinders?: string | null;
  displacement_cc?: number | null;
  engine_code: string | null;
  drivetrain: string;
  aspiration: string;
  car_photo_url?: string | null;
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
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [newPhotoFile, setNewPhotoFile] = useState<File | null>(null);
  const [form, setForm] = useState({
    vehicle_type: "Car",
    make: "",
    model: "",
    year: 2022,
    cylinders: "4-Cyl",
    displacement_cc: 2000,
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

  function switchVehicleType(nextType: "Car" | "Motorcycle") {
    setForm({
      ...form,
      vehicle_type: nextType,
      drivetrain: nextType === "Motorcycle" ? "Chain (Moto)" : "RWD",
      cylinders: nextType === "Motorcycle" ? "4-Cyl (Inline)" : "4-Cyl",
      displacement_cc: nextType === "Motorcycle" ? 1000 : 2000,
      aspiration: "NA",
    });
  }

  async function uploadVehiclePhoto(file: File, tag: string): Promise<string | null> {
    const ext = file.name.split(".").pop() || "jpg";
    const filePath = `${driverId}/${tag}-${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("vehicle-photos").upload(filePath, file, { upsert: true });
    if (error) {
      setErrorMsg(`Photo upload failed: ${error.message}`);
      return null;
    }
    const { data } = supabase.storage.from("vehicle-photos").getPublicUrl(filePath);
    return data.publicUrl;
  }

  async function handleAddCar(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    if (isAtLimit) {
      setErrorMsg("5-vehicle active limit reached. Archive a vehicle below before adding another.");
      return;
    }

    setUploadingId("new");
    let photoUrl: string | null = null;
    if (newPhotoFile) photoUrl = await uploadVehiclePhoto(newPhotoFile, "new");

    await supabase.from("drivers").upsert([{ id: driverId, full_name: "Competitor" }], { onConflict: "id", ignoreDuplicates: true });

    const { data, error } = await supabase
      .from("driver_cars")
      .insert([{ ...form, driver_id: driverId, car_photo_url: photoUrl, is_archived: false }])
      .select()
      .single();

    setUploadingId(null);
    if (error) setErrorMsg(error.message);
    else if (data) {
      syncCars([data, ...cars]);
      setForm({ ...form, make: "", model: "", engine_code: "" });
      setNewPhotoFile(null);
    }
  }
  async function handleExistingPhotoChange(carId: string, e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    setUploadingId(carId);
    const photoUrl = await uploadVehiclePhoto(file, carId);
    if (photoUrl) {
      const { error } = await supabase.from("driver_cars").update({ car_photo_url: photoUrl }).eq("id", carId);
      if (error) setErrorMsg(error.message);
      else syncCars(cars.map((c) => (c.id === carId ? { ...c, car_photo_url: photoUrl } : c)));
    }
    setUploadingId(null);
  }

  async function toggleArchive(car: Car) {
    setErrorMsg(null);
    const nextArchivedState = !car.is_archived;
    if (!nextArchivedState && isAtLimit) {
      setErrorMsg("Cannot restore vehicle: You already have 5 active slots used. Archive one first.");
      return;
    }
    const { error } = await supabase.from("driver_cars").update({ is_archived: nextArchivedState }).eq("id", car.id);
    if (error) setErrorMsg(error.message);
    else syncCars(cars.map((c) => (c.id === car.id ? { ...c, is_archived: nextArchivedState } : c)));
  }

  return (
    <div className="space-y-6 bg-zinc-900 text-zinc-100 p-6 rounded-2xl border border-zinc-800">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-black uppercase tracking-wide">Registered Competitor Fleet</h2>
        <span className={`px-3 py-1 rounded-full text-xs font-bold ${isAtLimit ? "bg-amber-500/20 text-amber-400 border border-amber-500/40" : "bg-emerald-500/20 text-emerald-400"}`}>
          {activeCars.length} / 5 Active Slots Used
        </span>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-red-300 text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleAddCar} className="space-y-3 bg-zinc-950 p-4 rounded-xl border border-zinc-800">
        <div className="flex flex-wrap justify-between items-center gap-2">
          <div className="flex gap-2">
            {(["Car", "Motorcycle"] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => switchVehicleType(type)}
                className={`px-4 py-1.5 rounded-lg text-xs font-black uppercase transition ${
                  form.vehicle_type === type ? "bg-amber-500 text-zinc-950" : "bg-zinc-900 text-zinc-400 border border-zinc-700"
                }`}
              >
                {type === "Car" ? "Motor Car" : "Motorcycle"}
              </button>
            ))}
          </div>

          <label className="cursor-pointer px-3.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-dashed border-zinc-600 text-xs font-bold text-zinc-300">
            <input type="file" accept="image/*" onChange={(e) => setNewPhotoFile(e.target.files?.[0] || null)} className="hidden" />
            {newPhotoFile ? `Photo: ${newPhotoFile.name}` : "+ Attach Vehicle Photo"}
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input required placeholder={form.vehicle_type === "Motorcycle" ? "Make (e.g. BMW, Yamaha)" : "Make (e.g. BMW, VW, Toyota)"} value={form.make} onChange={(e) => setForm({ ...form, make: e.target.value })} className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm" />
          <input required placeholder={form.vehicle_type === "Motorcycle" ? "Model (e.g. S1000RR, R1)" : "Model (e.g. M3, Golf 8 R)"} value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm" />
          <input type="number" min={1950} max={2027} placeholder="Year (e.g. 2022)" value={form.year} onChange={(e) => setForm({ ...form, year: Number(e.target.value) })} className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm" />

          <select value={form.cylinders} onChange={(e) => setForm({ ...form, cylinders: e.target.value })} className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm">
            <option value="1-Cyl / Single">1-Cyl / Single</option>
            <option value="2-Cyl / V-Twin / Parallel">2-Cyl / V-Twin / Parallel</option>
            <option value="3-Cyl / Triple">3-Cyl / Triple</option>
            <option value="4-Cyl">4-Cyl</option>
            <option value="5-Cyl">5-Cyl</option>
            <option value="6-Cyl">6-Cyl</option>
            <option value="V8">V8</option>
            <option value="V10 / V12">V10 / V12</option>
            <option value="Rotary (13B / 20B)">Rotary (13B / 20B)</option>
            <option value="Diesel / TDI">Diesel / TDI</option>
            <option value="Electric">Electric</option>
          </select>

          <input type="number" min={50} max={12000} placeholder="Engine Size in cc" value={form.displacement_cc} onChange={(e) => setForm({ ...form, displacement_cc: Number(e.target.value) })} className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm" />
          <input placeholder="Engine Code (e.g. S58, EA888)" value={form.engine_code} onChange={(e) => setForm({ ...form, engine_code: e.target.value })} className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-sm" />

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
            <option value="Nitrous">Nitrous / Forced + Nitrous</option>
            <option value="2-Stroke">2-Stroke</option>
            <option value="EV/Hybrid">EV / Hybrid</option>
          </select>

          <button type="submit" disabled={isAtLimit || uploadingId === "new"} className="bg-red-600 hover:bg-red-500 disabled:bg-zinc-800 disabled:text-zinc-500 text-white font-black uppercase text-xs rounded-lg px-4 py-2 transition">
            {uploadingId === "new" ? "Uploading..." : isAtLimit ? "Fleet Full (Archive 1)" : `+ Add ${form.vehicle_type}`}
          </button>
        </div>
      </form>
      <div className="space-y-2">
        <h3 className="text-xs font-bold uppercase text-zinc-400">Active Vehicles (Eligible for Event Entry)</h3>
        {activeCars.length === 0 && <p className="text-xs text-zinc-500 italic">No active vehicles yet. Add your first car or bike above.</p>}
        {activeCars.map((car) => (
          <div key={car.id} className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-zinc-950 border border-zinc-800">
            <div className="flex items-center gap-3.5">
              <label className="relative group cursor-pointer shrink-0">
                {car.car_photo_url ? (
                  <img src={car.car_photo_url} alt={car.model} className="w-20 h-14 rounded-xl object-cover border border-zinc-700" />
                ) : (
                  <div className="w-20 h-14 rounded-xl bg-zinc-900 border border-dashed border-zinc-700 group-hover:border-red-500 flex items-center justify-center text-[10px] font-black uppercase text-zinc-400 text-center px-1">
                    {uploadingId === car.id ? "..." : "+ Photo"}
                  </div>
                )}
                <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-zinc-950/90 text-[9px] font-black uppercase text-zinc-200 border border-zinc-700">
                  {uploadingId === car.id ? "..." : "Edit"}
                </span>
                <input type="file" accept="image/*" onChange={(e) => handleExistingPhotoChange(car.id, e)} disabled={uploadingId === car.id} className="hidden" />
              </label>

              <div>
                <p className="font-bold text-sm">
                  <span className="text-amber-400 text-xs uppercase mr-2">[{car.vehicle_type || "Car"}]</span>
                  {car.year ? `${car.year} ` : ""}{car.make} {car.model}{" "}
                  <span className="text-zinc-400 font-normal">({car.engine_code || "Stock"})</span>
                </p>
                <p className="text-xs text-zinc-400">
                  {car.cylinders || "4-Cyl"} • {car.displacement_cc ? `${car.displacement_cc}cc` : "Std"} • {car.drivetrain} • {car.aspiration}
                </p>
              </div>
            </div>

            <button onClick={() => toggleArchive(car)} className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-amber-500/20 hover:text-amber-300 text-xs font-semibold transition shrink-0">
              Archive
            </button>
          </div>
        ))}
      </div>

      {archivedCars.length > 0 && (
        <div className="space-y-2 pt-4 border-t border-zinc-800">
          <h3 className="text-xs font-bold uppercase text-zinc-500">Archived Vehicles ({archivedCars.length})</h3>
          {archivedCars.map((car) => (
            <div key={car.id} className="flex items-center justify-between gap-3 p-3 rounded-xl bg-zinc-950/50 border border-zinc-800/60 opacity-75">
              <div className="flex items-center gap-3">
                {car.car_photo_url && (
                  <img src={car.car_photo_url} alt={car.model} className="w-14 h-10 rounded-lg object-cover border border-zinc-800" />
                )}
                <p className="text-sm text-zinc-400">
                  [{car.vehicle_type || "Car"}] {car.make} {car.model} ({car.cylinders} • {car.displacement_cc}cc • {car.drivetrain})
                </p>
              </div>
              <button onClick={() => toggleArchive(car)} disabled={isAtLimit} className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-emerald-500/20 hover:text-emerald-300 disabled:opacity-40 text-xs font-semibold transition shrink-0">
                Restore
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
