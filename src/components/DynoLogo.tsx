"use client";

export default function DynoLogo({ className = "w-9 h-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" className={`${className} shrink-0`} aria-hidden="true">
      <defs>
        <linearGradient id="navShieldBg" x1="12" y1="10" x2="108" y2="110" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1f2026" />
          <stop offset="100%" stopColor="#09090b" />
        </linearGradient>
        <linearGradient id="navCrimsonArc" x1="20" y1="85" x2="98" y2="25" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#dc2626" />
          <stop offset="65%" stopColor="#ef4444" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
        <linearGradient id="navGoldTrace" x1="26" y1="84" x2="96" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#fde68a" />
        </linearGradient>
      </defs>

      <rect x="6" y="6" width="108" height="108" rx="26" fill="url(#navShieldBg)" stroke="#3f3f46" strokeWidth="3" />
      <path d="M26 78 A 38 38 0 1 1 94 78" stroke="url(#navCrimsonArc)" strokeWidth="8" strokeLinecap="round" />
      <path d="M36 74 A 27 27 0 1 1 84 74" stroke="#52525b" strokeWidth="2" strokeDasharray="4 5" strokeLinecap="round" />
      <path d="M28 84 Q 54 78 68 56 T 94 34" stroke="url(#navGoldTrace)" strokeWidth="5.5" strokeLinecap="round" />
      <circle cx="94" cy="34" r="5.5" fill="#f59e0b" stroke="#09090b" strokeWidth="2" />
      <path d="M32 95 H88" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
