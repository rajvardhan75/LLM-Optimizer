import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatCurrencyPrecise(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat('en-US').format(num);
}

export function generateId(): string {
  return crypto.randomUUID();
}

export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}

export function getProviderColor(provider: string): string {
  const colors: Record<string, string> = {
    openai: '#00a67e',
    anthropic: '#d97757',
    google: '#4285f4',
    mistral: '#f5b800',
    deepseek: '#00b4d8',
    groq: '#f97316',
    together: '#8b5cf6',
  };
  return colors[provider] || '#64748b';
}

export function getTierColor(tier: string): string {
  const colors: Record<string, string> = {
    frontier: '#22d3ee',
    mid: '#f5b800',
    small: '#22c55e',
  };
  return colors[tier] || '#64748b';
}