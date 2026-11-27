"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  GraduationCap,
  LayoutDashboard,
  BookOpen,
  Users,
  Briefcase,
  CalendarCheck,
  Award,
  Megaphone,
  Settings,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { logoutAction } from "@/lib/auth/actions";
import { SchoolSwitcher } from "@/components/tenant/SchoolSwitcher";
import type { AvailableSchoolMembership, SchoolRole } from "@/types/tenant";

export interface NavItem {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  active?: boolean;
  badge?: string;
  disabled?: boolean;
}

export interface SidebarProps extends React.HTMLAttributes<HTMLElement> {
  schoolName?: string;
  role?: string;
  navItems?: NavItem[];
  collapsed?: boolean;
  schoolId?: string;
  schoolRole?: SchoolRole;
  availableSchools?: AvailableSchoolMembership[];
}

const DEFAULT_MODULES: NavItem[] = [
  {
    title: "Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Academics",
    href: "/academics",
    icon: BookOpen,
    disabled: true,
  },
  {
    title: "Students",
    href: "/students",
    icon: Users,
    disabled: true,
  },
  {
    title: "Teachers",
    href: "/teachers",
    icon: Briefcase,
    disabled: true,
  },
  {
    title: "Attendance",
    href: "/attendance",
    icon: CalendarCheck,
    disabled: true,
  },
  {
    title: "Examinations",
    href: "/examinations",
    icon: Award,
    disabled: true,
  },
  {
    title: "Communication",
    href: "/communication",
    icon: Megaphone,
    disabled: true,
  },
  {
    title: "Settings",
    href: "/settings",
    icon: Settings,
    disabled: true,
  },
];

export function Sidebar({
  schoolName,
  navItems = [],
  collapsed = false,
  schoolId,
  schoolRole,
  availableSchools = [],
  className,
  ...props
}: SidebarProps) {
  const pathname = usePathname();

  // Merge default modules with any passed nav items
  const items = navItems.length > 0 ? navItems : DEFAULT_MODULES;

  return (
    <aside
      className={cn(
        "hidden md:flex flex-col border-r border-slate-200 bg-white text-slate-800 transition-all duration-300",
        collapsed ? "w-16" : "w-64",
        className
      )}
      {...props}
    >
      {/* Brand & Logo Header */}
      <div className="flex h-16 items-center justify-between border-b border-slate-100 px-4">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-navy text-white shadow-sm">
            <GraduationCap className="h-5 w-5 text-brand-indigo" />
          </div>
          {!collapsed && (
            <div className="flex items-baseline gap-1.5">
              <span className="font-heading text-base font-bold tracking-tight text-brand-navy">
                Acadexa
              </span>
              <span className="rounded bg-blue-50 px-1 py-0.2 text-[10px] font-semibold text-brand-indigo border border-blue-200">
                CBSE
              </span>
            </div>
          )}
        </Link>
      </div>

      {/* Institutional School Switcher Widget */}
      {!collapsed && schoolId && schoolRole && (
        <div className="p-3 border-b border-slate-100 bg-slate-50/50">
          <SchoolSwitcher
            currentSchoolId={schoolId}
            currentSchoolName={schoolName ?? "Acadexa Platform"}
            currentRole={schoolRole}
            availableSchools={availableSchools}
            variant="sidebar"
          />
        </div>
      )}

      {/* Navigation Modules */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-4">
        {!collapsed && (
          <div className="px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            School Modules
          </div>
        )}

        <nav className="space-y-1">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = item.active ?? pathname === item.href;
            const isDisabled = item.disabled && !isActive;

            if (isDisabled) {
              return (
                <div
                  key={item.title}
                  className="group flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium text-slate-400 cursor-not-allowed opacity-60"
                  title="Scheduled for upcoming roadmap phase"
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0 text-slate-400" />
                    {!collapsed && <span>{item.title}</span>}
                  </div>
                  {!collapsed && (
                    <span className="text-[9px] text-slate-400 uppercase tracking-widest font-mono">
                      Soon
                    </span>
                  )}
                </div>
              );
            }

            return (
              <Link
                key={item.title}
                href={item.href}
                className={cn(
                  "group flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition-colors",
                  isActive
                    ? "bg-blue-50/90 text-brand-indigo font-bold border border-blue-100 shadow-subtle"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                <div className="flex items-center gap-2.5">
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0 transition-colors",
                      isActive
                        ? "text-brand-indigo"
                        : "text-slate-400 group-hover:text-slate-700"
                    )}
                  />
                  {!collapsed && <span>{item.title}</span>}
                </div>
                {!collapsed && item.badge && (
                  <span className="rounded-full bg-blue-100 px-1.5 py-0.5 text-[10px] font-semibold text-brand-indigo">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Footer: Telemetry & Sign Out */}
      <div className="border-t border-slate-100 p-3 space-y-2 bg-slate-50/40">
        {!collapsed && (
          <div className="flex items-center justify-between rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] text-slate-600">
            <div className="flex items-center gap-1.5 font-medium">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span>Cloud Sync Active</span>
            </div>
            <ShieldCheck className="h-3.5 w-3.5 text-slate-400" />
          </div>
        )}

        <form action={logoutAction}>
          <button
            type="submit"
            className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-rose-50 hover:text-semantic-danger transition-colors"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </form>
      </div>
    </aside>
  );
}
