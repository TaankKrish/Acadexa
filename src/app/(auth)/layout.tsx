import Link from "next/link";
import { GraduationCap, ShieldCheck } from "lucide-react";
import { siteConfig } from "@/config/site";

/**
 * Shared layout for all authentication pages (login, signup, forgot-password, reset-password).
 * Implements the Stitch "Institutional Modernity" light blueprint grid aesthetic.
 */
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col justify-between bg-surface-canvas bg-grid-pattern selection:bg-brand-indigo selection:text-white">
      {/* Top Navigation Bar */}
      <header className="w-full border-b border-slate-200/80 bg-white/90 backdrop-blur-sm px-4 sm:px-8 py-3.5 shadow-subtle">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-navy text-white shadow-sm group-hover:bg-slate-800 transition-colors">
              <GraduationCap className="h-5 w-5 text-brand-indigo" />
            </div>
            <div className="flex items-center gap-2">
              <span className="font-heading text-lg font-bold tracking-tight text-brand-navy">
                {siteConfig.name}
              </span>
              <span className="hidden sm:inline-block text-slate-300">|</span>
              <span className="hidden sm:inline-block text-xs font-medium text-slate-500">
                CBSE Affiliated Institutional Network
              </span>
            </div>
          </Link>

          {/* Institutional Status Badge */}
          <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 shadow-subtle text-xs text-slate-600">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span className="font-semibold text-slate-700">CBSE Portal</span>
            <span className="text-slate-400">•</span>
            <span className="text-slate-500 font-mono text-[11px]">ACTIVE</span>
          </div>
        </div>
      </header>

      {/* Main Form Canvas */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 my-6 sm:my-10">
        <div className="w-full max-w-md">
          {children}
        </div>
      </main>

      {/* Bottom Legal & Support Footer */}
      <footer className="w-full border-t border-slate-200 bg-white/90 backdrop-blur-sm py-4 px-4 sm:px-8 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <div className="flex items-center gap-1.5 text-slate-600">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <span>Protected by Acadexa Multi-Tenant Security Shield</span>
          </div>
          <div className="flex items-center gap-4 text-slate-500">
            <span>CBSE OASIS Standard</span>
            <span>•</span>
            <span>IT Security Policy</span>
            <span>•</span>
            <span>© {new Date().getFullYear()} {siteConfig.name}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
