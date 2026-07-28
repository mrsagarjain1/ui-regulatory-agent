"use client";

import { AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

interface FreshnessBannerProps {
  warning: string;
}

export function FreshnessBanner({ warning }: FreshnessBannerProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800",
        "dark:bg-amber-950/40 dark:text-amber-200"
      )}
    >
      <AlertTriangle className="size-4 shrink-0 text-amber-500 dark:text-amber-400" />
      <span>{warning}</span>
    </div>
  );
}
