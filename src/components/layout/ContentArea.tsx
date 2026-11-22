import * as React from "react";
import { cn } from "@/lib/utils";

export interface ContentAreaProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  fullWidth?: boolean;
}

export function ContentArea({
  children,
  fullWidth = false,
  className,
  ...props
}: ContentAreaProps) {
  return (
    <main
      className={cn(
        "flex-1 p-4 sm:p-6 lg:p-8",
        !fullWidth && "mx-auto w-full max-w-7xl",
        className
      )}
      {...props}
    >
      {children}
    </main>
  );
}
