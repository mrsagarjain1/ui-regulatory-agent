# Requirements Document

## Introduction

This document specifies the requirements for the IRDAI Compliance UI — a Next.js 15 App Router-based frontend for an AI-powered Insurance Regulatory and Development Authority of India (IRDAI) compliance platform. The backend API is already complete. The UI provides a premium, minimal experience for browsing regulations, querying AI about regulatory compliance, managing scraping jobs, and monitoring system health.

## Glossary

- **Dashboard**: The primary app overview view at /dashboard, displaying key metrics, recent activity, and quick actions
- **AI_Chat**: The conversational interface where users ask natural language questions about IRDAI regulations
- **Regulations_Explorer**: The page for browsing, searching, and filtering the regulations database
- **Regulation_Detail_View**: The detail page for a single regulation showing metadata, full text, and PDF viewer
- **Summary_View**: The view displaying a structured AI-generated summary of a regulation, accessible only from the Regulation_Detail_View
- **Compare_View**: The side-by-side comparison interface for two regulations
- **Scraper_Admin**: The administrative interface for triggering, monitoring, and managing scraping jobs
- **Settings_Page**: The page for configuring theme, appearance, and API base URL
- **Health_Indicator**: A persistent UI element showing backend connectivity status
- **API_Client**: The module responsible for making HTTP requests to the backend using NEXT_PUBLIC_API_BASE_URL
- **Theme_Provider**: The component managing dark/light mode switching via next-themes
- **Sidebar**: The persistent navigation component providing access to all major sections
- **Toast_System**: The notification system using Sonner for success, error, and informational messages
- **PDF_Viewer**: The embedded component for viewing regulation PDF documents using react-pdf
- **Freshness_Banner**: A warning banner displayed when API data staleness is detected
- **Pagination_Component**: The reusable component for navigating paginated regulation lists
- **Category**: An enum value representing regulation type: Circular, Notification, Guideline, Master_Circular, Exposure_Draft, or Order
- **Processing_Status**: An enum value representing document extraction state: pending, download_failed, downloaded, extraction_failed, extracted, or chunked

## Requirements

### Requirement 1: Application Shell and Navigation

**User Story:** As a user, I want a persistent navigation sidebar and app shell, so that I can quickly access any section of the platform.

#### Acceptance Criteria

1. THE Sidebar SHALL display navigation links to Dashboard, AI Chat, Regulations Explorer, Compare Regulations, Scraper Admin, and Settings pages only
2. WHEN a navigation link is clicked, THE Sidebar SHALL visually indicate the active route
3. THE Sidebar SHALL be collapsible on desktop and render as a slide-out drawer on mobile viewports (below 768px)
4. THE Health_Indicator SHALL be visible in the Sidebar at all times, showing a green dot when status is "healthy" and a red dot when status is "unhealthy"
5. WHEN the application loads, THE Health_Indicator SHALL poll the GET /health endpoint every 30 seconds to update connectivity status
6. IF the GET /health endpoint returns a non-200 status or a network error, THEN THE Health_Indicator SHALL display "unhealthy" state with a red dot
7. IF the Health_Indicator encounters 3 consecutive poll failures, THEN THE Health_Indicator SHALL apply exponential backoff by doubling the poll interval up to a maximum of 120 seconds
8. WHEN a health poll succeeds after a backoff period, THE Health_Indicator SHALL reset the poll interval to 30 seconds

### Requirement 2: Theme and Appearance

**User Story:** As a user, I want to switch between dark and light modes, so that I can use the platform comfortably in any lighting condition.

#### Acceptance Criteria

1. THE Theme_Provider SHALL support "light", "dark", and "system" theme options using next-themes
2. WHEN the user selects a theme option, THE Theme_Provider SHALL persist the selection to localStorage and apply the theme immediately without page reload
3. THE application SHALL render with a premium, minimal design using Tailwind CSS v4 with soft shadows, generous whitespace, and clean typography
4. THE application SHALL use Framer Motion for page transitions and interactive element animations

### Requirement 3: Dashboard

**User Story:** As a user, I want a dashboard overview when I open the app, so that I can see key metrics and recent activity at a glance.

