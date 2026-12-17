# Model Tiers

Quality tier assignments per task type, with sources. Tiers: **frontier** (best available), **mid** (strong price/performance), **small** (minimum viable).

Sources: LMSYS Chatbot Arena (ELO), MMLU, HumanEval, GSM8K, GPQA, public benchmarks as of 2026-12-15.

## Chat Assistant

| Tier | Models | Source |
|------|--------|--------|
| frontier | gpt-4o, claude-3-5-sonnet-20241022, gemini-1.5-pro, mistral-large-2411, deepseek-chat, llama-3.3-70b-versatile, meta-llama/Meta-Llama-3.1-405B-Instruct-Turbo | LMSYS Arena: all >1250 ELO; MMLU >85% |
| mid | gpt-4o-mini, claude-3-5-haiku-20241022, gemini-1.5-flash, mistral-small-2501, meta-llama/Meta-Llama-3.1-70B-Instruct-Turbo | LMSYS Arena: 1150–1250 ELO; MMLU 75–85% |
| small | gpt-3.5-turbo, claude-3-haiku-20240307, gemini-1.5-flash-8b, mistral-nemo-2407, llama-3.1-8b-instant, meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo | LMSYS Arena: <1150 ELO; MMLU <75% |

**Judgment:** gpt-4o-mini and claude-3.5-haiku placed in mid despite high Arena scores because they're explicitly marketed as "mid-tier" by providers. 405B in frontier despite serving latency — quality is frontier-class.

## Classification/Extraction

| Tier | Models | Source |
|------|--------|--------|
| frontier | gpt-4o, claude-3-5-sonnet-20241022, gemini-1.5-pro, mistral-large-2411, deepseek-chat | MMLU + structured output benchmarks; JSON mode reliability |
| mid | gpt-4o-mini, claude-3-5-haiku-20241022, gemini-1.5-flash, mistral-small-2501, meta-llama/Meta-Llama-3.1-70B-Instruct-Turbo | Few-shot F1 >0.85 on GLUE/SuperGLUE subsets |
| small | gpt-3.5-turbo, claude-3-haiku-20240307, gemini-1.5-flash-8b, mistral-nemo-2407, llama-3.1-8b-instant, meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo | Few-shot F1 0.75–0.85; acceptable for high-volume tagging |

**Judgment:** Classification is more tolerant of mid-tier models. 405B excluded — overkill for classification, not served by Groq/Together for this task.

## Summarisation

| Tier | Models | Source |
|------|--------|--------|
| frontier | gpt-4o, claude-3-5-sonnet-20241022, gemini-1.5-pro, mistral-large-2411, deepseek-chat, llama-3.3-70b-versatile, meta-llama/Meta-Llama-3.1-405B-Instruct-Turbo | Long-context benchmarks (Needle-in-Haystack, ∞Bench); ROUGE-L >0.45 |
| mid | gpt-4o-mini, claude-3-5-haiku-20241022, gemini-1.5-flash, mistral-small-2501, meta-llama/Meta-Llama-3.1-70B-Instruct-Turbo | ROUGE-L 0.40–0.45; context window ≥128K |
| small | gpt-3.5-turbo, claude-3-haiku-20240307, gemini-1.5-flash-8b, mistral-nemo-2407, llama-3.1-8b-instant, meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo | ROUGE-L <0.40; context ≤128K; acceptable for short docs |

**Judgment:** Context window critical for summarisation. 1.5-flash (1M ctx) in mid despite low price. 405B in frontier for long-doc quality.

## Code Generation

| Tier | Models | Source |
|------|--------|--------|
| frontier | gpt-4o, claude-3-5-sonnet-20241022, gemini-1.5-pro, mistral-large-2411, deepseek-chat, deepseek-reasoner | HumanEval pass@1 >85%; MBPP >80%; SWE-bench resolved >20% |
| mid | gpt-4o-mini, claude-3-5-haiku-20241022, gemini-1.5-flash, mistral-small-2501, meta-llama/Meta-Llama-3.1-70B-Instruct-Turbo | HumanEval 70–85%; good for completion/refactoring |
| small | gpt-3.5-turbo, claude-3-haiku-20240307, gemini-1.5-flash-8b, mistral-nemo-2407, llama-3.1-8b-instant, meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo | HumanEval <70%; acceptable for boilerplate/tests |

**Judgment:** deepseek-reasoner in frontier for reasoning-heavy code (algorithms, debugging). 405B excluded — not optimized for code.

## RAG/Q&A

| Tier | Models | Source |
|------|--------|--------|
| frontier | gpt-4o, claude-3-5-sonnet-20241022, gemini-1.5-pro, mistral-large-2411, deepseek-chat, llama-3.3-70b-versatile, meta-llama/Meta-Llama-3.1-405B-Instruct-Turbo | RAG benchmarks (NaturalQuestions, HotpotQA, 2WikiMultihopQA); citation accuracy >90% |
| mid | gpt-4o-mini, claude-3-5-haiku-20241022, gemini-1.5-flash, mistral-small-2501, meta-llama/Meta-Llama-3.1-70B-Instruct-Turbo | Citation accuracy 80–90%; context adherence good |
| small | gpt-3.5-turbo, claude-3-haiku-20240307, gemini-1.5-flash-8b, mistral-nemo-2407, llama-3.1-8b-instant, meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo | Citation accuracy <80%; hallucination rate higher |

**Judgment:** Long context + instruction following critical. 1.5-flash (1M ctx) in mid. 405B in frontier for multi-hop reasoning.

## Agentic/Multi-step

| Tier | Models | Source |
|------|--------|--------|
| frontier | gpt-4o, claude-3-5-sonnet-20241022, gemini-1.5-pro, mistral-large-2411, deepseek-chat, deepseek-reasoner, llama-3.3-70b-versatile, meta-llama/Meta-Llama-3.1-405B-Instruct-Turbo | Agent benchmarks (WebShop, ALFWorld, ToolBench); success rate >60% |
| mid | gpt-4o-mini, claude-3-5-haiku-20241022, gemini-1.5-flash, mistral-small-2501, meta-llama/Meta-Llama-3.1-70B-Instruct-Turbo | Success rate 40–60%; needs more prompt engineering |
| small | gpt-3.5-turbo, claude-3-haiku-20240307, gemini-1.5-flash-8b, mistral-nemo-2407, llama-3.1-8b-instant, meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo | Success rate <40%; not recommended for production agents |

**Judgment:** deepseek-reasoner in frontier for planning-heavy tasks. Agentic is most tier-sensitive — small models fail at multi-step coherence.

## Tier Methodology

1. **Primary:** LMSYS Chatbot Arena ELO (general chat capability)
2. **Task-specific:** Benchmark scores for each task type (HumanEval for code, RAG benchmarks for Q&A, etc.)
3. **Provider designation:** Respect "flagship/mid/small" marketing (e.g., gpt-4o-mini = mid)
4. **Serving reality:** Groq/Together model variants may differ from base — used served model benchmarks where available
5. **Judgment calls documented:** 405B in frontier despite serving constraints; gpt-4o-mini in mid despite high Arena; deepseek-reasoner only in code/agentic

## Gaps & Future Work

- No independent benchmark for "classification/extraction" — used MMLU + structured output reliability as proxy
- Agentic benchmarks evolving rapidly (AgentBench, τ-bench) — re-evaluate quarterly
- Multilingual not modeled — would need separate tier matrix
- Reasoning tokens (DeepSeek R1) priced differently — current pricing averages input/output