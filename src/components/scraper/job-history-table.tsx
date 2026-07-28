"use client";

import { format } from "date-fns";
import { JobStatusBadge } from "./job-status-badge";
import type { ScrapeJobHistory } from "@/lib/api-types";

interface JobHistoryTableProps {
  jobs: ScrapeJobHistory[];
}

/**
 * JobHistoryTable - renders a table of recent scrape job history.
 *
 * Columns: Job ID (truncated), Status, Discovered, Downloaded, Errors, Started, Completed.
 * Uses JobStatusBadge for status display. Responsive with horizontal scroll on mobile.
 */
export function JobHistoryTable({ jobs }: JobHistoryTableProps) {
  if (jobs.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-muted/30 p-8 text-center">
        <p className="text-sm text-muted-foreground">No job history available.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/50">
            <th className="px-4 py-3 text-left font-medium text-muted-foreground">
              Job ID
            </th>
            <th className="px-4 py-3 text-left font-medium text-muted-foreground">
              Status
            </th>
            <th className="px-4 py-3 text-right font-medium text-muted-foreground">
              Discovered
            </th>
            <th className="px-4 py-3 text-right font-medium text-muted-foreground">
              Downloaded
            </th>
            <th className="px-4 py-3 text-right font-medium text-muted-foreground">
              Errors
            </th>
            <th className="px-4 py-3 text-left font-medium text-muted-foreground">
              Started
            </th>
            <th className="px-4 py-3 text-left font-medium text-muted-foreground">
              Completed
            </th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => (
            <tr
              key={job.job_id}
              className="border-b border-border last:border-b-0 transition-colors hover:bg-muted/30"
            >
              <td className="px-4 py-3 font-mono text-xs">
                {job.job_id.slice(0, 8)}
              </td>
              <td className="px-4 py-3">
                <JobStatusBadge status={job.status} />
              </td>
              <td className="px-4 py-3 text-right tabular-nums">
                {job.documents_discovered}
              </td>
              <td className="px-4 py-3 text-right tabular-nums">
                {job.documents_downloaded}
              </td>
              <td className="px-4 py-3 text-right tabular-nums">
                <span className={job.errors_count > 0 ? "text-red-600 dark:text-red-400 font-medium" : ""}>
                  {job.errors_count}
                </span>
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-xs text-muted-foreground">
                {formatDateTime(job.started_at)}
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-xs text-muted-foreground">
                {job.completed_at ? formatDateTime(job.completed_at) : "-"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function formatDateTime(dateString: string): string {
  try {
    return format(new Date(dateString), "MMM d, yyyy HH:mm");
  } catch {
    return dateString;
  }
}
