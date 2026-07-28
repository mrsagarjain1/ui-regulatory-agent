"use client";

import { useState, useCallback } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/esm/Page/AnnotationLayer.css";
import "react-pdf/dist/esm/Page/TextLayer.css";
import { ChevronLeft, ChevronRight, FileWarning } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getRegulationDownloadUrl } from "@/lib/api-client";

// Configure the PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

interface PDFViewerProps {
  documentId: string;
  pdfUrl: string | null;
}

export default function PDFViewer({ documentId, pdfUrl }: PDFViewerProps) {
  const [numPages, setNumPages] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [loadError, setLoadError] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const onDocumentLoadSuccess = useCallback(
    ({ numPages: totalPages }: { numPages: number }) => {
      setNumPages(totalPages);
      setIsLoading(false);
      setLoadError(false);
    },
    []
  );

  const onDocumentLoadError = useCallback(() => {
    setLoadError(true);
    setIsLoading(false);
  }, []);

  const goToPrevPage = () => {
    setCurrentPage((prev) => Math.max(prev - 1, 1));
  };

  const goToNextPage = () => {
    setCurrentPage((prev) => Math.min(prev + 1, numPages));
  };

  // If pdf_url is null, immediately show "PDF not available"
  if (pdfUrl === null) {
    return (
      <Card>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
            <FileWarning className="size-10 mb-3" />
            <p className="text-sm font-medium">PDF not available</p>
            <p className="text-xs mt-1">
              No PDF document is available for this regulation.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // If load failed (e.g., 404), show "PDF not available"
  if (loadError) {
    return (
      <Card>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
            <FileWarning className="size-10 mb-3" />
            <p className="text-sm font-medium">PDF not available</p>
            <p className="text-xs mt-1">
              The PDF document could not be loaded.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const downloadUrl = getRegulationDownloadUrl(documentId);

  return (
    <Card>
      <CardContent className="space-y-4">
        {/* Page navigation controls */}
        {!isLoading && numPages > 0 && (
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              size="sm"
              onClick={goToPrevPage}
              disabled={currentPage <= 1}
              aria-label="Previous page"
            >
              <ChevronLeft className="size-4 mr-1" />
              Previous
            </Button>
            <span className="text-sm text-muted-foreground">
              Page {currentPage} of {numPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={goToNextPage}
              disabled={currentPage >= numPages}
              aria-label="Next page"
            >
              Next
              <ChevronRight className="size-4 ml-1" />
            </Button>
          </div>
        )}

        {/* PDF Document */}
        <div className="flex justify-center overflow-auto">
          <Document
            file={downloadUrl}
            onLoadSuccess={onDocumentLoadSuccess}
            onLoadError={onDocumentLoadError}
            loading={
              <div className="space-y-3 w-full">
                <Skeleton className="h-[600px] w-full" />
              </div>
            }
          >
            {!isLoading && (
              <Page
                pageNumber={currentPage}
                width={700}
                loading={
                  <Skeleton className="h-[600px] w-[700px]" />
                }
              />
            )}
          </Document>
        </div>
      </CardContent>
    </Card>
  );
}
