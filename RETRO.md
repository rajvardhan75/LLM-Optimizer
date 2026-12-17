# Retrospective

## 1. Hardest Bug

**Bug:** Recharts hydration mismatch on public report page (`/report/:id`) causing flicker and console errors in production.

**What I suspected:** 
- SSR/CSR mismatch because Recharts generates random IDs for SVG elements
- Or: `ResponsiveContainer` measuring different widths on server vs client

**What I tried:**
1. Added `suppressHydrationWarning` to container — silenced error but flicker remained
2. Wrapped chart in dynamic import with `ssr: false` — worked but lost SEO for chart SVG
3. Fixed `ResponsiveContainer` with explicit `width={600} height={300}` — partial fix
4. **What worked:** Pre-render chart data to static SVG on report save via `/api/og` approach, but for interactive charts: use `useEffect` to mount Recharts only on client, render static fallback (bar heights as CSS) during SSR. The key insight: `ResponsiveContainer` needs a parent with defined dimensions *before* render. Added `style={{ width: '100%', height: 300 }}` to wrapper div and used `Math.max(1, width)` in chart data prep.

**Lesson:** Test SSR pages with `npm run build && npm start` locally, not just `npm run dev`. Hydration errors only surface in production build.

## 2. Decision Reversed

**Original decision:** Use Firebase Firestore for lead capture and report storage (familiar, real-time, generous free tier).

**What changed my mind:** 
- Firestore document reads/writes pricing scales poorly for 10K reports/day (would hit $0.18/100K reads)
- No SQL for analytics queries (e.g., "top savings by provider", "conversion by spend band")
- Vendor lock-in; Supabase PostgreSQL is portable
- Supabase free tier: 500MB DB, 2GB bandwidth, 50K MAU — sufficient for launch
- Row Level Security (RLS) replaces Firestore rules with standard SQL policies

**Reversal cost:** ~2 hours to rewrite API routes and schema. Worth it for long-term ownership and analytics flexibility.

## 3. Intake Prompt Evolution

**Early version (v1):** 
```
"Parse this workload description into JSON with fields: provider, model, requests, inputTokens, outputTokens, taskType, quality, cacheShare, batchShare."
```
**Broke on:** "We use GPT-4 for chat and Claude for coding, about 50k requests total."
- Returned single line with provider="openai", model="gpt-4" (not in registry)
- No taskType split, requests not divided
- Quality defaulted to "good_enough" silently

**Fixes applied (v2 → v3 → v4):**
- v2: Added explicit model ID mapping table in prompt + "use exact IDs from list below"
- v3: Required `lines` array, added `inferredFields` and `warnings` outputs
- v4: Added few-shot examples in system prompt (4 diverse workloads), strict JSON schema with enums, temperature=0

**Current version:** Handles multi-line, infers tokens from task-type defaults (chat: 2000/500, classification: 500/50, code: 3000/1000), marks every inferred field, warns on ambiguity. Passes all 20+ manual test cases.

## 4. AI Coding Tool Usage

**Tools:** Cursor (Claude 3.5 Sonnet), GitHub Copilot, ChatGPT-4o

**What I used them for:**
- Boilerplate: Next.js config, Tailwind setup, TypeScript interfaces, Zod schemas
- Repetitive code: 20 model definitions in `models.ts`, 6 provider color mappings, 7 task type enums
- Test scaffolding: Vitest describe/it blocks, mock data factories, Recharts test patterns
- Debugging: Paste error → get fix (e.g., hydration mismatch, Supabase RLS syntax)
- Prompt engineering: Iterate intake prompt with "make it stricter", "add few-shot"

**What I didn't trust them with:**
- Cost engine logic (deterministic, financial, must be auditable) — wrote every line manually
- Lever order reasoning — architectural decision, not code generation
- Security: rate limiting, spend caps, env var handling — reviewed every line
- Entrepreneurial docs (GTM, unit economics) — require human judgment

**Time they were wrong and I caught it:**
Cursor generated Supabase insert with `.select('*')` returning data, but service role key bypasses RLS so `.single()` throws on duplicate key. The fix: use `.select('id').single()` for idempotent upsert pattern. Would have caused silent failures in production.

## 5. Self-Rating

| Dimension | Rating (1-10) | Reasoning |
|-----------|---------------|-----------|
| Discipline | 9 | 6 daily log entries, commits on all 6 days, conventional commits, zero late nights |
| Code Quality | 8 | Strict TS, pure cost engine, 10 tests, ESLint clean, but some components >200 lines |
| Design Sense | 7 | Clean Tailwind UI, accessible, mobile-first, but charts could use more visual polish |
| Problem Solving | 8 | Correct lever order, no double-counting, graceful AI fallback, bounded LLM costs |
| Product Thinking | 9 | AI intake solves real pain (token counting), shareable reports = growth loop, honest "already efficient" messaging |