import * as React from "react";
import { Bell, Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export interface HeaderProps extends React.HTMLAttributes<HTMLElement> {
  title?: string;
  onMenuToggle?: () => void;
  academicYear?: string;
  userInitials?: string;
  actions?: React.ReactNode;
}

export function Header({
  title = "Dashboard",
  onMenuToggle,
  academicYear = "2026–2027",
  userInitials = "AD",
  actions,
  className,
  ...props
}: HeaderProps) {
  return (
    <header
      className={cn(
        "sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-surface-border bg-white px-4 sm:px-6 shadow-subtle",
        className
      )}
      {...props}
    >
      <div className="flex items-center gap-3">
        {onMenuToggle && (
          <button
            type="button"
            onClick={onMenuToggle}
            className="md:hidden -ml-1 p-2 text-slate-600 hover:text-slate-900 rounded-md hover:bg-slate-100"
            aria-label="Open mobile menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        )}
        <h2 className="text-lg font-bold text-slate-900 tracking-tight sm:text-xl">
          {title}
        </h2>
      </div>

      <div className="flex items-center gap-3 sm:gap-4">
        {academicYear && (
          <span className="hidden sm:inline-flex items-center rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 border border-slate-200">
            Session: {academicYear}
          </span>
        )}

        {actions}

        <button
          type="button"
          className="relative p-2 text-slate-500 hover:text-slate-800 rounded-full hover:bg-slate-100 transition-colors"
          aria-label="View notifications"
        >
          <Bell className="h-5 w-5" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-brand-indigo" />
        </button>

        <Avatar className="h-8 w-8 cursor-pointer">
          <AvatarFallback className="bg-brand-navy text-white text-xs">
            {userInitials}
          </AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}
