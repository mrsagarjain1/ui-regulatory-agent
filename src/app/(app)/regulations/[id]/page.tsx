"use client";

import { use, useState, useEffect } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { format } from "date-fns";
import {
  FileText,
  Download,
  RefreshCw,
  Calendar,
  BookOpen,
  Globe,
  Layers,
  Loader2,
  AlertTriangle,
  CheckSquare,
  Building,
  Users,
  Link2,
} from "lucide-react";
import { useRegulation, useReprocessRegulation } from "@/lib/hooks/use-regulations";
import { ApiClientError, getRegulationDownloadUrl } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/shared/error-state";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { toast } from "sonner";

const PDFViewer = dynamic(
  () => import("@/components/regulations/pdf-viewer"),
  {
    ssr: false,
    loading: () => (
      <Card>
        <CardContent className="space-y-3">
          <Skeleton className="h-[400px] w-full" />
        </CardContent>
      </Card>
    ),
  }
);

interface RegulationDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function RegulationDetailPage({
  params,
}: RegulationDetailPageProps) {
  const { id } = use(params);
  const { data: regulation, isLoading, error } = useRegulation(id);
  const reprocessMutation = useReprocessRegulation();
  const [activeTab, setActiveTab] = useState<"text" | "pdf">("text");
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = document.documentElement.scrollTop;
      const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      setScrollProgress(scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // --- Loading State ---
  if (isLoading) {
    return <RegulationDetailSkeleton />;
  }

  // --- Error / 404 State ---
  if (error) {
    const is404 =
      error instanceof ApiClientError && error.statusCode === 404;

    if (is404) {
      return (
        <ErrorState
          title="Document not found"
          description="The regulation you are looking for does not exist or has been removed."
          backLink={{ label: "Back to Regulations", href: "/regulations" }}
        />
      );
    }

    return (
      <ErrorState
        title="Failed to load regulation"
        description={
          error instanceof ApiClientError
            ? error.detail
            : "An unexpected error occurred."
        }
        backLink={{ label: "Back to Regulations", href: "/regulations" }}
      />
    );
  }

  if (!regulation) {
    return null;
  }

  // --- Success State ---
  return (
    <article className="mx-auto max-w-4xl space-y-6">
      {/* Reading progress bar */}
      <div className="fixed top-0 left-0 right-0 z-50 h-0.5 bg-transparent">
        <div className="h-full bg-primary transition-all duration-150 ease-out" style={{ width: `${scrollProgress}%` }} />
      </div>

      {/* Breadcrumbs */}
      <Breadcrumbs items={[
        { label: "Regulations", href: "/regulations" },
        { label: regulation.title_english },
      ]} />

      {/* Repealed warning banner */}
      {regulation.repealed && (
        <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950/30">
          <AlertTriangle className="size-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
          <div className="text-sm text-red-800 dark:text-red-200">
            <p className="font-medium">This regulation has been repealed</p>
            {regulation.repealed_by && (
              <p className="mt-1">
                Superseded by{" "}
                <Link
                  href={`/regulations/${regulation.repealed_by}`}
                  className="font-medium underline underline-offset-2 hover:text-red-900 dark:hover:text-red-100"
                >
                  {regulation.repealed_by}
                </Link>
              </p>
            )}
          </div>
        </div>
      )}

      {/* Not enriched indicator */}
      {!regulation.enriched && (
        <div className="flex items-center gap-2 rounded-lg border border-muted bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
          <Layers className="size-3.5" />
          This document hasn&apos;t been fully processed yet. Some fields may be incomplete.
        </div>
      )}

      {/* Page heading */}
      <header>
        <h1 className="text-2xl font-bold tracking-tight">
          {regulation.title_english}
        </h1>
        {regulation.title_hindi && (
          <p className="mt-2 text-lg text-muted-foreground">
            {regulation.title_hindi}
          </p>
        )}
      </header>

      {/* Metadata badges */}
      <section aria-label="Document metadata">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="default">{regulation.category}</Badge>
          {regulation.regulator && (
            <Badge variant="secondary">
              <Building className="size-3 mr-1" />
              {regulation.regulator}
            </Badge>
          )}
          {regulation.language && (
            <Badge variant="secondary">
              <Globe className="size-3 mr-1" />
              {regulation.language}
            </Badge>
          )}
          <Badge variant="outline">
            <Calendar className="size-3 mr-1" />
            {format(new Date(regulation.publication_date), "dd MMM yyyy")}
          </Badge>
          {regulation.date_of_applicability && (
            <Badge variant="outline">
              <Calendar className="size-3 mr-1" />
              Effective: {regulation.date_of_applicability}
            </Badge>
          )}
          {regulation.page_count !== null && (
            <Badge variant="outline">
              <BookOpen className="size-3 mr-1" />
              {regulation.page_count} {regulation.page_count === 1 ? "page" : "pages"}
            </Badge>
          )}
          <Badge variant="secondary">
            <Layers className="size-3 mr-1" />
            {regulation.processing_status}
          </Badge>
          {regulation.repealed && (
            <Badge variant="destructive">Repealed</Badge>
          )}
        </div>
      </section>

      {/* Line of Business */}
      {regulation.line_of_business.length > 0 && (
        <section aria-label="Line of business">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">Lines of Business:</span>
            {regulation.line_of_business.map((lob) => (
              <Badge key={lob} variant="outline" className="text-xs">
                {lob}
              </Badge>
            ))}
          </div>
        </section>
      )}

      {/* Summary */}
      {regulation.summary && (
        <section aria-label="Summary">
          <Card className="bg-muted/30">
            <CardContent>
              <p className="text-sm leading-relaxed">{regulation.summary}</p>
            </CardContent>
          </Card>
        </section>
      )}

      {/* Applicability Entities */}
      {regulation.applicability_entities && (
        <section aria-label="Applicability">
          <div className="flex items-start gap-2">
            <Users className="size-4 text-muted-foreground mt-0.5 shrink-0" />
            <div>
              <span className="text-xs font-medium text-muted-foreground">Applies to:</span>
              <p className="text-sm">{regulation.applicability_entities}</p>
            </div>
          </div>
        </section>
      )}

      {/* Repeals info */}
      {regulation.repeals_regulation && (
        <section aria-label="Supersedes">
          <div className="flex items-center gap-2 text-sm">
            <Link2 className="size-4 text-muted-foreground shrink-0" />
            <span className="text-muted-foreground">This regulation supersedes:</span>
            <Link
              href={`/regulations/${regulation.repeals_regulation}`}
              className="font-medium text-primary underline underline-offset-2 hover:text-primary/80"
            >
              {regulation.repeals_regulation}
            </Link>
          </div>
        </section>
      )}

      {/* Action Items */}
      {regulation.action_items.length > 0 && (
        <section aria-label="Action items">
          <Card>
            <CardContent>
              <div className="flex items-center gap-2 mb-3">
                <CheckSquare className="size-4 text-primary" />
                <h3 className="text-sm font-semibold">Action Items</h3>
              </div>
              <ol className="space-y-2 list-decimal list-inside">
                {regulation.action_items.map((item, index) => (
                  <li
                    key={index}
                    className="text-sm leading-relaxed text-foreground pl-1"
                  >
                    {item}
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        </section>
      )}

      {/* Action buttons */}
      <section aria-label="Document actions" className="sticky top-0 z-10 -mx-4 px-4 py-3 bg-background/95 backdrop-blur-sm border-b border-transparent [&:not(:first-child)]:border-border">
        <div className="flex flex-wrap items-center gap-3">
          <Link href={`/regulations/${id}/summary`}>
            <Button variant="default">
              <FileText className="size-4 mr-1.5" />
              Generate Summary
            </Button>
          </Link>
          {regulation.pdf_url !== null && (
            <Button
              variant="outline"
              onClick={() => {
                const url = getRegulationDownloadUrl(id);
                window.open(url, "_blank");
              }}
            >
              <Download className="size-4 mr-1.5" />
              Download PDF
            </Button>
          )}
          <Button
            variant="outline"
            disabled={reprocessMutation.isPending}
            onClick={() => {
              reprocessMutation.mutate(id, {
                onSuccess: (data) => {
                  toast.success(data.message);
                },
              });
            }}
          >
            {reprocessMutation.isPending ? (
              <Loader2 className="size-4 mr-1.5 animate-spin" />
            ) : (
              <RefreshCw className="size-4 mr-1.5" />
            )}
            Reprocess
          </Button>
        </div>
      </section>

      {/* Text/PDF tab switcher */}
      {regulation.pdf_url !== null ? (
        <>
          <section aria-label="Document content">
            <div className="flex items-center gap-1 rounded-lg border border-input p-0.5 w-fit mb-4">
              <button
                type="button"
                onClick={() => setActiveTab("text")}
                className={cn(
                  "rounded-md px-4 py-1.5 text-sm font-medium transition-colors",
                  activeTab === "text"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Full Text
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("pdf")}
                className={cn(
                  "rounded-md px-4 py-1.5 text-sm font-medium transition-colors",
                  activeTab === "pdf"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                PDF View
              </button>
            </div>

            {activeTab === "text" ? (
              <Card>
                <CardContent>
                  {regulation.full_text ? (
                    <div className="max-h-[600px] overflow-y-auto">
                      <pre className="whitespace-pre-wrap font-sans text-sm leading-7 text-foreground">
                        {regulation.full_text}
                      </pre>
                    </div>
                  ) : (
                    <p className="py-8 text-center text-muted-foreground">
                      Full text not available for this document.
                    </p>
                  )}
                </CardContent>
              </Card>
            ) : (
              <PDFViewer documentId={id} pdfUrl={regulation.pdf_url} />
            )}
          </section>
        </>
      ) : (
        <section aria-label="Full text">
          <Card>
            <CardContent>
              {regulation.full_text ? (
                <div className="max-h-[600px] overflow-y-auto">
                  <pre className="whitespace-pre-wrap font-sans text-sm leading-7 text-foreground">
                    {regulation.full_text}
                  </pre>
                </div>
              ) : (
                <p className="py-8 text-center text-muted-foreground">
                  Full text not available for this document.
                </p>
              )}
            </CardContent>
          </Card>
        </section>
      )}
    </article>
  );
}

// --- Skeleton Loading Layout ---
function RegulationDetailSkeleton() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Back link placeholder */}
      <Skeleton className="h-4 w-36" />

      {/* Title skeleton */}
      <div className="space-y-3">
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-6 w-1/2" />
      </div>

      {/* Badges skeleton */}
      <div className="flex flex-wrap gap-2">
        <Skeleton className="h-5 w-20 rounded-full" />
        <Skeleton className="h-5 w-24 rounded-full" />
        <Skeleton className="h-5 w-28 rounded-full" />
        <Skeleton className="h-5 w-16 rounded-full" />
        <Skeleton className="h-5 w-22 rounded-full" />
      </div>

      {/* Action buttons skeleton */}
      <div className="flex gap-3">
        <Skeleton className="h-8 w-36 rounded-lg" />
        <Skeleton className="h-8 w-32 rounded-lg" />
        <Skeleton className="h-8 w-28 rounded-lg" />
      </div>

      {/* Full text card skeleton */}
      <Card>
        <CardContent className="space-y-3">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-full" />
        </CardContent>
      </Card>
    </div>
  );
}
