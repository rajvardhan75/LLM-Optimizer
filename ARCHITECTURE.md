# Architecture

## System Diagram

```mermaid
graph TB
    User[User Browser] -->|1. Describe Workload| HomePage[Home Page\nNext.js App Router]
    HomePage -->|2a. AI Intake| IntakeAPI[/api/intake\nPOST]
    HomePage -->|2b. Manual Form| LocalState[LocalStorage\nForm Persistence]
    IntakeAPI -->|3. LLM Parse| OpenAI[(OpenAI API\nGPT-4o-mini)]
    OpenAI -->|4. Structured JSON| IntakeAPI
    IntakeAPI -->|5. Validated Workload| HomePage
    HomePage -->|6. Calculate| CostEngine[Cost Engine\nTypeScript]
    CostEngine -->|7. Pricing Data| ModelsDB[(Model Registry\n20+ Models)]
    CostEngine -->|8. Tier Rules| TierRules[(MODEL_TIERS.md)]
    CostEngine -->|9. Cost Breakdown| HomePage
    HomePage -->|10. Render Results| ResultsPage[Results Page\nCharts + Breakdown]
    ResultsPage -->|11a. Save Report| ReportsAPI[/api/reports\nPOST]
    ResultsPage -->|11b. Capture Lead| LeadsAPI[/api/leads\nPOST]
    ReportsAPI -->|12. Store| Supabase[(Supabase\nPostgreSQL)]
    LeadsAPI -->|13. Store Lead| Supabase
    LeadsAPI -->|14. Send Email| Resend[(Resend API)]
    User -->|15. View Public Report| ReportPage[/report/:id\nSSR + OG Image]
    ReportPage -->|16. Fetch| ReportsAPI[/api/reports\nGET]
    ReportsAPI -->|17. Return| Supabase
```

## Data Flow

### Plain-English Input → Final Report

1. **User Input** (HomePage)
   - Textarea: Natural language description (max 2000 chars)
   - Or: Manual form with 9 fields per workload line

2. **AI Intake** (`/api/intake`)
   - System prompt enforces JSON schema
   - Maps provider/model names to canonical IDs
   - Infers missing tokens from task-type defaults
   - Returns: `{ workload, inferredFields[], warnings[] }`
   - Fallback: Returns `fallback: true` → user uses manual form

3. **Validation** (Client + Server)
   - Zod schema on client (react-hook-form)
   - Server re-validates: model exists, provider matches, ranges 0-1

4. **Cost Calculation** (`lib/cost-engine.ts`)
   - Pure TypeScript, zero dependencies
   - Inputs: workload lines + pricing registry + tier rules
   - Lever order (no double-count):
     1. **Downgrade**: Cheapest model meeting quality tier for task
     2. **Caching**: Apply prefix share to recommended model
     3. **Batch**: Apply batchable share to cached cost
     4. **Routing**: 30% easy → small model, 70% → recommended
     5. **Committed**: 20% off final optimized cost
   - Output: `CostBreakdown` with per-line + aggregate savings

5. **Results Rendering** (ResultsPage)
   - Headline cards: Current / Optimized / Annual Savings
   - Bar chart: Lever contributions (Recharts)
   - Pie chart: Annual cost vs savings
   - Per-line cards: Current → Recommended + Top 3 options
   - Lever breakdown table per line

6. **Persistence** (`/api/reports`, `/api/leads`)
   - Reports: Full workload + breakdown (public, shareable)
   - Leads: Email + metadata (private, linked to report)
   - Email: Resend transactional with report link

7. **Public Report** (`/report/:id` SSR)
   - Fetches from Supabase
   - Generates dynamic OG image via `/api/og`
   - Strips PII (email, company)
   - Meta tags for Twitter/X + Open Graph

## Stack Choice: Next.js 15 + TypeScript + Tailwind

| Layer | Choice | Why |
|-------|--------|-----|
| Framework | Next.js 15 (App Router) | SSR for public reports, API routes, Vercel native, SEO |
| Language | TypeScript (strict) | Cost engine correctness, schema validation, refactor safety |
| Styling | Tailwind CSS v4 | Utility-first, tiny bundle, design tokens, dark mode ready |
| Charts | Recharts | React-native, tree-shakeable, accessible SVG output |
| Forms | React Hook Form + Zod | Minimal re-renders, schema validation, type inference |
| State | LocalStorage + React State | No auth, instant persistence, GDPR simple |
| Backend | Supabase (PostgreSQL) | Free tier, SQL, realtime, auth-ready, edge functions |
| Email | Resend | Developer-friendly, free tier, React Email support |
| AI | OpenAI GPT-4o-mini | Cheap ($0.15/1M), fast, JSON mode, structured output |
| Testing | Vitest + React Testing Library | Fast, Vite-native, Jest-compatible API |
| CI/CD | GitHub Actions → Vercel | Zero-config preview/prod, env secrets, lint+type+test gate |

## Bounding LLM Cost & Latency

| Control | Implementation |
|---------|----------------|
| **Daily Spend Cap** | `$5/day` hard limit in `/api/intake`; resets at midnight UTC; returns 429 with fallback message |
| **Rate Limiting** | 5 requests/hour/IP on intake + leads; in-memory Map (scales to Redis if needed) |
| **Input Length** | 2000 char max on description; server-enforced |
| **Model Choice** | GPT-4o-mini only (cheapest capable model for JSON extraction) |
| **Timeout** | 30s fetch timeout (Next.js default); catches hangs |
| **Fallback** | On any error → `fallback: true` → manual form works without AI |
| **Caching** | No caching (intake is non-deterministic); could add Redis for identical prompts |

## Scaling to 10,000 Reports/Day

| Bottleneck | Solution |
|------------|----------|
| **Supabase Writes** | Batch inserts via pg_bulk; connection pooling (PgBouncer) |
| **Cost Engine CPU** | Memoize model lookups; pre-compute tier matrices; Web Worker for heavy workloads |
| **OG Image Generation** | Pre-render to S3/R2 on report save; serve static SVG |
| **Email Volume** | Resend handles queueing; add dead-letter monitoring |
| **API Rate Limits** | Upstash Redis for distributed rate limiting; edge middleware |
| **Vercel Functions** | Move `/api/intake` to Edge Runtime (128MB, 50ms cold start) |
| **Database Reads** | Materialized views for analytics; read replicas |
| **Client Bundle** | Code-split charts (dynamic import); lazy-load Recharts |

## File Structure

```
src/
├── app/
│   ├── api/
│   │   ├── intake/route.ts       # AI parsing (server-only)
│   │   ├── leads/route.ts        # Lead capture + email
│   │   ├── reports/route.ts      # Report CRUD
│   │   └── og/route.ts           # Dynamic OG SVG
│   ├── report/[id]/page.tsx      # Public report (SSR)
│   └── page.tsx                  # Main app (Client)
├── components/
│   ├── WorkloadForm.tsx          # Manual form (9 fields/line)
│   ├── IntakeForm.tsx            # AI intake + review flow
│   └── ResultsPage.tsx           # Charts + breakdown + share
├── hooks/
│   └── useWorkload.ts            # LocalStorage persistence
├── lib/
│   ├── models.ts                 # 20+ model registry + pricing
│   ├── cost-engine.ts            # Pure TS calculation logic
│   └── intake-prompt.ts          # System prompt + schema
├── types/
│   └── index.ts                  # All TypeScript interfaces
└── utils/
    └── index.ts                  # formatters, cn(), colors
```