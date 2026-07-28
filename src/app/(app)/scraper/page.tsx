"use client";

import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, FileText, Download, SkipForward, XCircle } from "lucide-react";

import { useScraperStatus, useScraperHistory } from "@/lib/hooks/use-scraper";
import { queryKeys } from "@/lib/query-keys";
import type { ScrapeJobStatusType } from "@/lib/api-types";

import { ScraperTriggerForm } from "@/components/scraper/trigger-form";
import { JobStatusBadge } from "@/components/scraper/job-status-badge";
import { JobHistoryTable } from "@/components/scraper/job-history-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const MAX_POLLS = 120;

export default function ScraperAdminPage() {
  const queryClient = useQueryClient();
  const pollCountRef = useRef(0);
  const [shouldPoll, setShouldPoll] = useState(false);
  const [pollLimitReached, setPollLimitReached] = useState(false);

  const {
    data: statusData,
    isLoading: isStatusLoading,
  } = useScraperStatus({
    refetchInterval: shouldPoll ? 5000 : undefined,
  });

  const {
    data: historyData,
    isLoading: isHistoryLoading,
  } = useScraperHistory(20);

  const currentStatus = statusData?.status as ScrapeJobStatusType | undefined;
  const isNeverScraped = statusData?.job_id === "none";

  // Watch status changes to manage polling
  useEffect(() => {
    if (!currentStatus || isNeverScraped) return;

    const isActive = currentStatus === "pending" || currentStatus === "running";

    if (isActive) {
      // Start/continue polling
      if (!pollLimitReached) {
        setShouldPoll(true);
      }
    } else {
      // Terminal state - stop polling and reset
      setShouldPoll(false);
      pollCountRef.current = 0;
      setPollLimitReached(false);

      // Refetch history when job completes or fails
      queryClient.invalidateQueries({ queryKey: queryKeys.scraper.history(20) });
    }
  }, [currentStatus, isNeverScraped, pollLimitReached, queryClient]);

  // Track poll count when polling is active
  useEffect(() => {
    if (!shouldPoll) return;

    const interval = setInterval(() => {
      pollCountRef.current += 1;

      if (pollCountRef.current >= MAX_POLLS) {
        setShouldPoll(false);
        setPollLimitReached(true);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [shouldPoll]);

  // After a successful trigger, the status will change to "pending"
  // which is handled by the first useEffect above

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Scraper Administration</h1>
        <p className="mt-1 text-muted-foreground">
          Trigger scraping jobs, monitor progress, and manage failed documents.
        </p>
      </header>

      {/* Current Status Section */}
      <Card>
        <CardHeader>
          <CardTitle>Current Job Status</CardTitle>
        </CardHeader>
        <CardContent>
          {isStatusLoading ? (
            <StatusSkeleton />
          ) : statusData && isNeverScraped ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <p className="text-sm font-medium text-foreground">No scrapes run yet</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Click Trigger Scrape below to start your first scraping job.
              </p>
            </div>
          ) : statusData ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-muted-foreground">Status:</span>
                <JobStatusBadge status={statusData.status} />
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <MetricCard
                  icon={<FileText className="h-4 w-4 text-blue-500" />}
                  label="Discovered"
                  value={statusData.documents_discovered}
                />
                <MetricCard
                  icon={<Download className="h-4 w-4 text-green-500" />}
                  label="Downloaded"
                  value={statusData.documents_downloaded}
                />
                <MetricCard
                  icon={<SkipForward className="h-4 w-4 text-slate-500" />}
                  label="Skipped"
                  value={statusData.documents_skipped}
                />
                <MetricCard
                  icon={<XCircle className="h-4 w-4 text-red-500" />}
                  label="Errors"
                  value={statusData.errors_count}
                />
              </div>

              {pollLimitReached && (
                <div className="flex items-center gap-2 rounded-md border border-amber-200 bg-amber-50 p-3 dark:border-amber-800 dark:bg-amber-950">
                  <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  <p className="text-sm text-amber-700 dark:text-amber-300">
                    Job is taking longer than expected. Please refresh manually.
                  </p>
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No status data available.</p>
          )}
        </CardContent>
      </Card>

      {/* Trigger Form Section */}
      <ScraperTriggerForm />

      {/* History Table Section */}
      <section className="space-y-4" aria-label="Job history">
        <h2 className="text-xl font-semibold tracking-tight">Job History</h2>
        {isHistoryLoading ? (
          <HistorySkeleton />
        ) : historyData ? (
          <JobHistoryTable jobs={historyData} />
        ) : (
          <p className="text-sm text-muted-foreground">No history data available.</p>
        )}
      </section>
    </div>
  );
}

// --- Internal components ---

function MetricCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
}) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-3">
      {icon}
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-lg font-semibold tabular-nums">{value}</p>
      </div>
    </div>
  );
}

function StatusSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-6 w-24" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full rounded-lg" />
        ))}
      </div>
    </div>
  );
}

function HistorySkeleton() {
  return (
    <div className="space-y-2">
      <Skeleton className="h-10 w-full rounded-lg" />
      {Array.from({ length: 5 }).map((_, i) => (
        <Skeleton key={i} className="h-12 w-full rounded-lg" />
      ))}
    </div>
  );
}
