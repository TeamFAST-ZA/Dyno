export interface CurvePoint {
  rpm: number;
  power: number;
  torque: number;
}

export interface ParsedDynoRun {
  points: CurvePoint[];
  peakPower: number;
  peakTorque: number;
  peakPowerRpm: number;
  peakTorqueRpm: number;
}

export function parseDynoCsv(csvText: string): ParsedDynoRun {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  let rpmIdx = -1;
  let powerIdx = -1;
  let torqueIdx = -1;
  let delimiter = ",";

  for (const line of lines.slice(0, 25)) {
    const sep = line.includes(";") ? ";" : line.includes("\t") ? "\t" : ",";
    const cols = line.split(sep).map((c) => c.replace(/["']/g, "").trim().toLowerCase());

    const r = cols.findIndex((c) => c === "rpm" || c.includes("engine speed") || c.includes("rev"));
    const p = cols.findIndex((c) => c.includes("power") || c.includes("kw") || c.includes("hp") || c.includes("whp"));
    const t = cols.findIndex((c) => c.includes("torque") || c.includes("nm") || c.includes("lb-ft") || c.includes("ft-lb"));

    if (r !== -1 && (p !== -1 || t !== -1)) {
      rpmIdx = r;
      powerIdx = p;
      torqueIdx = t;
      delimiter = sep;
      break;
    }
  }

  // Fallback for headerless 3-column CSVs: RPM, Power, Torque
  if (rpmIdx === -1) {
    rpmIdx = 0;
    powerIdx = 1;
    torqueIdx = 2;
  }

  const rawPoints: CurvePoint[] = [];

  for (const line of lines) {
    const cols = line.split(delimiter).map((c) => parseFloat(c.replace(/["']/g, "").trim()));
    const rpm = cols[rpmIdx];
    const power = powerIdx !== -1 ? cols[powerIdx] : 0;
    const torque = torqueIdx !== -1 ? cols[torqueIdx] : 0;

    if (!isNaN(rpm) && rpm >= 800 && rpm <= 15000 && (!isNaN(power) || !isNaN(torque))) {
      rawPoints.push({
        rpm: Math.round(rpm),
        power: isNaN(power) ? 0 : Number(power.toFixed(1)),
        torque: isNaN(torque) ? 0 : Number(torque.toFixed(1)),
      });
    }
  }

  rawPoints.sort((a, b) => a.rpm - b.rpm);

  // Downsample to max 60 clean points so JSONB & SVG render fast
  const step = Math.max(1, Math.floor(rawPoints.length / 60));
  const points = rawPoints.filter((_, idx) => idx % step === 0 || idx === rawPoints.length - 1);

  let peakPower = 0;
  let peakTorque = 0;
  let peakPowerRpm = 0;
  let peakTorqueRpm = 0;

  for (const pt of points) {
    if (pt.power > peakPower) {
      peakPower = pt.power;
      peakPowerRpm = pt.rpm;
    }
    if (pt.torque > peakTorque) {
      peakTorque = pt.torque;
      peakTorqueRpm = pt.rpm;
    }
  }

  return { points, peakPower, peakTorque, peakPowerRpm, peakTorqueRpm };
}

export function generateSampleCurve(peakPower: number, peakTorque: number): CurvePoint[] {
  const rpms = [2000, 2500, 3000, 3500, 4000, 4500, 5000, 5500, 6000, 6500];
  const powerShape = [0.28, 0.4, 0.54, 0.68, 0.81, 0.91, 0.97, 1.0, 0.98, 0.93];
  const torqueShape = [0.55, 0.72, 0.88, 0.98, 1.0, 0.96, 0.9, 0.83, 0.74, 0.64];

  return rpms.map((rpm, i) => ({
    rpm,
    power: Number((peakPower * powerShape[i]).toFixed(1)),
    torque: Number((peakTorque * torqueShape[i]).toFixed(1)),
  }));
}
