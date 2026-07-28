# Implementation Plan: IRDAI Compliance UI

## Overview

This plan implements a Next.js 15 App Router frontend for the IRDAI Compliance platform. Tasks are ordered by dependency: project scaffolding → API client/types → app shell → shared components → individual pages. The tech stack includes TypeScript, Tailwind CSS v4, shadcn/ui, TanStack Query, Framer Motion, React Hook Form + Zod, and additional libraries for markdown rendering, PDF viewing, and notifications.

## Tasks

- [x] 1. Project scaffolding and configuration
  - [x] 1.1 Initialize Next.js 15 project with TypeScript and install dependencies
    - Run `create-next-app@latest` with App Router and TypeScript enabled
    - Install all dependencies: `@tanstack/react-query`, `react-hook-form`, `zod`, `@hookform/resolvers`, `next-themes`, `react-markdown`, `remark-gfm`, `react-pdf`, `lucide-react`, `sonner`, `date-fns`, `clsx`, `tailwind-merge`, `framer-motion`
    - Configure `NEXT_PUBLIC_API_BASE_URL` in `.env.local`
    - Configure Tailwind CSS v4 in `globals.css` with CSS custom properties for theming
    - _Requirements: 2.3, 11.1_

  - [x] 1.2 Set up shadcn/ui and base component library
    - Initialize shadcn/ui with `npx shadcn@latest init`
    - Install required shadcn/ui primitives: button, card, input, select, dialog, dropdown-menu, badge, tooltip, skeleton, separator, sheet, command, popover, label
    - Create `src/lib/utils/cn.ts` utility (clsx + tailwind-merge)
    - _Requirements: 2.3_

  - [x] 1.3 Create root layout with providers and global error/not-found pages
    - Create `src/app/layout.tsx` with `next/font`, HTML metadata, and provider wrappers
    - Create `src/components/providers/query-provider.tsx` (TanStack QueryClientProvider with default options)
    - Create `src/components/providers/theme-provider.tsx` (next-themes ThemeProvider with `attribute="class"`, `defaultTheme="system"`, `storageKey`)
    - Create `src/app/error.tsx` global error boundary with "Retry" button calling `reset()`
    - Create `src/app/not-found.tsx` global 404 page
    - Configure Sonner `<Toaster>` in root layout
    - _Requirements: 2.1, 2.2, 11.2, 14.2_

- [x] 2. API client, types, and query infrastructure
  - [x] 2.1 Define TypeScript interfaces for all API types
    - Create `src/lib/api-types.ts` with all interfaces matching API documentation exactly
    - Include: `Category`, `Language`, `ProcessingStatus`, `ScrapeJobStatus` enums
    - Include: `AgentQueryRequest`, `AgentQueryResponse`, `SourceCitation`, `FreshnessMetadata`
    - Include: `RegulationSummary`, `RegulationDetail`, `PaginatedResponse<T>`
    - Include: `ScrapeJob`, `ScrapeJobHistory`, `HealthResponse`, `ApiError`
    - Include: `DocumentSummary`, `ComparisonResponse`
    - _Requirements: 11.6_

  - [x] 2.2 Implement centralized API client with error handling
    - Create `src/lib/api-client.ts` with base fetch wrapper using `NEXT_PUBLIC_API_BASE_URL`
    - Implement typed request functions for all endpoints (GET and POST)
    - Parse structured error responses (extract `error_code` and `detail` from `ApiError`)
    - Handle network errors separately from API errors
    - _Requirements: 11.1, 11.4, 11.5_

  - [x] 2.3 Create TanStack Query key factory and custom hooks
    - Create `src/lib/query-keys.ts` with query key factory pattern
    - Create `src/lib/hooks/use-regulations.ts` (list with filters + detail)
    - Create `src/lib/hooks/use-agent.ts` (query, summarize, compare mutations)
    - Create `src/lib/hooks/use-scraper.ts` (status, history, trigger, reprocess mutations)
    - Configure stale times and cache times per the design document cache strategy
    - _Requirements: 11.2, 11.3_

  - [ ]* 2.4 Write property test for API error response parsing
    - **Property 7: API error response parsing**
    - Generate random `ApiError` objects with varying `error_code`, `detail`, and `timestamp` values
    - Verify the API client correctly extracts and returns `error_code` and `detail` without data loss
    - **Validates: Requirements 11.5**

