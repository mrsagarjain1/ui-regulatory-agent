# IRDAI Regulation Agent — API Documentation

## Configuration

**Base URL:** Take from `.env` file → `NEXT_PUBLIC_API_BASE_URL`

```env
# Frontend .env.local
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

All endpoints below are relative to this base URL.

---

## 1. AI Agent Endpoints

### POST `/api/v1/agent/query`

Ask a natural language question about IRDAI regulations.

**Request Body:**
```json
{
  "question": "What are the cyber security guidelines for insurers?",
  "top_k": 10
}
```

| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| question | string | yes | — | Natural language question (English or Hindi) |
| top_k | integer | no | 10 | Number of relevant chunks to retrieve (1-50) |

**Response (200):**
```json
{
  "answer": "Based on the provided regulation context, the IRDAI Information and Cybersecurity Guidelines 2026 establish...",
  "sources": [
    {
      "document_id": "9189223",
      "title": "IRDAI Information and Cybersecurity Guidelines, 2026",
      "reference_number": "IRDAI/IT/GDL/MISC/082/04/2026",
      "pdf_url": "https://irdai.gov.in/documents/37343/366029/IRDAI+Information+and+Cybersecurity+Guidelines.pdf/..."
    },
    {
      "document_id": "1354286",
      "title": "Guidelines on Information and Cyber Security",
      "reference_number": null,
      "pdf_url": "https://irdai.gov.in/documents/37343/366029/Guidelines+on+Information+and+Cyber+Security.pdf/..."
    }
  ],
  "language": "English",
  "freshness": {
    "last_successful_scrape": "2026-07-27T09:38:44.154000",
    "total_documents": 80,
    "stale_warning": null
  }
}
```

**Response Fields:**
| Field | Type | Description |
|-------|------|-------------|
| answer | string | Markdown-formatted answer text |
| sources | array | Cited regulation documents |
| sources[].document_id | string | Unique document identifier |
| sources[].title | string | Document title |
| sources[].reference_number | string \| null | IRDAI reference number |
| sources[].pdf_url | string \| null | Direct PDF download link (IRDAI server) |
| language | string | Response language: `English` or `Hindi` |
| freshness.last_successful_scrape | string \| null | ISO timestamp of last scrape |
| freshness.total_documents | integer | Total documents in database |
| freshness.stale_warning | string \| null | Warning if data is >48 hours old |

**Frontend Notes:**
- Render `answer` as markdown (supports bold, bullets, headings)
- Show `sources` as clickable cards/pills with `pdf_url` as download link
- Show `stale_warning` as a yellow banner if not null
- If `sources` is empty, show "No relevant regulations found" state

---

### POST `/api/v1/agent/summarize/{id}`

Generate a structured summary of a regulation document.

**URL Parameter:** `id` — document_id string

**Request:** No body required.

**Example:**
```
POST /api/v1/agent/summarize/9189223
```

**Response (200):**
```json
{
  "document_id": "9189223",
  "title": "IRDAI Information and Cybersecurity Guidelines, 2026",
  "summary": {
    "key_provisions": "The guidelines establish comprehensive information security and cybersecurity framework...",
    "applicability": "All insurers, reinsurers, and regulated entities",
    "effective_date": "April 2026",
    "compliance_requirements": "Quarterly reporting to IRDAI, annual audits, incident reporting within 6 hours..."
  },
  "partial_document": false
}
```

**Response Fields:**
| Field | Type | Description |
|-------|------|-------------|
| document_id | string | Document identifier |
| title | string | Document title |
| summary.key_provisions | string | Main provisions (always present) |
| summary.applicability | string \| null | Who it applies to |
| summary.effective_date | string \| null | When it takes effect |
| summary.compliance_requirements | string \| null | What entities must do |
| partial_document | boolean | `true` if document was too large (only first 50 chunks used) |

**Errors:**
| Status | error_code | Meaning |
|--------|-----------|---------|
| 404 | DOCUMENT_NOT_FOUND | Document doesn't exist |
| 422 | DOCUMENT_NOT_PROCESSED | Document not yet extracted |

---

### POST `/api/v1/agent/compare`

Compare two regulation documents.

**Request Body:**
```json
{
  "document_id_1": "3314780",
  "document_id_2": "9189223"
}
```

**Response (200):**
```json
{
  "document_id_1": "3314780",
  "document_id_2": "9189223",
  "comparison": {
    "common_provisions": "Both documents establish cybersecurity governance frameworks...",
    "differences": "The 2026 version adds AI-specific security requirements...",
    "superseded_clauses": "Section 3.2 of the 2023 guidelines is replaced by Section 4.1...",
    "effective_date_changes": "Changed from April 2023 to April 2026"
  },
  "partial_documents": []
}
```

**Response Fields:**
| Field | Type | Description |
|-------|------|-------------|
| comparison.common_provisions | string | What both documents share |
| comparison.differences | string | What changed between them |
| comparison.superseded_clauses | string \| null | Clauses replaced |
| comparison.effective_date_changes | string \| null | Date differences |
| partial_documents | string[] | Document IDs with >50 chunks (partial comparison) |

**Errors:**
| Status | error_code | Meaning |
|--------|-----------|---------|
| 404 | DOCUMENT_NOT_FOUND | Either document doesn't exist |
| 422 | DOCUMENT_NOT_PROCESSED | Either document not extracted |

---

## 2. Regulations Endpoints

### GET `/api/v1/regulations`

List regulations with filters and pagination.

**Query Parameters:**
| Param | Type | Default | Description |
|-------|------|---------|-------------|
| year | integer | — | Filter by publication year (e.g., 2026) |
| month | integer | — | Filter by publication month (1-12) |
| category | string | — | Filter by category (see Enums below) |
| department | string | — | Filter by department name |
| q | string | — | Full-text search query |
| sort_by | string | `date` | `date` (newest first) or `relevance` (requires `q`) |
| page | integer | 1 | Page number (starts at 1) |
| page_size | integer | 20 | Results per page (1-100) |

**Example:**
```
GET /api/v1/regulations?category=Circular&year=2026&page=1&page_size=10
```

**Response (200):**
```json
{
  "data": [
    {
      "document_id": "9681522",
      "title_english": "Submission of Self-Contained Note and other related documents to the Office of the Insurance Ombudsmen",
      "title_hindi": "बीमा लोकपालों के कार्यालय को स्वतःपूर्ण नोट...",
      "category": "Circular",
      "publication_date": "2026-07-23",
      "reference_number": null,
      "department": null,
      "applicability": null,
      "language": "Bilingual",
      "processing_status": "chunked"
    }
  ],
  "page": 1,
  "page_size": 10,
  "total_count": 20,
  "total_pages": 2
}
```

**Frontend Notes:**
- Use `total_pages` for pagination component
- `processing_status` = `chunked` means document is fully searchable
- `publication_date` format: `YYYY-MM-DD`

**Errors:**
| Status | error_code | Meaning |
|--------|-----------|---------|
| 400 | INVALID_PARAMETER | `sort_by=relevance` without `q` |

---

### GET `/api/v1/regulations/{id}`

Get full detail of a single regulation.

**Response (200):**
```json
{
  "document_id": "9681522",
  "title_english": "Submission of Self-Contained Note...",
  "title_hindi": "बीमा लोकपालों के कार्यालय को...",
  "category": "Circular",
  "publication_date": "2026-07-23",
  "reference_number": null,
  "pdf_url": "https://irdai.gov.in/documents/37343/365525/...",
  "department": null,
  "applicability": null,
  "language": "Hindi",
  "processing_status": "chunked",
  "full_text": "The full extracted text of the regulation...",
  "page_count": 2,
  "created_at": "2026-07-27T09:36:50.389000",
  "updated_at": "2026-07-27T09:45:12.000000"
}
```

**Frontend Notes:**
- `full_text` can be large (entire PDF content) — render in scrollable area or collapse
- `pdf_url` — use as "Download Original" button link
- `page_count` — show as metadata badge

---

### GET `/api/v1/regulations/{id}/download`

Stream the original PDF file from the database.

**Response (200):**
- Content-Type: `application/pdf`
- Content-Disposition: `inline; filename="9681522.pdf"`
- Binary PDF stream

**Frontend Notes:**
- Open in new tab: `window.open(url, '_blank')`
- Or use as `<iframe src={url}>` for embedded viewer

**Errors:**
- 404 — Document not found or no PDF stored

---

### POST `/api/v1/regulations/{id}/reprocess`

Reprocess a document (re-download PDF, extract text, chunk).

**Response (202):**
```json
{
  "document_id": "9681522",
  "status": "reprocessing",
  "message": "Document '9681522' has been queued for reprocessing"
}
```

---

## 3. Scraper Endpoints

### POST `/api/v1/scraper/trigger`

Trigger a new scrape job. Scrapes IRDAI website for new regulations.

**Request Body (all fields optional):**
```json
{
  "year": 2026,
  "month": 7,
  "category": "Circular"
}
```

Send `{}` or no body to scrape all categories without date filter.

**Response (202):**
```json
{
  "job_id": "bec6253c-e32b-48a9-b62a-e34e931ca46b",
  "status": "pending",
  "message": "Scrape job queued successfully"
}
```

**Errors:**
| Status | error_code | Meaning |
|--------|-----------|---------|
| 409 | SCRAPER_JOB_RUNNING | A scrape job is already running |

---

### GET `/api/v1/scraper/status`

Get status of the most recent scrape job.

**Response (200):**
```json
{
  "job_id": "bec6253c-e32b-48a9-b62a-e34e931ca46b",
  "status": "completed",
  "documents_discovered": 100,
  "documents_downloaded": 80,
  "documents_skipped": 20,
  "errors_count": 0,
  "started_at": "2026-07-27T09:33:50.840000",
  "completed_at": "2026-07-27T09:38:44.012000",
  "last_successful_scrape": "2026-07-27T09:38:44.154000"
}
```

**Status Values:**
| Value | Description | UI Treatment |
|-------|-------------|-------------|
| `pending` | Created, not yet started | Show spinner |
| `running` | Currently scraping | Show progress with counts |
| `completed` | Finished successfully | Show green checkmark |
| `failed` | Finished with error | Show red alert |

---

### GET `/api/v1/scraper/history`

Get past scrape job history.

**Query Parameters:**
| Param | Type | Default | Description |
|-------|------|---------|-------------|
| limit | integer | 10 | Number of jobs to return (1-100) |

**Response (200):**
```json
[
  {
    "job_id": "bec6253c-...",
    "status": "completed",
    "documents_discovered": 100,
    "documents_downloaded": 80,
    "errors_count": 0,
    "started_at": "2026-07-27T09:33:50.840000",
    "completed_at": "2026-07-27T09:38:44.012000"
  }
]
```

---

### POST `/api/v1/scraper/reprocess-failed`

Reprocess all documents that failed during extraction.

**Response (202):**
```json
{
  "documents_queued": 6,
  "message": "Queued 6 failed documents for reprocessing"
}
```

---

## 4. Health Check

### GET `/health`

**Response (200) — Healthy:**
```json
{
  "status": "healthy",
  "database": "connected",
  "timestamp": "2026-07-27T09:50:00.000000"
}
```

**Response (503) — Unhealthy:**
```json
{
  "status": "unhealthy",
  "database": "disconnected",
  "timestamp": "2026-07-27T09:50:00.000000"
}
```

---

## Error Response Format

All error responses follow this format:

```json
{
  "detail": "Human-readable error message",
  "error_code": "DOCUMENT_NOT_FOUND",
  "timestamp": "2026-07-27T09:50:00.000000Z"
}
```

**Error Codes:**
| error_code | HTTP Status | Description |
|------------|-------------|-------------|
| `DOCUMENT_NOT_FOUND` | 404 | Document doesn't exist |
| `DOCUMENT_NOT_PROCESSED` | 422 | Document text not yet extracted |
| `SCRAPER_JOB_RUNNING` | 409 | A scrape job is already running |
| `INVALID_PARAMETER` | 400 | Invalid query parameter combination |
| `LLM_TIMEOUT` | 504 | AI model didn't respond within time limit |
| `INTERNAL_ERROR` | 500 | Unexpected server error |

---

## Enums (for UI dropdowns/filters)

**Category:**
```typescript
type Category = "Circular" | "Notification" | "Guideline" | "Master_Circular" | "Exposure_Draft" | "Order"
```

**Language:**
```typescript
type Language = "English" | "Hindi" | "Bilingual"
```

**Processing Status:**
```typescript
type ProcessingStatus = "pending" | "download_failed" | "downloaded" | "extraction_failed" | "extracted" | "chunked"
```

---

## TypeScript Types (for Next.js frontend)

```typescript
// Agent Query
interface AgentQueryRequest {
  question: string;
  top_k?: number;
}

