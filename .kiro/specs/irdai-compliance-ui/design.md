# Design Document: IRDAI Compliance UI

## Overview

The IRDAI Compliance UI is a Next.js 15 App Router frontend that provides a premium, minimal interface for AI-powered IRDAI regulatory compliance. The application consumes a fully implemented backend API and delivers features including AI chat for regulatory queries, a regulations explorer with search/filter/pagination, document summaries and comparisons, scraper administration, and system health monitoring.

The architecture prioritizes:
- **Server Components by default** for performance (minimal client JS)
- **Client Components only where interactivity is required** (forms, chat, real-time state)
- **TanStack Query** as the single source of truth for server state
- **React component state** for ephemeral UI state (no global state management library needed)
- **Route groups** for layout separation (landing page vs. app shell)

---

## Architecture

### Folder Structure

```
src/
├── app/
│   ├── (marketing)/           # Route group: standalone layout (no sidebar)
│   │   ├── layout.tsx         # Marketing layout (no app shell)
│   │   └── page.tsx           # Landing page at /
│   ├── (app)/                 # Route group: app shell with sidebar
│   │   ├── layout.tsx         # App layout (sidebar + main content)
│   │   ├── dashboard/
│   │   │   └── page.tsx
│   │   ├── chat/
│   │   │   └── page.tsx
│   │   ├── regulations/
│   │   │   ├── page.tsx       # Regulations Explorer
│   │   │   └── [id]/
│   │   │       ├── page.tsx   # Regulation Detail View
│   │   │       └── summary/
│   │   │           └── page.tsx  # Summary View
│   │   ├── compare/
│   │   │   └── page.tsx
│   │   ├── scraper/
│   │   │   └── page.tsx
│   │   └── settings/
│   │       └── page.tsx
│   ├── layout.tsx             # Root layout (providers, fonts, metadata)
│   ├── not-found.tsx          # Global 404 page
│   └── error.tsx              # Global error boundary
├── components/
│   ├── ui/                    # shadcn/ui primitives (button, card, input, etc.)
│   ├── layout/
│   │   ├── sidebar.tsx        # Collapsible sidebar with nav links
│   │   ├── sidebar-nav-item.tsx
│   │   ├── mobile-drawer.tsx  # Mobile slide-out navigation
│   │   └── health-indicator.tsx
│   ├── chat/
│   │   ├── chat-input.tsx     # Input with char counter + submit
│   │   ├── chat-message.tsx   # Single Q&A message bubble
│   │   ├── citation-card.tsx  # Source citation pill
│   │   └── freshness-banner.tsx
│   ├── regulations/
│   │   ├── regulation-card.tsx
│   │   ├── regulation-filters.tsx
│   │   ├── pdf-viewer.tsx
│   │   └── summary-card.tsx
│   ├── compare/
│   │   ├── document-combobox.tsx
│   │   └── comparison-section.tsx
│   ├── scraper/
│   │   ├── trigger-form.tsx
│   │   ├── job-status-badge.tsx
│   │   └── job-history-table.tsx
│   ├── shared/
│   │   ├── pagination.tsx
│   │   ├── skeleton-card.tsx
│   │   ├── empty-state.tsx
│   │   ├── error-state.tsx
│   │   ├── confirmation-dialog.tsx
│   │   └── stale-data-indicator.tsx
│   └── providers/
│       ├── query-provider.tsx   # TanStack QueryClientProvider
│       └── theme-provider.tsx   # next-themes ThemeProvider
├── lib/
│   ├── api-client.ts          # Centralized fetch wrapper
│   ├── api-types.ts           # TypeScript interfaces for all API types
│   ├── query-keys.ts          # TanStack Query key factory
│   ├── hooks/
│   │   ├── use-health-poll.ts
│   │   ├── use-regulations.ts
│   │   ├── use-scraper.ts
│   │   └── use-agent.ts
│   ├── utils/
│   │   ├── format-date.ts
│   │   ├── cn.ts              # clsx + tailwind-merge utility
│   │   └── health-backoff.ts  # Exponential backoff logic
│   └── validators/
│       └── schemas.ts         # Zod schemas for form validation
└── styles/
    └── globals.css            # Tailwind directives + CSS custom properties
```

### Route Layout

```mermaid
graph TD
    A[Root Layout: Providers, Fonts, Metadata] --> B["(marketing) Route Group"]
    A --> C["(app) Route Group"]
    
    B --> D["/ — Landing Page (standalone layout)"]
    
    C --> E["App Layout (Sidebar + Main)"]
    E --> F["/dashboard"]
    E --> G["/chat"]
    E --> H["/regulations"]
    E --> I["/regulations/[id]"]
    E --> J["/regulations/[id]/summary"]
    E --> K["/compare"]
    E --> L["/scraper"]
    E --> M["/settings"]
```

