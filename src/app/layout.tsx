import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "DynoPro Telemetry | Official Dynamometer Timing & Power Analytics",
  description: "Real-time chassis and hub dynamometer telemetry, verified power curves, and live event standings.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen flex flex-col antialiased selection:bg-sky-500 selection:text-zinc-950">
        <Navbar />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-zinc-800/80 bg-zinc-950/90 py-6 px-4 sm:px-6 text-xs text-zinc-500">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-3">
            <p className="font-semibold text-zinc-400">
              DynoPro Telemetry Network • Precision Power & Torque Analytics
            </p>
            <p>Supports Dynojet • Mainline • Mustang • Dynapack • HyperPower • MAHA</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
