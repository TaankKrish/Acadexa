"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronsUpDown, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { switchActiveSchoolAction } from "@/lib/tenant/actions";
import type { AvailableSchoolMembership, SchoolRole } from "@/types/tenant";

interface SchoolSwitcherProps {
  currentSchoolId: string;
  currentSchoolName: string;
  currentRole: SchoolRole;
  availableSchools: AvailableSchoolMembership[];
  variant?: "sidebar" | "header";
}

const ROLE_DISPLAY_NAMES: Record<SchoolRole, string> = {
  principal: "Principal",
  school_admin: "School Admin",
  teacher: "Teacher",
  student: "Student",
  parent: "Parent / Guardian",
};

const ROLE_BADGE_VARIANTS: Record<
  SchoolRole,
  "default" | "secondary" | "success" | "warning" | "outline"
> = {
  principal: "default",
  school_admin: "secondary",
  teacher: "success",
  student: "outline",
  parent: "warning",
};

export function SchoolSwitcher({
  currentSchoolId,
  currentSchoolName,
  currentRole,
  availableSchools,
  variant = "sidebar",
}: SchoolSwitcherProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = React.useState(false);
  const [isPending, setIsPending] = React.useState(false);
  const [selectedId, setSelectedId] = React.useState(currentSchoolId);
  const [error, setError] = React.useState<string | null>(null);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // Handle switching
  async function handleSelectSchool(schoolId: string) {
    if (schoolId === currentSchoolId || isPending) {
      setIsOpen(false);
      return;
    }

    setIsPending(true);
    setError(null);
    setSelectedId(schoolId);

    try {
      const result = await switchActiveSchoolAction(schoolId);
      if (result.success) {
        setIsOpen(false);
        router.refresh();
      } else {
        setError(result.error ?? "Failed to switch school");
        setSelectedId(currentSchoolId);
      }
    } catch {
      setError("An unexpected error occurred while switching schools.");
      setSelectedId(currentSchoolId);
    } finally {
      setIsPending(false);
    }
  }

  const schoolInitial = currentSchoolName.charAt(0).toUpperCase() || "S";
  const hasMultiple = availableSchools.length > 1;

  // Single School Membership
  if (!hasMultiple) {
    return (
      <div className={`flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white p-2.5 shadow-subtle ${variant === "sidebar" ? "w-full" : ""}`}>
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-indigo font-bold text-white text-base shadow-sm">
          {schoolInitial}
        </div>
        <div className="flex flex-col min-w-0 text-left">
          <span className="text-sm font-bold text-slate-900 truncate leading-tight">
            {currentSchoolName}
          </span>
          <div className="flex items-center gap-1.5 mt-0.5">
            <Badge
              variant={ROLE_BADGE_VARIANTS[currentRole] ?? "default"}
              className="text-[10px] px-1.5 py-0 uppercase"
            >
              {ROLE_DISPLAY_NAMES[currentRole] ?? currentRole}
            </Badge>
          </div>
        </div>
      </div>
    );
  }

  // Multiple School Memberships: Interactive Switcher Dropdown
  return (
    <div className={`relative ${variant === "sidebar" ? "w-full" : "inline-block"}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        disabled={isPending}
        className={`w-full flex items-center justify-between gap-2.5 rounded-lg border border-slate-200 bg-white p-2 text-left shadow-subtle transition-all hover:bg-slate-50 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-indigo focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label="Switch active school"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-indigo font-bold text-white text-sm shadow-sm">
            {schoolInitial}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-bold text-slate-900 truncate leading-tight">
              {currentSchoolName}
            </span>
            <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider truncate">
              {ROLE_DISPLAY_NAMES[currentRole] ?? currentRole}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0 text-slate-400">
          {isPending ? (
            <Spinner size="sm" />
          ) : (
            <ChevronsUpDown className="h-4 w-4" />
          )}
        </div>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute left-0 z-50 mt-1.5 w-full min-w-[260px] max-w-sm origin-top-left rounded-xl border border-slate-200 bg-white p-1.5 shadow-dropdown animate-in fade-in-50 zoom-in-95">
          <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-100 mb-1">
            Switch Affiliated School ({availableSchools.length})
          </div>

          {error && (
            <div className="mb-2 flex items-center gap-1.5 rounded-md bg-rose-50 p-2 text-xs text-semantic-danger border border-rose-200">
              <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-1 max-h-60 overflow-y-auto">
            {availableSchools.map((item) => {
              const isCurrent = item.schoolId === selectedId;
              const itemInitial = item.schoolName.charAt(0).toUpperCase() || "S";
              return (
                <button
                  key={item.schoolId}
                  type="button"
                  onClick={() => handleSelectSchool(item.schoolId)}
                  disabled={isPending}
                  className={`w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors ${
                    isCurrent
                      ? "bg-blue-50/80 font-semibold text-brand-navy border border-blue-100"
                      : "text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                  role="option"
                  aria-selected={isCurrent}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-slate-100 text-slate-800 text-xs font-bold">
                      {itemInitial}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="leading-tight text-xs font-semibold text-slate-900 truncate">
                        {item.schoolName}
                      </span>
                      <span className="text-[10px] text-slate-500 font-normal">
                        Role: {ROLE_DISPLAY_NAMES[item.role] ?? item.role}
                      </span>
                    </div>
                  </div>
                  {isCurrent && (
                    <Check className="h-4 w-4 text-brand-indigo shrink-0 ml-2" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
