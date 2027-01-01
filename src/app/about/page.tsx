"use client";

import Link from "next/link";

export default function AboutPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-12">
      {/* Hero Mission Statement */}
      <section className="luxury-card rounded-3xl p-6 sm:p-10 md:p-12 space-y-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-600/15 border border-red-500/30 text-red-400 text-xs font-black uppercase tracking-widest">
          About DynoPro Live
        </div>

        <h1 className="text-3xl sm:text-5xl font-black uppercase tracking-tight leading-[1.08] text-white">
          Elevating the{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-rose-400 to-amber-400">
            Spectator & Competitor
          </span>{" "}
          Dyno Day Experience.
        </h1>

        <p className="text-zinc-300 text-sm sm:text-base max-w-3xl leading-relaxed">
          DynoPro Live is a dedicated motorsport event experience platform built to connect dyno workshops, competitors, and fans in real time. Whether you are strapping a street-tuned hatchback, a twin-turbo build, or a 1000cc superbike onto the rollers—or watching from the pit lane—we turn every pull into a live, transparent, broadcast-style competition.
        </p>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/"
            className="w-full sm:w-auto text-center px-6 py-3.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-black uppercase text-xs tracking-wider shadow-lg shadow-red-600/20 transition"
          >
            Explore Live Events →
          </Link>
          <Link
            href="/driver"
            className="w-full sm:w-auto text-center px-6 py-3.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-amber-400 font-black uppercase text-xs tracking-wider transition"
          >
            Open Competitor Portal
          </Link>
        </div>
      </section>

      {/* Two Core Pillars: Spectators & Event Participants */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* For Spectators */}
        <div className="luxury-card rounded-3xl p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between">
            <span className="px-3 py-1 rounded-lg bg-red-600/15 border border-red-500/30 text-red-400 text-[11px] font-black uppercase tracking-wider">
              For Event Spectators
            </span>
            <span className="text-xs font-bold text-zinc-500 uppercase">Pit-Lane Access</span>
          </div>

          <h2 className="text-2xl font-black uppercase tracking-tight text-white">
            Front-Row Access From Any Phone
          </h2>

          <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
            No more crowding around a single workshop monitor or guessing who leads each class. Scan the event QR pass on your phone to follow every pull as it happens.
          </p>

          <ul className="space-y-3 text-xs sm:text-sm text-zinc-300">
            <li className="flex items-start gap-2.5">
              <span className="text-red-500 font-black">•</span>
              <span><strong>Instant Live Standings:</strong> Separate Motor Car and Motorcycle divisions with class-by-class Gold, Silver, and Bronze podium leaders.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="text-red-500 font-black">•</span>
              <span><strong>Interactive Power & Torque Curves:</strong> Tap any competitor on the leaderboard to inspect their full RPM curve and run-by-run progression.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="text-red-500 font-black">•</span>
              <span><strong>Zero App Downloads:</strong> Instant mobile web access via QR code at any participating dyno venue.</span>
            </li>
          </ul>
        </div>

        {/* For Event Participants */}
        <div className="luxury-card rounded-3xl p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between">
            <span className="px-3 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-400 text-[11px] font-black uppercase tracking-wider">
              For Event Participants
            </span>
            <span className="text-xs font-bold text-zinc-500 uppercase">Drivers & Riders</span>
          </div>

          <h2 className="text-2xl font-black uppercase tracking-tight text-white">
            Seamless Entries, Slots & Verified Records
          </h2>

          <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
            Built to eliminate long registration queues and keep a permanent digital logbook of your builds across every dyno shootout you enter.
          </p>

          <ul className="space-y-3 text-xs sm:text-sm text-zinc-300">
            <li className="flex items-start gap-2.5">
              <span className="text-amber-400 font-black">•</span>
              <span><strong>5-Vehicle Competitor Fleet:</strong> Manage cars and motorcycles with engine specs, photos, and automatic competition class matching.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="text-amber-400 font-black">•</span>
              <span><strong>Reserved Run Time Slots & Single Checkout:</strong> Book your exact bay time slot and enter one or multiple vehicles in a single Paystack checkout.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="text-amber-400 font-black">•</span>
              <span><strong>Official Run Sheets & Personal Bests:</strong> Every Run #1, #2, and #3 is archived with its power curve so you can track tuning gains over time.</span>
            </li>
          </ul>
        </div>
      </section>

      {/* Platform Role & Transparency Notice */}
      <section className="luxury-card rounded-3xl p-6 sm:p-8 border border-zinc-800 space-y-3">
        <h3 className="text-sm font-black uppercase tracking-wider text-amber-400">
          Independent Event Platform Notice
        </h3>
        <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
          DynoPro Live operates strictly as an independent online registration, scheduling, and live results platform to enhance the experience for event hosts, participants, and spectators. Each dyno event is independently organized, hosted, and managed by its respective workshop or event organizer.
        </p>
      </section>
    </div>
  );
}