- [x] 3. App shell: sidebar, navigation, and health indicator
  - [x] 3.1 Implement collapsible sidebar with navigation links
    - Create `src/components/layout/sidebar.tsx` with nav links: Dashboard, AI Chat, Regulations Explorer, Compare Regulations, Scraper Admin, Settings
    - Implement active route indication using `usePathname()`
    - Implement collapsible behavior on desktop (toggle button)
    - Use Lucide React icons for each navigation item
    - Use semantic `<nav>` HTML element
    - _Requirements: 1.1, 1.2, 1.3, 12.5_

  - [x] 3.2 Implement mobile drawer navigation
    - Create `src/components/layout/mobile-drawer.tsx` using shadcn Sheet component
    - Render hamburger menu trigger on viewports below 768px
    - Show slide-out drawer overlay with full navigation links
    - Close drawer on navigation or outside click
    - _Requirements: 1.3, 12.4_

  - [x] 3.3 Implement health indicator with exponential backoff polling
    - Create `src/lib/utils/health-backoff.ts` with `calculatePollInterval(consecutiveFailures)` logic
    - Create `src/lib/hooks/use-health-poll.ts` polling GET /health every 30s
    - Implement exponential backoff: double interval after 3 consecutive failures, max 120s
    - Reset to 30s after successful poll following backoff
    - Create `src/components/layout/health-indicator.tsx` with green/red dot + tooltip after 3 failures
    - _Requirements: 1.4, 1.5, 1.6, 1.7, 1.8, 14.5_

  - [ ]* 3.4 Write property test for health poll interval state machine
    - **Property 1: Health poll interval state machine**
    - Generate sequences of success/failure poll results
    - Verify interval starts at 30s, doubles after 3+ failures (capped at 120s), resets on success
    - **Validates: Requirements 1.7, 1.8**

  - [x] 3.5 Create (app) route group layout with sidebar
    - Create `src/app/(app)/layout.tsx` that renders the sidebar + main content area
    - Apply the app shell (sidebar + header) to all non-marketing routes
    - Include Framer Motion page transition wrapper
    - _Requirements: 1.1, 2.4, 13.5_

- [x] 4. Shared components
  - [x] 4.1 Create pagination component
    - Create `src/components/shared/pagination.tsx` with page numbers, prev/next buttons
    - Disable previous on page 1, disable next on last page
    - Display total count from API response
    - Support keyboard navigation and ARIA labels
    - _Requirements: 5.7, 5.8, 12.2, 12.3_

  - [ ]* 4.2 Write property test for pagination component state
    - **Property 5: Pagination component state correctness**
    - Generate `(currentPage, totalPages, totalCount)` tuples with valid constraints
    - Verify prev disabled on page 1, next disabled on last page, correct page emission on click
    - **Validates: Requirements 5.7**

  - [x] 4.3 Create skeleton, empty state, error state, and stale data components
    - Create `src/components/shared/skeleton-card.tsx` with configurable line count
    - Create `src/components/shared/empty-state.tsx` with icon, title, description, optional action
    - Create `src/components/shared/error-state.tsx` with title, description, retry button, back link
    - Create `src/components/shared/stale-data-indicator.tsx` for "Data may be outdated" display
    - Create `src/components/shared/confirmation-dialog.tsx` using shadcn Dialog
    - _Requirements: 14.1, 14.2, 14.6_

  - [x] 4.4 Create Zod validation schemas for forms
    - Create `src/lib/validators/schemas.ts`
    - Define schemas: `agentQuerySchema` (question: max 1000 chars, non-whitespace-only), `scraperTriggerSchema` (optional year, month, category), `regulationFiltersSchema`
    - _Requirements: 4.12, 4.13, 9.2_

- [x] 5. Checkpoint - Verify foundation
  - Ensure all tests pass, ask the user if questions arise.

