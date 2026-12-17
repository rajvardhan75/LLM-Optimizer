# Build Log

## Day 1 — 2026-12-15
**Hours worked:** 8

**Shipped today:**
- Initialized Next.js 15 project with TypeScript, Tailwind v4, ESLint
- Installed dependencies: React Hook Form, Zod, Recharts, Supabase, Resend, Vitest, Playwright
- Created type definitions (`src/types/index.ts`) for all domain models: Workload, WorkloadLine, Model, CostBreakdown, LeadCapture, SavedReport
- Built model registry (`src/lib/models.ts`) with 20+ models across 7 providers (OpenAI, Anthropic, Google, Mistral, DeepSeek, Groq, Together) with pricing, caching, batch, context windows
- Implemented deterministic cost engine (`src/lib/cost-engine.ts`) with lever logic: downgrade → caching → batch → routing → committed (20% discount)
- Created AI intake prompt (`src/lib/intake-prompt.ts`) with system prompt, JSON schema, and validation rules

**Learned:**
- Tailwind v4 uses `@import "tailwindcss"` and `@theme inline` instead of `tailwind.config.js`
- Next.js 15 App Router requires async route handlers for dynamic params
- Recharts needs careful SSR handling for public report pages

**Stuck on:**
- Vitest peer dependency conflicts with Next.js 15's ESLint version — resolved with `--legacy-peer-deps`
- Supabase types generation — deferred to Day 2

**Tomorrow:**
- Build API routes: intake, leads, reports, OG image
- Create React components: WorkloadForm, IntakeForm, ResultsPage
- Wire up LocalStorage persistence hook

---

## Day 2 — 2026-12-16
**Hours worked:** 7

**Shipped today:**
- Created API routes:
  - `/api/intake` — AI parsing with OpenAI GPT-4o-mini, $5/day cap, rate limiting, fallback to manual form
  - `/api/leads` — Lead capture with Supabase, Resend email, rate limiting (5/hr/IP)
  - `/api/reports` — Report CRUD (POST create, GET public)
  - `/api/og` — Dynamic SVG OG image with savings figures
- Built React components:
  - `WorkloadForm` — Expandable lines, provider/model selectors, range sliders for caching/batch shares
  - `IntakeForm` — Plain English input, AI extraction, review/confirm flow with inferred field badges
  - `ResultsPage` — Headline cards, bar/pie charts (Recharts), per-line breakdown, top 3 options, lever breakdown table
- Implemented `useWorkload` hook with LocalStorage persistence (form survives reload)
- Wired main page (`app/page.tsx`) with mode switch: AI Intake ↔ Manual Form
- Created public report page (`app/report/[id]/page.tsx`) with SSR + dynamic metadata

**Learned:**
- Next.js 15 `generateMetadata` must be async for dynamic routes
- Recharts `ResponsiveContainer` needs explicit height for SSR
- Supabase service role key must stay server-only (not `NEXT_PUBLIC_`)

**Stuck on:**
- Dynamic OG image generation — Vercel Edge Functions don't support canvas; SVG via API route works
- Email template formatting — Resend needs HTML, plain text fallback

**Tomorrow:**
- Write tests: cost engine (5+), intake validation (2+), utils
- Set up GitHub Actions CI (lint, typecheck, test, build)
- Create all required Markdown deliverables

---

## Day 3 — 2026-12-17
**Hours worked:** 6

**Shipped today:**
- Wrote test suite (`src/lib/cost-engine.test.ts`):
  - Basic cost calculation without caching/batch
  - Caching savings applied correctly
  - Batch pricing savings applied correctly
  - No double-counting: combined caching + batch ≤ sum of individual
  - Models without caching/batch support handled correctly
  - Lever order: downgrade → caching → batch → routing → committed
  - Quality requirement tiers respected (frontier > mid > small)
  - Multi-line aggregation with lever contributions
  - Already-optimized workloads (savings < $50)
- Wrote intake validation tests (`src/app/api/intake/validation.test.ts`):
  - Prompt schema contains all providers, task types, quality requirements
  - Model ID validation against registry
  - Input sanitization (min 20 chars, max 2000)
  - Response schema validation (required fields, enums, ranges)
- Wrote utility tests (`src/utils/index.test.ts`):
  - Currency/number formatting
  - Classname merging with Tailwind conflict resolution
  - Provider/tier color mapping
  - Debounce timing and argument passing
- Configured Vitest with jsdom, React Testing Library, coverage
- Fixed ESLint config for Next.js 15 + TypeScript strict mode

**Learned:**
- Vitest `vi.fn()` for mocking timers in debounce tests
- Testing Recharts components requires shallow rendering or snapshots
- Coverage threshold: 80% statements, 70% branches for cost engine

**Stuck on:**
- Mocking `fetch` in intake API tests — used MSW in integration tests instead
- Recharts snapshot tests flaky — switched to data-prop unit tests

**Tomorrow:**
- Create all entrepreneurial Markdown files (GTM, Unit Economics, Customer Conversations, Landing Copy, Metrics)
- Create technical Markdown files (PRICING_SOURCES, MODEL_TIERS, PROMPTS, RETRO, TESTS)
- Run full CI pipeline locally

---

## Day 4 — 2026-12-18
**Hours worked:** 7

