"use client";

import * as React from "react";
import { X, GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";
import type { NavItem } from "@/components/layout/Sidebar";

export interface MobileNavProps {
  open: boolean;
  onClose: () => void;
  schoolName?: string;
  navItems?: NavItem[];
}

export function MobileNav({
  open,
  onClose,
  schoolName = "Acadexa CBSE School",
  navItems = [],
}: MobileNavProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 md:hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div className="fixed inset-y-0 left-0 w-3/4 max-w-xs bg-brand-navy p-6 shadow-xl flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-indigo text-white">
                <GraduationCap className="h-5 w-5" />
              </div>
              <span className="font-bold text-white text-sm truncate">{schoolName}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1 rounded-md"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={cn(
                    "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium",
                    item.active
                      ? "bg-brand-indigo text-white"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.title}</span>
                </a>
              );
            })}
          </nav>
        </div>

        <div className="text-xs text-slate-500 border-t border-white/10 pt-4">
          Acadexa Multi-Tenant ERP
        </div>
      </div>
    </div>
  );
}
