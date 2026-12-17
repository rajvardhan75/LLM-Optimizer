export type Provider = 'openai' | 'anthropic' | 'google' | 'mistral' | 'deepseek' | 'groq' | 'together';

export type ModelTier = 'frontier' | 'mid' | 'small';

export type TaskType = 
  | 'chat' 
  | 'classification_extraction' 
  | 'summarisation' 
  | 'code_generation' 
  | 'rag_qa' 
  | 'agentic_multi_step';

export type QualityRequirement = 'must_stay_frontier' | 'good_enough' | 'cheapest_that_works';

export interface Model {
  id: string;
  name: string;
  provider: Provider;
  tier: ModelTier;
  inputPricePer1M: number;
  outputPricePer1M: number;
  cacheWritePricePer1M?: number;
  cacheReadPricePer1M?: number;
  batchInputPricePer1M?: number;
  batchOutputPricePer1M?: number;
  contextWindow: number;
  maxOutputTokens: number;
  supportsCaching: boolean;
  supportsBatch: boolean;
}

export interface WorkloadLine {
  id: string;
  provider: Provider;
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  repeatedPrefixShare: number;
  batchableShare: number;
  isInferred?: boolean;
}

export interface Workload {
  lines: WorkloadLine[];
  createdAt: string;
  updatedAt: string;
}

export interface CostBreakdown {
  currentMonthlyCost: number;
  optimizedMonthlyCost: number;
  annualSavings: number;
  lines: LineCostBreakdown[];
  leverContributions: LeverContribution[];
}

export interface LineCostBreakdown {
  lineId: string;
  workloadLine: WorkloadLine;
  currentModel: Model;
  currentCost: number;
  recommendedModel: Model;
  recommendedCost: number;
  savings: number;
  reason: string;
  topOptions: ModelOption[];
  leverBreakdown: LineLeverBreakdown;
}

export interface ModelOption {
  model: Model;
  monthlyCost: number;
  qualityTier: ModelTier;
  tradeoff: string;
}

export interface LeverContribution {
  lever: 'downgrade' | 'caching' | 'batch' | 'routing' | 'committed';
  savings: number;
  percentage: number;
}

export interface LineLeverBreakdown {
  downgradeSavings: number;
  cachingSavings: number;
  batchSavings: number;
  routingSavings: number;
  committedSavings: number;
}

export interface LeadCapture {
  email: string;
  companyName?: string;
  role?: string;
  monthlySpendBand?: string;
  reportId: string;
  createdAt: string;
}

export interface SavedReport {
  id: string;
  workload: Workload;
  costBreakdown: CostBreakdown;
  lead?: LeadCapture;
  createdAt: string;
  isPublic: boolean;
}

export interface IntakeRequest {
  description: string;
}

export interface IntakeResponse {
  workload: Workload;
  inferredFields: string[];
  warnings: string[];
}

export const TASK_TYPES: { value: TaskType; label: string; description: string }[] = [
  { value: 'chat', label: 'Chat Assistant', description: 'Conversational AI, customer support bots' },
  { value: 'classification_extraction', label: 'Classification/Extraction', description: 'Sentiment analysis, entity extraction, data labeling' },
  { value: 'summarisation', label: 'Summarisation', description: 'Document summarization, meeting notes, article summaries' },
  { value: 'code_generation', label: 'Code Generation', description: 'Code completion, refactoring, test generation' },
  { value: 'rag_qa', label: 'RAG/Q&A', description: 'Question answering over documents, knowledge base queries' },
  { value: 'agentic_multi_step', label: 'Agentic/Multi-step', description: 'Complex reasoning, tool use, multi-step workflows' },
];

export const QUALITY_REQUIREMENTS: { value: QualityRequirement; label: string; description: string }[] = [
  { value: 'must_stay_frontier', label: 'Must stay frontier', description: 'Need highest quality, no compromises' },
  { value: 'good_enough', label: 'Good enough is fine', description: 'Acceptable quality with meaningful savings' },
  { value: 'cheapest_that_works', label: 'Cheapest that works', description: 'Maximize savings, minimum viable quality' },
];

export const PROVIDERS: { value: Provider; label: string }[] = [
  { value: 'openai', label: 'OpenAI' },
  { value: 'anthropic', label: 'Anthropic' },
  { value: 'google', label: 'Google (Gemini)' },
  { value: 'mistral', label: 'Mistral' },
  { value: 'deepseek', label: 'DeepSeek' },
  { value: 'groq', label: 'Groq (Llama)' },
  { value: 'together', label: 'Together AI (Llama)' },
];

export const MONTHLY_SPEND_BANDS = [
  { value: 'under_50', label: 'Under $50/month' },
  { value: '50_200', label: '$50–$200/month' },
  { value: '200_1000', label: '$200–$1,000/month' },
  { value: '1000_5000', label: '$1,000–$5,000/month' },
  { value: '5000_plus', label: '$5,000+/month' },
];