#### Acceptance Criteria

1. THE Dashboard SHALL be the default view when navigating to the /dashboard path of the application
2. WHEN the Dashboard loads, THE Dashboard SHALL display the total number of regulations by reading the total_count field from GET /api/v1/regulations?page_size=1
3. WHEN the Dashboard loads, THE Dashboard SHALL display the last successful scrape timestamp from the scraper status endpoint
4. THE Dashboard SHALL display a "Recent Regulations" section showing the 5 most recent regulations fetched from GET /api/v1/regulations with page_size=5 and sort_by=date
5. THE Dashboard SHALL display quick action cards for "Ask AI", "Browse Regulations", "Trigger Scrape", and "Compare Documents" that navigate to the respective pages
6. WHEN a recent regulation item is clicked, THE Dashboard SHALL navigate to the Regulation_Detail_View for that document

### Requirement 4: AI Chat Interface

**User Story:** As a user, I want to ask natural language questions about IRDAI regulations and receive AI-generated answers with citations, so that I can quickly understand regulatory requirements.

#### Acceptance Criteria

1. THE AI_Chat SHALL display a text input field with a submit button for entering natural language questions
2. WHEN the user submits a question, THE AI_Chat SHALL send a POST request to /api/v1/agent/query with the question and a default top_k of 10
3. WHILE the API request is in progress, THE AI_Chat SHALL display a loading skeleton animation to simulate a streaming response feel and SHALL disable the submit button and input field to prevent duplicate submissions
4. WHEN the API returns a response, THE AI_Chat SHALL render the answer field as markdown using react-markdown with remark-gfm support
5. WHEN the API returns sources in the response, THE AI_Chat SHALL render each source as a clickable citation card showing the document title and reference number
6. WHEN a source citation card is clicked, THE AI_Chat SHALL navigate to the Regulation_Detail_View for that document
7. WHEN a source has a non-null pdf_url, THE AI_Chat SHALL display a download icon on the citation card that opens the PDF in a new browser tab
8. IF the API returns a non-null stale_warning in the freshness field, THEN THE Freshness_Banner SHALL appear above the specific answer that returned the stale_warning displaying the warning text with a yellow background; subsequent responses with a null stale_warning SHALL NOT display a banner, but previous Freshness_Banners in the conversation history SHALL remain visible
9. IF the API returns an error with error_code "LLM_TIMEOUT", THEN THE AI_Chat SHALL display a user-friendly message suggesting the user retry the question
10. THE AI_Chat SHALL maintain a scrollable conversation history of questions and answers in React component state within the current session, with history lost on page refresh or navigation away from the AI Chat page
11. WHEN the sources array is empty, THE AI_Chat SHALL display a "No relevant regulations found" message below the answer
12. THE AI_Chat SHALL disable the submit button when the input field is empty or contains only whitespace characters
13. THE AI_Chat input SHALL enforce a maximum length of 1000 characters and display a visible character counter showing current length out of 1000

### Requirement 5: Regulations Explorer

**User Story:** As a user, I want to browse, search, and filter IRDAI regulations, so that I can find specific documents efficiently.

#### Acceptance Criteria

1. THE Regulations_Explorer SHALL fetch regulations from GET /api/v1/regulations with pagination support
2. THE Regulations_Explorer SHALL display a search input field that submits the value as the "q" query parameter for full-text search
3. THE Regulations_Explorer SHALL display filter controls for category (dropdown with all Category enum values), year (numeric input or dropdown), month (dropdown 1-12), and department (text input)
4. WHEN the search text input value changes, THE Regulations_Explorer SHALL debounce by 300ms before refetching; WHEN a dropdown or selector filter (category, year, month, department) changes, THE Regulations_Explorer SHALL refetch immediately; in both cases the pagination SHALL reset to page 1
5. THE Regulations_Explorer SHALL display each regulation as a card showing title_english, category badge, publication_date formatted as a readable date, and processing_status indicator
6. WHEN a regulation card is clicked, THE Regulations_Explorer SHALL navigate to the Regulation_Detail_View for that document
7. THE Pagination_Component SHALL display page numbers, previous/next buttons, and the total_count from the API response
8. WHEN the user changes the page, THE Pagination_Component SHALL fetch the corresponding page from the API
9. IF the API returns an error with error_code "INVALID_PARAMETER", THEN THE Regulations_Explorer SHALL display a toast notification with the error detail message
10. WHEN the search query is present, THE Regulations_Explorer SHALL enable sorting by "relevance" in addition to the default "date" sort

