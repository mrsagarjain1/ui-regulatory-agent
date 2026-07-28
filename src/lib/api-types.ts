// ============================================================
// API Types - Matches API documentation exactly
// ============================================================

// --- Enums ---

export type Category =
  | "Circular"
  | "Notification"
  | "Guideline"
  | "Master_Circular"
  | "Exposure_Draft"
  | "Order"
  | "Act"
  | "Rule"
  | "Regulation"
  | "Notice"
  | "AML_CFT";

export type Language = "English" | "Hindi" | "Bilingual";

export type ProcessingStatus =
  | "pending"
  | "download_failed"
  | "downloaded"
  | "extraction_failed"
  | "extracted"
  | "chunked";

export type ScrapeJobStatusType =
  | "pending"
  | "running"
  | "completed"
  | "failed";

// --- Agent Types ---

export interface AgentQueryRequest {
  question: string;
  top_k?: number;
}

export interface SourceCitation {
  document_id: string;
  title: string;
  reference_number: string | null;
  pdf_url: string | null;
}

export interface FreshnessMetadata {
  last_successful_scrape: string | null;
  total_documents: number;
  stale_warning: string | null;
}

export interface AgentQueryResponse {
  answer: string;
  sources: SourceCitation[];
  language: "English" | "Hindi";
  freshness: FreshnessMetadata;
}

export interface DocumentSummary {
  document_id: string;
  title: string;
  summary: {
    key_provisions: string;
    applicability: string | null;
    effective_date: string | null;
    compliance_requirements: string | null;
  };
  partial_document: boolean;
}

export interface CompareRequest {
  document_id_1: string;
  document_id_2: string;
}

export interface ComparisonResponse {
  document_id_1: string;
  document_id_2: string;
  comparison: {
    common_provisions: string;
    differences: string;
    superseded_clauses: string | null;
    effective_date_changes: string | null;
  };
  partial_documents: string[];
}

// --- Regulation Types ---

export interface RegulationSummary {
  document_id: string;
  title_english: string;
  title_hindi: string | null;
  category: Category;
  publication_date: string;
  reference_number: string | null;
  department: string | null;
  applicability: string | null;
  language: Language | null;
  processing_status: ProcessingStatus;
  pdf_url: string | null;
  line_of_business: string[];
  summary: string | null;
  enriched: boolean;
  repealed: boolean;
}

export interface RegulationDetail extends RegulationSummary {
  pdf_url: string | null;
  full_text: string | null;
  page_count: number | null;
  created_at: string;
  updated_at: string;
  regulator: string;
  date_of_applicability: string | null;
  applicability_entities: string | null;
  action_items: string[];
  repealed: boolean;
  repealed_by: string | null;
  repeals_regulation: string | null;
}

export interface PaginatedResponse<T> {
  data: T[];
  page: number;
  page_size: number;
  total_count: number;
  total_pages: number;
}

export interface RegulationListParams {
  year?: number;
  month?: number;
  category?: Category;
  department?: string;
  q?: string;
  sort_by?: "date" | "relevance";
  page?: number;
  page_size?: number;
}

// --- Scraper Types ---

export interface ScrapeJob {
  job_id: string;
  status: ScrapeJobStatusType;
  documents_discovered: number;
  documents_downloaded: number;
  documents_skipped: number;
  errors_count: number;
  started_at: string;
  completed_at: string | null;
  last_successful_scrape: string | null;
}

export interface ScrapeJobHistory {
  job_id: string;
  status: ScrapeJobStatusType;
  documents_discovered: number;
  documents_downloaded: number;
  errors_count: number;
  started_at: string;
  completed_at: string | null;
}

export interface ScrapeTriggerRequest {
  year?: number;
  month?: number;
  category?: Category;
}

export interface ScrapeTriggerResponse {
  job_id: string;
  status: string;
  message: string;
}

export interface ReprocessResponse {
  documents_queued: number;
  message: string;
}

// --- Health Types ---

export interface HealthResponse {
  status: "healthy" | "unhealthy";
  database: "connected" | "disconnected";
  timestamp: string;
}

// --- Error Types ---

export interface ApiError {
  detail: string;
  error_code: string;
  timestamp: string;
}

// --- Reprocess Types ---

export interface ReprocessDocumentResponse {
  document_id: string;
  status: string;
  message: string;
}