- [x] 6. Landing/Marketing page
  - [x] 6.1 Create marketing route group with standalone layout
    - Create `src/app/(marketing)/layout.tsx` without sidebar or app navigation
    - Create `src/app/(marketing)/page.tsx` as the root landing page
    - Display platform name, value proposition, and key feature highlights
    - Add prominent CTA button navigating to /dashboard
    - Implement Framer Motion scroll-triggered animations on feature sections
    - Ensure responsive rendering across all supported viewports
    - _Requirements: 13.1, 13.2, 13.3, 13.4, 13.5_

- [x] 7. Dashboard page
  - [x] 7.1 Implement dashboard page with metrics and recent regulations
    - Create `src/app/(app)/dashboard/page.tsx`
    - Fetch total regulation count from GET /api/v1/regulations?page_size=1 (read `total_count`)
    - Fetch last successful scrape timestamp from GET /api/v1/scraper/status
    - Display "Recent Regulations" section with 5 most recent (page_size=5, sort_by=date)
    - Render quick action cards: "Ask AI", "Browse Regulations", "Trigger Scrape", "Compare Documents"
    - Navigate to Regulation Detail View on regulation click
    - Show skeleton loading states while data loads
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 14.1_

- [x] 8. AI Chat interface
  - [x] 8.1 Implement chat input with character counter and validation
    - Create `src/components/chat/chat-input.tsx` with text input + submit button
    - Enforce 1000 character max length with visible counter (current/1000)
    - Disable submit when input is empty or whitespace-only
    - Disable input and submit button during loading
    - Integrate with React Hook Form + Zod for validation
    - _Requirements: 4.1, 4.3, 4.12, 4.13_

  - [ ]* 8.2 Write property tests for chat input validation
    - **Property 2: Whitespace-only input disables submit**
    - Generate strings of whitespace characters, verify submit is disabled
    - **Property 3: Character counter accuracy and max length enforcement**
    - Generate strings of varying length, verify counter shows `min(input.length, 1000)` and input is truncated at 1000
    - **Validates: Requirements 4.12, 4.13**

  - [x] 8.3 Implement chat message display and conversation history
    - Create `src/components/chat/chat-message.tsx` for Q&A message rendering
    - Render answers as markdown using react-markdown + remark-gfm
    - Create `src/components/chat/citation-card.tsx` for source citations with title, reference number, optional PDF download icon
    - Create `src/components/chat/freshness-banner.tsx` for stale_warning display (yellow background, per-response)
    - Navigate to Regulation Detail View on citation click; open PDF in new tab on download icon click
    - _Requirements: 4.4, 4.5, 4.6, 4.7, 4.8_

  - [x] 8.4 Implement full AI Chat page with session state
    - Create `src/app/(app)/chat/page.tsx`
    - Maintain scrollable conversation history in React component state (lost on refresh/navigation)
    - Submit questions via POST /api/v1/agent/query (top_k=10)
    - Show loading skeleton during requests
    - Handle LLM_TIMEOUT error with user-friendly retry message
    - Show "No relevant regulations found" when sources array is empty
    - _Requirements: 4.2, 4.3, 4.9, 4.10, 4.11_

- [x] 9. Regulations Explorer
  - [x] 9.1 Implement regulation filters and search
    - Create `src/components/regulations/regulation-filters.tsx`
    - Include search input (debounce 300ms), category dropdown (all Category enum values), year input, month dropdown (1-12), department text input
    - Reset pagination to page 1 on any filter change
    - Enable "relevance" sort option when search query is present
    - Immediate refetch on dropdown/selector changes; debounced refetch on text input
    - _Requirements: 5.2, 5.3, 5.4, 5.10_

  - [x] 9.2 Implement regulation card component
    - Create `src/components/regulations/regulation-card.tsx`
    - Display title_english, category badge, formatted publication_date, processing_status indicator
    - Handle click to navigate to Regulation Detail View
    - _Requirements: 5.5, 5.6_

  - [ ]* 9.3 Write property test for regulation card rendering
    - **Property 4: Regulation card renders all required fields**
    - Generate valid `RegulationSummary` objects with various field combinations
    - Verify card always contains title_english, category badge, formatted date, processing_status
    - **Validates: Requirements 5.5**

  - [x] 9.4 Implement Regulations Explorer page with pagination
    - Create `src/app/(app)/regulations/page.tsx`
    - Wire filters, search, regulation cards, and pagination component together
    - Fetch from GET /api/v1/regulations with all query parameters
    - Display INVALID_PARAMETER errors as toast notifications
    - Show skeleton loading states during data fetching
    - _Requirements: 5.1, 5.6, 5.7, 5.8, 5.9, 14.1_

