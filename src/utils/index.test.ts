import { describe, it, expect, vi } from 'vitest';
import { formatCurrency, formatNumber, cn, getProviderColor, getTierColor, debounce } from './index';

describe('Utils', () => {
  describe('formatCurrency', () => {
    it('formats whole dollars', () => {
      expect(formatCurrency(1000)).toBe('$1,000');
      expect(formatCurrency(0)).toBe('$0');
      expect(formatCurrency(1234567)).toBe('$1,234,567');
    });

    it('handles large numbers', () => {
      expect(formatCurrency(1000000)).toBe('$1,000,000');
    });
  });

  describe('formatNumber', () => {
    it('formats with commas', () => {
      expect(formatNumber(1000)).toBe('1,000');
      expect(formatNumber(1000000)).toBe('1,000,000');
      expect(formatNumber(0)).toBe('0');
    });
  });

  describe('cn (classnames)', () => {
    it('merges classnames correctly', () => {
      expect(cn('base', 'added')).toBe('base added');
      expect(cn('base', false && 'hidden')).toBe('base');
      expect(cn('base', true && 'shown')).toBe('base shown');
    });

    it('handles tailwind conflicts', () => {
      expect(cn('p-2', 'p-4')).toBe('p-4');
      expect(cn('text-red-500', 'text-blue-500')).toBe('text-blue-500');
    });
  });

  describe('getProviderColor', () => {
    it('returns correct colors for known providers', () => {
      expect(getProviderColor('openai')).toBe('#00a67e');
      expect(getProviderColor('anthropic')).toBe('#d97757');
      expect(getProviderColor('google')).toBe('#4285f4');
      expect(getProviderColor('mistral')).toBe('#f5b800');
      expect(getProviderColor('deepseek')).toBe('#00b4d8');
      expect(getProviderColor('groq')).toBe('#f97316');
      expect(getProviderColor('together')).toBe('#8b5cf6');
    });

    it('returns default for unknown providers', () => {
      expect(getProviderColor('unknown')).toBe('#64748b');
    });
  });

  describe('getTierColor', () => {
    it('returns correct colors for tiers', () => {
      expect(getTierColor('frontier')).toBe('#22d3ee');
      expect(getTierColor('mid')).toBe('#f5b800');
      expect(getTierColor('small')).toBe('#22c55e');
    });

    it('returns default for unknown tiers', () => {
      expect(getTierColor('unknown')).toBe('#64748b');
    });
  });

  describe('debounce', () => {
    it('delays function execution', async () => {
      const fn = vi.fn();
      const debounced = debounce(fn, 100);
      
      debounced();
      debounced();
      debounced();
      
      expect(fn).not.toHaveBeenCalled();
      
      await new Promise(resolve => setTimeout(resolve, 150));
      
      expect(fn).toHaveBeenCalledTimes(1);
    });

    it('passes arguments correctly', async () => {
      const fn = vi.fn();
      const debounced = debounce(fn, 50);
      
      debounced('arg1', 'arg2');
      
      await new Promise(resolve => setTimeout(resolve, 100));
      
      expect(fn).toHaveBeenCalledWith('arg1', 'arg2');
    });
  });
});