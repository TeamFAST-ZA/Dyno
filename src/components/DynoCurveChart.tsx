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
      <div className="p-8 rounded-2xl bg-zinc-950/90 border border-zinc-800/80 text-center text-xs text-zinc-500">
        No RPM power curve recorded for this run yet.
      </div>
    );
  }

  const width = 680;
  const height = 250;
  const padL = 46;
  const padR = 46;
  const padT = 24;
  const padB = 32;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const minRpm = Math.min(...points.map((p) => p.rpm));
  const maxRpm = Math.max(...points.map((p) => p.rpm));
  const rpmSpan = Math.max(1, maxRpm - minRpm);

  const maxPower = Math.max(10, Math.ceil(Math.max(...points.map((p) => p.power)) * 1.12));
  const maxTorque = Math.max(10, Math.ceil(Math.max(...points.map((p) => p.torque)) * 1.12));

  const getX = (rpm: number) => padL + ((rpm - minRpm) / rpmSpan) * plotW;
  const getPowerY = (p: number) => padT + plotH - (p / maxPower) * plotH;
  const getTorqueY = (t: number) => padT + plotH - (t / maxTorque) * plotH;

  const peakPowerPt = [...points].sort((a, b) => b.power - a.power)[0];
  const peakTorquePt = [...points].sort((a, b) => b.torque - a.torque)[0];

  const powerPath = points.map((pt, i) => `${i === 0 ? "M" : "L"} ${getX(pt.rpm).toFixed(1)} ${getPowerY(pt.power).toFixed(1)}`).join(" ");
  const torquePath = points.map((pt, i) => `${i === 0 ? "M" : "L"} ${getX(pt.rpm).toFixed(1)} ${getTorqueY(pt.torque).toFixed(1)}`).join(" ");
  const powerArea = `${powerPath} L ${getX(points[points.length - 1].rpm).toFixed(1)} ${padT + plotH} L ${getX(points[0].rpm).toFixed(1)} ${padT + plotH} Z`;

  return (
    <div className="bg-zinc-950/90 border border-zinc-800/90 rounded-2xl p-5 space-y-3 shadow-inner">
      <div className="flex flex-wrap justify-between items-center gap-2 text-xs">
        <span className="font-black uppercase tracking-wider text-zinc-200">{title || "Power & Torque Curve"}</span>
        <div className="flex flex-wrap items-center gap-4 font-bold telemetry-num">
          <span className="flex items-center gap-1.5 text-red-400">
            <span className="w-3 h-1 rounded bg-red-400 inline-block" />
            Peak {peakPowerPt.power} {powerUnit} @ {peakPowerPt.rpm} RPM
          </span>
          <span className="flex items-center gap-1.5 text-amber-400">
            <span className="w-3 h-1 rounded bg-amber-400 inline-block" />
            Peak {peakTorquePt.torque} {torqueUnit} @ {peakTorquePt.rpm} RPM
          </span>
        </div>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
        <defs>
          <linearGradient id="powerFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ef4444" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#ef4444" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
          const y = padT + plotH - ratio * plotH;
          return (
            <g key={ratio}>
              <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="#27272a" strokeDasharray="3 3" strokeWidth="1" />
              <text x={padL - 8} y={y + 3} textAnchor="end" fill="#ef4444" fontSize="9" fontWeight="bold">
                {Math.round(maxPower * ratio)}
              </text>
              <text x={width - padR + 8} y={y + 3} textAnchor="start" fill="#fbbf24" fontSize="9" fontWeight="bold">
                {Math.round(maxTorque * ratio)}
              </text>
            </g>
          );
        })}

        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
          const rpmVal = Math.round(minRpm + rpmSpan * ratio);
          return (
            <text key={ratio} x={getX(rpmVal)} y={height - 8} textAnchor="middle" fill="#71717a" fontSize="9" fontWeight="bold">
              {rpmVal} RPM
            </text>
          );
        })}

        <path d={powerArea} fill="url(#powerFill)" />
        <path d={torquePath} fill="none" stroke="#fbbf24" strokeWidth="2.5" strokeDasharray="5 3" strokeLinecap="round" />
        <path d={powerPath} fill="none" stroke="#ef4444" strokeWidth="3.2" strokeLinecap="round" />

        <circle cx={getX(peakPowerPt.rpm)} cy={getPowerY(peakPowerPt.power)} r="4.5" fill="#ef4444" stroke="#09090b" strokeWidth="2" />
        <circle cx={getX(peakTorquePt.rpm)} cy={getTorqueY(peakTorquePt.torque)} r="4.5" fill="#fbbf24" stroke="#09090b" strokeWidth="2" />
      </svg>
    </div>
  );
}
