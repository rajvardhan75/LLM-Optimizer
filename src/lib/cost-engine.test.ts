import { describe, it, expect } from 'vitest';
import { 
  calculateMonthlyCost, 
  calculateCostWithLevers, 
  calculateWorkloadCostBreakdown 
} from './cost-engine';
import { WorkloadLine, Model } from '@/types';

const mockModel: Model = {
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
};

const mockSmallModel: Model = {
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
};

describe('Cost Engine', () => {
  describe('calculateMonthlyCost', () => {
    it('calculates basic cost without caching or batch', () => {
      const cost = calculateMonthlyCost(
        mockModel,
        10000,
        2000,
        500,
        0,
        0
      );
      const expected = (20000000 / 1_000_000) * 2.50 + (5000000 / 1_000_000) * 10.00;
      expect(cost).toBeCloseTo(expected, 2);
    });

    it('applies prompt caching savings', () => {
      const costWithoutCache = calculateMonthlyCost(mockModel, 10000, 2000, 500, 0, 0);
      const costWithCache = calculateMonthlyCost(mockModel, 10000, 2000, 500, 0.5, 0);
      
      expect(costWithCache).toBeLessThan(costWithoutCache);
    });

    it('applies batch pricing savings', () => {
      const costWithoutBatch = calculateMonthlyCost(mockModel, 10000, 2000, 500, 0, 0);
      const costWithBatch = calculateMonthlyCost(mockModel, 10000, 2000, 500, 0, 0.5);
      
      expect(costWithBatch).toBeLessThan(costWithoutBatch);
    });

    it('combines caching and batch without double counting', () => {
      const baseCost = calculateMonthlyCost(mockModel, 10000, 2000, 500, 0, 0);
      const cacheOnly = calculateMonthlyCost(mockModel, 10000, 2000, 500, 0.5, 0);
      const batchOnly = calculateMonthlyCost(mockModel, 10000, 2000, 500, 0, 0.5);
      const both = calculateMonthlyCost(mockModel, 10000, 2000, 500, 0.5, 0.5);
      
      const cacheSavings = baseCost - cacheOnly;
      const batchSavings = baseCost - batchOnly;
      const combinedSavings = baseCost - both;
      
      expect(combinedSavings).toBeLessThanOrEqual(cacheSavings + batchSavings + 0.01);
    });

    it('handles models without caching support', () => {
      const noCacheModel = { ...mockModel, supportsCaching: false, cacheWritePricePer1M: undefined, cacheReadPricePer1M: undefined };
      const cost = calculateMonthlyCost(noCacheModel, 10000, 2000, 500, 0.5, 0);
      const noCacheCost = calculateMonthlyCost(noCacheModel, 10000, 2000, 500, 0, 0);
      
      expect(cost).toBe(noCacheCost);
    });

    it('handles models without batch support', () => {
      const noBatchModel = { ...mockModel, supportsBatch: false, batchInputPricePer1M: undefined, batchOutputPricePer1M: undefined };
      const cost = calculateMonthlyCost(noBatchModel, 10000, 2000, 500, 0, 0.5);
      const noBatchCost = calculateMonthlyCost(noBatchModel, 10000, 2000, 500, 0, 0);
      
      expect(cost).toBe(noBatchCost);
    });
  });

  describe('calculateCostWithLevers', () => {
    it('applies levers in correct order: downgrade -> caching -> batch -> routing -> committed', () => {
      const workloadLine: WorkloadLine = {
        id: 'test-1',
        provider: 'openai',
        modelId: 'gpt-4o',
        requestsPerMonth: 10000,
        avgInputTokens: 2000,
        avgOutputTokens: 500,
        taskType: 'chat',
        qualityRequirement: 'good_enough',
        repeatedPrefixShare: 0.3,
        batchableShare: 0.2,
      };

      const result = calculateCostWithLevers(
        mockModel,
        workloadLine.requestsPerMonth,
        workloadLine.avgInputTokens,
        workloadLine.avgOutputTokens,
        workloadLine.repeatedPrefixShare,
        workloadLine.batchableShare,
        workloadLine.qualityRequirement,
        workloadLine.taskType
      );

      expect(result.downgradeSavings).toBeGreaterThanOrEqual(0);
      expect(result.cachingSavings).toBeGreaterThanOrEqual(0);
      expect(result.batchSavings).toBeGreaterThanOrEqual(0);
      expect(result.routingSavings).toBeGreaterThanOrEqual(0);
      expect(result.committedSavings).toBeGreaterThanOrEqual(0);
      expect(result.finalCost).toBeLessThan(result.baseCost);
    });

    it('does not double-count lever savings', () => {
      const workloadLine: WorkloadLine = {
        id: 'test-2',
        provider: 'openai',
        modelId: 'gpt-4o',
        requestsPerMonth: 50000,
        avgInputTokens: 3000,
        avgOutputTokens: 1000,
        taskType: 'chat',
        qualityRequirement: 'cheapest_that_works',
        repeatedPrefixShare: 0.4,
        batchableShare: 0.3,
      };

      const result = calculateCostWithLevers(
        mockModel,
        workloadLine.requestsPerMonth,
        workloadLine.avgInputTokens,
        workloadLine.avgOutputTokens,
        workloadLine.repeatedPrefixShare,
        workloadLine.batchableShare,
        workloadLine.qualityRequirement,
        workloadLine.taskType
      );

      const totalLeverSavings = 
        result.downgradeSavings + 
        result.cachingSavings + 
        result.batchSavings + 
        result.routingSavings + 
        result.committedSavings;

      expect(result.baseCost - result.finalCost).toBeCloseTo(totalLeverSavings, 1);
    });

    it('respects quality requirement tiers', () => {
      const frontierOnly = calculateCostWithLevers(
        mockModel, 10000, 2000, 500, 0, 0, 'must_stay_frontier', 'chat'
      );
      const goodEnough = calculateCostWithLevers(
        mockModel, 10000, 2000, 500, 0, 0, 'good_enough', 'chat'
      );
      const cheapest = calculateCostWithLevers(
        mockModel, 10000, 2000, 500, 0, 0, 'cheapest_that_works', 'chat'
      );

      expect(frontierOnly.finalCost).toBeGreaterThanOrEqual(goodEnough.finalCost);
      expect(goodEnough.finalCost).toBeGreaterThanOrEqual(cheapest.finalCost);
    });
  });

  describe('calculateWorkloadCostBreakdown', () => {
    it('aggregates multiple workload lines correctly', () => {
      const lines: WorkloadLine[] = [
        {
          id: 'line-1',
          provider: 'openai',
          modelId: 'gpt-4o',
          requestsPerMonth: 10000,
          avgInputTokens: 2000,
          avgOutputTokens: 500,
          taskType: 'chat',
          qualityRequirement: 'good_enough',
          repeatedPrefixShare: 0.2,
          batchableShare: 0.1,
        },
        {
          id: 'line-2',
          provider: 'anthropic',
          modelId: 'claude-3-5-sonnet-20241022',
          requestsPerMonth: 5000,
          avgInputTokens: 3000,
          avgOutputTokens: 800,
          taskType: 'code_generation',
          qualityRequirement: 'must_stay_frontier',
          repeatedPrefixShare: 0.1,
          batchableShare: 0,
        },
      ];

      const breakdown = calculateWorkloadCostBreakdown(lines);

      expect(breakdown.lines).toHaveLength(2);
      expect(breakdown.currentMonthlyCost).toBeGreaterThan(0);
      expect(breakdown.optimizedMonthlyCost).toBeLessThanOrEqual(breakdown.currentMonthlyCost);
      expect(breakdown.annualSavings).toBe((breakdown.currentMonthlyCost - breakdown.optimizedMonthlyCost) * 12);
    });

    it('calculates lever contributions across all lines', () => {
      const lines: WorkloadLine[] = [
        {
          id: 'line-1',
          provider: 'openai',
          modelId: 'gpt-4o',
          requestsPerMonth: 100000,
          avgInputTokens: 5000,
          avgOutputTokens: 1000,
          taskType: 'chat',
          qualityRequirement: 'cheapest_that_works',
          repeatedPrefixShare: 0.5,
          batchableShare: 0.3,
        },
      ];

      const breakdown = calculateWorkloadCostBreakdown(lines);

      expect(breakdown.leverContributions.length).toBeGreaterThan(0);
      const totalPercentage = breakdown.leverContributions.reduce((sum, l) => sum + l.percentage, 0);
      expect(totalPercentage).toBeCloseTo(100, 0);
    });

    it('handles already optimized workloads', () => {
      const lines: WorkloadLine[] = [
        {
          id: 'line-1',
          provider: 'groq',
          modelId: 'llama-3.1-8b-instant',
          requestsPerMonth: 1000,
          avgInputTokens: 500,
          avgOutputTokens: 100,
          taskType: 'classification_extraction',
          qualityRequirement: 'cheapest_that_works',
          repeatedPrefixShare: 0,
          batchableShare: 0,
        },
      ];

      const breakdown = calculateWorkloadCostBreakdown(lines);

      expect(breakdown.currentMonthlyCost).toBeCloseTo(breakdown.optimizedMonthlyCost, 1);
      expect(breakdown.annualSavings).toBeLessThan(50);
    });
  });
});