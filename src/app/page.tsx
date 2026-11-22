import { 
  Building2, 
  ShieldCheck, 
  GraduationCap, 
  Users, 
  ClipboardCheck, 
  FileSpreadsheet, 
  CheckCircle2
} from "lucide-react";
import { siteConfig } from "@/config/site";

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-50 border-b border-surface-border bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-navy text-white shadow-sm ring-1 ring-white/20">
              <GraduationCap className="h-6 w-6 text-brand-indigo" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-brand-navy">
                {siteConfig.name}
              </span>
              <span className="hidden text-xs font-semibold text-slate-500 sm:inline sm:ml-2 border-l border-slate-300 pl-2">
                CBSE School ERP
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-brand-indigo ring-1 ring-inset ring-blue-700/10">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-indigo animate-pulse" />
              Phase 1 Baseline Active
            </span>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="relative overflow-hidden bg-gradient-to-b from-white to-surface-canvas py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 shadow-sm mb-8">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              Multi-Tenant Architecture with PostgreSQL Row Level Security (RLS)
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-brand-navy sm:text-6xl max-w-4xl mx-auto leading-tight">
              The Cloud Operating System for{" "}
              <span className="text-brand-indigo">Modern CBSE Schools</span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600 leading-relaxed">
              Purpose-built for private Indian schools with 500 to 2,000 students. Unifying 
              school operations, student attendance, continuous assessments, and CBSE terminal report cards 
              into a unified, high-performance platform.
            </p>

            {/* Architecture Verification Banner */}
            <div className="mt-10 mx-auto max-w-3xl rounded-xl border border-surface-border bg-white p-6 shadow-sm text-left">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Engineering Foundation Status
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Milestone 1 Initialized
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                <div>
                  <div className="text-slate-400 text-xs">Framework</div>
                  <div className="font-semibold text-slate-900 mt-0.5">Next.js 15</div>
                </div>
                <div>
                  <div className="text-slate-400 text-xs">Runtime</div>
                  <div className="font-semibold text-slate-900 mt-0.5">React 19 / Node 22</div>
                </div>
                <div>
                  <div className="text-slate-400 text-xs">Backend Engine</div>
                  <div className="font-semibold text-slate-900 mt-0.5">PostgreSQL 17 (RLS)</div>
                </div>
                <div>
                  <div className="text-slate-400 text-xs">Type Safety</div>
                  <div className="font-semibold text-slate-900 mt-0.5">TypeScript Strict</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4 Pillars Section */}
        <section className="py-16 bg-white border-t border-surface-border">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-2xl font-bold tracking-tight text-brand-navy sm:text-3xl">
                Engineered for CBSE Operational Excellence
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Core architectural capabilities implemented throughout Phase 1 and Phase 2
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Feature 1 */}
              <div className="rounded-xl border border-surface-border bg-surface-canvas p-6 hover:shadow-md transition-shadow">
                <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center text-brand-indigo mb-4">
                  <Building2 className="h-5 w-5" />
                </div>
                <h3 className="font-semibold text-slate-900 text-base">Airtight Multi-Tenancy</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Row-level isolation backed by PostgreSQL RLS ensures each school operates with total data privacy on a shared platform.
                </p>
              </div>

              {/* Feature 2 */}
              <div className="rounded-xl border border-surface-border bg-surface-canvas p-6 hover:shadow-md transition-shadow">
                <div className="h-10 w-10 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-600 mb-4">
                  <ClipboardCheck className="h-5 w-5" />
                </div>
                <h3 className="font-semibold text-slate-900 text-base">One-Click Roll Call</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Class teachers record session attendance in seconds with auto-present defaults, instant shortfall flags, and guardian alerts.
                </p>
              </div>

              {/* Feature 3 */}
              <div className="rounded-xl border border-surface-border bg-surface-canvas p-6 hover:shadow-md transition-shadow">
                <div className="h-10 w-10 rounded-lg bg-amber-100 flex items-center justify-center text-amber-600 mb-4">
                  <FileSpreadsheet className="h-5 w-5" />
                </div>
                <h3 className="font-semibold text-slate-900 text-base">CBSE Assessment Engine</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Native support for Periodic Tests, Half-Yearly, Annual exams, scholastic/co-scholastic grading, and PDF report cards.
                </p>
              </div>

              {/* Feature 4 */}
              <div className="rounded-xl border border-surface-border bg-surface-canvas p-6 hover:shadow-md transition-shadow">
                <div className="h-10 w-10 rounded-lg bg-purple-100 flex items-center justify-center text-purple-600 mb-4">
                  <Users className="h-5 w-5" />
                </div>
                <h3 className="font-semibold text-slate-900 text-base">5 Dedicated Portals</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Role-specific experiences for Principal, Administrator, Teacher, Student, and Parent with multi-child guardian switching.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-surface-border bg-brand-navy text-white py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-brand-indigo" />
            <span className="font-bold tracking-tight text-sm">Acadexa Platform</span>
            <span className="text-slate-400 text-xs ml-2">© 2026 Acadexa SaaS. All rights reserved.</span>
          </div>

          <div className="flex items-center gap-6 text-xs text-slate-400">
            <span>Next.js 15 App Router</span>
            <span>Tailwind CSS</span>
            <span>Supabase PostgreSQL 17</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
