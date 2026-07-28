"use client";

import { FileText, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SourceCitation } from "@/lib/api-types";

interface CitationCardProps {
  source: SourceCitation;
  onNavigate: (documentId: string) => void;
}

export function CitationCard({ source, onNavigate }: CitationCardProps) {
  return (
    <span
      role="button"
      tabIndex={0}
      onClick={() => onNavigate(source.document_id)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onNavigate(source.document_id);
        }
      }}
      className={cn(
        "relative group inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/50 px-3 py-1 text-xs font-medium transition-colors",
        "hover:bg-muted hover:border-foreground/20 cursor-pointer",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1"
      )}
    >
      <span className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap rounded bg-foreground px-2 py-1 text-[10px] text-background shadow-sm">
        Click to view document
      </span>
      <FileText className="size-3 shrink-0 text-muted-foreground" />
      <span className="truncate max-w-[200px]">{source.title}</span>
      {source.reference_number && (
        <span className="text-muted-foreground">
          ({source.reference_number})
        </span>
      )}
      {source.pdf_url && (
        <a
          href={source.pdf_url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="ml-0.5 text-muted-foreground hover:text-foreground transition-colors"
          aria-label={`Download PDF for ${source.title}`}
        >
          <ExternalLink className="size-3" />
        </a>
      )}
    </span>
  );
}
