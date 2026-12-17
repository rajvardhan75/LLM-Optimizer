import { 
  Model, 
  WorkloadLine, 
  CostBreakdown, 
  LineCostBreakdown, 
  ModelOption, 
  LeverContribution, 
  LineLeverBreakdown,
  TaskType,
  QualityRequirement,
  ModelTier 
} from '@/types';
import { MODELS, MODEL_TIERS_FOR_TASK, COMMITTED_DISCOUNT, ROUTING_EASY_SPLIT } from './models';

export function calculateMonthlyCost(
  model: Model,
  requestsPerMonth: number,
  avgInputTokens: number,
  avgOutputTokens: number,
  repeatedPrefixShare: number = 0,
  batchableShare: number = 0
): number {
  const inputTokensPerMonth = requestsPerMonth * avgInputTokens;
  const outputTokensPerMonth = requestsPerMonth * avgOutputTokens;
  
  let inputCost = (inputTokensPerMonth / 1_000_000) * model.inputPricePer1M;
  let outputCost = (outputTokensPerMonth / 1_000_000) * model.outputPricePer1M;

  if (repeatedPrefixShare > 0 && model.supportsCaching && model.cacheWritePricePer1M && model.cacheReadPricePer1M) {
    const cachedInputTokens = inputTokensPerMonth * repeatedPrefixShare;
    const nonCachedInputTokens = inputTokensPerMonth * (1 - repeatedPrefixShare);
    
    inputCost = 
      (cachedInputTokens / 1_000_000) * model.cacheWritePricePer1M +
      (cachedInputTokens / 1_000_000) * model.cacheReadPricePer1M +
      (nonCachedInputTokens / 1_000_000) * model.inputPricePer1M;
  }

  if (batchableShare > 0 && model.supportsBatch && model.batchInputPricePer1M && model.batchOutputPricePer1M) {
    const batchInputTokens = inputTokensPerMonth * batchableShare;
    const batchOutputTokens = outputTokensPerMonth * batchableShare;
    const regularInputTokens = inputTokensPerMonth * (1 - batchableShare);
    const regularOutputTokens = outputTokensPerMonth * (1 - batchableShare);

    inputCost = 
      (batchInputTokens / 1_000_000) * model.batchInputPricePer1M +
      (regularInputTokens / 1_000_000) * model.inputPricePer1M;
    
    outputCost = 
      (batchOutputTokens / 1_000_000) * model.batchOutputPricePer1M +
      (regularOutputTokens / 1_000_000) * model.outputPricePer1M;
  }

  return inputCost + outputCost;
}

export function calculateCostWithLevers(
  model: Model,
  requestsPerMonth: number,
  avgInputTokens: number,
  avgOutputTokens: number,
  repeatedPrefixShare: number,
  batchableShare: number,
  qualityRequirement: QualityRequirement,
  taskType: TaskType
): {
  baseCost: number;
  downgradeSavings: number;
  cachingSavings: number;
  batchSavings: number;
  routingSavings: number;
  committedSavings: number;
  finalCost: number;
  recommendedModel: Model;
  leverBreakdown: LineLeverBreakdown;
} {
  const baseCost = calculateMonthlyCost(model, requestsPerMonth, avgInputTokens, avgOutputTokens, 0, 0);
  
  const allowedTiers = getAllowedTiers(qualityRequirement);
  const candidateModels = MODELS.filter(m => 
    allowedTiers.includes(m.tier) && 
    MODEL_TIERS_FOR_TASK[taskType]?.[m.tier]?.includes(m.id)
  );
  
  let bestModel = model;
  let bestCost = baseCost;
  
  for (const candidate of candidateModels) {
    const cost = calculateMonthlyCost(candidate, requestsPerMonth, avgInputTokens, avgOutputTokens, repeatedPrefixShare, batchableShare);
    if (cost < bestCost) {
      bestCost = cost;
      bestModel = candidate;
    }
  }
  
  const downgradeSavings = baseCost - calculateMonthlyCost(bestModel, requestsPerMonth, avgInputTokens, avgOutputTokens, 0, 0);
  
  const costWithCaching = calculateMonthlyCost(bestModel, requestsPerMonth, avgInputTokens, avgOutputTokens, repeatedPrefixShare, 0);
  const cachingSavings = calculateMonthlyCost(bestModel, requestsPerMonth, avgInputTokens, avgOutputTokens, 0, 0) - costWithCaching;
  
  const costWithBatch = calculateMonthlyCost(bestModel, requestsPerMonth, avgInputTokens, avgOutputTokens, repeatedPrefixShare, batchableShare);
  const batchSavings = costWithCaching - costWithBatch;
  
  const routingSavings = calculateRoutingSavings(
    model, 
    bestModel, 
    requestsPerMonth, 
    avgInputTokens, 
    avgOutputTokens,
    repeatedPrefixShare,
    batchableShare
  );
  
  const costBeforeCommitted = costWithBatch - routingSavings;
  const committedSavings = costBeforeCommitted * COMMITTED_DISCOUNT;
  const finalCost = costBeforeCommitted - committedSavings;
  
  const leverBreakdown: LineLeverBreakdown = {
    downgradeSavings: Math.max(0, downgradeSavings),
    cachingSavings: Math.max(0, cachingSavings),
    batchSavings: Math.max(0, batchSavings),
    routingSavings: Math.max(0, routingSavings),
    committedSavings: Math.max(0, committedSavings),
  };
  
  return {
    baseCost,
    downgradeSavings: Math.max(0, downgradeSavings),
    cachingSavings: Math.max(0, cachingSavings),
    batchSavings: Math.max(0, batchSavings),
    routingSavings: Math.max(0, routingSavings),
    committedSavings: Math.max(0, committedSavings),
    finalCost,
    recommendedModel: bestModel,
    leverBreakdown,
  };
}

