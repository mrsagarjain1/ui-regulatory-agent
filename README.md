# Compliance Intelligence — Frontend

AI-powered compliance intelligence platform. Search, analyze, and navigate regulations with conversational AI backed by official evidence.

> **Backend API**: This is the frontend UI. It requires the [regulatory-agent](https://github.com/mrsagarjain1/regulatory-agent) backend running to function.

## Features

- **AI Chat** - Ask natural language questions about regulations and get answers with source citations
- **Regulations Explorer** - Browse, search, and filter regulations with category, year, and department filters
- **Document Summary** - Generate AI-powered structured summaries of regulation documents
- **Compare Regulations** - Side-by-side comparison of two regulations showing differences and common provisions
- **Scraper Administration** - Trigger scraping jobs, monitor progress, and reprocess failed documents
- **PDF Viewer** - Embedded PDF viewing with page navigation
- **Dark/Light Mode** - Full theme support with smooth transitions.
- **Command Palette** - Quick navigation with Ctrl+K / Cmd+K

## Tech Stack

- **Framework** - Next.js 16 (App Router, Turbopack)
- **Language** - TypeScript (strict mode)
- **Styling** - Tailwind CSS v4, shadcn/ui
- **Data Fetching** - TanStack Query
- **Animation** - Framer Motion
- **Forms** - React Hook Form + Zod
- **Icons** - Lucide React
- **PDF** - react-pdf
- **Markdown** - react-markdown + remark-gfm
- **Notifications** - Sonner
- **Theme** - next-themes

## Getting Started

### Prerequisites

- Node.js 18+
- Backend API running at `http://localhost:8000`

### Installation

```bash
npm install
```

### Environment

Create a `.env` file (or use the existing one):

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Production Build

```bash
npm run build
npm start
```

## Project Structure

```
src/
├── app/
│   ├── (marketing)/       # Landing page (standalone layout)
│   ├── (app)/             # App shell with sidebar
│   │   ├── dashboard/
│   │   ├── chat/
│   │   ├── regulations/
│   │   ├── compare/
│   │   ├── scraper/
│   │   └── settings/
│   ├── layout.tsx         # Root layout (providers)
│   ├── error.tsx          # Global error boundary
│   └── not-found.tsx      # 404 page
├── components/
│   ├── ui/                # shadcn/ui primitives
│   ├── layout/            # Sidebar, health indicator, nav progress
│   ├── chat/              # Chat input, messages, citations
│   ├── regulations/       # Cards, filters, PDF viewer
│   ├── compare/           # Document combobox
│   ├── scraper/           # Status badge, history table, trigger form
│   ├── shared/            # Pagination, skeleton, empty/error states
│   └── providers/         # Query + Theme providers
├── lib/
│   ├── api-client.ts      # Centralized fetch wrapper
│   ├── api-types.ts       # TypeScript interfaces
│   ├── query-keys.ts      # TanStack Query key factory
│   ├── hooks/             # Custom hooks (regulations, agent, scraper, health)
│   ├── utils/             # cn(), health backoff
│   └── validators/        # Zod schemas
└── styles/
    └── globals.css        # Tailwind + custom properties
```

## API Endpoints Used

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/api/v1/agent/query` | AI chat questions |
| POST | `/api/v1/agent/summarize/{id}` | Document summaries |
| POST | `/api/v1/agent/compare` | Compare two regulations |
| GET | `/api/v1/regulations` | List/search regulations |
| GET | `/api/v1/regulations/{id}` | Regulation detail |
| GET | `/api/v1/regulations/{id}/download` | PDF download |
| POST | `/api/v1/regulations/{id}/reprocess` | Reprocess document |
| POST | `/api/v1/scraper/trigger` | Start scrape job |
| GET | `/api/v1/scraper/status` | Current job status |
| GET | `/api/v1/scraper/history` | Job history |
| POST | `/api/v1/scraper/reprocess-failed` | Reprocess failed docs |
| GET | `/health` | Backend health check |

## Related Repositories

| Repository | Description |
|-----------|-------------|
| [regulatory-agent](https://github.com/mrsagarjain1/regulatory-agent) | FastAPI backend — scraper, AI agent, vector search, PDF processing |
| [ui-regulatory-agent](https://github.com/mrsagarjain1/ui-regulatory-agent) | This repo — Next.js frontend |

## Running the Full Stack

```bash
# Terminal 1 — Backend
cd regulatory-agent
cp .env.example .env   # configure MongoDB URI + DeepSeek key
uv sync
uv run playwright install chromium
uv run uvicorn app.main:app --host 0.0.0.0 --port 8000

# Terminal 2 — Frontend
cd ui-regulatory-agent
npm install
echo "NEXT_PUBLIC_API_BASE_URL=http://localhost:8000" > .env
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

## License

MIT
