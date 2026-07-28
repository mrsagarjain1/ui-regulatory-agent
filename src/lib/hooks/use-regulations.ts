import { useQuery, useMutation } from "@tanstack/react-query";
import {
  getRegulations,
  getRegulation,
  reprocessRegulation,
} from "@/lib/api-client";
import type { RegulationListParams } from "@/lib/api-types";
import { queryKeys } from "@/lib/query-keys";

export function useRegulations(params: RegulationListParams) {
  return useQuery({
    queryKey: queryKeys.regulations.list(params),
    queryFn: () => getRegulations(params),
    staleTime: 60_000,
  });
}

export function useRegulation(id: string) {
  return useQuery({
    queryKey: queryKeys.regulations.detail(id),
    queryFn: () => getRegulation(id),
    staleTime: 5 * 60_000,
    meta: { skipGlobalErrorHandler: true },
  });
}

export function useReprocessRegulation() {
  return useMutation({
    mutationFn: (id: string) => reprocessRegulation(id),
  });
}
