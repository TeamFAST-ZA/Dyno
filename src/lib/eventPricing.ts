export interface EventFeesConfig {
  car_fee: number;
  moto_fee: number;
}

export function getVehicleEntryFee(
  vehicle: { vehicle_type?: string | null; drivetrain?: string | null },
  compClass: string,
  fees?: EventFeesConfig | null
): number {
  if (!fees) return 0;
  const isMoto =
    vehicle.vehicle_type === "Motorcycle" ||
    String(vehicle.drivetrain || "").includes("(Moto)") ||
    compClass.startsWith("Moto:");
  return Number(isMoto ? fees.moto_fee || 0 : fees.car_fee || 0);
}
