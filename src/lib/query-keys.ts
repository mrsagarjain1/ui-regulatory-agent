import type { RegulationListParams } from "@/lib/api-types";

export const queryKeys = {
  health: ["health"] as const,
  regulations: {
    all: ["regulations"] as const,
    list: (params: RegulationListParams) =>
      ["regulations", "list", params] as const,
    detail: (id: string) => ["regulations", "detail", id] as const,
  },
  scraper: {
    status: ["scraper", "status"] as const,
    history: (limit: number) => ["scraper", "history", limit] as const,
  },
} as const;