### Component Rendering Strategy

| Component | Rendering | Rationale |
|-----------|-----------|-----------|
| Root Layout | Server | Static providers wrapper |
| App Layout (Sidebar) | Client | Interactive collapse, health polling |
| Landing Page | Server | Static marketing content, SSR for SEO |
| Dashboard | Server (data) + Client (interactions) | Metrics fetched server-side where possible |
| AI Chat | Client | Real-time state, conversation history |
| Regulations Explorer | Client | Dynamic filters, pagination, search |
| Regulation Detail | Server (initial fetch) + Client (PDF, actions) | Metadata is static, PDF/actions are interactive |
| Summary View | Client | Triggered on demand via POST |
| Compare View | Client | Interactive selection + POST mutation |
| Scraper Admin | Client | Polling, mutations, real-time status |
| Settings | Client | Theme toggle interaction |

---

## Components and Interfaces

### Shared Component Interfaces

```typescript
// Pagination Component
interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  onPageChange: (page: number) => void;
}

// Skeleton Card
interface SkeletonCardProps {
  lines?: number;
  className?: string;
}

// Empty State
interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: { label: string; onClick: () => void };
}

// Error State
interface ErrorStateProps {
  title: string;
  description?: string;
  onRetry?: () => void;
  backLink?: { label: string; href: string };
}

// Confirmation Dialog
interface ConfirmationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  onConfirm: () => void;
  confirmLabel?: string;
  destructive?: boolean;
}
```

### Layout Components

```typescript
// Sidebar
interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

// Health Indicator
interface HealthIndicatorProps {
  // Internal state managed by use-health-poll hook
}

// The health indicator uses the following internal state:
interface HealthPollState {
  status: "healthy" | "unhealthy" | "unknown";
  consecutiveFailures: number;
  pollInterval: number; // milliseconds
}
```

### Chat Components

```typescript
// Chat Input
interface ChatInputProps {
  onSubmit: (question: string) => void;
  isLoading: boolean;
  maxLength: number; // 1000
}

// Chat Message
interface ChatMessageProps {
  type: "question" | "answer";
  content: string;
  sources?: SourceCitation[];
  staleWarning?: string | null;
  isLoading?: boolean;
}

// Citation Card
interface CitationCardProps {
  source: SourceCitation;
  onNavigate: (documentId: string) => void;
}
```

### Regulation Components

```typescript
// Regulation Card
interface RegulationCardProps {
  regulation: RegulationSummary;
  onClick: (documentId: string) => void;
}

// Regulation Filters
interface RegulationFiltersProps {
  filters: RegulationFilters;
  onFiltersChange: (filters: RegulationFilters) => void;
  hasSearchQuery: boolean;
  sortBy: "date" | "relevance";
  onSortChange: (sort: "date" | "relevance") => void;
}

interface RegulationFilters {
  q?: string;
  category?: Category;
  year?: number;
  month?: number;
  department?: string;
}

// PDF Viewer
interface PDFViewerProps {
  documentId: string;
  pdfUrl: string | null;
}
```

---

## Data Models

### API Types (matching API documentation exactly)

```typescript
// Enums
type Category = "Circular" | "Notification" | "Guideline" | "Master_Circular" | "Exposure_Draft" | "Order";
type Language = "English" | "Hindi" | "Bilingual";
type ProcessingStatus = "pending" | "download_failed" | "downloaded" | "extraction_failed" | "extracted" | "chunked";
type ScrapeJobStatus = "pending" | "running" | "completed" | "failed";

// Agent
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

interface DocumentSummary {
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

interface ComparisonResponse {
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

// Regulations
interface RegulationSummary {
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
}

interface RegulationDetail extends RegulationSummary {
  pdf_url: string | null;
  full_text: string | null;
  page_count: number | null;
  created_at: string;
  updated_at: string;
}

interface PaginatedResponse<T> {
  data: T[];
  page: number;
  page_size: number;
  total_count: number;
  total_pages: number;
}

// Scraper
interface ScrapeJob {
  job_id: string;
  status: ScrapeJobStatus;
  documents_discovered: number;
  documents_downloaded: number;
  documents_skipped: number;
  errors_count: number;
  started_at: string;
  completed_at: string | null;
  last_successful_scrape: string | null;
}

interface ScrapeJobHistory {
  job_id: string;
  status: ScrapeJobStatus;
  documents_discovered: number;
  documents_downloaded: number;
  errors_count: number;
  started_at: string;
  completed_at: string | null;
}

// Health
interface HealthResponse {
  status: "healthy" | "unhealthy";
  database: "connected" | "disconnected";
  timestamp: string;
}

// Error
interface ApiError {
  detail: string;
  error_code: string;
  timestamp: string;
}
```

