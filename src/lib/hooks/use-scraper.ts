import { useQuery, useMutation } from "@tanstack/react-query";
import {
  getScraperStatus,
  getScraperHistory,
  triggerScrape,
  reprocessFailed,
} from "@/lib/api-client";
import type { ScrapeTriggerRequest } from "@/lib/api-types";
import { queryKeys } from "@/lib/query-keys";

export function useScraperStatus(options?: {
  enabled?: boolean;
  refetchInterval?: number;
}) {
  return useQuery({
    queryKey: queryKeys.scraper.status,
    queryFn: () => getScraperStatus(),
    staleTime: 0,
    enabled: options?.enabled,
    refetchInterval: options?.refetchInterval,
  });
}

export function useScraperHistory(limit: number = 20) {
  return useQuery({
    queryKey: queryKeys.scraper.history(limit),
    queryFn: () => getScraperHistory(limit),
    staleTime: 30_000,
  });
}

export function useTriggerScrape() {
  return useMutation({
    mutationFn: (request?: ScrapeTriggerRequest) => triggerScrape(request),
  });
}

export function useReprocessFailed() {
  return useMutation({
    mutationFn: () => reprocessFailed(),
  });
}
