"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

function NavContent() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { href: "/", label: "Event Directory" },
    { href: "/driver", label: "Competitor Portal" },
    { href: "/owner", label: "Dyno Bay Control" },
    { href: "/about", label: "About" },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6">
      <div className="h-16 flex items-center justify-between gap-3">
        <Link href="/" onClick={() => setMenuOpen(false)} className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-red-600 to-red-800 flex items-center justify-center font-black text-white text-sm shadow-lg shadow-red-600/20 shrink-0">
            DP
          </div>
          <div className="leading-tight truncate">
            <span className="font-black uppercase tracking-wider text-sm sm:text-base text-white block truncate">
              DYNO<span className="text-red-500">PRO</span> LIVE
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500 block truncate">
              Official Timing & Power
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-2">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition ${
                  active
                    ? "bg-red-600 text-white shadow-md shadow-red-600/25"
                    : "text-zinc-400 hover:text-white hover:bg-zinc-900"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Mobile Hamburger Toggle */}
        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle Menu"
          className="md:hidden px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-black uppercase tracking-wider text-zinc-200 hover:border-red-500/50 shrink-0"
        >
          {menuOpen ? "✕ Close" : "☰ Menu"}
        </button>
      </div>

      {/* Mobile Dropdown Drawer */}
      {menuOpen && (
        <nav className="md:hidden pb-4 pt-2 border-t border-zinc-800/80 flex flex-col gap-2">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className={`w-full px-4 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition ${
                  active
                    ? "bg-red-600 text-white"
                    : "bg-zinc-900/90 text-zinc-300 border border-zinc-800 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      )}
    </div>
  );
}

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-zinc-950/95 border-b border-zinc-800/80">
      <Suspense fallback={<div className="h-16" />}>
        <NavContent />
      </Suspense>
    </header>
  );
}
