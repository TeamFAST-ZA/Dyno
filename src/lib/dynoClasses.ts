export const CAR_COMPETITION_CLASSES = [
  "4-Cyl Naturally Aspirated (NA)",
  "4-Cyl Turbo (Stock Frame / OEM Turbo)",
  "4-Cyl Turbo (Big Turbo / Built)",
  "4-Cyl Supercharged / Twincharged",
  "5-Cyl Turbo (RS / ST / Volvo)",
  "6-Cyl Naturally Aspirated (NA)",
  "6-Cyl Single Turbo",
  "6-Cyl Twin Turbo",
  "6-Cyl Supercharged",
  "V8 Naturally Aspirated (NA)",
  "V8 Supercharged",
  "V8 Twin Turbo / Single Turbo",
  "V10 / V12 Exotic (NA & Forced)",
  "Rotary (13B / 20B NA & Turbo)",
  "Diesel / TDI (Single Turbo)",
  "Diesel / TDI (Compound / Big Turbo)",
  "FWD Street",
  "FWD Pro / Unlimited",
  "RWD Street",
  "RWD Pro / Unlimited",
  "AWD Street",
  "AWD Pro / Unlimited",
  "EV / Hybrid Performance",
  "Outlaw / Open Unlimited",
] as const;

export const MOTO_COMPETITION_CLASSES = [
  "Moto: 125cc – 400cc Lightweight / Supersport",
  "Moto: 600cc – 675cc Supersport (NA)",
  "Moto: 750cc – 899cc Middleweight / Twin",
  "Moto: 1000cc Superbike (Stock / Bolt-On)",
  "Moto: 1000cc Superbike (Built / Flash / Full System)",
  "Moto: 1100cc – 1400cc+ Hyperbike (Busa / ZX-14R / H2)",
  "Moto: V-Twin / Cruiser / Bagger (NA)",
  "Moto: V-Twin / Cruiser (Turbo / Supercharged)",
  "Moto: Naked / Streetfighter Open",
  "Moto: Turbo / Supercharged / Nitrous Unlimited",
  "Moto: 2-Stroke / Classic / Cafe Racer",
  "Moto: Electric Motorcycle",
] as const;

export const DYNO_COMPETITION_CLASSES = [
  ...CAR_COMPETITION_CLASSES,
  ...MOTO_COMPETITION_CLASSES,
] as const;

export function suggestDynoClass(car: {
  vehicle_type?: string | null;
  cylinders?: string | null;
  displacement_cc?: number | null;
  aspiration?: string | null;
  drivetrain?: string | null;
}): string {
  const isMoto =
    car.vehicle_type === "Motorcycle" ||
    String(car.drivetrain || "").includes("(Moto)");
  const cyl = String(car.cylinders || "");
  const asp = String(car.aspiration || "");
  const cc = Number(car.displacement_cc || 0);

  if (isMoto) {
    if (asp === "EV/Hybrid") return "Moto: Electric Motorcycle";
    if (asp === "2-Stroke") return "Moto: 2-Stroke / Classic / Cafe Racer";
    if (asp === "Turbo" || asp === "Supercharged" || asp === "Nitrous") {
      if (cyl.includes("2-Cyl")) return "Moto: V-Twin / Cruiser (Turbo / Supercharged)";
      return "Moto: Turbo / Supercharged / Nitrous Unlimited";
    }
    if (cyl.includes("2-Cyl") && cc >= 900) return "Moto: V-Twin / Cruiser / Bagger (NA)";
    if (cc > 0 && cc <= 450) return "Moto: 125cc – 400cc Lightweight / Supersport";
    if (cc > 450 && cc <= 690) return "Moto: 600cc – 675cc Supersport (NA)";
    if (cc > 690 && cc <= 920) return "Moto: 750cc – 899cc Middleweight / Twin";
    if (cc > 1050) return "Moto: 1100cc – 1400cc+ Hyperbike (Busa / ZX-14R / H2)";
    return "Moto: 1000cc Superbike (Stock / Bolt-On)";
  }

  if (asp === "EV/Hybrid") return "EV / Hybrid Performance";
  if (cyl.includes("Diesel")) {
    return asp === "Twincharged" ? "Diesel / TDI (Compound / Big Turbo)" : "Diesel / TDI (Single Turbo)";
  }
  if (cyl.includes("Rotary")) return "Rotary (13B / 20B NA & Turbo)";
  if (cyl.includes("V10") || cyl.includes("V12")) return "V10 / V12 Exotic (NA & Forced)";
  if (cyl.includes("V8")) {
    if (asp === "Supercharged") return "V8 Supercharged";
    if (asp === "Turbo" || asp === "Twincharged") return "V8 Twin Turbo / Single Turbo";
    return "V8 Naturally Aspirated (NA)";
  }
  if (cyl.includes("6-Cyl")) {
    if (asp === "Supercharged") return "6-Cyl Supercharged";
    if (asp === "Twincharged") return "6-Cyl Twin Turbo";
    if (asp === "Turbo") return "6-Cyl Single Turbo";
    return "6-Cyl Naturally Aspirated (NA)";
  }
  if (cyl.includes("5-Cyl")) return "5-Cyl Turbo (RS / ST / Volvo)";

  if (asp === "Supercharged" || asp === "Twincharged") return "4-Cyl Supercharged / Twincharged";
  if (asp === "Turbo") return "4-Cyl Turbo (Stock Frame / OEM Turbo)";
  if (asp === "Nitrous") return "Outlaw / Open Unlimited";
  return "4-Cyl Naturally Aspirated (NA)";
}
