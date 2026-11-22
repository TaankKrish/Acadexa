"use client";

import * as React from "react";
import { Sidebar, type NavItem } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { MobileNav } from "@/components/layout/MobileNav";
import { ContentArea } from "@/components/layout/ContentArea";

export interface AppShellProps {
  children: React.ReactNode;
  title?: string;
  schoolName?: string;
  role?: string;
  navItems?: NavItem[];
  academicYear?: string;
  userInitials?: string;
  actions?: React.ReactNode;
  fullWidth?: boolean;
}

export function AppShell({
  children,
  title,
  schoolName = "Acadexa CBSE School",
  role = "Administrator",
  navItems = [],
  academicYear = "2026–2027",
  userInitials = "AD",
  actions,
  fullWidth = false,
}: AppShellProps) {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <div className="flex min-h-screen bg-surface-canvas">
      {/* Desktop Sidebar */}
      <Sidebar schoolName={schoolName} role={role} navItems={navItems} />

      {/* Mobile Drawer */}
      <MobileNav
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        schoolName={schoolName}
        navItems={navItems}
      />

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header
          title={title}
          onMenuToggle={() => setMobileOpen(true)}
          academicYear={academicYear}
          userInitials={userInitials}
          actions={actions}
        />
        <ContentArea fullWidth={fullWidth}>{children}</ContentArea>
      </div>
    </div>
  );
}
