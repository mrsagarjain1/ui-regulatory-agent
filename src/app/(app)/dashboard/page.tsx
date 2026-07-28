"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { format, formatDistanceToNow } from "date-fns";
import { motion } from "framer-motion";
import {
  MessageSquare,
  FileText,
  RefreshCw,
  GitCompare,
  TrendingUp,
  Clock,
} from "lucide-react";
import { useRegulations } from "@/lib/hooks/use-regulations";
import { useScraperStatus } from "@/lib/hooks/use-scraper";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SkeletonCard } from "@/components/shared/skeleton-card";

function AnimatedCounter({ value }: { value: number }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (value === 0) return;
    const duration = 1000;
    const steps = 30;
    const increment = value / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= value) {
        setCount(value);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, duration / steps);
    return () => clearInterval(timer);
  }, [value]);

  return <>{count}</>;
}

// --- Quick Action definitions ---
const quickActions = [
  {
    title: "Ask AI",
    description: "Chat with AI about regulations",
    href: "/chat",
    icon: MessageSquare,
  },
  {
    title: "Browse Regulations",
    description: "Search and filter documents",
    href: "/regulations",
    icon: FileText,
  },
  {
    title: "Trigger Scrape",
    description: "Run a new scraping job",
    href: "/scraper",
    icon: RefreshCw,
  },
  {
    title: "Compare Documents",
    description: "Side-by-side comparison",
    href: "/compare",
    icon: GitCompare,
  },
];

export default function DashboardPage() {
  // Fetch total regulation count
  const {
    data: totalData,
    isLoading: isLoadingTotal,
  } = useRegulations({ page_size: 1 });

  // Fetch scraper status for last scrape time
  const {
    data: scraperStatus,
    isLoading: isLoadingScraper,
  } = useScraperStatus();

  // Fetch 5 most recent regulations
  const {
    data: recentData,
    isLoading: isLoadingRecent,
  } = useRegulations({ page_size: 5, sort_by: "date" });

  return (
    <div className="space-y-10">
      {/* Page header */}
      <header>
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">AI Powered Compliance Intelligence</h1>
        <p className="mt-1 text-muted-foreground">
          Your regulatory compliance overview.
        </p>
      </header>

      {/* Metric Cards */}
      <section aria-label="Key metrics">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {/* Total Regulations */}
          {isLoadingTotal ? (
            <SkeletonCard lines={2} />
          ) : (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Regulations
                </CardTitle>
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10">
                  <TrendingUp className="h-3.5 w-3.5 text-primary" />
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">
                  <AnimatedCounter value={totalData?.total_count ?? 0} />
                </p>
              </CardContent>
            </Card>
          )}

          {/* Last Scrape */}
          {isLoadingScraper ? (
            <SkeletonCard lines={2} />
          ) : (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Last Scrape
                </CardTitle>
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10">
                  <Clock className="h-3.5 w-3.5 text-primary" />
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-lg font-semibold">
                  {scraperStatus?.last_successful_scrape
                    ? (Date.now() - new Date(scraperStatus.last_successful_scrape).getTime() < 60000
                        ? "Just now"
                        : formatDistanceToNow(
                            new Date(scraperStatus.last_successful_scrape),
                            { addSuffix: true }
                          ))
                    : "Never"}
                </p>
                {scraperStatus?.last_successful_scrape && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    {format(
                      new Date(scraperStatus.last_successful_scrape),
                      "PPp"
                    )}
                  </p>
                )}
              </CardContent>
            </Card>
          )}

          {/* Documents Processed */}
          {isLoadingTotal ? (
            <SkeletonCard lines={2} />
          ) : (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Documents Processed
                </CardTitle>
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10">
                  <FileText className="h-3.5 w-3.5 text-primary" />
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">
                  <AnimatedCounter value={totalData?.total_count ?? 0} />
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </section>

      {/* Quick Actions */}
      <section aria-label="Quick actions">
        <h2 className="mb-4 text-lg font-semibold">Quick Actions</h2>
        <motion.div
          className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.08 } },
          }}
        >
          {quickActions.map((action) => (
            <motion.div
              key={action.href}
              variants={{
                hidden: { opacity: 0, y: 12 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
              }}
            >
              <Link href={action.href} className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <Card className="h-full transition-colors hover:bg-muted/50 cursor-pointer">
                  <CardContent className="flex flex-col items-center gap-3 py-6 text-center">
                    <action.icon className="h-8 w-8 text-primary" />
                    <div>
                      <p className="font-medium">{action.title}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {action.description}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Recent Regulations */}
      <section aria-label="Recent regulations">
        <h2 className="mb-4 text-lg font-semibold">Recent Regulations</h2>
        {isLoadingRecent ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <SkeletonCard key={i} lines={2} />
            ))}
          </div>
        ) : recentData?.data && recentData.data.length > 0 ? (
          <div className="space-y-3">
            {recentData.data.map((regulation) => (
              <Link
                key={regulation.document_id}
                href={`/regulations/${regulation.document_id}`}
                className="block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Card className="transition-colors hover:bg-muted/50 cursor-pointer mb-3">
                  <CardContent className="flex items-center justify-between gap-4 py-4">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">
                        {regulation.title_english}
                      </p>
                      {regulation.summary && (
                        <p className="mt-1 text-xs text-muted-foreground line-clamp-1">
                          {regulation.summary}
                        </p>
                      )}
                      <p className="mt-1 text-xs text-muted-foreground/70">
                        {format(
                          new Date(regulation.publication_date),
                          "dd MMM yyyy"
                        )}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {regulation.repealed && (
                        <Badge variant="destructive" className="text-[10px]">Repealed</Badge>
                      )}
                      <Badge variant="secondary">{regulation.category}</Badge>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              No regulations found.
            </CardContent>
          </Card>
        )}
      </section>
    </div>
  );
}
