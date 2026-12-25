"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { supabase } from "@/lib/supabase";

function EventQrCode({ url, title }: { url: string; title: string }) {
  const [dataUrl, setDataUrl] = useState<string>("");

  useEffect(() => {
    QRCode.toDataURL(url, {
      width: 150,
      margin: 1,
      color: { dark: "#38bdf8", light: "#09090b" },
    }).then(setDataUrl);
  }, [url]);

  if (!dataUrl) return <div className="w-[132px] h-[132px] rounded-xl bg-zinc-900 animate-pulse mx-auto" />;
  return <img src={dataUrl} alt={`QR Code for ${title}`} width={132} height={132} className="rounded-xl mx-auto" />;
}

export default function HomePage() {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [origin, setOrigin] = useState("https://vercel.app");
  const [dateFilter, setDateFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") setOrigin(window.location.origin);

    supabase
      .from("dyno_events")
      .select("*, dyno_systems(name)")
      .order("event_date", { ascending: false })
      .then(({ data }) => {
        if (data) setEvents(data);
        setLoading(false);
      });
  }, []);

  const dates = ["ALL", ...Array.from(new Set(events.map((e) => e.event_date).filter(Boolean)))];
  const visibleEvents = events.filter((ev) => {
    const matchDate = dateFilter === "ALL" || ev.event_date === dateFilter;
    const q = searchQuery.toLowerCase();
    const matchText =
      !q ||
      ev.title?.toLowerCase().includes(q) ||
      ev.venue_name?.toLowerCase().includes(q) ||
      ev.dyno_systems?.name?.toLowerCase().includes(q);
    return matchDate && matchText;
  });
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20 scale-105"
          style={{
            backgroundImage:
              "url('https://unsplash.com')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-zinc-950/75 via-zinc-950/90 to-zinc-950" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
        <section className="relative overflow-hidden rounded-3xl border border-zinc-800/90 bg-zinc-950/85 backdrop-blur-xl shadow-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-7 p-8 md:p-12 space-y-5 flex flex-col justify-center">
              <div className="inline-flex w-fit items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-500/15 border border-sky-500/30 text-sky-400 text-xs font-black uppercase tracking-widest">
                <span className="w-2 h-2 rounded-full bg-sky-400 animate-ping" />
                Cars & Superbikes Telemetry Network
              </div>

              <h1 className="text-4xl sm:text-6xl font-black uppercase tracking-tight leading-[1.03]">
                Every Pull. Every Curve.{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-cyan-300 to-amber-400">
                  Live From The Rollers.
                </span>
              </h1>

              <p className="text-zinc-300 text-sm sm:text-base max-w-xl leading-relaxed">
                Built for tuners, dyno workshops, drivers, and riders. Enter shootouts online, track your 5-vehicle garage personal records, and stream live power & torque curves straight to spectators.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link href="/driver" className="px-6 py-3.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-zinc-950 font-black uppercase text-xs tracking-wider shadow-lg shadow-sky-500/25 transition">
                  Enter Driver & Rider Paddock →
                </Link>
                <Link href="/owner" className="px-6 py-3.5 rounded-xl bg-zinc-900/90 hover:bg-zinc-800 border border-zinc-700 text-amber-400 font-black uppercase text-xs tracking-wider transition">
                  Workshop & Dyno Control
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 lg:grid-cols-1 gap-0.5 bg-zinc-800/60 min-h-[260px]">
              <div className="relative overflow-hidden min-h-[160px] group">
                <img
                  src="https://unsplash.com"
                  alt="Performance Turbo Car"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/30 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4">
                  <span className="text-[10px] font-black uppercase tracking-widest text-sky-400 block">Car Division</span>
                  <span className="text-xs font-bold text-white">AWD • RWD • FWD • Turbo & V8</span>
                </div>
              </div>

              <div className="relative overflow-hidden min-h-[160px] group">
                <img
                  src="https://unsplash.com"
                  alt="Superbike Motorcycle"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/30 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4">
                  <span className="text-[10px] font-black uppercase tracking-widest text-amber-400 block">Motorcycle Division</span>
                  <span className="text-xs font-bold text-white">600cc • 1000cc Superbike • Hyperbike</span>
                </div>
              </div>
            </div>
          </div>
        </section>
        <section className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-zinc-950/80 backdrop-blur-md p-5 rounded-2xl border border-zinc-800/80">
            <div>
              <h2 className="text-2xl font-black uppercase tracking-wide">Dyno Shootouts & Live Leaderboards</h2>
              <p className="text-xs text-zinc-400">Select an event or scan a pit-lane QR pass on your phone for live telemetry</p>
            </div>

            <div className="flex flex-wrap gap-2">
              <input
                placeholder="Search event, venue, or dyno..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-sky-500"
              />
              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 py-2 text-xs font-bold text-zinc-200"
              >
                <option value="ALL">All Dates</option>
                {dates.filter((d) => d !== "ALL").map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <div className="p-10 rounded-2xl bg-zinc-900/70 backdrop-blur border border-zinc-800 text-zinc-400 text-sm text-center">
              Syncing live dyno events...
            </div>
          ) : visibleEvents.length === 0 ? (
            <div className="p-10 rounded-2xl bg-zinc-900/70 backdrop-blur border border-zinc-800 text-center space-y-2">
              <p className="text-zinc-200 font-bold">No matching dyno events found.</p>
              <p className="text-xs text-zinc-500">Adjust your date/search filter or publish a new event in Dyno Bay Control.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {visibleEvents.map((ev) => {
                const liveUrl = `${origin}/live/${ev.id}`;
                return (
                  <div
                    key={ev.id}
                    className="group bg-zinc-900/85 backdrop-blur-md border border-zinc-800 hover:border-sky-500/60 rounded-3xl p-6 flex flex-col sm:flex-row justify-between items-center gap-6 shadow-xl transition"
                  >
                    <div className="space-y-3 flex-1 w-full">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-600/20 border border-red-500/40 text-red-400 text-[10px] font-black uppercase tracking-wider">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                          Live Board
                        </span>
                        <span className="px-2.5 py-1 rounded-full bg-zinc-950 border border-zinc-800 text-[11px] font-bold text-zinc-300 telemetry-num">
                          {ev.event_date}
                        </span>
                      </div>

                      <h3 className="text-2xl font-black uppercase tracking-tight group-hover:text-sky-400 transition">
                        {ev.title}
                      </h3>

                      <div className="space-y-1 text-xs text-zinc-400">
                        <p>Venue: <strong className="text-zinc-200">{ev.venue_name}</strong></p>
                        <p>
                          Hardware: <strong className="text-sky-400">{ev.dyno_systems?.name}</strong> • {ev.correction_factor} ({ev.power_unit})
                        </p>
                      </div>

                      <div className="pt-2">
                        <Link
                          href={`/live/${ev.id}`}
                          className="inline-flex items-center gap-2 bg-sky-500 hover:bg-sky-400 text-zinc-950 font-black uppercase text-xs px-5 py-3 rounded-xl shadow-md shadow-sky-500/15 transition"
                        >
                          Launch Live Telemetry →
                        </Link>
                      </div>
                    </div>

                    <div className="bg-zinc-950 border border-zinc-800/90 p-3.5 rounded-2xl text-center space-y-1.5 shrink-0">
                      <EventQrCode url={liveUrl} title={ev.title} />
                      <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                        Pit-Pass QR Scan
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
