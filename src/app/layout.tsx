import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "DynoPro Live | Motorsport Dyno Telemetry & Leaderboards",
  description: "Real-time dynamometer telemetry, power & torque curves, and live event leaderboards.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen antialiased selection:bg-sky-500 selection:text-zinc-950">
        <Navbar />
        {children}
      </body>
    </html>
  );
}
