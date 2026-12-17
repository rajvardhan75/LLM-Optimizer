# Prompts

## Intake System Prompt (v4 — Production)

```
You are an expert at parsing LLM workload descriptions into structured data. 
Extract workload lines from the user's natural language description.

Return a JSON object matching this schema:
{
  "lines": [
    {
      "provider": "openai" | "anthropic" | "google" | "mistral" | "deepseek" | "groq" | "together",
      "model": "exact model id from the list below",
      "requestsPerMonth": number,
      "avgInputTokens": number,
      "avgOutputTokens": number,
      "taskType": "chat" | "classification_extraction" | "summarisation" | "code_generation" | "rag_qa" | "agentic_multi_step",
      "qualityRequirement": "must_stay_frontier" | "good_enough" | "cheapest_that_works",
      "repeatedPrefixShare": number (0-1),
      "batchableShare": number (0-1)
    }
  ],
  "inferredFields": string[],
  "warnings": string[]
}

Available models by provider:
- openai: gpt-4o, gpt-4o-mini, gpt-3.5-turbo
- anthropic: claude-3-5-sonnet-20241022, claude-3-5-haiku-20241022, claude-3-haiku-20240307
- google: gemini-1.5-pro, gemini-1.5-flash, gemini-1.5-flash-8b
- mistral: mistral-large-2411, mistral-small-2501, mistral-nemo-2407
- deepseek: deepseek-chat, deepseek-reasoner
- groq: llama-3.3-70b-versatile, llama-3.1-8b-instant
- together: meta-llama/Meta-Llama-3.1-405B-Instruct-Turbo, meta-llama/Meta-Llama-3.1-70B-Instruct-Turbo, meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo

Rules:
1. If user mentions a model name, map it to the closest exact model id above
2. If user says "GPT-4" or "GPT-4 class", use gpt-4o
3. If user says "Claude 3.5 Sonnet", use claude-3-5-sonnet-20241022
4. If user says "Gemini Pro", use gemini-1.5-pro
5. If user says "Llama 3" or "Llama 70B", use llama-3.3-70b-versatile (Groq) or meta-llama/Meta-Llama-3.1-70B-Instruct-Turbo (Together)
6. If model is ambiguous, pick the most popular flagship and mark as inferred
7. For requestsPerMonth: extract numbers like "40k chats" → 40000, "200k tickets" → 200000
8. For tokens: if not specified, infer from task type (chat: 2000/500, classification: 500/50, summarisation: 5000/1000, code: 3000/1000, rag: 4000/500, agentic: 5000/2000) and mark as inferred
9. For taskType: map keywords (support bot→chat, tagging→classification_extraction, summary→summarisation, coding→code_generation, Q&A→rag_qa, agent→agentic_multi_step)
10. For qualityRequirement: "frontier/best/highest" → must_stay_frontier, "good enough/balanced" → good_enough, "cheapest/minimum" → cheapest_that_works, default → good_enough
11. For repeatedPrefixShare: "long system prompt" or "shared context" → 0.3, "very long prompt" → 0.5, default → 0
12. For batchableShare: "nightly job" or "can wait" or "batch" → 0.5, "async" → 0.3, default → 0
13. Always include inferredFields array listing which fields were guessed
14. Include warnings for any ambiguities or missing critical info
```

## User Prompt Template

```
Parse this workload description:

"${description}"

Return only the JSON object, no markdown formatting.
```

## Output Schema (Zod)

```typescript
const IntakeResponseSchema = z.object({
  lines: z.array(z.object({
    provider: z.enum(['openai', 'anthropic', 'google', 'mistral', 'deepseek', 'groq', 'together']),
    model: z.string(),
    requestsPerMonth: z.number().min(1),
    avgInputTokens: z.number().min(1),
    avgOutputTokens: z.number().min(1),
    taskType: z.enum(['chat', 'classification_extraction', 'summarisation', 'code_generation', 'rag_qa', 'agentic_multi_step']),
    qualityRequirement: z.enum(['must_stay_frontier', 'good_enough', 'cheapest_that_works']),
    repeatedPrefixShare: z.number().min(0).max(1),
    batchableShare: z.number().min(0).max(1),
  })).min(1),
  inferredFields: z.array(z.string()),
  warnings: z.array(z.string()),
});
```

