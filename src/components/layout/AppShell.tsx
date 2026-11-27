"use client";

import * as React from "react";
import { Sidebar, type NavItem } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { MobileNav } from "@/components/layout/MobileNav";
import { ContentArea } from "@/components/layout/ContentArea";
import type { AvailableSchoolMembership, SchoolRole } from "@/types/tenant";

export interface AppShellProps {
  children: React.ReactNode;
  title?: string;
  schoolName?: string;
  role?: string;
  navItems?: NavItem[];
  academicYear?: string;
  userInitials?: string;
  userEmail?: string;
  schoolId?: string;
  schoolRole?: SchoolRole;
  availableSchools?: AvailableSchoolMembership[];
  breadcrumbs?: Array<{ label: string; href?: string }>;
  actions?: React.ReactNode;
  fullWidth?: boolean;
}

export function AppShell({
  children,
  title,
  schoolName = "Acadexa CBSE School",
  role = "Administrator",
  navItems = [],
  academicYear,
  userInitials = "AD",
  userEmail,
  schoolId,
  schoolRole,
  availableSchools = [],
  breadcrumbs,
  actions,
  fullWidth = false,
}: AppShellProps) {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <div className="flex min-h-screen bg-surface-canvas">
      {/* Desktop Sidebar (Light Theme) */}
      <Sidebar
        schoolName={schoolName}
        role={role}
        navItems={navItems}
        schoolId={schoolId}
        schoolRole={schoolRole}
        availableSchools={availableSchools}
      />

      {/* Mobile Drawer */}
      <MobileNav
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        schoolName={schoolName}
        navItems={navItems}
      />

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden min-w-0">
        <Header
          title={title}
          onMenuToggle={() => setMobileOpen(true)}
          academicYear={academicYear}
          userInitials={userInitials}
          userEmail={userEmail}
          userRole={role}
          breadcrumbs={breadcrumbs}
          actions={actions}
        />
        <ContentArea fullWidth={fullWidth}>{children}</ContentArea>
      </div>
    </div>
  );
}
