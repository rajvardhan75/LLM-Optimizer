'use client';

import { useState, useCallback } from 'react';
import { Workload, WorkloadLine } from '@/types';
import { generateId } from '@/utils';

const STORAGE_KEY = 'llm-cost-optimizer-workload';

const defaultWorkload: Workload = {
  lines: [],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

function loadWorkloadFromStorage(): Workload {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed.lines && Array.isArray(parsed.lines)) {
        return {
          ...parsed,
          lines: parsed.lines.map((line: WorkloadLine) => ({
            ...line,
            id: line.id || generateId(),
          })),
        };
      }
    }
  } catch (error) {
    console.error('Failed to load workload from localStorage:', error);
  }
  return defaultWorkload;
}

export function useWorkload() {
  const [workload, setWorkload] = useState<Workload>(loadWorkloadFromStorage);
  const [isLoaded] = useState(true);

  const saveWorkload = useCallback((newWorkload: Workload) => {
    const updated = {
      ...newWorkload,
      updatedAt: new Date().toISOString(),
    };
    setWorkload(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error('Failed to save workload to localStorage:', error);
    }
  }, []);

  const addLine = useCallback(() => {
    const newLine: WorkloadLine = {
      id: generateId(),
      provider: 'openai',
      modelId: 'gpt-4o-mini',
      requestsPerMonth: 10000,
      avgInputTokens: 2000,
      avgOutputTokens: 500,
      taskType: 'chat',
      qualityRequirement: 'good_enough',
      repeatedPrefixShare: 0,
      batchableShare: 0,
    };
    saveWorkload({ ...workload, lines: [...workload.lines, newLine] });
  }, [workload, saveWorkload]);

  const updateLine = useCallback((id: string, updates: Partial<WorkloadLine>) => {
    saveWorkload({
      ...workload,
      lines: workload.lines.map(line => line.id === id ? { ...line, ...updates } : line),
    });
  }, [workload, saveWorkload]);

  const removeLine = useCallback((id: string) => {
    saveWorkload({
      ...workload,
      lines: workload.lines.filter(line => line.id !== id),
    });
  }, [workload, saveWorkload]);

  const replaceWorkload = useCallback((newWorkload: Workload) => {
    saveWorkload({
      ...newWorkload,
      lines: newWorkload.lines.map(line => ({
        ...line,
        id: line.id || generateId(),
        isInferred: line.isInferred ?? false,
      })),
    });
  }, [saveWorkload]);

  const clearWorkload = useCallback(() => {
    saveWorkload(defaultWorkload);
  }, [saveWorkload]);

  return {
    workload,
    isLoaded,
    addLine,
    updateLine,
    removeLine,
    replaceWorkload,
    clearWorkload,
  };
}