### TanStack Query Key Factory

```typescript
export const queryKeys = {
  health: ["health"] as const,
  regulations: {
    all: ["regulations"] as const,
    list: (params: RegulationListParams) => ["regulations", "list", params] as const,
    detail: (id: string) => ["regulations", "detail", id] as const,
  },
  scraper: {
    status: ["scraper", "status"] as const,
    history: (limit: number) => ["scraper", "history", limit] as const,
  },
} as const;
```

### Cache Strategy

| Query | Stale Time | Cache Time | Refetch Behavior |
|-------|-----------|-----------|-----------------|
| Health | 0 (always stale) | 30s | Polling every 30s (with backoff) |
| Regulations List | 60s | 5min | Refetch on filter/page change |
| Regulation Detail | 5min | 10min | Refetch on mount |
| Scraper Status | 0 | 30s | Polling every 5s when active |
| Scraper History | 30s | 5min | Refetch after mutation |
| Agent Query | Infinity | 10min | No automatic refetch (mutation) |
| Agent Summarize | Infinity | 10min | No automatic refetch (mutation) |
| Agent Compare | Infinity | 10min | No automatic refetch (mutation) |

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Health poll interval state machine

*For any* sequence of health poll results (success or failure), the polling interval SHALL follow these rules:
- Start at 30 seconds
- After 3 or more consecutive failures, the interval doubles each subsequent failure: `min(30_000 * 2^(consecutiveFailures - 3), 120_000)` milliseconds
- After any success following a backoff period, the interval resets to 30 seconds
- The interval never exceeds 120 seconds

**Validates: Requirements 1.7, 1.8**

### Property 2: Whitespace-only input disables submit

*For any* string composed entirely of whitespace characters (spaces, tabs, newlines, or empty string), the AI Chat submit button SHALL be disabled and the input SHALL not be submittable.

**Validates: Requirements 4.12**

### Property 3: Character counter accuracy and max length enforcement

*For any* string input to the AI Chat, the displayed character counter SHALL show `min(input.length, 1000)` as the current count out of 1000, and the input SHALL not accept more than 1000 characters.

**Validates: Requirements 4.13**

### Property 4: Regulation card renders all required fields

*For any* valid `RegulationSummary` object, the rendered regulation card SHALL contain the `title_english` text, a `category` badge, the `publication_date` formatted as a readable date, and a `processing_status` indicator.

**Validates: Requirements 5.5**

### Property 5: Pagination component state correctness

*For any* valid pagination state where `currentPage` ∈ [1, totalPages] and `totalPages` ≥ 1, the Pagination component SHALL:
- Disable the "previous" button when `currentPage === 1`
- Disable the "next" button when `currentPage === totalPages`
- Display the `totalCount` value
- Emit the correct page number when a page button is clicked

**Validates: Requirements 5.7**

### Property 6: Duplicate document selection validation

*For any* `document_id`, if the same document is selected in both combobox inputs of the Compare View, the component SHALL display a validation error and prevent the comparison from being submitted.

**Validates: Requirements 8.2**

### Property 7: API error response parsing

*For any* HTTP error response matching the `ApiError` schema (containing `detail`, `error_code`, and `timestamp` fields), the API client SHALL correctly extract and return the `error_code` and `detail` values without data loss or transformation.

**Validates: Requirements 11.5**

---

## Error Handling

### Error Handling Architecture

```mermaid
graph TD
    A[API Request] --> B{Response Status}
    B -->|2xx| C[Success: Return data]
    B -->|4xx/5xx| D[Parse ApiError body]
    B -->|Network Error| E[ConnectionError]
    
    D --> F{error_code}
    F -->|DOCUMENT_NOT_FOUND| G[Show empty state on page]
    F -->|DOCUMENT_NOT_PROCESSED| H[Show processing message]
    F -->|SCRAPER_JOB_RUNNING| I[Toast: job already running]
    F -->|INVALID_PARAMETER| J[Toast: parameter error]
    F -->|LLM_TIMEOUT| K[Show retry message in chat]
    F -->|INTERNAL_ERROR| L[Toast: generic message + console.log]
    
    E --> M[Toast: Could not connect to server]
```

### Error Boundary Strategy

