"use client";

import { use, useEffect, useRef } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  FileText,
  Users,
  Calendar,
  CheckSquare,
  Info,
} from "lucide-react";
import { useAgentSummarize } from "@/lib/hooks/use-agent";
import { ApiClientError } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/shared/error-state";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";

interface SummaryPageProps {
  params: Promise<{ id: string }>;
}

export default function SummaryPage({ params }: SummaryPageProps) {
  const { id } = use(params);
  const { mutate, data, isPending, error } = useAgentSummarize(id);
  const hasFired = useRef(false);

  useEffect(() => {
    if (!hasFired.current) {
      hasFired.current = true;
      mutate();
    }
  }, [mutate]);

  // --- Loading State ---
  if (isPending) {
    return <SummarySkeleton id={id} />;
  }

  // --- Error States ---
  if (error) {
    if (error instanceof ApiClientError) {
      if (error.errorCode === "DOCUMENT_NOT_FOUND") {
        return (
          <div className="mx-auto max-w-3xl space-y-6">
            <BackButton id={id} />
            <ErrorState
              title="Document not found"
              description="The document you are trying to summarize does not exist."
              backLink={{ label: "Back to Regulations", href: "/regulations" }}
            />
          </div>
        );
      }

      if (error.errorCode === "DOCUMENT_NOT_PROCESSED") {
        return (
          <div className="mx-auto max-w-3xl space-y-6">
            <BackButton id={id} />
            <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
              <Info className="size-10 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium text-foreground">
                Document not yet processed
              </h3>
              <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                This document has not been processed yet. Please reprocess it
                before generating a summary.
              </p>
              <div className="mt-6 flex items-center gap-3">
                <Link href={`/regulations/${id}`}>
                  <Button variant="outline">Go to Document</Button>
                </Link>
              </div>
            </div>
          </div>
        );
      }
    }

    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <BackButton id={id} />
        <ErrorState
          title="Failed to generate summary"
          description={
            error instanceof ApiClientError
              ? error.detail
              : "An unexpected error occurred."
          }
          onRetry={() => mutate()}
          backLink={{ label: "Back to Document", href: `/regulations/${id}` }}
        />
      </div>
    );
  }

  if (!data) {
    return null;
  }

  // --- Success State ---
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Breadcrumbs items={[
        { label: "Regulations", href: "/regulations" },
        { label: data.title, href: `/regulations/${id}` },
        { label: "Summary" },
      ]} />

      {/* Document title */}
      <header>
        <h1 className="text-2xl font-bold tracking-tight">{data.title}</h1>
      </header>

      {/* Partial document banner */}
      {data.partial_document && (
        <div className="flex items-start gap-3 rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-800 dark:bg-blue-950">
          <Info className="size-5 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
          <p className="text-sm text-blue-800 dark:text-blue-200">
            This is a partial summary. The full document could not be processed
            due to its size, so the summary may not cover all content.
          </p>
        </div>
      )}

      {/* Summary cards */}
      <div className="space-y-4">
        {/* Key Provisions - always shown */}
        <SummaryCard
          icon={<FileText className="size-5 text-primary" />}
          title="Key Provisions"
          content={data.summary.key_provisions}
        />

        {/* Applicability - if non-null */}
        {data.summary.applicability && (
          <SummaryCard
            icon={<Users className="size-5 text-primary" />}
            title="Applicability"
            content={data.summary.applicability}
          />
        )}

        {/* Effective Date - if non-null */}
        {data.summary.effective_date && (
          <SummaryCard
            icon={<Calendar className="size-5 text-primary" />}
            title="Effective Date"
            content={data.summary.effective_date}
          />
        )}

        {/* Compliance Requirements - if non-null */}
        {data.summary.compliance_requirements && (
          <SummaryCard
            icon={<CheckSquare className="size-5 text-primary" />}
            title="Compliance Requirements"
            content={data.summary.compliance_requirements}
          />
        )}
      </div>
    </div>
  );
}

// --- Back Button Component ---
function BackButton({ id }: { id: string }) {
  return (
    <Link
      href={`/regulations/${id}`}
      className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
    >
      <ArrowLeft className="size-4" />
      Back to Document
    </Link>
  );
}

// --- Summary Card Component ---
function SummaryCard({
  icon,
  title,
  content,
}: {
  icon: React.ReactNode;
  title: string;
  content: string;
}) {
  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {icon}
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm leading-relaxed text-foreground whitespace-pre-wrap">
          {content}
        </p>
      </CardContent>
    </Card>
  );
}

// --- Skeleton Loading State ---
function SummarySkeleton({ id }: { id: string }) {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <BackButton id={id} />
      <Skeleton className="h-8 w-2/3" />
      <div className="space-y-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="shadow-sm">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Skeleton className="size-5 rounded" />
                <Skeleton className="h-5 w-40" />
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
