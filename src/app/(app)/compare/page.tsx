"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { AlertCircle, GitCompareArrows, Info } from "lucide-react";

import { DocumentCombobox } from "@/components/compare/document-combobox";
import { useAgentCompare } from "@/lib/hooks/use-agent";
import { ApiClientError } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { SkeletonCard } from "@/components/shared/skeleton-card";

interface DocumentSelection {
  id: string | null;
  title: string | null;
}

export default function ComparePage() {
  const [doc1, setDoc1] = useState<DocumentSelection>({
    id: null,
    title: null,
  });
  const [doc2, setDoc2] = useState<DocumentSelection>({
    id: null,
    title: null,
  });
  const [validationError, setValidationError] = useState<string | null>(null);

  const compareMutation = useAgentCompare();

  const handleDoc1Change = (id: string | null, title: string | null) => {
    setDoc1({ id, title });
    setValidationError(null);
  };

  const handleDoc2Change = (id: string | null, title: string | null) => {
    setDoc2({ id, title });
    setValidationError(null);
  };

  const bothSelected = doc1.id !== null && doc2.id !== null;
  const isSameDocument = bothSelected && doc1.id === doc2.id;
  const canCompare = bothSelected && !isSameDocument;

  const handleCompare = () => {
    if (!doc1.id || !doc2.id) return;
    if (compareMutation.isPending) return;

    if (doc1.id === doc2.id) {
      setValidationError(
        "Cannot compare a document to itself. Please select two different documents."
      );
      return;
    }

    setValidationError(null);
    compareMutation.mutate({
      document_id_1: doc1.id,
      document_id_2: doc2.id,
    });
  };

  const getErrorMessage = (): string | null => {
    if (!compareMutation.error) return null;

    if (compareMutation.error instanceof ApiClientError) {
      switch (compareMutation.error.errorCode) {
        case "DOCUMENT_NOT_FOUND":
          return `Document not found: ${compareMutation.error.detail}`;
        case "DOCUMENT_NOT_PROCESSED":
          return "One or both documents have not been processed yet. Please wait for processing to complete before comparing.";
        default:
          return compareMutation.error.detail;
      }
    }

    return "An unexpected error occurred. Please try again.";
  };

  const errorMessage = getErrorMessage();
  const comparison = compareMutation.data;

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">
          Compare Regulations
        </h1>
        <p className="text-muted-foreground mt-1">
          Select two documents to compare their provisions, differences, and
          changes.
        </p>
      </header>

      {/* Document selection */}
      <section aria-label="Document selection">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <DocumentCombobox
            label="Document 1"
            value={doc1.id}
            onChange={handleDoc1Change}
            excludeId={doc2.id ?? undefined}
          />
          <DocumentCombobox
            label="Document 2"
            value={doc2.id}
            onChange={handleDoc2Change}
            excludeId={doc1.id ?? undefined}
          />
        </div>
      </section>

      {/* Validation error */}
      {(validationError || isSameDocument) && (
        <div className="flex items-center gap-2 text-sm text-destructive">
          <AlertCircle className="size-4 shrink-0" />
          <span>
            {validationError ||
              "Cannot compare a document to itself. Please select two different documents."}
          </span>
        </div>
      )}

      {/* Compare button */}
      <div className="flex justify-center">
        <Button
          onClick={handleCompare}
          disabled={!canCompare || compareMutation.isPending}
          size="lg"
        >
          <GitCompareArrows className="size-4 mr-2" />
          {compareMutation.isPending ? "Comparing..." : "Compare"}
        </Button>
      </div>

      {/* Error display */}
      {errorMessage && (
        <Card className="border-destructive/50 bg-destructive/5">
          <CardContent className="flex items-start gap-3 pt-4">
            <AlertCircle className="size-5 text-destructive shrink-0 mt-0.5" />
            <p className="text-sm text-destructive">{errorMessage}</p>
          </CardContent>
        </Card>
      )}

      {/* Loading skeleton */}
      {compareMutation.isPending && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <SkeletonCard lines={6} />
          <SkeletonCard lines={6} />
          <SkeletonCard lines={4} />
          <SkeletonCard lines={4} />
        </div>
      )}

      {/* Results */}
      {comparison && !compareMutation.isPending && (
        <section aria-label="Comparison results" className="space-y-4">
          {/* Partial documents banner */}
          {comparison.partial_documents.length > 0 && (
            <div className="flex items-start gap-3 rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-900 dark:bg-blue-950/30">
              <Info className="size-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
              <div className="text-sm text-blue-800 dark:text-blue-300">
                <p className="font-medium">Partial Comparison</p>
                <p className="mt-1">
                  The following documents were only partially compared due to
                  their size:{" "}
                  {comparison.partial_documents.join(", ")}
                </p>
              </div>
            </div>
          )}

          {/* Comparison sections */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <ComparisonCard
              title="Common Provisions"
              content={comparison.comparison.common_provisions}
            />
            <ComparisonCard
              title="Differences"
              content={comparison.comparison.differences}
            />
            {comparison.comparison.superseded_clauses && (
              <ComparisonCard
                title="Superseded Clauses"
                content={comparison.comparison.superseded_clauses}
              />
            )}
            {comparison.comparison.effective_date_changes && (
              <ComparisonCard
                title="Effective Date Changes"
                content={comparison.comparison.effective_date_changes}
              />
            )}
          </div>
        </section>
      )}
    </div>
  );
}

function ComparisonCard({
  title,
  content,
}: {
  title: string;
  content: string;
}) {
  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="prose prose-sm dark:prose-invert max-w-none">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
      </CardContent>
    </Card>
  );
}
