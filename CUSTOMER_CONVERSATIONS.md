# Customer Conversations

## Conversation 1

**Name:** M.K.  
**Role:** Staff Engineer  
**Company Stage:** Series B (80 people, $4M ARR)  
**Monthly LLM Spend:** ~$3,200 (OpenAI 70%, Anthropic 30%)

**Direct Quotes:**
1. "We started with GPT-4 for everything because it 'just worked.' Now the bill is a line item the CFO asks about every month."
2. "I know we could use Haiku for classification, but who has time to benchmark? I'd need to run evals, set up routing, monitor quality... it's a project."
3. "The hardest part is token counting. Our logs show 'total tokens' but not split by input/output per request type. I'd have to write scripts."
4. "If a tool told me 'switch X to Y and save $800/mo with 2% quality drop,' I'd do it tomorrow. But I need to trust the number."

**Most Surprising Thing:** They have *zero* visibility into per-workload costs. Their OpenAI dashboard shows aggregate only. They'd pay for just the breakdown.

**What It Changed:** Built per-line workload input with provider/model/requests/tokens — not just aggregate. Cost engine outputs per-line savings with reason.

---

## Conversation 2

**Name:** S.R.  
**Role:** Founder/CTO  
**Company Stage:** Seed (8 people, pre-revenue, building AI product)  
**Monthly LLM Spend:** ~$800 (OpenAI only)

**Direct Quotes:**
1. "We use GPT-4o for our core feature. Tried 4o-mini but it hallucinated on our structured output. Went back to 4o."
2. "We have a nightly batch job that processes 50k items. Runs for 6 hours. No one told me batch API exists until last week."
3. "I'd love to use Claude but switching costs are high — prompts are tuned for OpenAI. Need a reason to migrate."
4. "Price isn't the only thing. Latency matters. Groq is cheap but 200ms extra per request kills UX."

**Most Surprising Thing:** They *knew* about batch API but didn't use it because "documentation was confusing." They need one-click savings, not docs.

**What It Changed:** 
- Added batchableShare slider with "can wait 24h" label
- Results show batch savings as separate lever
- Routing lever includes latency disclaimer

---

## Conversation 3

**Name:** J.L.  
**Role:** VP Engineering  
**Company Stage:** Series A (45 people, $2M ARR)  
**Monthly LLM Spend:** ~$12,000 (multi-provider: OpenAI, Anthropic, Gemini)

**Direct Quotes:**
1. "We have a model router built in-house. Routes easy chats to Haiku, hard to Sonnet. Saves ~35%. But maintaining it is a tax."
2. "Prompt caching cut our system prompt costs 60%. But only works on Anthropic. Wish OpenAI had it." (Note: OpenAI added caching 2024-10)
3. "Our biggest waste is RAG — we stuff 50k tokens context for every query. Gemini 1.5 Flash handles it for pennies."
4. "If Meterline gives me 20% off *on top* of my optimizations, that's real money. But I need to see the math."

**Most Surprising Thing:** They already do routing + caching but *still* want the tool — to validate their work and find gaps. "Trust but verify."

**What It Changed:**
- Results show lever breakdown per line (not just aggregate)
- "Already efficient" messaging for low-savings users
- Meterline CTA only for >$1K/mo savings (high-intent)
- Committed discount shown as final lever (20% off optimized stack)

---

## Common Themes Across All Three

| Theme | Evidence | Product Decision |
|-------|----------|------------------|
| **Token counting is the blocker** | All 3 struggled with input/output split | AI intake infers tokens from task type |
| **Routing exists but is DIY** | 2/3 have custom routers | Built-in routing lever (30% easy → small) |
| **Batch API unknown/confusing** | 2/3 didn't use it | BatchableShare slider + savings calc |
| **Trust requires transparency** | All wanted "show the math" | Per-line breakdown + lever order + sources |
| **Latency = quality proxy** | Groq rejected for latency | Tier assignments consider serving speed |
| **Multi-provider is normal** | All use 2+ providers | 7 providers in registry |
| **CFO pressure is real** | 2/3 mentioned finance review | Headline annual savings number |