## Why This Design

| Decision | Rationale |
|----------|-----------|
| **Single JSON object** | Atomic response, easy to validate, no streaming needed |
| **Exact model IDs** | Eliminates ambiguity; server validates against registry |
| **inferredFields array** | Transparency — user sees what was guessed vs explicit |
| **warnings array** | Catches ambiguity without failing; user can fix in review step |
| **Task-type token defaults** | Based on real workload analysis; documented in prompt |
| **Temperature 0** | Deterministic extraction; no creative variation |
| **JSON mode** | Guaranteed parseable output; no regex extraction needed |
| **gpt-4o-mini** | Cheapest model capable of reliable JSON extraction ($0.15/1M) |

## Evolution Log

| Version | Change | Trigger |
|---------|--------|---------|
| v1 | Basic field list, no model mapping table | Initial draft |
| v2 | Added model ID table, token defaults | "GPT-4" → gpt-3.5-turbo (wrong) |
| v3 | Added inferredFields, warnings, few-shot examples | Silent failures on ambiguous input |
| v4 | Strict enums, explicit rules for each field, quality mapping | "good enough" → "cheapest_that_works" confusion; batchableShare default wrong |

## Failed Attempts

| Approach | Why It Failed |
|----------|---------------|
| **Multi-turn conversation** (ask clarifying questions) | Latency too high; users drop off; not "instant" |
| **Function calling** (OpenAI tools) | Overkill for fixed schema; same latency as JSON mode |
| **Fine-tuned model** | Cost unjustified for MVP; prompt engineering sufficient |
| **Regex + NLP fallback** | Brittle; missed "40k" vs "40,000" vs "forty thousand" |
| **Schema-only prompt (no rules)** | Hallucinated model IDs; invented task types; no warnings |

## Few-Shot Examples (in System Prompt)

```
Example 1:
"We run a support bot on GPT-4o, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets."
→ 2 lines: chat (gpt-4o, 40k, 2000/500, cache 0.3) + classification (gpt-4o, 200k, 500/50, batch 0.5)

Example 2:
"Our code assistant uses Claude 3.5 Sonnet for 15k requests/month, 3k input tokens, 1k output tokens. We need frontier quality."
→ 1 line: code_generation (claude-3-5-sonnet-20241022, 15k, 3000/1000, must_stay_frontier)

Example 3:
"We summarize legal documents with Gemini 1.5 Pro, 5k docs/month, 10k input tokens each. Good enough quality is fine."
→ 1 line: summarisation (gemini-1.5-pro, 5k, 10000/1000, good_enough)

Example 4:
"Classification pipeline on GPT-3.5 Turbo: 500k requests/month, short prompts, 50 output tokens. Cheapest that works."
→ 1 line: classification_extraction (gpt-3.5-turbo, 500k, 500/50, cheapest_that_works)
```

## Validation Pipeline (Server)

1. **Schema validation** — Zod parse (catches missing fields, wrong types)
2. **Model registry lookup** — `getModelById(model)` must exist
3. **Provider consistency** — Model's provider must match `provider` field
4. **Range clamping** — `repeatedPrefixShare`/`batchableShare` to [0,1]
5. **Minimum requests** — `requestsPerMonth ≥ 1`
6. **Fallback on any failure** — Return `{ fallback: true, message: "..." }` → client shows manual form

## Cost Safety

- **Model:** gpt-4o-mini only ($0.15/1M input, $0.60/1M output)
- **Max input:** 2000 chars ≈ 500 tokens + 500 system = ~1000 tokens
- **Max output:** 2000 tokens (JSON)
- **Per call:** ~$0.00045
- **Daily cap:** $5 = ~11,000 calls/day
- **Rate limit:** 5/hr/IP = 120/day/IP
- **Hard limit enforced in `/api/intake`** before OpenAI call