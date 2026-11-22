import * as React from "react";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface ErrorStateProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  message: string;
  retry?: () => void;
  retryLabel?: string;
}

export function ErrorState({
  title = "An error occurred",
  message,
  retry,
  retryLabel = "Try Again",
  className,
  ...props
}: ErrorStateProps) {
  return (
    <div
      className={cn(
        "flex min-h-[260px] flex-col items-center justify-center rounded-lg border border-rose-200 bg-rose-50/50 p-8 text-center",
        className
      )}
      role="alert"
      {...props}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-semantic-danger mb-4">
        <AlertCircle className="h-6 w-6" />
      </div>
      <h3 className="text-base font-semibold text-rose-900">{title}</h3>
      <p className="mt-1 text-sm text-rose-700 max-w-sm leading-relaxed">
        {message}
      </p>
      {retry && (
        <div className="mt-6">
          <Button variant="destructive" size="sm" onClick={retry}>
            {retryLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
