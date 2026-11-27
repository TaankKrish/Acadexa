"use client";

import * as React from "react";
import { Bell, Menu, Search, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export interface HeaderProps extends React.HTMLAttributes<HTMLElement> {
  title?: string;
  onMenuToggle?: () => void;
  academicYear?: string;
  userInitials?: string;
  userEmail?: string;
  userRole?: string;
  breadcrumbs?: Array<{ label: string; href?: string }>;
  actions?: React.ReactNode;
}

export function Header({
  onMenuToggle,
  academicYear,
  userInitials = "AD",
  userEmail,
  userRole,
  breadcrumbs = [{ label: "Dashboard", href: "/dashboard" }, { label: "Overview" }],
  actions,
  className,
  ...props
}: HeaderProps) {
  // Format current date dynamically (never hardcoded)
  const [currentDateStr, setCurrentDateStr] = React.useState<string>("");

  React.useEffect(() => {
    const now = new Date();
    setCurrentDateStr(
      now.toLocaleDateString("en-GB", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    );
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 shadow-subtle",
        className
      )}
      {...props}
    >
      {/* Left Section: Mobile toggle & Breadcrumbs */}
      <div className="flex items-center gap-3">
        {onMenuToggle && (
          <button
            type="button"
            onClick={onMenuToggle}
            className="md:hidden -ml-1 p-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100"
            aria-label="Open mobile navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        )}

        {/* Breadcrumb Trail */}
        <nav className="flex items-center gap-1.5 text-xs text-slate-500" aria-label="Breadcrumb">
          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={crumb.label}>
              {idx > 0 && <span className="text-slate-300">/</span>}
              <span
                className={cn(
                  idx === breadcrumbs.length - 1
                    ? "font-semibold text-slate-800"
                    : "text-slate-500 hover:text-slate-700"
                )}
              >
                {crumb.label}
              </span>
            </React.Fragment>
          ))}
        </nav>
      </div>

      {/* Middle Section: Clear disabled search input (explicitly disabled per instructions) */}
      <div className="hidden lg:flex items-center flex-1 max-w-md mx-6">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            disabled
            placeholder="Search students, staff, records... (Phase 2)"
            className="w-full h-8 pl-9 pr-12 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-400 cursor-not-allowed placeholder:text-slate-400 focus:outline-none"
            aria-disabled="true"
          />
          <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-mono text-slate-400">
            ⌘K
          </kbd>
        </div>
      </div>

      {/* Right Section: Date indicator, notification bell, & user profile card */}
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Dynamic Live Date display */}
        {currentDateStr && (
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-600 rounded-lg border border-slate-200 px-2.5 py-1 bg-slate-50/60 font-medium">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            <span>{currentDateStr}</span>
          </div>
        )}

        {/* Academic Session Badge (only if available) */}
        {academicYear && (
          <span className="hidden xl:inline-flex items-center rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-brand-indigo border border-blue-200">
            Session: {academicYear}
          </span>
        )}

        {actions}

        {/* Notifications Icon */}
        <button
          type="button"
          className="relative p-2 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-colors"
          aria-label="View notifications"
          title="Notifications"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-brand-indigo ring-2 ring-white" />
        </button>

        {/* Profile Card */}
        <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
          <Avatar className="h-8 w-8 rounded-lg border border-slate-200">
            <AvatarFallback className="bg-brand-navy font-bold text-white text-xs rounded-lg">
              {userInitials}
            </AvatarFallback>
          </Avatar>
          {(userEmail || userRole) && (
            <div className="hidden md:flex flex-col text-left">
              <span className="text-xs font-bold text-slate-900 leading-tight max-w-[140px] truncate">
                {userEmail?.split("@")[0] ?? "User"}
              </span>
              {userRole && (
                <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider leading-none mt-0.5">
                  {userRole}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
