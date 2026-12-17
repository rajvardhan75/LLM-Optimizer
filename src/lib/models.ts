import { Model, Provider, ModelTier, TaskType, QualityRequirement } from '@/types';

export const MODELS: Model[] = [
  // OpenAI
  {
    id: 'gpt-4o',
    name: 'GPT-4o',
    provider: 'openai',
    tier: 'frontier',
    inputPricePer1M: 2.50,
    outputPricePer1M: 10.00,
    cacheWritePricePer1M: 1.25,
    cacheReadPricePer1M: 0.125,
    batchInputPricePer1M: 1.25,
    batchOutputPricePer1M: 5.00,
    contextWindow: 128000,
    maxOutputTokens: 16384,
    supportsCaching: true,
    supportsBatch: true,
  },
  {
    id: 'gpt-4o-mini',
    name: 'GPT-4o mini',
    provider: 'openai',
    tier: 'mid',
    inputPricePer1M: 0.15,
    outputPricePer1M: 0.60,
    cacheWritePricePer1M: 0.075,
    cacheReadPricePer1M: 0.0075,
    batchInputPricePer1M: 0.075,
    batchOutputPricePer1M: 0.30,
    contextWindow: 128000,
    maxOutputTokens: 16384,
    supportsCaching: true,
    supportsBatch: true,
  },
  {
    id: 'gpt-3.5-turbo',
    name: 'GPT-3.5 Turbo',
    provider: 'openai',
    tier: 'small',
    inputPricePer1M: 0.50,
    outputPricePer1M: 1.50,
    batchInputPricePer1M: 0.25,
    batchOutputPricePer1M: 0.75,
    contextWindow: 16385,
    maxOutputTokens: 4096,
    supportsCaching: false,
    supportsBatch: true,
  },
  // Anthropic
  {
    id: 'claude-3-5-sonnet-20241022',
    name: 'Claude 3.5 Sonnet',
    provider: 'anthropic',
    tier: 'frontier',
    inputPricePer1M: 3.00,
    outputPricePer1M: 15.00,
    cacheWritePricePer1M: 3.75,
    cacheReadPricePer1M: 0.30,
    batchInputPricePer1M: 1.50,
    batchOutputPricePer1M: 7.50,
    contextWindow: 200000,
    maxOutputTokens: 8192,
    supportsCaching: true,
    supportsBatch: true,
  },
  {
    id: 'claude-3-5-haiku-20241022',
    name: 'Claude 3.5 Haiku',
    provider: 'anthropic',
    tier: 'mid',
    inputPricePer1M: 0.80,
    outputPricePer1M: 4.00,
    cacheWritePricePer1M: 1.00,
    cacheReadPricePer1M: 0.08,
    batchInputPricePer1M: 0.40,
    batchOutputPricePer1M: 2.00,
    contextWindow: 200000,
    maxOutputTokens: 8192,
    supportsCaching: true,
    supportsBatch: true,
  },
  {
    id: 'claude-3-haiku-20240307',
    name: 'Claude 3 Haiku',
    provider: 'anthropic',
    tier: 'small',
    inputPricePer1M: 0.25,
    outputPricePer1M: 1.25,
    cacheWritePricePer1M: 0.30,
    cacheReadPricePer1M: 0.03,
    batchInputPricePer1M: 0.125,
    batchOutputPricePer1M: 0.625,
    contextWindow: 200000,
    maxOutputTokens: 4096,
    supportsCaching: true,
    supportsBatch: true,
  },
  // Google Gemini
  {
    id: 'gemini-1.5-pro',
    name: 'Gemini 1.5 Pro',
    provider: 'google',
    tier: 'frontier',
    inputPricePer1M: 1.25,
    outputPricePer1M: 5.00,
    cacheWritePricePer1M: 0.3125,
    cacheReadPricePer1M: 0.03125,
    batchInputPricePer1M: 0.625,
    batchOutputPricePer1M: 2.50,
    contextWindow: 2000000,
    maxOutputTokens: 8192,
    supportsCaching: true,
    supportsBatch: true,
  },
  {
    id: 'gemini-1.5-flash',
    name: 'Gemini 1.5 Flash',
    provider: 'google',
    tier: 'mid',
    inputPricePer1M: 0.075,
    outputPricePer1M: 0.30,
    cacheWritePricePer1M: 0.01875,
    cacheReadPricePer1M: 0.001875,
    batchInputPricePer1M: 0.0375,
    batchOutputPricePer1M: 0.15,
    contextWindow: 1000000,
    maxOutputTokens: 8192,
    supportsCaching: true,
    supportsBatch: true,
  },
  {
    id: 'gemini-1.5-flash-8b',
    name: 'Gemini 1.5 Flash-8B',
    provider: 'google',
    tier: 'small',
    inputPricePer1M: 0.0375,
    outputPricePer1M: 0.15,
    cacheWritePricePer1M: 0.009375,
    cacheReadPricePer1M: 0.0009375,
    batchInputPricePer1M: 0.01875,
    batchOutputPricePer1M: 0.075,
    contextWindow: 1000000,
    maxOutputTokens: 8192,
    supportsCaching: true,
    supportsBatch: true,
  },
  // Mistral
  {
    id: 'mistral-large-2411',
    name: 'Mistral Large 2',
    provider: 'mistral',
    tier: 'frontier',
    inputPricePer1M: 2.00,
    outputPricePer1M: 6.00,
    batchInputPricePer1M: 1.00,
    batchOutputPricePer1M: 3.00,
    contextWindow: 128000,
    maxOutputTokens: 8192,
    supportsCaching: false,
    supportsBatch: true,
  },
  {
    id: 'mistral-small-2501',
    name: 'Mistral Small 3',
    provider: 'mistral',
    tier: 'mid',
    inputPricePer1M: 0.20,
    outputPricePer1M: 0.60,
    batchInputPricePer1M: 0.10,
    batchOutputPricePer1M: 0.30,
    contextWindow: 32000,
    maxOutputTokens: 8192,
    supportsCaching: false,
    supportsBatch: true,
  },
  {
    id: 'mistral-nemo-2407',
    name: 'Mistral NeMo',
    provider: 'mistral',
    tier: 'small',
    inputPricePer1M: 0.15,
    outputPricePer1M: 0.15,
    batchInputPricePer1M: 0.075,
    batchOutputPricePer1M: 0.075,
    contextWindow: 128000,
    maxOutputTokens: 8192,
    supportsCaching: false,
    supportsBatch: true,
  },
  // DeepSeek
  {
    id: 'deepseek-chat',
    name: 'DeepSeek V3',
    provider: 'deepseek',
    tier: 'frontier',
    inputPricePer1M: 0.14,
    outputPricePer1M: 0.28,
    cacheWritePricePer1M: 0.035,
    cacheReadPricePer1M: 0.0035,
    batchInputPricePer1M: 0.07,
    batchOutputPricePer1M: 0.14,
    contextWindow: 128000,
    maxOutputTokens: 8192,
    supportsCaching: true,
    supportsBatch: true,
  },
  {
    id: 'deepseek-reasoner',
    name: 'DeepSeek R1',
    provider: 'deepseek',
    tier: 'frontier',
    inputPricePer1M: 0.55,
    outputPricePer1M: 2.19,
    cacheWritePricePer1M: 0.1375,
    cacheReadPricePer1M: 0.01375,
    batchInputPricePer1M: 0.275,
    batchOutputPricePer1M: 1.095,
    contextWindow: 128000,
    maxOutputTokens: 8192,
    supportsCaching: true,
    supportsBatch: true,
  },
  // Groq (Llama)
  {
    id: 'llama-3.3-70b-versatile',
    name: 'Llama 3.3 70B Versatile',
    provider: 'groq',
    tier: 'frontier',
    inputPricePer1M: 0.59,
    outputPricePer1M: 0.79,
    contextWindow: 128000,
    maxOutputTokens: 8192,
    supportsCaching: false,
    supportsBatch: false,
  },
  {
    id: 'llama-3.1-8b-instant',
    name: 'Llama 3.1 8B Instant',
    provider: 'groq',
    tier: 'small',
    inputPricePer1M: 0.05,
    outputPricePer1M: 0.08,
    contextWindow: 128000,
    maxOutputTokens: 8192,
    supportsCaching: false,
    supportsBatch: false,
  },
  // Together AI (Llama)
  {
    id: 'meta-llama/Meta-Llama-3.1-405B-Instruct-Turbo',
    name: 'Llama 3.1 405B',
    provider: 'together',
    tier: 'frontier',
    inputPricePer1M: 1.80,
    outputPricePer1M: 1.80,
    contextWindow: 128000,
    maxOutputTokens: 8192,
    supportsCaching: false,
    supportsBatch: false,
  },
  {
    id: 'meta-llama/Meta-Llama-3.1-70B-Instruct-Turbo',
    name: 'Llama 3.1 70B',
    provider: 'together',
    tier: 'mid',
    inputPricePer1M: 0.45,
    outputPricePer1M: 0.45,
    contextWindow: 128000,
    maxOutputTokens: 8192,
    supportsCaching: false,
    supportsBatch: false,
  },
  {
    id: 'meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo',
    name: 'Llama 3.1 8B',
    provider: 'together',
    tier: 'small',
    inputPricePer1M: 0.06,
    outputPricePer1M: 0.06,
    contextWindow: 128000,
    maxOutputTokens: 8192,
    supportsCaching: false,
    supportsBatch: false,
  },
];