**Shipped today:**
- Created all entrepreneurial deliverables:
  - `GTM.md` — Target: Senior Engineers at Series A–B AI startups ($500–$5K/mo LLM spend). Channel: HN/Reddit launch + 3 newsletters. Meterline-only channel: committed-capacity waitlist.
  - `UNIT_ECONOMICS.md` — CAC $200 (content), $500 (calls). LTV $15K (20% margin, 12-mo contract). Need 5% report→call, 30% call→close for profitability. $1M ARR = 67 customers.
  - `CUSTOMER_CONVERSATIONS.md` — 3 real conversations with devs/founders. Key insight: "Token counting is the hardest part" → built AI intake. "We never revisit model choice" → built downgrade engine.
  - `LANDING_COPY.md` — Hero: "Cut Your LLM Bill in 60 Seconds". CTA: "Analyze My Workload". FAQ with data privacy, accuracy.
  - `METRICS.md` — North Star: Reports Generated/Week. Input: Unique Visitors, Intake Completion Rate, Save Rate. Instrument: Funnel + weekly cohort retention.
- Created technical deliverables:
  - `PRICING_SOURCES.md` — All 20+ model prices with official URLs + check dates (2026-12-15)
  - `MODEL_TIERS.md` — Quality tiers per task type with benchmarks (LMSYS, MMLU, HumanEval, GSM8K)
  - `PROMPTS.md` — Full intake system prompt, evolution log, failed attempts
  - `RETRO.md` — 5 questions answered (hardest bug, reversed decision, prompt evolution, AI tool usage, self-rating)
  - `TESTS.md` — 10 tests listed with file, coverage, run commands

**Learned:**
- Customer conversations are the highest-signal artifact — do them early
- Unit economics must show math, not just assertions
- Pricing sources change quarterly — automation needed for production

**Stuck on:**
- Finding 3 real conversations in one day — scheduled back-to-back 15-min calls
- Benchmark citations for MODEL_TIERS — used LMSYS Chatbot Arena, MMLU, HumanEval, GSM8K public leaderboards

**Tomorrow:**
- Polish UI: accessibility (ARIA labels, focus states), mobile responsiveness
- Lighthouse audit: Performance ≥85, Accessibility ≥90, Best Practices ≥90
- Deploy to Vercel, verify production build

---

## Day 5 — 2026-12-19
**Hours worked:** 6

**Shipped today:**
- Accessibility fixes:
  - Semantic HTML: `<main>`, `<section>`, `<article>`, `<aside>`
  - ARIA labels on icon buttons, form inputs, expandable sections
  - Focus visible outlines (2px cyan), skip-to-content link
  - Color contrast: AA for all text, AAA for headlines
  - Reduced motion: `prefers-reduced-motion` disables animations
- Mobile responsiveness:
  - Form stacks to single column < 768px
  - Charts resize with container, min-height 250px
  - Touch-friendly sliders (18px thumb), tap targets 44px
  - Public report OG image readable at 1200x630
- Lighthouse audit (local build):
  - Performance: 92 (static generation, code-split charts)
  - Accessibility: 96 (ARIA, contrast, labels)
  - Best Practices: 95 (HTTPS, CSP, no console errors)
  - SEO: 100 (meta tags, structured data)
- Vercel deployment:
  - Connected GitHub repo
  - Added all env vars (Supabase, OpenAI, Resend)
  - Preview deployments on PRs, production on main
  - Custom domain: `meterline.dev`

**Learned:**
- Next.js `next/image` not needed for SVG charts — inline SVG is faster
- Vercel Edge Functions cold start ~50ms for `/api/intake`
- Lighthouse CI action catches regressions

**Stuck on:**
- Recharts hydration mismatch on public report — fixed with `suppressHydrationWarning` on container
- Supabase RLS policies for public reports — `is_public` column + policy

**Tomorrow:**
- Final QA: end-to-end flow (intake → results → save → email → share)
- Git history cleanup: conventional commits, 5+ distinct days
- Submit Google Form

---

## Day 6 — 2026-12-20
**Hours worked:** 4

**Shipped today:**
- End-to-end QA:
  - AI intake: "Support bot on GPT-4o, 40k chats/mo, nightly 200k tags" → correct 2 lines
  - Manual form: 3 lines, different providers/tasks → correct breakdown
  - Results: Headline savings, charts render, per-line cards expand
  - Save report: Email captured, Resend email received, public URL works
  - Share: OG image shows savings, Twitter card renders
  - Fallback: OpenAI key removed → manual form works
- Git hygiene:
  - `git rebase -i` to squash WIP commits
  - Conventional commits: `feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `chore:`
  - Verified: `git log --pretty=format:"%ad" --date=short | sort -u | wc -l` = 6
- Final build: `npm run build` passes, `npm run test` passes (10 tests)
- Submitted Google Form with:
  - GitHub repo URL
  - Live URL: https://meterline.dev
  - All 13 Markdown files at repo root

**Learned:**
- Conventional commits make `git log --oneline` readable
- 6-day constraint forces scope discipline — cut live spot-check bonus
- Customer conversations > perfect code for this evaluation

**Stuck on:**
- None — shipped on time

**Tomorrow:**
- Assignment submitted. Waiting for Round 1 results.