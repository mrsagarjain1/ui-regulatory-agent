"use client";

import { format, parseISO } from "date-fns";

import type { ProcessingStatus, RegulationSummary } from "@/lib/api-types";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface RegulationCardProps {
  regulation: RegulationSummary;
  onClick: (documentId: string) => void;
}

const categoryColors: Record<string, string> = {
  Circular: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
  Notification: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  Guideline: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
  Master_Circular: "bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300",
  Exposure_Draft: "bg-pink-100 text-pink-800 dark:bg-pink-950 dark:text-pink-300",
  Order: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
  Act: "bg-slate-100 text-slate-800 dark:bg-slate-900 dark:text-slate-300",
  Rule: "bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300",
  Regulation: "bg-cyan-100 text-cyan-800 dark:bg-cyan-950 dark:text-cyan-300",
  Notice: "bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300",
  AML_CFT: "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300",
};

const statusConfig: Record<
  ProcessingStatus,
  { color: string; label: string }
> = {
  chunked: { color: "bg-green-500", label: "Ready" },
  extracted: { color: "bg-blue-500", label: "Extracted" },
  downloaded: { color: "bg-yellow-500", label: "Downloaded" },
  pending: { color: "bg-gray-400", label: "Pending" },
  download_failed: { color: "bg-red-500", label: "Failed" },
  extraction_failed: { color: "bg-red-500", label: "Failed" },
};

function formatPublicationDate(dateString: string): string {
  try {
    return format(parseISO(dateString), "dd MMM yyyy");
  } catch {
    return dateString;
  }
}

export function RegulationCard({ regulation, onClick }: RegulationCardProps) {
  const status = statusConfig[regulation.processing_status];

  return (
    <Card
      className={cn(
        "cursor-pointer transition-all duration-200",
        "hover:shadow-[0_4px_20px_-4px] hover:shadow-primary/15 hover:-translate-y-0.5",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:shadow-[0_0_12px_-2px] focus-visible:shadow-primary/20",
        regulation.repealed && "opacity-75"
      )}
      onClick={() => onClick(regulation.document_id)}
      role="button"
      tabIndex={0}
      aria-label={`View regulation: ${regulation.title_english}`}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick(regulation.document_id);
        }
      }}
    >
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="line-clamp-2" title={regulation.title_english || undefined}>
            {regulation.title_english || regulation.title_hindi || "Untitled Document"}
          </CardTitle>
          <div className="flex shrink-0 items-center gap-1.5">
            {regulation.repealed ? (
              <Badge variant="destructive" className="text-[10px]">
                Repealed
              </Badge>
            ) : (
              <>
                <span
                  className={cn("h-2 w-2 rounded-full", status.color)}
                  aria-label={`Status: ${status.label}`}
                />
                <span className="text-xs text-muted-foreground">
                  {status.label}
                </span>
              </>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {/* Summary */}
        {regulation.summary && (
          <p className="text-xs text-muted-foreground line-clamp-2">
            {regulation.summary}
          </p>
        )}

        {/* Badges row */}
        <div className="flex flex-wrap items-center gap-2">
          <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium", categoryColors[regulation.category] ?? "bg-secondary text-secondary-foreground")}>
            {regulation.category.replace("_", " ")}
          </span>
          {regulation.line_of_business.length > 0 &&
            regulation.line_of_business.map((lob) => (
              <Badge
                key={lob}
                variant="outline"
                className="text-[10px] font-normal"
              >
                {lob}
              </Badge>
            ))}
          <span className="text-xs text-muted-foreground">
            {formatPublicationDate(regulation.publication_date)}
          </span>
        </div>

        {/* Not enriched indicator */}
        {!regulation.enriched && (
          <p className="text-[10px] text-muted-foreground/60 italic">
            Not yet enriched
          </p>
        )}
      </CardContent>
    </Card>
  );
}
