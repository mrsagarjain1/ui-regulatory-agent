"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { FileText } from "lucide-react";

import { useRegulations } from "@/lib/hooks/use-regulations";
import type { RegulationFilters } from "@/components/regulations/regulation-filters";
import { RegulationFiltersBar } from "@/components/regulations/regulation-filters";
import { RegulationCard } from "@/components/regulations/regulation-card";
import { Pagination } from "@/components/shared/pagination";
import { SkeletonCard } from "@/components/shared/skeleton-card";
import { EmptyState } from "@/components/shared/empty-state";

const PAGE_SIZE = 20;

export default function RegulationsPage() {
  const router = useRouter();

  // State management
  const [filters, setFilters] = React.useState<RegulationFilters>({});
  const [sortBy, setSortBy] = React.useState<"date" | "relevance">("date");
  const [page, setPage] = React.useState(1);

  // Fetch regulations with combined params
  const { data, isLoading } = useRegulations({
    ...filters,
    sort_by: sortBy,
    page,
    page_size: PAGE_SIZE,
  });

  // Handlers
  function handleFiltersChange(newFilters: RegulationFilters) {
    setFilters(newFilters);
    setPage(1);
  }

  function handleSortChange(sort: "date" | "relevance") {
    setSortBy(sort);
    setPage(1);
  }

  function handleCardClick(documentId: string) {
    router.push(`/regulations/${documentId}`);
  }

  function handlePageChange(newPage: number) {
    setPage(newPage);
  }

  const totalPages = data?.total_pages ?? 0;
  const totalCount = data?.total_count ?? 0;
  const regulations = data?.data ?? [];
  const hasSearchQuery = Boolean(filters.q && filters.q.trim().length > 0);

  return (
    <div className="space-y-6">
      {/* Page header */}
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Regulations</h1>
        <p className="mt-1 text-muted-foreground">
          Browse, search, and filter regulations.
        </p>
      </header>

      {/* Filters bar */}
      <RegulationFiltersBar
        filters={filters}
        onFiltersChange={handleFiltersChange}
        hasSearchQuery={hasSearchQuery}
        sortBy={sortBy}
        onSortChange={handleSortChange}
      />

      {/* Results area */}
      {isLoading ? (
        // Loading state: grid of skeleton cards
        <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} lines={3} />
          ))}
        </div>
      ) : regulations.length === 0 ? (
        // Empty state
        <EmptyState
          icon={<FileText className="h-12 w-12" />}
          title="No regulations found"
          description="Try adjusting your search or filter criteria."
        />
      ) : (
        // Results grid
        <>
          <motion.div
            className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
            initial="hidden"
            animate="visible"
            variants={{
              hidden: {},
              visible: { transition: { staggerChildren: 0.05 } },
            }}
          >
            {regulations.map((regulation) => (
              <motion.div
                key={regulation.document_id}
                variants={{
                  hidden: { opacity: 0, y: 12 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
                }}
              >
                <RegulationCard regulation={regulation} onClick={handleCardClick} />
              </motion.div>
            ))}
          </motion.div>

          {/* Pagination */}
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            totalCount={totalCount}
            onPageChange={handlePageChange}
          />
        </>
      )}
    </div>
  );
}
