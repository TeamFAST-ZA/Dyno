"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

function NavLinks() {
  const pathname = usePathname();
  const navItems = [
    { href: "/", label: "Event Lobby" },
    { href: "/driver", label: "Driver Paddock" },
    { href: "/owner", label: "Dyno Bay Control" },
  ];

  return (
    <nav className="flex items-center gap-1.5 sm:gap-2">
      {navItems.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`px-3.5 py-2 rounded-xl text-xs font-black uppercase tracking-wide transition ${
              active
                ? "bg-sky-500 text-zinc-950 shadow-md shadow-sky-500/20"
                : "text-zinc-400 hover:text-white hover:bg-zinc-900"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-zinc-950/85 border-b border-zinc-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center font-black text-zinc-950 text-sm shadow-lg shadow-sky-500/20">
            DY
          </div>
          <div className="leading-none">
            <span className="font-black uppercase tracking-wider text-sm sm:text-base text-white block">
              DYNO<span className="text-sky-400">PRO</span> LIVE
            </span>
            <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">
              Motorsport Telemetry
            </span>
          </div>
        </Link>

        <Suspense fallback={<div className="h-8 w-48 rounded-xl bg-zinc-900/60" />}>
          <NavLinks />
        </Suspense>
      </div>
    </header>
  );
}
