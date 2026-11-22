import * as React from "react";
import { cn } from "@/lib/utils";

export type StatusVariant =
  | "present"
  | "absent"
  | "late"
  | "excused"
  | "draft"
  | "submitted"
  | "published"
  | "active"
  | "inactive";

interface StatusIndicatorProps extends React.HTMLAttributes<HTMLSpanElement> {
  status: StatusVariant;
  label?: string;
}

const statusConfig: Record<
  StatusVariant,
  { dot: string; bg: string; text: string; defaultLabel: string }
> = {
  present: {
    dot: "bg-emerald-500",
    bg: "bg-emerald-50 text-emerald-700 border-emerald-200",
    text: "text-emerald-700",
    defaultLabel: "Present",
  },
  absent: {
    dot: "bg-rose-500",
    bg: "bg-rose-50 text-rose-700 border-rose-200",
    text: "text-rose-700",
    defaultLabel: "Absent",
  },
  late: {
    dot: "bg-amber-500",
    bg: "bg-amber-50 text-amber-700 border-amber-200",
    text: "text-amber-700",
    defaultLabel: "Late",
  },
  excused: {
    dot: "bg-blue-500",
    bg: "bg-blue-50 text-blue-700 border-blue-200",
    text: "text-blue-700",
    defaultLabel: "Excused",
  },
  draft: {
    dot: "bg-slate-400",
    bg: "bg-slate-100 text-slate-700 border-slate-200",
    text: "text-slate-700",
    defaultLabel: "Draft",
  },
  submitted: {
    dot: "bg-amber-500",
    bg: "bg-amber-50 text-amber-700 border-amber-200",
    text: "text-amber-700",
    defaultLabel: "Under Review",
  },
  published: {
    dot: "bg-emerald-500",
    bg: "bg-emerald-50 text-emerald-700 border-emerald-200",
    text: "text-emerald-700",
    defaultLabel: "Published",
  },
  active: {
    dot: "bg-emerald-500",
    bg: "bg-emerald-50 text-emerald-700 border-emerald-200",
    text: "text-emerald-700",
    defaultLabel: "Active",
  },
  inactive: {
    dot: "bg-slate-400",
    bg: "bg-slate-100 text-slate-600 border-slate-200",
    text: "text-slate-600",
    defaultLabel: "Inactive",
  },
};

export function StatusIndicator({
  status,
  label,
  className,
  ...props
}: StatusIndicatorProps) {
  const config = statusConfig[status] || statusConfig.draft;
  const displayText = label || config.defaultLabel;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium border",
        config.bg,
        className
      )}
      {...props}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", config.dot)} />
      {displayText}
    </span>
  );
}