### Requirement 6: Regulation Detail View

**User Story:** As a user, I want to view the full details of a regulation including its text and PDF, so that I can read and reference the complete document.

#### Acceptance Criteria

1. WHEN the Regulation_Detail_View loads, THE Regulation_Detail_View SHALL fetch the document from GET /api/v1/regulations/{id} and display all metadata fields
2. THE Regulation_Detail_View SHALL display the title_english as the page heading, with title_hindi shown below when non-null
3. THE Regulation_Detail_View SHALL display metadata badges for category, language, publication_date, page_count, and processing_status
4. THE Regulation_Detail_View SHALL render the full_text content in a scrollable container with proper text formatting
5. THE Regulation_Detail_View SHALL check the pdf_url field from the regulation metadata: IF pdf_url is null, THE PDF_Viewer section SHALL immediately display a "PDF not available" message without attempting to load; IF pdf_url is non-null, THE PDF_Viewer SHALL attempt to load the document from GET /api/v1/regulations/{id}/download using react-pdf
6. IF the PDF_Viewer attempts to load the document and the GET /api/v1/regulations/{id}/download endpoint returns a 404 status, THEN THE PDF_Viewer section SHALL display a "PDF not available" message in place of the viewer
7. WHEN the GET /api/v1/regulations/{id}/download endpoint returns a 404 status AND the pdf_url field is null, THE Regulation_Detail_View SHALL hide the "Download PDF" button entirely
8. WHEN the GET /api/v1/regulations/{id}/download endpoint returns a 404 status AND the pdf_url field is non-null, THE Regulation_Detail_View SHALL display the "Download PDF" button which opens the external pdf_url in a new browser tab as a fallback
9. WHEN the GET /api/v1/regulations/{id}/download endpoint returns a successful response, THE Regulation_Detail_View SHALL display the "Download PDF" button which opens GET /api/v1/regulations/{id}/download in a new browser tab
10. THE Regulation_Detail_View SHALL provide a "Generate Summary" button that navigates to the Summary_View for the document
11. THE Regulation_Detail_View SHALL provide a "Reprocess" button that sends a POST request to /api/v1/regulations/{id}/reprocess
12. WHEN the reprocess request returns a 202 status, THE Toast_System SHALL display a success message with the returned message field
13. IF the GET /api/v1/regulations/{id} endpoint returns a 404 error, THEN THE Regulation_Detail_View SHALL display a "Document not found" empty state with a link back to the Regulations Explorer

### Requirement 7: Document Summary

**User Story:** As a user, I want to generate and view AI-powered summaries of regulations from the detail view, so that I can quickly understand key provisions without reading the full text.

#### Acceptance Criteria

1. WHEN the user clicks "Generate Summary" on the Regulation_Detail_View, THE application SHALL navigate to the /regulations/{id}/summary route, and THE Summary_View SHALL send a POST request to /api/v1/agent/summarize/{id} for the specified document
2. THE Summary_View SHALL provide a back button that navigates the user back to the Regulation_Detail_View at /regulations/{id}
3. WHILE the summarization request is in progress, THE Summary_View SHALL display loading skeleton cards for each summary section
4. WHEN the API returns the summary, THE Summary_View SHALL display the document title and render each summary field (key_provisions, applicability, effective_date, compliance_requirements) as a distinct card with a heading
5. WHEN a summary field is null, THE Summary_View SHALL omit that card from the display
6. IF the partial_document field is true, THEN THE Summary_View SHALL display an informational banner stating that only a partial summary was generated due to document size
7. IF the API returns error_code "DOCUMENT_NOT_FOUND", THEN THE Summary_View SHALL display an error state indicating the document does not exist
8. IF the API returns error_code "DOCUMENT_NOT_PROCESSED", THEN THE Summary_View SHALL display a message indicating the document has not been processed yet, with an option to trigger reprocessing

