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

  if (!dataUrl) {
    return <div className="w-[140px] h-[140px] rounded-lg bg-zinc-900 animate-pulse mx-auto" />;
  }

  return (
    <img
      src={dataUrl}
      alt={`QR Code for ${title}`}
      width={140}
      height={140}
      className="rounded-lg mx-auto"
    />
  );
}

export default function HomePage() {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [origin, setOrigin] = useState("https://vercel.app");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }

    async function loadEvents() {
      const { data } = await supabase
        .from("dyno_events")
        .select("*, dyno_systems(name)")
        .order("event_date", { ascending: false });

      if (data) setEvents(data);
      setLoading(false);
    }

    loadEvents();
  }, []);

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-6 md:p-10">
      <div className="max-w-6xl mx-auto space-y-12">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-zinc-800 pb-8">
          <div className="space-y-3 max-w-2xl">
            <span className="px-3 py-1 rounded-full bg-sky-500/15 border border-sky-500/30 text-sky-400 text-xs font-black uppercase tracking-wider">
              Live Dyno Telemetry & Event Platform
            </span>
            <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tight">
              Dyno Day <span className="text-sky-400">Live</span>
            </h1>
            <p className="text-zinc-400 text-sm md:text-base">
              Scan any active dyno shootout QR code below to watch live pulls on your phone, manage your 5-car driver garage, or run your workshop dyno bay.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/driver"
              className="px-5 py-3.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-zinc-950 font-black uppercase text-xs tracking-wide transition"
            >
              Driver Portal & Garage
            </Link>
            <Link
              href="/owner"
              className="px-5 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black uppercase text-xs tracking-wide transition"
            >
              Dyno Owner Control
            </Link>
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-black uppercase tracking-wide">
              Live & Upcoming Dyno Events
            </h2>
            <span className="text-xs font-bold uppercase text-emerald-400">
              ● Spectator Access Open
            </span>
          </div>

          {loading ? (
            <div className="p-8 rounded-2xl bg-zinc-900 border border-zinc-800 text-zinc-400 text-sm">
              Loading live dyno events...
            </div>
          ) : events.length === 0 ? (
            <div className="p-8 rounded-2xl bg-zinc-900 border border-zinc-800 text-center space-y-3">
              <p className="text-zinc-300 font-bold">No dyno events published yet.</p>
              <p className="text-xs text-zinc-500">
                Dyno shop owners can publish an event in the Owner Control panel to generate a live spectator leaderboard and QR code here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {events.map((ev) => {
                const liveUrl = `${origin}/live/${ev.id}`;

                return (
                  <div
                    key={ev.id}
                    className="bg-zinc-900 border border-zinc-800 hover:border-sky-500/50 rounded-2xl p-6 flex flex-col sm:flex-row justify-between items-center gap-6 transition"
                  >
                    <div className="space-y-3 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-red-600/20 border border-red-500/40 text-red-400 text-[11px] font-black uppercase">
                          ● Live Leaderboard
                        </span>
                        <span className="text-xs text-zinc-400">{ev.event_date}</span>
                      </div>

                      <h3 className="text-2xl font-black uppercase leading-tight">
                        {ev.title}
                      </h3>

                      <div className="text-xs text-zinc-400 space-y-1">
                        <p>
                          Venue: <strong className="text-zinc-200">{ev.venue_name}</strong>
                        </p>
                        <p>
                          Dyno Rig: <strong className="text-sky-400">{ev.dyno_systems?.name}</strong> ({ev.correction_factor} • {ev.power_unit})
                        </p>
                      </div>

                      <div className="pt-2">
                        <Link
                          href={`/live/${ev.id}`}
                          className="inline-block bg-sky-500 hover:bg-sky-400 text-zinc-950 font-black uppercase text-xs px-5 py-2.5 rounded-xl transition"
                        >
                          Open Live Leaderboard →
                        </Link>
                      </div>
                    </div>

                    <div className="bg-zinc-950 border border-zinc-800 p-3 rounded-xl text-center space-y-1.5 shrink-0">
                      <EventQrCode url={liveUrl} title={ev.title} />
                      <p className="text-[10px] font-black uppercase tracking-wider text-zinc-400">
                        Scan for Live Results
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
