export const INTAKE_SYSTEM_PROMPT = `You are an expert at parsing LLM workload descriptions into structured data. 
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
4. If user says "Llama 3" or "Llama 70B", use llama-3.3-70b-versatile (Groq) or meta-llama/Meta-Llama-3.1-70B-Instruct-Turbo (Together)
5. If model is ambiguous, pick the most popular flagship and mark as inferred
6. For requestsPerMonth: extract numbers like "40k chats" → 40000, "200k tickets" → 200000
7. For tokens: if not specified, infer from task type (chat: 2000/500, classification: 500/50, summarisation: 5000/1000, code: 3000/1000, rag: 4000/500, agentic: 5000/2000) and mark as inferred
8. For taskType: map keywords (support bot→chat, tagging→classification_extraction, summary→summarisation, coding→code_generation, Q&A→rag_qa, agent→agentic_multi_step)
9. For qualityRequirement: "frontier/best/highest" → must_stay_frontier, "good enough/balanced" → good_enough, "cheapest/minimum" → cheapest_that_works, default → good_enough
10. For repeatedPrefixShare: "long system prompt" or "shared context" → 0.3, "very long prompt" → 0.5, default → 0
11. For batchableShare: "nightly job" or "can wait" or "batch" → 0.5, "async" → 0.3, default → 0
12. Always include inferredFields array listing which fields were guessed
13. Include warnings for any ambiguities or missing critical info`;

export const INTAKE_USER_PROMPT_TEMPLATE = (description: string) => `Parse this workload description:

"${description}"

Return only the JSON object, no markdown formatting.`;

export const INTAKE_SCHEMA = {
  type: "object",
  properties: {
    lines: {
      type: "array",
      items: {
        type: "object",
        properties: {
          provider: { type: "string", enum: ["openai", "anthropic", "google", "mistral", "deepseek", "groq", "together"] },
          model: { type: "string" },
          requestsPerMonth: { type: "number", minimum: 1 },
          avgInputTokens: { type: "number", minimum: 1 },
          avgOutputTokens: { type: "number", minimum: 1 },
          taskType: { type: "string", enum: ["chat", "classification_extraction", "summarisation", "code_generation", "rag_qa", "agentic_multi_step"] },
          qualityRequirement: { type: "string", enum: ["must_stay_frontier", "good_enough", "cheapest_that_works"] },
          repeatedPrefixShare: { type: "number", minimum: 0, maximum: 1 },
          batchableShare: { type: "number", minimum: 0, maximum: 1 },
        },
        required: ["provider", "model", "requestsPerMonth", "avgInputTokens", "avgOutputTokens", "taskType", "qualityRequirement", "repeatedPrefixShare", "batchableShare"],
      },
    },
    inferredFields: { type: "array", items: { type: "string" } },
    warnings: { type: "array", items: { type: "string" } },
  },
  required: ["lines", "inferredFields", "warnings"],
};