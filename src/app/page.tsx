"use client";

import * as React from "react";
import { 
  Building2, 
  ShieldCheck, 
  GraduationCap, 
  Users, 
  ClipboardCheck, 
  FileSpreadsheet, 
  CheckCircle2,
  Code2,
  Layers,
  Sparkles,
  ExternalLink
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { StatusIndicator } from "@/components/ui/status-indicator";
import { 
  Table, 
  TableHeader, 
  TableBody, 
  TableHead, 
  TableRow, 
  TableCell 
} from "@/components/ui/table";

export default function LandingPage() {
  const [activeTab, setActiveTab] = React.useState<"overview" | "components">("overview");

  return (
    <div className="flex min-h-screen flex-col bg-surface-canvas">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-50 border-b border-surface-border bg-white/95 backdrop-blur-md shadow-subtle">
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
                CBSE Multi-Tenant ERP
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <nav className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setActiveTab("overview")}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                  activeTab === "overview"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Architecture
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("components")}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
                  activeTab === "components"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Design System
              </button>
            </nav>

            <Badge variant="default" className="hidden sm:inline-flex gap-1.5 py-1 px-3">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-indigo animate-pulse" />
              Phase 1 / M2 Ready
            </Badge>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="relative overflow-hidden bg-gradient-to-b from-white to-surface-canvas py-12 sm:py-20 border-b border-surface-border">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 shadow-subtle mb-6">
              <ShieldCheck className="h-4 w-4 text-semantic-success" />
              Enterprise Multi-Tenancy • PostgreSQL 17 Row Level Security
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-brand-navy sm:text-6xl max-w-4xl mx-auto leading-tight">
              The Cloud Operating System for{" "}
              <span className="text-brand-indigo">Modern CBSE Schools</span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base sm:text-lg text-slate-600 leading-relaxed">
              Engineered specifically for private Indian schools with 500 to 2,000 students. Unifying 
              institutional operations, student attendance, continuous assessments, and CBSE report cards 
              into a unified, high-performance platform.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button size="lg" onClick={() => setActiveTab("components")}>
                <Layers className="mr-2 h-4 w-4" />
                Explore UI Design System
              </Button>
              <Button variant="outline" size="lg" asChild>
                <a href="https://github.com/TaankKrish/Acadexa" target="_blank" rel="noreferrer">
                  <Code2 className="mr-2 h-4 w-4 text-slate-600" />
                  GitHub Repository
                  <ExternalLink className="ml-1.5 h-3.5 w-3.5 opacity-60" />
                </a>
              </Button>
            </div>
          </div>
        </section>

        {/* Dynamic View: Architecture Overview vs Component Showcase */}
        {activeTab === "overview" ? (
          <section className="py-12 sm:py-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
              {/* Alert Notification */}
              <Alert variant="info" className="bg-blue-50/80 border-blue-200">
                <AlertTitle className="text-brand-indigo font-bold">
                  Phase 1 / Milestone 2 Verified Foundation
                </AlertTitle>
                <AlertDescription className="text-blue-900 mt-1">
                  The design token system, accessible Radix UI primitives, application shell layouts, and 
                  feedback components are active. Backend tables and Supabase Auth integration will commence in Milestone 3.
                </AlertDescription>
              </Alert>

              {/* 4 Architectural Pillars */}
              <div>
                <div className="text-center mb-8">
                  <h2 className="text-2xl font-bold text-brand-navy">Core Architectural Pillars</h2>
                  <p className="text-sm text-slate-500 mt-1">Engineered according to the approved Phase 0 specifications</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <Card>
                    <CardHeader>
                      <div className="h-10 w-10 rounded-lg bg-blue-50 flex items-center justify-center text-brand-indigo mb-2">
                        <Building2 className="h-5 w-5" />
                      </div>
                      <CardTitle className="text-base">Row-Level Multi-Tenancy</CardTitle>
                      <CardDescription>
                        Engine-enforced isolation through PostgreSQL Row Level Security (RLS) ensures total school privacy.
                      </CardDescription>
                    </CardHeader>
                  </Card>

                  <Card>
                    <CardHeader>
                      <div className="h-10 w-10 rounded-lg bg-emerald-50 flex items-center justify-center text-semantic-success mb-2">
                        <ClipboardCheck className="h-5 w-5" />
                      </div>
                      <CardTitle className="text-base">Fast-Entry Attendance</CardTitle>
                      <CardDescription>
                        One-click roll-call registers with auto-present defaults, instant shortfall flags, and guardian alerts.
                      </CardDescription>
                    </CardHeader>
                  </Card>

                  <Card>
                    <CardHeader>
                      <div className="h-10 w-10 rounded-lg bg-amber-50 flex items-center justify-center text-semantic-warning mb-2">
                        <FileSpreadsheet className="h-5 w-5" />
                      </div>
                      <CardTitle className="text-base">CBSE Assessment Engine</CardTitle>
                      <CardDescription>
                        Standardized Periodic Tests, Half-Yearly, Annual exams, scholastic grading, and PDF report cards.
                      </CardDescription>
                    </CardHeader>
                  </Card>

                  <Card>
                    <CardHeader>
                      <div className="h-10 w-10 rounded-lg bg-purple-50 flex items-center justify-center text-purple-600 mb-2">
                        <Users className="h-5 w-5" />
                      </div>
                      <CardTitle className="text-base">5 Dedicated Portals</CardTitle>
                      <CardDescription>
                        Tailored experiences for Principal, Administrator, Teacher, Student, and Parent with multi-child switching.
                      </CardDescription>
                    </CardHeader>
                  </Card>
                </div>
              </div>

              {/* Verified Baseline Ledger */}
              <Card className="bg-white">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">Verified System Baseline</CardTitle>
                      <CardDescription>Audited runtime stack and connected services</CardDescription>
                    </div>
                    <Badge variant="success">All Systems Verified</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                    <div className="rounded-lg bg-surface-canvas p-3 border border-surface-border">
                      <div className="text-xs text-slate-500">Framework</div>
                      <div className="font-semibold text-slate-900 mt-0.5">Next.js 15.1 (App Router)</div>
                    </div>
                    <div className="rounded-lg bg-surface-canvas p-3 border border-surface-border">
                      <div className="text-xs text-slate-500">Language & UI</div>
                      <div className="font-semibold text-slate-900 mt-0.5">React 19 / TypeScript 5.7</div>
                    </div>
                    <div className="rounded-lg bg-surface-canvas p-3 border border-surface-border">
                      <div className="text-xs text-slate-500">Backend Engine</div>
                      <div className="font-semibold text-slate-900 mt-0.5">PostgreSQL 17.11 (Supabase)</div>
                    </div>
                    <div className="rounded-lg bg-surface-canvas p-3 border border-surface-border">
                      <div className="text-xs text-slate-500">Styling Tokens</div>
                      <div className="font-semibold text-slate-900 mt-0.5">Tailwind CSS + Radix UI</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>
        ) : (
          /* Component Showcase View */
          <section className="py-12 sm:py-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
              <div className="text-center">
                <Badge variant="default" className="mb-2">Design Tokens in Action</Badge>
                <h2 className="text-2xl sm:text-3xl font-bold text-brand-navy">
                  Reusable UI Component Foundation
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Built on Radix UI headless primitives and Tailwind CSS design tokens
                </p>
              </div>

              {/* Buttons & Badges */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">1. Interactive Buttons & Badges</CardTitle>
                  <CardDescription>Accessible button variants with focus rings and semantic status badges</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h4 className="text-xs font-semibold uppercase text-slate-400 mb-3 tracking-wider">Button Variants</h4>
                    <div className="flex flex-wrap items-center gap-3">
                      <Button variant="default">Primary Indigo</Button>
                      <Button variant="primary">Oxford Navy</Button>
                      <Button variant="outline">Outline</Button>
                      <Button variant="secondary">Secondary</Button>
                      <Button variant="success">Success</Button>
                      <Button variant="destructive">Destructive</Button>
                      <Button variant="ghost">Ghost</Button>
                      <Button size="sm">Small</Button>
                      <Button size="lg">Large</Button>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold uppercase text-slate-400 mb-3 tracking-wider">Semantic Badges</h4>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="default">Default</Badge>
                      <Badge variant="primary">Oxford Navy</Badge>
                      <Badge variant="success">Present</Badge>
                      <Badge variant="warning">Under Review</Badge>
                      <Badge variant="danger">Absent</Badge>
                      <Badge variant="info">Circular</Badge>
                      <Badge variant="outline">Outline</Badge>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold uppercase text-slate-400 mb-3 tracking-wider">Workflow Status Indicators</h4>
                    <div className="flex flex-wrap items-center gap-3">
                      <StatusIndicator status="present" />
                      <StatusIndicator status="absent" />
                      <StatusIndicator status="late" />
                      <StatusIndicator status="excused" />
                      <StatusIndicator status="draft" />
                      <StatusIndicator status="submitted" />
                      <StatusIndicator status="published" />
                      <StatusIndicator status="active" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Data Table Primitive */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">2. Standard Data Table Foundation</CardTitle>
                  <CardDescription>
                    Official CBSE 9-Point Grading Scale model (Factual academic reference standard)
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Marks Range (%)</TableHead>
                        <TableHead>Grade</TableHead>
                        <TableHead>Grade Point</TableHead>
                        <TableHead>Performance Assessment</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <TableRow>
                        <TableCell className="font-semibold tabular-nums">91 – 100</TableCell>
                        <TableCell><Badge variant="success">A1</Badge></TableCell>
                        <TableCell className="tabular-nums font-mono">10.0</TableCell>
                        <TableCell className="text-slate-600">Outstanding</TableCell>
                        <TableCell><StatusIndicator status="published" label="Approved" /></TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="font-semibold tabular-nums">81 – 90</TableCell>
                        <TableCell><Badge variant="default">A2</Badge></TableCell>
                        <TableCell className="tabular-nums font-mono">9.0</TableCell>
                        <TableCell className="text-slate-600">Excellent</TableCell>
                        <TableCell><StatusIndicator status="published" label="Approved" /></TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="font-semibold tabular-nums">71 – 80</TableCell>
                        <TableCell><Badge variant="default">B1</Badge></TableCell>
                        <TableCell className="tabular-nums font-mono">8.0</TableCell>
                        <TableCell className="text-slate-600">Very Good</TableCell>
                        <TableCell><StatusIndicator status="published" label="Approved" /></TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="font-semibold tabular-nums">61 – 70</TableCell>
                        <TableCell><Badge variant="secondary">B2</Badge></TableCell>
                        <TableCell className="tabular-nums font-mono">7.0</TableCell>
                        <TableCell className="text-slate-600">Good</TableCell>
                        <TableCell><StatusIndicator status="published" label="Approved" /></TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="font-semibold tabular-nums">33 – 40</TableCell>
                        <TableCell><Badge variant="warning">D</Badge></TableCell>
                        <TableCell className="tabular-nums font-mono">4.0</TableCell>
                        <TableCell className="text-slate-600">Marginal (Passing)</TableCell>
                        <TableCell><StatusIndicator status="late" label="Borderline" /></TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="font-semibold tabular-nums">Below 33</TableCell>
                        <TableCell><Badge variant="danger">E</Badge></TableCell>
                        <TableCell className="tabular-nums font-mono">0.0</TableCell>
                        <TableCell className="text-semantic-danger font-medium">Needs Improvement</TableCell>
                        <TableCell><StatusIndicator status="absent" label="Remedial" /></TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>

              {/* Feedback Alerts */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Alert variant="success">
                  <AlertTitle className="text-emerald-800 font-bold">Standard Success Alert</AlertTitle>
                  <AlertDescription className="text-emerald-900 mt-1">
                    Demonstrating accessible status notifications for completed attendance roll-calls.
                  </AlertDescription>
                </Alert>

                <Alert variant="warning">
                  <AlertTitle className="text-amber-800 font-bold">Standard Warning Alert</AlertTitle>
                  <AlertDescription className="text-amber-900 mt-1">
                    Demonstrating warning indicators for unsubmitted periodic test mark sheets.
                  </AlertDescription>
                </Alert>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-surface-border bg-brand-navy text-white py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-brand-indigo" />
            <span className="font-bold tracking-tight text-sm">Acadexa School ERP</span>
            <span className="text-slate-400 text-xs ml-2">© 2026 Acadexa SaaS. Phase 1 Design System.</span>
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-400">
            <span className="flex items-center gap-1">
              <Sparkles className="h-3 w-3 text-brand-indigo" />
              Tailwind Design Tokens
            </span>
            <span className="flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3 text-emerald-400" />
              Radix Primitives
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
