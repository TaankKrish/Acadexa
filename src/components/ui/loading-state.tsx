import * as React from "react";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

export interface LoadingStateProps extends React.HTMLAttributes<HTMLDivElement> {
  message?: string;
  size?: "sm" | "default" | "lg";
}

export function LoadingState({
  message = "Loading data...",
  size = "default",
  className,
  ...props
}: LoadingStateProps) {
  return (
    <div
      className={cn(
        "flex min-h-[200px] flex-col items-center justify-center space-y-3 p-6 text-center",
        className
      )}
      role="status"
      aria-live="polite"
      {...props}
    >
      <Spinner size={size} />
      {message && <p className="text-sm font-medium text-slate-500">{message}</p>}
    </div>
  );
}
