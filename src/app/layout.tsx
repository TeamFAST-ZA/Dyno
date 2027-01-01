import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "DynoPro Live | Official Dynamometer Timing & Power Analytics",
  description: "Real-time chassis and hub dynamometer timing, verified power curves, and live event standings.",
  icons: {
    icon: "/logo.svg?v=2",
    apple: "/logo.svg?v=2",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen flex flex-col antialiased selection:bg-red-600 selection:text-white">
        <Navbar />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-zinc-800/80 bg-zinc-950/90 py-6 px-4 sm:px-6 text-xs text-zinc-500">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-3">
            <p className="font-semibold text-zinc-400">
              DynoPro Live Network • Precision Power & Torque Analytics
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link href="/about" className="text-zinc-200 hover:text-red-400 font-bold uppercase tracking-wider transition">
                About Platform
              </Link>
              <span>•</span>
              <span>Dynojet • Mainline • Mustang • Dynapack • HyperPower • MAHA</span>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
