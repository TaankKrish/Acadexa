"use client";

import * as React from "react";
import Link from "next/link";
import {
  GraduationCap,
  CheckCircle2,
  Clock,
  ChevronDown,
  ChevronUp,
  Calendar,
  ShieldCheck,
  Home,
  Check,
} from "lucide-react";
import {
  type ProjectProgressData,
  type OverallProgressSummary,
  type MilestoneStatus,
  calculatePhaseProgress,
} from "@/config/project-progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

interface ProgressDashboardViewProps {
  data: ProjectProgressData;
  summary: OverallProgressSummary;
}

export function ProgressDashboardView({ data, summary }: ProgressDashboardViewProps) {
  const [filterStatus, setFilterStatus] = React.useState<"all" | MilestoneStatus>("all");
  const [expandedPhases, setExpandedPhases] = React.useState<Record<string, boolean>>({
    "phase-0": true,
    "phase-1": true, // Default open current and completed phases
  });
  const [expandedMilestones, setExpandedMilestones] = React.useState<Record<string, boolean>>({
    "P0-M1": true,
    "P1-M1": false,
    "P1-M2": false,
    "P1-M3": true,
    "P1-M4": true, // Highlight current upcoming
  });

  const togglePhase = (phaseId: string) => {
    setExpandedPhases((prev) => ({ ...prev, [phaseId]: !prev[phaseId] }));
  };

  const toggleMilestone = (milestoneId: string) => {
    setExpandedMilestones((prev) => ({ ...prev, [milestoneId]: !prev[milestoneId] }));
  };

  const expandAll = () => {
    const allP: Record<string, boolean> = {};
    const allM: Record<string, boolean> = {};
    data.phases.forEach((p) => {
      allP[p.id] = true;
      p.milestones.forEach((m) => {
        allM[m.id] = true;
      });
    });
    setExpandedPhases(allP);
    setExpandedMilestones(allM);
  };

  const collapseAll = () => {
    setExpandedPhases({});
    setExpandedMilestones({});
  };

  return (
    <div className="min-h-screen bg-surface-canvas text-slate-900 pb-16">
      {/* Top Header */}
      <header className="sticky top-0 z-40 border-b border-surface-border bg-white/95 backdrop-blur-md shadow-subtle">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-navy text-white shadow-sm ring-1 ring-white/20">
              <GraduationCap className="h-6 w-6 text-brand-indigo" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold tracking-tight text-brand-navy">
                  {data.projectName}
                </span>
                <Badge variant="primary" className="text-[10px] py-0 px-2 uppercase tracking-wide">
                  Dev Progress Tracker
                </Badge>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">
                Internal Development Tool • Milestone-Based Roadmap Engine
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-slate-500">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              Updated: {summary.lastUpdated}
            </span>
            <Button variant="outline" size="sm" asChild>
              <Link href="/">
                <Home className="mr-1.5 h-3.5 w-3.5" />
                Return to Home
              </Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* Top Disclaimer Banner */}
        <div className="rounded-lg border border-blue-200 bg-blue-50/70 p-4 text-xs text-blue-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-subtle">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-brand-indigo shrink-0" />
            <div>
              <span className="font-semibold">Internal Development Dashboard:</span> Calculated strictly from milestone statuses in{" "}
              <code className="bg-blue-100 px-1 py-0.5 rounded font-mono">src/config/project-progress.ts</code>. 
              This represents engineering progress across planned phases, not percentage of product features active in schools.
            </div>
          </div>
          <span className="inline-flex shrink-0 rounded bg-blue-200/60 px-2 py-1 text-[11px] font-medium text-blue-800">
            Node.js Development Only
          </span>
        </div>

        {/* Executive Summary Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Card 1: Overall Progress Percentage */}
          <Card className="lg:col-span-1 border-surface-border bg-white shadow-card">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                  Overall Development Progress
                </CardTitle>
                <Badge variant={summary.percentage > 0 ? "success" : "secondary"}>
                  {summary.completedMilestones} / {summary.totalMilestones} Milestones
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-baseline gap-3">
                <span className="text-5xl sm:text-6xl font-extrabold tracking-tight text-brand-navy tabular-nums">
                  {summary.percentage}%
                </span>
                <span className="text-xs text-slate-500 font-medium">
                  {summary.completedMilestones} of {summary.totalMilestones} Milestones Completed
                </span>
              </div>

              {/* Dynamic Progress Bar */}
              <div className="space-y-1.5">
                <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden ring-1 ring-slate-200/70">
                  <div
                    className="h-full bg-gradient-to-r from-brand-indigo to-blue-500 transition-all duration-500 rounded-full"
                    style={{ width: `${summary.percentage}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] text-slate-400 font-medium">
                  <span>Phase 0: Kickoff</span>
                  <span>Target: Phase 7 Pilot</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Card 2: Current Position (Phase & Milestone) */}
          <Card className="lg:col-span-1 border-surface-border bg-white shadow-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                Current Position
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="text-xs text-slate-400 font-medium">Active Phase</div>
                <div className="font-bold text-slate-900 text-base mt-0.5">
                  Phase {summary.currentPhase.number} — {summary.currentPhase.name}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  Duration: {summary.currentPhase.estimatedDuration}
                </div>
              </div>

              <Separator />

              <div>
                <div className="text-xs text-slate-400 font-medium flex items-center justify-between">
                  <span>Next Milestone</span>
                  <Badge variant="warning" className="text-[10px] py-0 px-1.5 uppercase">
                    Upcoming
                  </Badge>
                </div>
                <div className="font-semibold text-brand-indigo text-sm mt-0.5">
                  {summary.nextMilestone?.id}: {summary.nextMilestone?.title}
                </div>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                  {summary.nextMilestone?.description}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Card 3: Milestone Breakdown Metrics */}
          <Card className="lg:col-span-1 border-surface-border bg-white shadow-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                Milestone Status Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-3">
                  <div className="text-2xl font-bold text-semantic-success tabular-nums">
                    {summary.completedMilestones}
                  </div>
                  <div className="text-[11px] font-semibold text-emerald-800 uppercase tracking-wide mt-1">
                    Completed
                  </div>
                </div>

                <div className="rounded-lg border border-blue-200 bg-blue-50/60 p-3">
                  <div className="text-2xl font-bold text-brand-indigo tabular-nums">
                    {summary.inProgressMilestones}
                  </div>
                  <div className="text-[11px] font-semibold text-blue-800 uppercase tracking-wide mt-1">
                    In Progress
                  </div>
                </div>

                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <div className="text-2xl font-bold text-slate-700 tabular-nums">
                    {summary.upcomingMilestones}
                  </div>
                  <div className="text-[11px] font-semibold text-slate-600 uppercase tracking-wide mt-1">
                    Upcoming
                  </div>
                </div>
              </div>

              <div className="mt-4 text-xs text-slate-500 flex items-center justify-between border-t border-slate-100 pt-3">
                <span>Total Planned Milestones:</span>
                <span className="font-bold text-slate-900">{summary.totalMilestones}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Phase List & Milestone Timeline */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-surface-border pb-4">
            <div>
              <h2 className="text-xl font-bold text-brand-navy">Phase-Wise Progress & Roadmap</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Full breakdown of all 8 phases as defined in the master architectural plan
              </p>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-lg bg-slate-100 p-1 text-xs">
                {(["all", "completed", "upcoming"] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setFilterStatus(st)}
                    className={`rounded-md px-2.5 py-1 font-semibold capitalize transition-all ${
                      filterStatus === st
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <Button variant="outline" size="sm" onClick={expandAll} className="h-8 text-xs">
                Expand All
              </Button>
              <Button variant="outline" size="sm" onClick={collapseAll} className="h-8 text-xs">
                Collapse All
              </Button>
            </div>
          </div>

          {/* Phase Cards Accordion */}
          <div className="space-y-4">
            {data.phases.map((phase) => {
              const phaseSummary = calculatePhaseProgress(phase);
              const isExpanded = expandedPhases[phase.id];

              // Filter milestones based on active filter
              const filteredMilestones = phase.milestones.filter((m) => {
                if (filterStatus === "all") return true;
                return m.status === filterStatus;
              });

              if (filterStatus !== "all" && filteredMilestones.length === 0) {
                return null;
              }

              return (
                <div
                  key={phase.id}
                  className="rounded-xl border border-surface-border bg-white shadow-subtle overflow-hidden transition-all"
                >
                  {/* Phase Summary Bar */}
                  <div
                    onClick={() => togglePhase(phase.id)}
                    className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 sm:p-5 cursor-pointer hover:bg-slate-50/70 transition-colors gap-3"
                  >
                    <div className="flex items-start sm:items-center gap-3">
                      <div
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white ${
                          phaseSummary.percentage === 100
                            ? "bg-semantic-success"
                            : phaseSummary.percentage > 0
                            ? "bg-brand-indigo"
                            : "bg-slate-400"
                        }`}
                      >
                        P{phase.number}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-bold text-slate-900">
                            Phase {phase.number}: {phase.name}
                          </h3>
                          {phase.id === data.currentPhaseId && (
                            <Badge variant="default" className="text-[10px] py-0 px-2 animate-pulse">
                              Active Phase
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                          {phase.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                      <div className="w-36 sm:w-44 space-y-1">
                        <div className="flex justify-between text-xs font-semibold">
                          <span className="text-slate-500 text-[11px]">
                            {phaseSummary.completedMilestones}/{phaseSummary.totalMilestones} Milestones
                          </span>
                          <span className="text-slate-900 tabular-nums">
                            {phaseSummary.percentage}%
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden ring-1 ring-slate-200/60">
                          <div
                            className={`h-full transition-all duration-300 rounded-full ${
                              phaseSummary.percentage === 100
                                ? "bg-semantic-success"
                                : "bg-brand-indigo"
                            }`}
                            style={{ width: `${phaseSummary.percentage}%` }}
                          />
                        </div>
                      </div>

                      <div className="text-slate-400">
                        {isExpanded ? (
                          <ChevronUp className="h-5 w-5" />
                        ) : (
                          <ChevronDown className="h-5 w-5" />
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Expanded Milestone List */}
                  {isExpanded && (
                    <div className="border-t border-surface-border bg-surface-canvas p-4 sm:p-6 space-y-3">
                      {filteredMilestones.map((milestone) => {
                        const mExpanded = expandedMilestones[milestone.id];

                        return (
                          <div
                            key={milestone.id}
                            className={`rounded-lg border bg-white p-4 transition-all shadow-subtle ${
                              milestone.status === "completed"
                                ? "border-emerald-200"
                                : milestone.id === data.nextMilestoneId
                                ? "border-blue-300 ring-1 ring-blue-400/20"
                                : "border-surface-border"
                            }`}
                          >
                            <div
                              onClick={() => toggleMilestone(milestone.id)}
                              className="flex items-start sm:items-center justify-between cursor-pointer gap-2"
                            >
                              <div className="flex items-start sm:items-center gap-3">
                                {milestone.status === "completed" ? (
                                  <CheckCircle2 className="h-5 w-5 text-semantic-success shrink-0 mt-0.5 sm:mt-0" />
                                ) : milestone.status === "in_progress" ? (
                                  <Clock className="h-5 w-5 text-brand-indigo shrink-0 animate-spin mt-0.5 sm:mt-0" />
                                ) : (
                                  <div className="h-5 w-5 rounded-full border border-slate-300 flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
                                    <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                                  </div>
                                )}

                                <div>
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-mono text-xs font-bold text-slate-500">
                                      {milestone.id}
                                    </span>
                                    <span className="font-semibold text-sm text-slate-900">
                                      {milestone.title}
                                    </span>
                                    {milestone.id === data.nextMilestoneId && (
                                      <Badge variant="default" className="text-[10px] py-0 px-1.5">
                                        Next In Queue
                                      </Badge>
                                    )}
                                  </div>
                                  <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                                    {milestone.description}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-3 shrink-0">
                                <Badge
                                  variant={
                                    milestone.status === "completed"
                                      ? "success"
                                      : milestone.status === "in_progress"
                                      ? "default"
                                      : "outline"
                                  }
                                  className="capitalize text-xs"
                                >
                                  {milestone.status === "in_progress" ? "In Progress" : milestone.status}
                                </Badge>
                                <span className="text-slate-400">
                                  {mExpanded ? (
                                    <ChevronUp className="h-4 w-4" />
                                  ) : (
                                    <ChevronDown className="h-4 w-4" />
                                  )}
                                </span>
                              </div>
                            </div>

                            {/* Detailed Task Breakdown */}
                            {mExpanded && (
                              <div className="mt-4 pt-3 border-t border-slate-100 text-xs space-y-3">
                                {milestone.completedTasks.length > 0 && (
                                  <div>
                                    <div className="font-semibold text-emerald-800 uppercase tracking-wider text-[10px] mb-1.5 flex items-center gap-1">
                                      <Check className="h-3 w-3 text-emerald-600" />
                                      Completed Deliverables ({milestone.completedTasks.length})
                                    </div>
                                    <ul className="space-y-1 pl-4">
                                      {milestone.completedTasks.map((t, idx) => (
                                        <li key={idx} className="list-disc text-slate-700">
                                          {t}
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                )}

                                {milestone.pendingTasks.length > 0 && (
                                  <div>
                                    <div className="font-semibold text-slate-500 uppercase tracking-wider text-[10px] mb-1.5 flex items-center gap-1">
                                      <Clock className="h-3 w-3 text-slate-400" />
                                      Pending Tasks ({milestone.pendingTasks.length})
                                    </div>
                                    <ul className="space-y-1 pl-4">
                                      {milestone.pendingTasks.map((t, idx) => (
                                        <li key={idx} className="list-disc text-slate-600">
                                          {t}
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                )}

                                {milestone.completedAt && (
                                  <div className="text-[11px] text-slate-400 pt-1">
                                    Verified & Closed: {milestone.completedAt}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
