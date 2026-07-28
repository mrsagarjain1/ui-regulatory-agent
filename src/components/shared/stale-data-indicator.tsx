import { cn } from "@/lib/utils";
import { AlertTriangle } from "lucide-react";

interface StaleDataIndicatorProps {
  className?: string;
}

export function StaleDataIndicator({ className }: StaleDataIndicatorProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:border-amber-800/50 dark:bg-amber-950/30 dark:text-amber-200",
        className
      )}
      role="status"
      aria-live="polite"
    >
      <AlertTriangle className="size-4 shrink-0" />
      <span>Data may be outdated</span>
    </div>
  );
}
