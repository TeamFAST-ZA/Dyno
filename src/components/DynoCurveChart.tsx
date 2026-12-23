"use client";

import { CurvePoint } from "@/lib/dynoCsv";

export default function DynoCurveChart({
  points,
  powerUnit = "kW",
  torqueUnit = "Nm",
  title,
}: {
  points: CurvePoint[];
  powerUnit?: string;
  torqueUnit?: string;
  title?: string;
}) {
  if (!points || points.length < 2) {
    return (
      <div className="p-6 rounded-xl bg-zinc-950 border border-zinc-800 text-center text-xs text-zinc-500">
        No RPM telemetry curve uploaded for this run yet.
      </div>
    );
  }

  const width = 640;
  const height = 240;
  const padL = 44;
  const padR = 44;
  const padT = 20;
  const padB = 30;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const minRpm = Math.min(...points.map((p) => p.rpm));
  const maxRpm = Math.max(...points.map((p) => p.rpm));
  const rpmSpan = Math.max(1, maxRpm - minRpm);

  const maxPower = Math.max(10, Math.ceil(Math.max(...points.map((p) => p.power)) * 1.1));
  const maxTorque = Math.max(10, Math.ceil(Math.max(...points.map((p) => p.torque)) * 1.1));

  const getX = (rpm: number) => padL + ((rpm - minRpm) / rpmSpan) * plotW;
  const getPowerY = (p: number) => padT + plotH - (p / maxPower) * plotH;
  const getTorqueY = (t: number) => padT + plotH - (t / maxTorque) * plotH;

  const powerPath = points
    .map((pt, i) => `${i === 0 ? "M" : "L"} ${getX(pt.rpm).toFixed(1)} ${getPowerY(pt.power).toFixed(1)}`)
    .join(" ");
  const torquePath = points
    .map((pt, i) => `${i === 0 ? "M" : "L"} ${getX(pt.rpm).toFixed(1)} ${getTorqueY(pt.torque).toFixed(1)}`)
    .join(" ");

  const gridRows = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 space-y-2">
      <div className="flex flex-wrap justify-between items-center gap-2 text-xs">
        <span className="font-black uppercase tracking-wider text-zinc-300">{title || "Dyno Pull Telemetry Curve"}</span>
        <div className="flex items-center gap-4 font-bold">
          <span className="flex items-center gap-1.5 text-sky-400">
            <span className="w-3 h-0.5 bg-sky-400 inline-block" /> Power ({powerUnit})
          </span>
          <span className="flex items-center gap-1.5 text-amber-400">
            <span className="w-3 h-0.5 bg-amber-400 inline-block" /> Torque ({torqueUnit})
          </span>
        </div>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
        {gridRows.map((ratio) => {
          const y = padT + plotH - ratio * plotH;
          return (
            <g key={ratio}>
              <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="#27272a" strokeWidth="1" />
              <text x={padL - 6} y={y + 3} textAnchor="end" fill="#38bdf8" fontSize="9" fontWeight="bold">
                {Math.round(maxPower * ratio)}
              </text>
              <text x={width - padR + 6} y={y + 3} textAnchor="start" fill="#fbbf24" fontSize="9" fontWeight="bold">
                {Math.round(maxTorque * ratio)}
              </text>
            </g>
          );
        })}

        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
          const rpmVal = Math.round(minRpm + rpmSpan * ratio);
          const x = getX(rpmVal);
          return (
            <text key={ratio} x={x} y={height - 8} textAnchor="middle" fill="#71717a" fontSize="9" fontWeight="bold">
              {rpmVal}
            </text>
          );
        })}

        <path d={torquePath} fill="none" stroke="#fbbf24" strokeWidth="2.5" strokeDasharray="5 3" strokeLinecap="round" />
        <path d={powerPath} fill="none" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />
      </svg>
    </div>
  );
}
