"use client";

import * as React from "react";
import { GraduationCap, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export interface NavItem {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  active?: boolean;
  badge?: string;
}

export interface SidebarProps extends React.HTMLAttributes<HTMLElement> {
  schoolName?: string;
  role?: string;
  navItems?: NavItem[];
  collapsed?: boolean;
}

export function Sidebar({
  schoolName = "Acadexa CBSE School",
  role = "Administrator",
  navItems = [],
  collapsed = false,
  className,
  ...props
}: SidebarProps) {
  return (
    <aside
      className={cn(
        "hidden md:flex flex-col border-r border-surface-border bg-brand-navy text-white transition-all duration-300",
        collapsed ? "w-16" : "w-64",
        className
      )}
      {...props}
    >
      {/* Brand & School Context */}
      <div className="flex h-16 items-center gap-3 border-b border-white/10 px-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-indigo text-white shadow-sm">
          <GraduationCap className="h-5 w-5" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <h1 className="text-sm font-bold tracking-tight text-white truncate">
              {schoolName}
            </h1>
            <div className="mt-0.5">
              <Badge variant="default" className="text-[10px] py-0 px-1.5 bg-blue-900/60 text-blue-200 border-blue-700/50">
                {role}
              </Badge>
            </div>
          </div>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1 p-3 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <a
              key={item.href}
              href={item.href}
              className={cn(
                "group flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                item.active
                  ? "bg-brand-indigo text-white font-semibold"
                  : "text-slate-300 hover:bg-white/10 hover:text-white"
              )}
            >
              <Icon className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-white" />
              {!collapsed && (
                <span className="flex-1 truncate">{item.title}</span>
              )}
              {!collapsed && item.badge && (
                <span className="rounded-full bg-blue-500/30 px-2 py-0.5 text-xs text-blue-200">
                  {item.badge}
                </span>
              )}
            </a>
          );
        })}
      </nav>

      {/* Footer / User info placeholder */}
      <div className="border-t border-white/10 p-3">
        <button
          type="button"
          className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-slate-400 hover:bg-white/5 hover:text-white transition-colors"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </aside>
  );
}
