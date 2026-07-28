import { useMutation, useQuery } from "@tanstack/react-query";
import { agentQuery, agentSummarize, agentCompare } from "@/lib/api-client";
import type { AgentQueryRequest, CompareRequest } from "@/lib/api-types";

export function useAgentQuery() {
  return useMutation({
    mutationFn: (request: AgentQueryRequest) => agentQuery(request),
    meta: { skipGlobalErrorHandler: true },
  });
}

export function useAgentSummarize(documentId: string) {
  return useQuery({
    queryKey: ["agent", "summarize", documentId],
    queryFn: () => agentSummarize(documentId),
    staleTime: Infinity,
    retry: false,
    meta: { skipGlobalErrorHandler: true },
  });
}

export function useAgentCompare() {
  return useMutation({
    mutationFn: (request: CompareRequest) => agentCompare(request),
    meta: { skipGlobalErrorHandler: true },
  });
}
