"use client";

import { Loader2, CheckCircle, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ScrapeJobStatusType } from "@/lib/api-types";

interface JobStatusBadgeProps {
  status: ScrapeJobStatusType;
}

const statusConfig: Record<
  ScrapeJobStatusType,
  { icon: React.ComponentType<{ className?: string }>; label: string; className: string; iconClassName: string }
> = {
  pending: {
    icon: Loader2,
    label: "Pending",
    className: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
    iconClassName: "animate-spin",
  },
  running: {
    icon: Loader2,
    label: "Running",
    className: "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
    iconClassName: "animate-spin [animation-duration:0.6s]",
  },
  completed: {
    icon: CheckCircle,
    label: "Completed",
    className: "bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300",
    iconClassName: "",
  },
  failed: {
    icon: XCircle,
    label: "Failed",
    className: "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300",
    iconClassName: "",
  },
};

/**
 * JobStatusBadge - displays a compact pill badge representing scraper job status.
 *
 * Visual indicators:
 * - pending → spinner icon + "Pending" text
 * - running → fast spinner + "Running" text (amber)
 * - completed → green check icon + "Completed" text
 * - failed → red X icon + "Failed" text
 */
export function JobStatusBadge({ status }: JobStatusBadgeProps) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
        config.className
      )}
    >
      <Icon className={cn("h-3 w-3", config.iconClassName)} aria-hidden="true" />
      {config.label}
    </span>
  );
}