### Requirement 8: Compare Regulations

**User Story:** As a user, I want to compare two regulations side by side, so that I can understand differences, common provisions, and superseded clauses.

#### Acceptance Criteria

1. THE Compare_View SHALL display two searchable combobox inputs that call GET /api/v1/regulations?q={search_term}&page_size=10 to allow users to search and select documents by title, debouncing API calls by 300ms after the user stops typing before sending the search request
2. THE Compare_View SHALL prevent the user from selecting the same document in both comboboxes; IF the user selects a document that is already selected in the other combobox, THE Compare_View SHALL display a validation message indicating the same document cannot be compared to itself
3. WHEN both documents are selected with distinct document IDs, THE Compare_View SHALL enable a "Compare" button
4. WHEN the "Compare" button is clicked, THE Compare_View SHALL send a POST request to /api/v1/agent/compare with document_id_1 and document_id_2
5. WHILE the comparison request is in progress, THE Compare_View SHALL display a loading state with skeleton cards
6. WHEN the API returns the comparison, THE Compare_View SHALL display the results in a side-by-side layout with sections for common_provisions, differences, superseded_clauses, and effective_date_changes
7. WHEN a comparison field is null, THE Compare_View SHALL omit that section from the display
8. WHEN the partial_documents array is non-empty, THE Compare_View SHALL display a banner indicating which documents were only partially compared
9. IF the API returns error_code "DOCUMENT_NOT_FOUND", THEN THE Compare_View SHALL display an error indicating which document was not found
10. IF the API returns error_code "DOCUMENT_NOT_PROCESSED", THEN THE Compare_View SHALL display a message that one or both documents have not been processed yet

### Requirement 9: Scraper Administration

**User Story:** As an administrator, I want to trigger scraping jobs, monitor their status, and reprocess failed documents, so that I can keep the regulation database up to date.

#### Acceptance Criteria

1. THE Scraper_Admin SHALL display the current scrape job status by fetching GET /api/v1/scraper/status on page load
2. THE Scraper_Admin SHALL display a "Trigger Scrape" form with optional fields for year, month, and category (using the Category enum dropdown)
3. WHEN the "Trigger Scrape" button is clicked, THE Scraper_Admin SHALL send a POST request to /api/v1/scraper/trigger with the form values
4. WHEN the trigger request returns a 202 status, THE Toast_System SHALL display a success message showing the job_id
5. IF the trigger request returns error_code "SCRAPER_JOB_RUNNING", THEN THE Toast_System SHALL display an error message indicating a job is already running
6. THE Scraper_Admin SHALL display a "Reprocess Failed" button that sends a POST request to /api/v1/scraper/reprocess-failed
7. WHEN the reprocess-failed request returns 202, THE Toast_System SHALL display a success message showing the number of documents queued
8. THE Scraper_Admin SHALL display a job history table fetched from GET /api/v1/scraper/history?limit=20 showing the 20 most recent jobs with columns for job_id, status, documents_discovered, documents_downloaded, errors_count, started_at, and completed_at without pagination
9. WHILE a scraper job has status "pending" or "running" (detected either from the initial page load fetch or after a successful trigger request), THE Scraper_Admin SHALL automatically begin polling GET /api/v1/scraper/status every 5 seconds to update the displayed status
10. IF the Scraper_Admin has polled 120 times (10 minutes) without the job reaching a terminal status, THEN THE Scraper_Admin SHALL stop polling and display a message suggesting the user refresh manually
11. THE Scraper_Admin SHALL display the job status with appropriate visual indicators: spinner for pending, progress animation for running, green checkmark for completed, and red alert icon for failed
12. WHEN the user clicks "Trigger Scrape" or "Reprocess Failed", THE Scraper_Admin SHALL display a confirmation dialog before executing the action to prevent accidental triggers

### Requirement 10: Settings Page

