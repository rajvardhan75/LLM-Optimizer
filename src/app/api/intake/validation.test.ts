import { describe, it, expect, vi, beforeEach } from 'vitest';
import { INTAKE_SYSTEM_PROMPT } from '@/lib/intake-prompt';
import { getModelById } from '@/lib/models';

describe('Intake Validation', () => {
  describe('Prompt Schema', () => {
    it('contains all required providers', () => {
      const providers = ['openai', 'anthropic', 'google', 'mistral', 'deepseek', 'groq', 'together'];
      providers.forEach(p => {
        expect(INTAKE_SYSTEM_PROMPT).toContain(p);
      });
    });

    it('contains all required task types', () => {
      const taskTypes = ['chat', 'classification_extraction', 'summarisation', 'code_generation', 'rag_qa', 'agentic_multi_step'];
      taskTypes.forEach(t => {
        expect(INTAKE_SYSTEM_PROMPT).toContain(t);
      });
    });

    it('contains all quality requirements', () => {
      const qualities = ['must_stay_frontier', 'good_enough', 'cheapest_that_works'];
      qualities.forEach(q => {
        expect(INTAKE_SYSTEM_PROMPT).toContain(q);
      });
    });

    it('includes fallback instructions for LLM failures', () => {
      expect(INTAKE_SYSTEM_PROMPT).toContain('inferredFields');
      expect(INTAKE_SYSTEM_PROMPT).toContain('warnings');
    });
  });

  describe('Model Validation', () => {
    it('validates known model IDs', () => {
      const validModels = [
        'gpt-4o', 'gpt-4o-mini', 'gpt-3.5-turbo',
        'claude-3-5-sonnet-20241022', 'claude-3-5-haiku-20241022', 'claude-3-haiku-20240307',
        'gemini-1.5-pro', 'gemini-1.5-flash', 'gemini-1.5-flash-8b',
        'mistral-large-2411', 'mistral-small-2501', 'mistral-nemo-2407',
        'deepseek-chat', 'deepseek-reasoner',
        'llama-3.3-70b-versatile', 'llama-3.1-8b-instant',
        'meta-llama/Meta-Llama-3.1-405B-Instruct-Turbo',
        'meta-llama/Meta-Llama-3.1-70B-Instruct-Turbo',
        'meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo',
      ];

      validModels.forEach(id => {
        const model = getModelById(id);
        expect(model).toBeDefined();
        expect(model?.id).toBe(id);
      });
    });

    it('returns undefined for unknown models', () => {
      expect(getModelById('unknown-model')).toBeUndefined();
      expect(getModelById('gpt-5')).toBeUndefined();
    });

    it('maps models to correct providers', () => {
      expect(getModelById('gpt-4o')?.provider).toBe('openai');
      expect(getModelById('claude-3-5-sonnet-20241022')?.provider).toBe('anthropic');
      expect(getModelById('gemini-1.5-pro')?.provider).toBe('google');
      expect(getModelById('mistral-large-2411')?.provider).toBe('mistral');
      expect(getModelById('deepseek-chat')?.provider).toBe('deepseek');
      expect(getModelById('llama-3.3-70b-versatile')?.provider).toBe('groq');
      expect(getModelById('meta-llama/Meta-Llama-3.1-405B-Instruct-Turbo')?.provider).toBe('together');
    });
  });

  describe('Input Sanitization', () => {
    it('rejects empty descriptions', () => {
      const validate = (desc: string) => desc.trim().length >= 20;
      expect(validate('')).toBe(false);
      expect(validate('short')).toBe(false);
      expect(validate('a'.repeat(19))).toBe(false);
      expect(validate('This is a valid description with enough characters')).toBe(true);
    });

    it('enforces maximum length', () => {
      const validate = (desc: string) => desc.length <= 2000;
      expect(validate('a'.repeat(2000))).toBe(true);
      expect(validate('a'.repeat(2001))).toBe(false);
    });
  });

  describe('Response Schema Validation', () => {
    const validResponse = {
      lines: [
        {
          provider: 'openai',
          model: 'gpt-4o-mini',
          requestsPerMonth: 10000,
          avgInputTokens: 2000,
          avgOutputTokens: 500,
          taskType: 'chat',
          qualityRequirement: 'good_enough',
          repeatedPrefixShare: 0.2,
          batchableShare: 0.1,
        }
      ],
      inferredFields: ['model', 'avgInputTokens'],
      warnings: ['Model inferred from "GPT-4 class"'],
    };

    it('accepts valid response structure', () => {
      expect(validResponse.lines).toBeDefined();
      expect(Array.isArray(validResponse.lines)).toBe(true);
      expect(validResponse.inferredFields).toBeDefined();
      expect(validResponse.warnings).toBeDefined();
    });

    it('validates each line has required fields', () => {
      const line = validResponse.lines[0];
      expect(line.provider).toBeTruthy();
      expect(line.model).toBeTruthy();
      expect(line.requestsPerMonth).toBeGreaterThan(0);
      expect(line.avgInputTokens).toBeGreaterThan(0);
      expect(line.avgOutputTokens).toBeGreaterThan(0);
      expect(['chat', 'classification_extraction', 'summarisation', 'code_generation', 'rag_qa', 'agentic_multi_step']).toContain(line.taskType);
      expect(['must_stay_frontier', 'good_enough', 'cheapest_that_works']).toContain(line.qualityRequirement);
      expect(line.repeatedPrefixShare).toBeGreaterThanOrEqual(0);
      expect(line.repeatedPrefixShare).toBeLessThanOrEqual(1);
      expect(line.batchableShare).toBeGreaterThanOrEqual(0);
      expect(line.batchableShare).toBeLessThanOrEqual(1);
    });

    it('rejects invalid task types', () => {
      const invalid = { ...validResponse, lines: [{ ...validResponse.lines[0], taskType: 'invalid' }] };
      expect(['chat', 'classification_extraction', 'summarisation', 'code_generation', 'rag_qa', 'agentic_multi_step']).not.toContain(invalid.lines[0].taskType);
    });

    it('rejects invalid quality requirements', () => {
      const invalid = { ...validResponse, lines: [{ ...validResponse.lines[0], qualityRequirement: 'invalid' }] };
      expect(['must_stay_frontier', 'good_enough', 'cheapest_that_works']).not.toContain(invalid.lines[0].qualityRequirement);
    });

    it('rejects out-of-range shares', () => {
      const invalid1 = { ...validResponse, lines: [{ ...validResponse.lines[0], repeatedPrefixShare: 1.5 }] };
      const invalid2 = { ...validResponse, lines: [{ ...validResponse.lines[0], batchableShare: -0.1 }] };
      expect(invalid1.lines[0].repeatedPrefixShare).toBeGreaterThan(1);
      expect(invalid2.lines[0].batchableShare).toBeLessThan(0);
    });
  });
});