interface SourceCitation {
  document_id: string;
  title: string;
  reference_number: string | null;
  pdf_url: string | null;
}

interface FreshnessMetadata {
  last_successful_scrape: string | null;
  total_documents: number;
  stale_warning: string | null;
}

interface AgentQueryResponse {
  answer: string;
  sources: SourceCitation[];
  language: "English" | "Hindi";
  freshness: FreshnessMetadata;
}

// Regulations List
interface RegulationSummary {
  document_id: string;
  title_english: string;
  title_hindi: string | null;
  category: Category;
  publication_date: string; // YYYY-MM-DD
  reference_number: string | null;
  department: string | null;
  applicability: string | null;
  language: Language | null;
  processing_status: ProcessingStatus;
}

interface PaginatedResponse<T> {
  data: T[];
  page: number;
  page_size: number;
  total_count: number;
  total_pages: number;
}

// Scraper
interface ScrapeJobStatus {
  job_id: string;
  status: "pending" | "running" | "completed" | "failed";
  documents_discovered: number;
  documents_downloaded: number;
  documents_skipped: number;
  errors_count: number;
  started_at: string;
  completed_at: string | null;
  last_successful_scrape: string | null;
}

// Error
interface ApiError {
  detail: string;
  error_code: string;
  timestamp: string;
}
```

---

## CORS

If your Next.js frontend runs on a different port (e.g., `localhost:3000`), you'll need CORS enabled on the backend. Currently not configured — let us know if needed.

---

## Interactive API Docs

Swagger UI available at: `{BASE_URL}/docs`
