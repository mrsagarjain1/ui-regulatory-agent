"use client";

import { useHealthPoll } from "@/lib/hooks/use-health-poll";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

/**
 * Health Indicator - shows backend connectivity status.
 *
 * Displays a colored dot (green = healthy, red = unhealthy, gray = unknown)
 * with a "Backend" label. After 3 consecutive failures, shows a tooltip
 * warning that the backend may be offline.
 */
export function HealthIndicator() {
  const { status, consecutiveFailures } = useHealthPoll();

  const dotColorClass =
    status === "healthy"
      ? "bg-green-500"
      : status === "unhealthy"
        ? "bg-red-500"
        : "bg-gray-400";

  const showWarningTooltip = consecutiveFailures >= 3;

  const indicator = (
    <div className="flex items-center gap-2 px-3 py-2">
      <span
        className={`inline-block h-2.5 w-2.5 rounded-full transition-colors duration-300 ${dotColorClass}`}
        aria-hidden="true"
      />
      <span className="text-xs text-muted-foreground">Backend</span>
      {status === "unhealthy" && (
        <span className="sr-only">Backend is unhealthy</span>
      )}
      {status === "healthy" && (
        <span className="sr-only">Backend is healthy</span>
      )}
    </div>
  );

  if (showWarningTooltip) {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger render={<div role="status" tabIndex={0} aria-label="Backend health status" />}>{indicator}</TooltipTrigger>
          <TooltipContent side="right">
            Backend may be offline. Please verify it&apos;s running.
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return <div role="status" aria-label="Backend health status">{indicator}</div>;
}