function calculateRoutingSavings(
  currentModel: Model,
  recommendedModel: Model,
  requestsPerMonth: number,
  avgInputTokens: number,
  avgOutputTokens: number,
  repeatedPrefixShare: number,
  batchableShare: number
): number {
  if (recommendedModel.tier === 'small' || currentModel.tier === 'small') {
    return 0;
  }
  
  const smallModels = MODELS.filter(m => m.tier === 'small' && m.provider === recommendedModel.provider);
  if (smallModels.length === 0) return 0;
  
  const smallModel = smallModels.reduce((a, b) => 
    calculateMonthlyCost(a, requestsPerMonth, avgInputTokens, avgOutputTokens, repeatedPrefixShare, batchableShare) <
    calculateMonthlyCost(b, requestsPerMonth, avgInputTokens, avgOutputTokens, repeatedPrefixShare, batchableShare) ? a : b
  );
  
  const easyRequests = requestsPerMonth * ROUTING_EASY_SPLIT;
  const hardRequests = requestsPerMonth * (1 - ROUTING_EASY_SPLIT);
  
  const easyCost = calculateMonthlyCost(smallModel, easyRequests, avgInputTokens, avgOutputTokens, repeatedPrefixShare, batchableShare);
  const hardCost = calculateMonthlyCost(recommendedModel, hardRequests, avgInputTokens, avgOutputTokens, repeatedPrefixShare, batchableShare);
  const routedCost = easyCost + hardCost;
  
  const nonRoutedCost = calculateMonthlyCost(recommendedModel, requestsPerMonth, avgInputTokens, avgOutputTokens, repeatedPrefixShare, batchableShare);
  
  return Math.max(0, nonRoutedCost - routedCost);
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

export function calculateWorkloadCostBreakdown(workloadLines: WorkloadLine[]): CostBreakdown {
  const lineBreakdowns: LineCostBreakdown[] = [];
  let totalCurrentCost = 0;
  let totalOptimizedCost = 0;
  
  for (const line of workloadLines) {
    const currentModel = getModelById(line.modelId);
    if (!currentModel) continue;
    
    const result = calculateCostWithLevers(
      currentModel,
      line.requestsPerMonth,
      line.avgInputTokens,
      line.avgOutputTokens,
      line.repeatedPrefixShare,
      line.batchableShare,
      line.qualityRequirement,
      line.taskType
    );
    
    const topOptions = getTopModelOptions(
      line.taskType,
      line.qualityRequirement,
      line.requestsPerMonth,
      line.avgInputTokens,
      line.avgOutputTokens,
      line.repeatedPrefixShare,
      line.batchableShare,
      currentModel
    );
    
    lineBreakdowns.push({
      lineId: line.id,
      workloadLine: line,
      currentModel,
      currentCost: result.baseCost,
      recommendedModel: result.recommendedModel,
      recommendedCost: result.finalCost,
      savings: result.baseCost - result.finalCost,
      reason: generateReason(currentModel, result.recommendedModel, result.leverBreakdown),
      topOptions,
      leverBreakdown: result.leverBreakdown,
    });
    
    totalCurrentCost += result.baseCost;
    totalOptimizedCost += result.finalCost;
  }
  
  const leverContributions = calculateLeverContributions(lineBreakdowns);
  
  return {
    currentMonthlyCost: totalCurrentCost,
    optimizedMonthlyCost: totalOptimizedCost,
    annualSavings: (totalCurrentCost - totalOptimizedCost) * 12,
    lines: lineBreakdowns,
    leverContributions,
  };
}

function getTopModelOptions(
  taskType: TaskType,
  qualityRequirement: QualityRequirement,
  requestsPerMonth: number,
  avgInputTokens: number,
  avgOutputTokens: number,
  repeatedPrefixShare: number,
  batchableShare: number,
  currentModel: Model
): ModelOption[] {
  const allowedTiers = getAllowedTiers(qualityRequirement);
  const candidateModels = MODELS.filter(m => 
    allowedTiers.includes(m.tier) && 
    MODEL_TIERS_FOR_TASK[taskType]?.[m.tier]?.includes(m.id)
  );
  
  const options = candidateModels.map(model => {
    const cost = calculateMonthlyCost(model, requestsPerMonth, avgInputTokens, avgOutputTokens, repeatedPrefixShare, batchableShare);
    return {
      model,
      monthlyCost: cost,
      qualityTier: model.tier,
      tradeoff: generateTradeoff(model, currentModel, cost),
    };
  });
  
  return options
    .sort((a, b) => a.monthlyCost - b.monthlyCost)
    .slice(0, 3);
}

function generateReason(currentModel: Model, recommendedModel: Model, levers: LineLeverBreakdown): string {
  const parts: string[] = [];
  
  if (currentModel.id !== recommendedModel.id) {
    parts.push(`Switch from ${currentModel.name} to ${recommendedModel.name}`);
  }
  
  if (levers.cachingSavings > 0) {
    parts.push(`prompt caching saves $${levers.cachingSavings.toFixed(2)}/mo`);
  }
  if (levers.batchSavings > 0) {
    parts.push(`batch pricing saves $${levers.batchSavings.toFixed(2)}/mo`);
  }
  if (levers.routingSavings > 0) {
    parts.push(`routing ${(ROUTING_EASY_SPLIT * 100).toFixed(0)}% easy requests saves $${levers.routingSavings.toFixed(2)}/mo`);
  }
  if (levers.committedSavings > 0) {
    parts.push(`committed capacity saves $${levers.committedSavings.toFixed(2)}/mo`);
  }
  
  return parts.join('; ') || 'Already optimized';
}

function generateTradeoff(model: Model, currentModel: Model, cost: number): string {
  if (model.id === currentModel.id) return 'Current model';
  
  const savings = calculateMonthlyCost(currentModel, 1, 1, 1, 0, 0) - cost;
  if (savings > 0) {
    return `Save $${Math.abs(savings * 1000000).toFixed(2)}/M tokens vs ${currentModel.name}`;
  }
  return `${model.tier} tier, ${model.provider}`;
}

function calculateLeverContributions(lines: LineCostBreakdown[]): LeverContribution[] {
  const totals = {
    downgrade: 0,
    caching: 0,
    batch: 0,
    routing: 0,
    committed: 0,
  };
  
  for (const line of lines) {
    totals.downgrade += line.leverBreakdown.downgradeSavings;
    totals.caching += line.leverBreakdown.cachingSavings;
    totals.batch += line.leverBreakdown.batchSavings;
    totals.routing += line.leverBreakdown.routingSavings;
    totals.committed += line.leverBreakdown.committedSavings;
  }
  
  const totalSavings = Object.values(totals).reduce((a, b) => a + b, 0);
  
  const contributions: LeverContribution[] = [
    { lever: 'downgrade', savings: totals.downgrade, percentage: totalSavings > 0 ? (totals.downgrade / totalSavings) * 100 : 0 },
    { lever: 'caching', savings: totals.caching, percentage: totalSavings > 0 ? (totals.caching / totalSavings) * 100 : 0 },
    { lever: 'batch', savings: totals.batch, percentage: totalSavings > 0 ? (totals.batch / totalSavings) * 100 : 0 },
    { lever: 'routing', savings: totals.routing, percentage: totalSavings > 0 ? (totals.routing / totalSavings) * 100 : 0 },
    { lever: 'committed', savings: totals.committed, percentage: totalSavings > 0 ? (totals.committed / totalSavings) * 100 : 0 },
  ];
  
  return contributions.filter(l => l.savings > 0);
}

export function getModelById(id: string): Model | undefined {
  return MODELS.find(m => m.id === id);
}