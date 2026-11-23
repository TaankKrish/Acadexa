import { redirect } from "next/navigation";
import { getTenantContext } from "@/lib/tenant/context";
import { logoutAction } from "@/lib/auth/actions";
import { AppShell } from "@/components/layout/AppShell";
import { SchoolSwitcher } from "@/components/tenant/SchoolSwitcher";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ShieldCheck,
  ShieldAlert,
  LayoutDashboard,
  Building2,
  Lock,
} from "lucide-react";
import type { SchoolRole } from "@/types/tenant";

const ROLE_DISPLAY_NAMES: Record<SchoolRole, string> = {
  principal: "Principal",
  school_admin: "School Administrator",
  teacher: "Teacher",
  student: "Student",
  parent: "Parent / Guardian",
};

export default async function DashboardPage() {
  const result = await getTenantContext();

  // If unauthenticated, redirect to login page
  if (result.status === "unauthenticated") {
    redirect("/login?redirect=/dashboard");
  }

  const navItems = [
    {
      title: "Overview",
      href: "/dashboard",
      icon: LayoutDashboard,
      active: true,
    },
  ];

  // 1. Authenticated User with NO School Memberships: Safe Empty State
  if (result.status === "no_school") {
    return (
      <AppShell
        title="Dashboard"
        schoolName="Acadexa Platform"
        role="Unaffiliated User"
        navItems={navItems}
        userInitials={result.email ? result.email.substring(0, 2).toUpperCase() : "US"}
      >
        <div className="space-y-6 max-w-2xl mx-auto py-8">
          <Alert variant="warning" className="bg-amber-50 border-amber-200">
            <ShieldAlert className="h-5 w-5 text-amber-600" />
            <AlertTitle className="text-amber-900 font-bold text-base">
              No Active School Membership Found
            </AlertTitle>
            <AlertDescription className="text-amber-800 mt-2 space-y-2">
              <p>
                Your authenticated account (<strong>{result.email ?? result.userId}</strong>) is verified, but has not yet been linked to an active school on the Acadexa platform.
              </p>
              <p className="text-xs text-amber-700">
                In strict compliance with Acadexa multi-tenant security architecture, self-service school creation and unauthorized role self-assignment are strictly prohibited. Please contact your school principal or administrative office to be enrolled.
              </p>
            </AlertDescription>
          </Alert>

          <Card className="border-surface-border">
            <CardHeader>
              <CardTitle className="text-lg">Account Identity Details</CardTitle>
              <CardDescription>
                Provide these details to your school administrator for provisioning
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-lg border border-surface-border bg-surface-canvas p-4 space-y-2">
                <div className="text-xs font-semibold uppercase text-slate-400">Authenticated User ID</div>
                <div className="font-mono text-xs text-slate-900 break-all select-all">
                  {result.userId}
                </div>
              </div>

              <div className="pt-2">
                <form action={logoutAction}>
                  <Button variant="outline" size="sm" type="submit">
                    Sign out
                  </Button>
                </form>
              </div>
            </CardContent>
          </Card>
        </div>
      </AppShell>
    );
  }

  // 2. Authenticated User with Verified Tenant Context
  const { context } = result;

  return (
    <AppShell
      title="Dashboard"
      schoolName={context.schoolName}
      role={ROLE_DISPLAY_NAMES[context.role] ?? context.role}
      navItems={navItems}
      userInitials={context.role.substring(0, 2).toUpperCase()}
    >
      <div className="space-y-6">
        {/* Header Ribbon with School Switcher */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-xl border border-surface-border bg-white p-4 shadow-subtle">
          <div>
            <h1 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Building2 className="h-5 w-5 text-brand-indigo" />
              <span>{context.schoolName}</span>
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Slug: <code className="font-mono text-slate-700">{context.schoolSlug}</code>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <SchoolSwitcher
              currentSchoolId={context.schoolId}
              currentSchoolName={context.schoolName}
              currentRole={context.role}
              availableSchools={context.availableSchools}
            />
          </div>
        </div>

        {/* Security Isolation Status Alert */}
        <Alert variant="success" className="bg-emerald-50 border-emerald-200">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          <AlertTitle className="text-emerald-900 font-bold">
            PostgreSQL Multi-Tenant Isolation Active
          </AlertTitle>
          <AlertDescription className="text-emerald-800 mt-1">
            Active school context resolved to <strong className="font-medium">{context.schoolName}</strong> with verified role{" "}
            <Badge variant="success" className="text-xs uppercase ml-1">
              {ROLE_DISPLAY_NAMES[context.role] ?? context.role}
            </Badge>
            . Row-Level Security (RLS) guarantees complete mathematical data isolation.
          </AlertDescription>
        </Alert>

        {/* Context Details Card */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Lock className="h-4 w-4 text-brand-navy" />
              Verified Tenant Context Metadata
            </CardTitle>
            <CardDescription>
              Phase 1 / Milestone 5 — Multi-School Tenant Resolution & Context Switcher
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
              <div className="rounded-lg border border-surface-border bg-surface-canvas p-4">
                <div className="text-xs font-semibold uppercase text-slate-400">School ID</div>
                <div className="font-mono text-xs text-slate-900 mt-1 break-all select-all">
                  {context.schoolId}
                </div>
              </div>

              <div className="rounded-lg border border-surface-border bg-surface-canvas p-4">
                <div className="text-xs font-semibold uppercase text-slate-400">Membership ID</div>
                <div className="font-mono text-xs text-slate-900 mt-1 break-all select-all">
                  {context.membershipId}
                </div>
              </div>

              <div className="rounded-lg border border-surface-border bg-surface-canvas p-4">
                <div className="text-xs font-semibold uppercase text-slate-400">Affiliated Schools Count</div>
                <div className="font-bold text-slate-900 mt-1">
                  {context.availableSchools.length} {context.availableSchools.length === 1 ? "School" : "Schools"}
                </div>
              </div>
            </div>

            <div className="pt-2">
              <form action={logoutAction}>
                <Button variant="outline" size="sm" type="submit">
                  Sign out
                </Button>
              </form>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