**User Story:** As a user, I want to configure my theme preference and view API configuration, so that I can personalize the application.

#### Acceptance Criteria

1. THE Settings_Page SHALL display a theme selector with options for Light, Dark, and System, reflecting the current active theme
2. WHEN the user selects a theme, THE Settings_Page SHALL update the theme immediately via the Theme_Provider
3. THE Settings_Page SHALL display the current NEXT_PUBLIC_API_BASE_URL value as a read-only field for debugging purposes

### Requirement 11: API Client and Data Fetching

**User Story:** As a developer, I want a centralized API client with proper error handling, so that all API calls are consistent and maintainable.

#### Acceptance Criteria

1. THE API_Client SHALL use NEXT_PUBLIC_API_BASE_URL from environment variables as the base URL for all HTTP requests
2. THE API_Client SHALL use TanStack Query for all GET requests with appropriate cache keys and stale time configuration
3. THE API_Client SHALL use TanStack Query mutations for all POST requests
4. WHEN an API request fails with a network error, THE Toast_System SHALL display an error notification with a "Could not connect to server" message
5. WHEN an API request returns a structured error response, THE API_Client SHALL parse the error_code and detail fields and surface them appropriately
6. THE API_Client SHALL define TypeScript interfaces matching the API documentation exactly for all request and response types

### Requirement 12: Responsive Design and Accessibility

**User Story:** As a user, I want the application to be fully accessible and responsive across all device sizes, so that I can use it comfortably on desktop, tablet, or mobile.

#### Acceptance Criteria

1. THE application SHALL render correctly on viewport widths from 320px to 2560px with appropriate layout adjustments at 768px and 1024px breakpoints
2. THE application SHALL meet WCAG 2.1 Level AA compliance for color contrast, keyboard navigation, focus indicators, and ARIA labels
3. THE application SHALL support full keyboard navigation for all interactive elements including sidebar, forms, buttons, and pagination
4. THE Sidebar SHALL collapse to a hamburger menu on viewports below 768px and open as an overlay drawer when activated
5. THE application SHALL use semantic HTML elements (nav, main, article, section, header) for proper document structure
6. WHEN a user navigates using keyboard Tab key, THE application SHALL display visible focus indicators on all focusable elements

### Requirement 13: Landing/Marketing Page

**User Story:** As a visitor, I want to see a landing page that explains the platform's capabilities, so that I can understand what the tool offers before exploring further.

#### Acceptance Criteria

1. THE Landing page SHALL be served at the root path (/) and display the platform name, value proposition, and key feature highlights
2. THE Landing page SHALL include a prominent call-to-action button that navigates to /dashboard
3. THE Landing page SHALL use Framer Motion for scroll-triggered animations on feature sections
4. THE Landing page SHALL render responsively across all supported viewport sizes
5. THE Landing page SHALL render WITHOUT the app shell (no Sidebar, no top navigation) using a standalone layout; the app shell with Sidebar SHALL only appear on /dashboard and all other app routes

### Requirement 14: Error Handling and Loading States

**User Story:** As a user, I want clear feedback during loading and when errors occur, so that I understand the application state at all times.

#### Acceptance Criteria

1. WHILE any page is loading data, THE application SHALL display skeleton loading animations matching the layout of the expected content
2. IF a page encounters an unrecoverable error, THEN THE application SHALL display an error boundary page with a "Retry" button and a description of the error
3. WHEN a POST mutation succeeds, THE Toast_System SHALL display a brief success notification using Sonner
4. WHEN a POST mutation fails, THE Toast_System SHALL display an error notification with the error detail from the API response
5. IF the backend is unreachable for more than 3 consecutive health checks, THEN THE Health_Indicator SHALL display a tooltip suggesting the user verify the backend is running
6. WHEN the backend is unreachable, THE application SHALL continue to display cached data from TanStack Query with a "Data may be outdated" indicator visible on affected pages, and navigation between cached pages SHALL continue to work
7. WHEN an API request returns error_code "INTERNAL_ERROR" with HTTP status 500, THE Toast_System SHALL display a generic error notification with the message "Something went wrong. Please try again later." and log the full error detail to the browser console