- **Root Error Boundary** (`app/error.tsx`): Catches unhandled errors at the application level. Displays a full-page error state with a "Retry" button that calls `reset()`.
- **Page-level error handling**: Each page handles API errors gracefully via TanStack Query's `isError` / `error` states, displaying contextual error UIs (empty states, retry prompts).
- **Component-level**: PDF viewer and individual cards handle their own loading/error states.

### Toast Notification Rules

| Trigger | Type | Message Source |
|---------|------|---------------|
| POST mutation success (202) | Success | API `message` field |
| POST mutation failure | Error | API `detail` field |
| Network error | Error | Static: "Could not connect to server" |
| INTERNAL_ERROR (500) | Error | Static: "Something went wrong. Please try again later." |
| INVALID_PARAMETER | Error | API `detail` field |

### Offline/Stale Data Behavior

When the backend is unreachable:
1. TanStack Query continues serving cached (stale) data
2. A `StaleDataIndicator` component appears on affected pages
3. Navigation between cached pages continues to work
4. Mutations are disabled with a "Backend unavailable" state on buttons
5. The Health Indicator shows red dot + tooltip after 3 failures

---

## Testing Strategy

### Unit Tests (Vitest + React Testing Library)

Unit tests focus on specific examples and edge cases:
- Component rendering with various prop combinations
- Error state rendering for specific error_codes
- Conditional rendering (null fields omitted, partial document banners)
- Navigation behavior on click events
- Form validation (empty state, specific invalid inputs)
- Accessibility: keyboard interactions, ARIA attributes

### Property-Based Tests (fast-check + Vitest)

Property-based tests use `fast-check` to verify universal properties across generated inputs:

- **Minimum 100 iterations per property**
- Each property test references its design document property
- Tag format: `Feature: irdai-compliance-ui, Property {number}: {property_text}`

Properties to implement:
1. Health poll interval state machine — test `calculatePollInterval(consecutiveFailures)` and `resetInterval()` functions
2. Whitespace input validation — test `isSubmittable(input)` with generated whitespace strings
3. Character counter — test counter logic with generated strings of varying length
4. Regulation card completeness — test rendering with generated `RegulationSummary` objects
5. Pagination state — test component with generated `(currentPage, totalPages, totalCount)` tuples
6. Duplicate document validation — test with generated `(id1, id2)` pairs
7. API error parsing — test with generated `ApiError` objects

### Integration Tests

Integration tests verify API wiring and component interaction:
- Full page renders with mocked API responses
- TanStack Query cache behavior (stale data, refetch on filter change)
- Polling lifecycle (health check, scraper status)
- Debounce behavior with fake timers
- Navigation flows between pages

### Accessibility Testing

- `@axe-core/react` for automated WCAG 2.1 AA checks in development
- Manual keyboard navigation testing
- Screen reader testing for critical flows (chat, navigation, forms)

---

## Performance Considerations

### Server vs Client Component Split

- **Server Components** for static/data-heavy content: landing page, regulation detail metadata, layout shells
- **Client Components** only for interactive features: forms, chat, filters, real-time polling
- Use `"use client"` directive at the lowest possible component level (leaf components)

### Lazy Loading

```typescript
// Heavy components loaded on demand
const PDFViewer = dynamic(() => import("@/components/regulations/pdf-viewer"), {
  loading: () => <SkeletonCard lines={10} />,
  ssr: false, // react-pdf requires browser APIs
});

const ComparisonSection = dynamic(
  () => import("@/components/compare/comparison-section")
);
```

### Suspense Boundaries

```typescript
// Page-level Suspense for data loading
<Suspense fallback={<DashboardSkeleton />}>
  <DashboardContent />
</Suspense>
```

- Each page route wraps data-dependent content in `<Suspense>` with skeleton fallbacks
- Nested Suspense for independent data sources (dashboard metrics + recent regulations)

### Bundle Optimization

- `react-pdf` loaded only on regulation detail page (code split via `next/dynamic`)
- `react-markdown` + `remark-gfm` loaded only on chat page
- Framer Motion tree-shaken via `motion` subpath imports: `from "framer-motion"`
- shadcn/ui components imported individually (already tree-shakeable)

### TanStack Query Optimization

- `staleTime` configured per query type to minimize unnecessary refetches
- `placeholderData` used for pagination (keeps previous page visible during fetch)
- `refetchOnWindowFocus: false` for polling queries (avoid double-fetch)
- Prefetch regulation detail on card hover for instant navigation

### Image and Font Optimization

- `next/font` for font loading (no FOUT)
- No external images expected (text-heavy application)
- SVG icons via Lucide React (tree-shaken, no network requests)