- [x] 10. Regulation Detail View
  - [x] 10.1 Implement regulation detail page with metadata display
    - Create `src/app/(app)/regulations/[id]/page.tsx`
    - Fetch from GET /api/v1/regulations/{id}
    - Display title_english as heading, title_hindi below when non-null
    - Show metadata badges: category, language, publication_date, page_count, processing_status
    - Render full_text in scrollable container with proper formatting
    - Handle 404 with "Document not found" empty state + link to Regulations Explorer
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.13_

  - [x] 10.2 Implement PDF viewer and download button logic
    - Create `src/components/regulations/pdf-viewer.tsx` using react-pdf with `next/dynamic` (ssr: false)
    - If pdf_url is null: show "PDF not available" immediately, hide download button
    - If pdf_url is non-null: attempt loading from GET /api/v1/regulations/{id}/download
    - On download 404 with non-null pdf_url: show "PDF not available" in viewer, show download button linking to external pdf_url
    - On download success: show embedded PDF viewer + download button linking to /download endpoint
    - _Requirements: 6.5, 6.6, 6.7, 6.8, 6.9_

  - [x] 10.3 Implement Generate Summary and Reprocess actions
    - Add "Generate Summary" button navigating to /regulations/{id}/summary
    - Add "Reprocess" button sending POST /api/v1/regulations/{id}/reprocess
    - Show success toast with returned message on 202 response
    - _Requirements: 6.10, 6.11, 6.12_

- [x] 11. Document Summary View
  - [x] 11.1 Implement Summary View page
    - Create `src/app/(app)/regulations/[id]/summary/page.tsx`
    - On load, send POST /api/v1/agent/summarize/{id}
    - Show loading skeleton cards during request
    - Display document title and render each summary field (key_provisions, applicability, effective_date, compliance_requirements) as a distinct card
    - Omit cards for null summary fields
    - Show partial document informational banner when `partial_document` is true
    - Add back button navigating to /regulations/{id}
    - Handle DOCUMENT_NOT_FOUND and DOCUMENT_NOT_PROCESSED errors with appropriate states
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7, 7.8_

- [x] 12. Compare Regulations View
  - [x] 12.1 Implement document combobox with search
    - Create `src/components/compare/document-combobox.tsx` using shadcn Command/Popover
    - Search regulations via GET /api/v1/regulations?q={term}&page_size=10 with 300ms debounce
    - Display results as selectable options showing document title
    - _Requirements: 8.1_

  - [x] 12.2 Implement Compare View page with validation and results
    - Create `src/app/(app)/compare/page.tsx`
    - Render two document comboboxes
    - Validate: prevent same document in both selections, show validation message
    - Enable "Compare" button only when two distinct documents are selected
    - On compare: POST /api/v1/agent/compare with document_id_1 and document_id_2
    - Show loading skeleton during request
    - Display results in side-by-side layout: common_provisions, differences, superseded_clauses, effective_date_changes
    - Omit null comparison sections
    - Show partial_documents banner when array is non-empty
    - Handle DOCUMENT_NOT_FOUND and DOCUMENT_NOT_PROCESSED errors
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7, 8.8, 8.9, 8.10_

  - [ ]* 12.3 Write property test for duplicate document selection validation
    - **Property 6: Duplicate document selection validation**
    - Generate `(id1, id2)` pairs including cases where id1 === id2
    - Verify validation error shown and compare disabled when same document is selected in both
    - **Validates: Requirements 8.2**

