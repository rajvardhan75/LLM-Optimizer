# Meterline Cost Optimizer

A free web app that helps engineers and founders cut their LLM API bills by finding cheaper models, enabling prompt caching, batch pricing, request routing, and committed capacity discounts.

**Live Demo:** [https://meterline.dev](https://meterline.dev)  
**Demo Video:** [Link to demo video]

## What It Does

1. **Describe your workload** in plain English or fill a detailed form
2. **Get instant cost breakdown** across 20+ models from 7 providers (OpenAI, Anthropic, Google, Mistral, DeepSeek, Groq, Together AI)
3. **See exactly how much you'll save** from model downgrades, caching, batch pricing, routing, and Meterline's 20% committed discount
4. **Save & share** your report via email or public URL with dynamic OG images

## Screenshots

| Homepage | AI Intake | Results |
|----------|-----------|---------|
| ![Homepage](docs/homepage.png) | ![Intake](docs/intake.png) | ![Results](docs/results.png) |

## Quick Start

### Prerequisites
- Node.js 20+
- npm or yarn
- Supabase account (for lead capture & report storage)
- OpenAI API key (for AI intake)
- Resend API key (for transactional emails)

### Installation

```bash
git clone https://github.com/yourusername/llm-cost-optimizer
cd llm-cost-optimizer
cp .env.example .env.local
# Fill in your environment variables
npm install
npm run dev
```

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_APP_URL` | Yes | Your deployed URL (e.g., `https://meterline.dev`) |
| `OPENAI_API_KEY` | Yes | For AI intake parsing (gpt-4o-mini) |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Supabase service role key (server-only) |
| `RESEND_API_KEY` | Yes | For transactional emails |

### Supabase Schema

```sql
create table reports (
  id uuid primary key default gen_random_uuid(),
  workload jsonb not null,
  cost_breakdown jsonb not null,
  created_at timestamptz default now(),
  is_public boolean default true
);

create table leads (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  company_name text,
  role text,
  monthly_spend_band text,
  report_id uuid references reports(id),
  created_at timestamptz default now()
);

create index on leads(report_id);
```

### Deploy to Vercel

1. Push to GitHub
2. Import in Vercel
3. Add environment variables
4. Deploy

## Decisions

### 1. Next.js App Router over Pages Router
**Why:** Modern React patterns, better SEO for shareable reports, built-in API routes, and excellent Vercel integration.

### 2. Deterministic Cost Engine (No AI for Math)
**Why:** The assignment requires AI only for intake parsing. Cost calculations must be reproducible, auditable, and free from hallucination. All pricing traces to official sources in `PRICING_SOURCES.md`.

### 3. Lever Application Order: Downgrade → Caching → Batch → Routing → Committed
**Why:** You can't cache a model you've replaced. Routing applies after model selection. Committed discount is the final layer on the fully optimized stack.

### 4. LocalStorage for Form Persistence
**Why:** No login required. Form state survives reloads without backend dependency. GDPR-friendly.

### 5. Daily LLM Spend Cap ($5) + Rate Limiting
**Why:** Prevents abuse of the OpenAI key. Hard limit enforced server-side with daily reset.

### 6. Supabase over Firebase/Postgres
**Why:** Generous free tier, built-in auth (if needed later), real-time subscriptions, and easy SQL access for analytics.

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for system diagram and data flow.

## Testing

```bash
npm run test        # Run all tests
npm run test:ui     # Open Vitest UI
npm run test:coverage  # Generate coverage report
```

## Project Structure

```
src/
├── app/                    # Next.js App Router pages & API routes
│   ├── api/
│   │   ├── intake/         # AI workload parsing
│   │   ├── leads/          # Lead capture & email
│   │   ├── reports/        # Report CRUD
│   │   └── og/             # Dynamic OG image generation
│   ├── report/[id]/        # Public shareable report page
│   └── page.tsx            # Main app page
├── components/             # React components
├── hooks/                  # Custom React hooks
├── lib/                    # Core logic (cost engine, models, prompts)
├── types/                  # TypeScript types
└── utils/                  # Helper functions
```

## License

MIT — Free to use, modify, and distribute.