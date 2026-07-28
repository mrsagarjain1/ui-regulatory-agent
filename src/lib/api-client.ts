import type {
  AgentQueryRequest,
  AgentQueryResponse,
  CompareRequest,
  ComparisonResponse,
  DocumentSummary,
  HealthResponse,
  PaginatedResponse,
  RegulationDetail,
  RegulationListParams,
  RegulationSummary,
  ReprocessDocumentResponse,
  ReprocessResponse,
  ScrapeTriggerRequest,
  ScrapeTriggerResponse,
  ScrapeJob,
  ScrapeJobHistory,
} from "@/lib/api-types";

// ============================================================
// Custom Error Classes
// ============================================================

/**
 * Thrown when the API returns a structured error response (4xx/5xx).
 */
export class ApiClientError extends Error {
  public readonly errorCode: string;
  public readonly detail: string;
  public readonly statusCode: number;

  constructor(errorCode: string, detail: string, statusCode: number) {
    super(`[${errorCode}] ${detail}`);
    this.name = "ApiClientError";
    this.errorCode = errorCode;
    this.detail = detail;
    this.statusCode = statusCode;
  }
}

/**
 * Thrown when a network error occurs (no response received).
 */
export class NetworkError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "NetworkError";
  }
}

// ============================================================
// Base URL
// ============================================================

export function getBaseUrl(): string {
  return process.env.NEXT_PUBLIC_API_BASE_URL ?? "";
}

// ============================================================
// Generic Fetch Wrapper
// ============================================================

interface ApiFetchOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
  body?: unknown;
  params?: Record<string, string | number | undefined>;
}

/**
 * Centralized fetch wrapper for all API calls.
 * - On success (2xx): returns parsed JSON typed as T
 * - On API error (4xx/5xx with structured body): throws ApiClientError
 * - On network error: throws NetworkError
 */
export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {}
): Promise<T> {
  const { method = "GET", body, params } = options;
  const baseUrl = getBaseUrl();

  // Build URL with query parameters
  let url = `${baseUrl}${path}`;

  if (params) {
    const searchParams = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null) {
        searchParams.append(key, String(value));
      }
    }
    const queryString = searchParams.toString();
    if (queryString) {
      url += `?${queryString}`;
    }
  }

  // Build fetch options
  const fetchOptions: RequestInit = {
    method,
    headers: {
      "Content-Type": "application/json",
    },
  };

  if (body !== undefined && method !== "GET") {
    fetchOptions.body = JSON.stringify(body);
  }

  let response: Response;

  try {
    response = await fetch(url, fetchOptions);
  } catch (error) {
    throw new NetworkError(
      error instanceof Error ? error.message : "Network request failed"
    );
  }

  // Handle successful responses
  if (response.ok) {
    return response.json() as Promise<T>;
  }

  // Handle error responses - attempt to parse structured error body
  let errorBody: { error_code?: string; detail?: string } | undefined;
  try {
    errorBody = await response.json();
  } catch {
    // Response body is not valid JSON
  }

  if (errorBody && errorBody.error_code && errorBody.detail) {
    throw new ApiClientError(
      errorBody.error_code,
      errorBody.detail,
      response.status
    );
  }

  // Fallback for non-structured error responses
  throw new ApiClientError(
    "UNKNOWN_ERROR",
    `Request failed with status ${response.status}`,
    response.status
  );
}

// ============================================================
// Typed Endpoint Functions
// ============================================================

// --- Agent Endpoints ---

export async function agentQuery(
  request: AgentQueryRequest
): Promise<AgentQueryResponse> {
  return apiFetch<AgentQueryResponse>("/api/v1/agent/query", {
    method: "POST",
    body: request,
  });
}

export async function agentSummarize(
  documentId: string
): Promise<DocumentSummary> {
  return apiFetch<DocumentSummary>(`/api/v1/agent/summarize/${documentId}`, {
    method: "POST",
  });
}

export async function agentCompare(
  request: CompareRequest
): Promise<ComparisonResponse> {
  return apiFetch<ComparisonResponse>("/api/v1/agent/compare", {
    method: "POST",
    body: request,
  });
}

// --- Regulations Endpoints ---

export async function getRegulations(
  params: RegulationListParams
): Promise<PaginatedResponse<RegulationSummary>> {
  return apiFetch<PaginatedResponse<RegulationSummary>>(
    "/api/v1/regulations",
    {
      params: {
        year: params.year,
        month: params.month,
        category: params.category,
        department: params.department,
        q: params.q,
        sort_by: params.sort_by,
        page: params.page,
        page_size: params.page_size,
      },
    }
  );
}

export async function getRegulation(id: string): Promise<RegulationDetail> {
  return apiFetch<RegulationDetail>(`/api/v1/regulations/${id}`);
}

export function getRegulationDownloadUrl(id: string): string {
  return `${getBaseUrl()}/api/v1/regulations/${id}/download`;
}

export async function reprocessRegulation(
  id: string
): Promise<ReprocessDocumentResponse> {
  return apiFetch<ReprocessDocumentResponse>(
    `/api/v1/regulations/${id}/reprocess`,
    { method: "POST" }
  );
}

// --- Scraper Endpoints ---

export async function triggerScrape(
  request?: ScrapeTriggerRequest
): Promise<ScrapeTriggerResponse> {
  return apiFetch<ScrapeTriggerResponse>("/api/v1/scraper/trigger", {
    method: "POST",
    body: request ?? {},
  });
}

export async function getScraperStatus(): Promise<ScrapeJob> {
  return apiFetch<ScrapeJob>("/api/v1/scraper/status");
}

export async function getScraperHistory(
  limit?: number
): Promise<ScrapeJobHistory[]> {
  return apiFetch<ScrapeJobHistory[]>("/api/v1/scraper/history", {
    params: { limit },
  });
}

export async function reprocessFailed(): Promise<ReprocessResponse> {
  return apiFetch<ReprocessResponse>("/api/v1/scraper/reprocess-failed", {
    method: "POST",
  });
}

// --- Health Endpoint ---

export async function getHealth(): Promise<HealthResponse> {
  return apiFetch<HealthResponse>("/health");
}