- [x] 13. Scraper Administration
  - [x] 13.1 Implement scraper status display and job history table
    - Create `src/components/scraper/job-status-badge.tsx` with visual indicators (spinner/progress/checkmark/alert)
    - Create `src/components/scraper/job-history-table.tsx` for 20 most recent jobs
    - Display columns: job_id, status, documents_discovered, documents_downloaded, errors_count, started_at, completed_at
    - Fetch status from GET /api/v1/scraper/status and history from GET /api/v1/scraper/history?limit=20
    - _Requirements: 9.1, 9.8, 9.11_

  - [x] 13.2 Implement scraper trigger form and reprocess-failed button
    - Create `src/components/scraper/trigger-form.tsx` with optional year, month, category fields
    - Validate with React Hook Form + Zod schema
    - POST /api/v1/scraper/trigger on submit; show confirmation dialog before execution
    - Display success toast with job_id on 202; show error toast for SCRAPER_JOB_RUNNING
    - Implement "Reprocess Failed" button with POST /api/v1/scraper/reprocess-failed
    - Show confirmation dialog before reprocess; toast success with documents_queued count
    - _Requirements: 9.2, 9.3, 9.4, 9.5, 9.6, 9.7, 9.12_

  - [x] 13.3 Implement Scraper Admin page with polling logic
    - Create `src/app/(app)/scraper/page.tsx`
    - Wire status display, trigger form, reprocess button, and history table
    - Poll GET /api/v1/scraper/status every 5s when status is "pending" or "running"
    - Stop polling after 120 attempts (10 minutes) with manual refresh message
    - _Requirements: 9.9, 9.10_

- [x] 14. Settings page
  - [x] 14.1 Implement Settings page
    - Create `src/app/(app)/settings/page.tsx`
    - Display theme selector with Light, Dark, System options reflecting current theme
    - Update theme immediately via Theme_Provider on selection
    - Display NEXT_PUBLIC_API_BASE_URL as read-only field
    - _Requirements: 10.1, 10.2, 10.3_

- [x] 15. Checkpoint - Verify all pages
  - Ensure all tests pass, ask the user if questions arise.

- [x] 16. Responsive design, accessibility, and polish
  - [x] 16.1 Implement responsive layouts and accessibility compliance
    - Verify all pages render correctly from 320px to 2560px with breakpoints at 768px and 1024px
    - Add ARIA labels to all interactive elements (sidebar nav, forms, buttons, pagination)
    - Ensure visible focus indicators on all focusable elements for keyboard navigation
    - Use semantic HTML: `<nav>`, `<main>`, `<article>`, `<section>`, `<header>`
    - Verify full keyboard Tab navigation across sidebar, forms, pagination, and modals
    - Add Framer Motion page transitions and interactive element animations
    - _Requirements: 12.1, 12.2, 12.3, 12.4, 12.5, 12.6, 2.4_

  - [x] 16.2 Implement global error handling and toast notification consistency
    - Verify all POST mutations show success toasts (Sonner) on success
    - Verify all POST mutations show error toasts with API detail on failure
    - Verify INTERNAL_ERROR (500) shows generic message + console.log of full error
    - Verify network errors show "Could not connect to server" toast
    - Verify cached data served with "Data may be outdated" indicator when backend unreachable
    - Verify error boundary displays on unrecoverable errors with "Retry" button
    - _Requirements: 14.1, 14.2, 14.3, 14.4, 14.5, 14.6, 14.7_

- [x] 17. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties from the design document
- Unit tests validate specific examples and edge cases
- The implementation uses TypeScript throughout with strict type checking
- TanStack Query handles all server state; React component state for ephemeral UI state only
- `react-pdf` and `react-markdown` are code-split via `next/dynamic` for bundle optimization

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2"] },
    { "id": 2, "tasks": ["1.3", "2.1"] },
    { "id": 3, "tasks": ["2.2", "4.4"] },
    { "id": 4, "tasks": ["2.3", "2.4"] },
    { "id": 5, "tasks": ["3.1", "3.2", "3.3", "4.1", "4.3"] },
    { "id": 6, "tasks": ["3.4", "3.5", "4.2", "6.1"] },
    { "id": 7, "tasks": ["7.1", "8.1", "9.1", "9.2", "12.1", "13.1", "14.1"] },
    { "id": 8, "tasks": ["8.2", "8.3", "9.3", "9.4", "10.1", "12.2", "13.2"] },
    { "id": 9, "tasks": ["8.4", "10.2", "10.3", "11.1", "12.3", "13.3"] },
    { "id": 10, "tasks": ["16.1", "16.2"] }
  ]
}
```