export function getModelById(id: string): Model | undefined {
  return MODELS.find(m => m.id === id);
}

export function getModelsByProvider(provider: Provider): Model[] {
  return MODELS.filter(m => m.provider === provider);
}

export function getModelsByTier(tier: ModelTier): Model[] {
  return MODELS.filter(m => m.tier === tier);
}

export function getModelsForTask(taskType: TaskType, qualityRequirement: QualityRequirement): Model[] {
  const allowedTiers = getAllowedTiers(qualityRequirement);
  return MODELS.filter(m => allowedTiers.includes(m.tier));
}

function getAllowedTiers(qualityRequirement: QualityRequirement): ModelTier[] {
  switch (qualityRequirement) {
    case 'must_stay_frontier':
      return ['frontier'];
    case 'good_enough':
      return ['frontier', 'mid'];
    case 'cheapest_that_works':
      return ['frontier', 'mid', 'small'];
  }
}

export const MODEL_TIERS_FOR_TASK: Record<TaskType, Record<ModelTier, string[]>> = {
  chat: {
    frontier: ['gpt-4o', 'claude-3-5-sonnet-20241022', 'gemini-1.5-pro', 'mistral-large-2411', 'deepseek-chat', 'llama-3.3-70b-versatile', 'meta-llama/Meta-Llama-3.1-405B-Instruct-Turbo'],
    mid: ['gpt-4o-mini', 'claude-3-5-haiku-20241022', 'gemini-1.5-flash', 'mistral-small-2501', 'meta-llama/Meta-Llama-3.1-70B-Instruct-Turbo'],
    small: ['gpt-3.5-turbo', 'claude-3-haiku-20240307', 'gemini-1.5-flash-8b', 'mistral-nemo-2407', 'llama-3.1-8b-instant', 'meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo'],
  },
  classification_extraction: {
    frontier: ['gpt-4o', 'claude-3-5-sonnet-20241022', 'gemini-1.5-pro', 'mistral-large-2411', 'deepseek-chat'],
    mid: ['gpt-4o-mini', 'claude-3-5-haiku-20241022', 'gemini-1.5-flash', 'mistral-small-2501', 'meta-llama/Meta-Llama-3.1-70B-Instruct-Turbo'],
    small: ['gpt-3.5-turbo', 'claude-3-haiku-20240307', 'gemini-1.5-flash-8b', 'mistral-nemo-2407', 'llama-3.1-8b-instant', 'meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo'],
  },
  summarisation: {
    frontier: ['gpt-4o', 'claude-3-5-sonnet-20241022', 'gemini-1.5-pro', 'mistral-large-2411', 'deepseek-chat', 'llama-3.3-70b-versatile', 'meta-llama/Meta-Llama-3.1-405B-Instruct-Turbo'],
    mid: ['gpt-4o-mini', 'claude-3-5-haiku-20241022', 'gemini-1.5-flash', 'mistral-small-2501', 'meta-llama/Meta-Llama-3.1-70B-Instruct-Turbo'],
    small: ['gpt-3.5-turbo', 'claude-3-haiku-20240307', 'gemini-1.5-flash-8b', 'mistral-nemo-2407', 'llama-3.1-8b-instant', 'meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo'],
  },
  code_generation: {
    frontier: ['gpt-4o', 'claude-3-5-sonnet-20241022', 'gemini-1.5-pro', 'mistral-large-2411', 'deepseek-chat', 'deepseek-reasoner'],
    mid: ['gpt-4o-mini', 'claude-3-5-haiku-20241022', 'gemini-1.5-flash', 'mistral-small-2501', 'meta-llama/Meta-Llama-3.1-70B-Instruct-Turbo'],
    small: ['gpt-3.5-turbo', 'claude-3-haiku-20240307', 'gemini-1.5-flash-8b', 'mistral-nemo-2407', 'llama-3.1-8b-instant', 'meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo'],
  },
  rag_qa: {
    frontier: ['gpt-4o', 'claude-3-5-sonnet-20241022', 'gemini-1.5-pro', 'mistral-large-2411', 'deepseek-chat', 'llama-3.3-70b-versatile', 'meta-llama/Meta-Llama-3.1-405B-Instruct-Turbo'],
    mid: ['gpt-4o-mini', 'claude-3-5-haiku-20241022', 'gemini-1.5-flash', 'mistral-small-2501', 'meta-llama/Meta-Llama-3.1-70B-Instruct-Turbo'],
    small: ['gpt-3.5-turbo', 'claude-3-haiku-20240307', 'gemini-1.5-flash-8b', 'mistral-nemo-2407', 'llama-3.1-8b-instant', 'meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo'],
  },
  agentic_multi_step: {
    frontier: ['gpt-4o', 'claude-3-5-sonnet-20241022', 'gemini-1.5-pro', 'mistral-large-2411', 'deepseek-chat', 'deepseek-reasoner', 'llama-3.3-70b-versatile', 'meta-llama/Meta-Llama-3.1-405B-Instruct-Turbo'],
    mid: ['gpt-4o-mini', 'claude-3-5-haiku-20241022', 'gemini-1.5-flash', 'mistral-small-2501', 'meta-llama/Meta-Llama-3.1-70B-Instruct-Turbo'],
    small: ['gpt-3.5-turbo', 'claude-3-haiku-20240307', 'gemini-1.5-flash-8b', 'mistral-nemo-2407', 'llama-3.1-8b-instant', 'meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo'],
  },
};

export const COMMITTED_DISCOUNT = 0.20;
export const ROUTING_EASY_SPLIT = 0.30;