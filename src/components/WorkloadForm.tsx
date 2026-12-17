'use client';

import { useState } from 'react';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { WorkloadLine, TASK_TYPES, QUALITY_REQUIREMENTS, PROVIDERS, Model, Provider, TaskType, QualityRequirement } from '@/types';
import { getModelById, getModelsByProvider, MODELS } from '@/lib/models';
import { cn, getProviderColor } from '@/utils';
import { Plus, Trash2, Sparkles, Loader2 } from 'lucide-react';

const lineSchema = z.object({
  provider: z.string().min(1, 'Provider required'),
  modelId: z.string().min(1, 'Model required'),
  requestsPerMonth: z.number().min(1, 'At least 1 request'),
  avgInputTokens: z.number().min(1, 'At least 1 token'),
  avgOutputTokens: z.number().min(1, 'At least 1 token'),
  taskType: z.string().min(1, 'Task type required'),
  qualityRequirement: z.string().min(1, 'Quality required'),
  repeatedPrefixShare: z.number().min(0).max(1),
  batchableShare: z.number().min(0).max(1),
});

const workloadSchema = z.object({
  lines: z.array(lineSchema).min(1, 'Add at least one workload line'),
});

type WorkloadFormData = z.infer<typeof workloadSchema>;

interface WorkloadFormProps {
  workload: WorkloadLine[];
  onUpdateLine: (id: string, updates: Partial<WorkloadLine>) => void;
  onRemoveLine: (id: string) => void;
  onAddLine: () => void;
  onAnalyze: () => void;
  isAnalyzing: boolean;
  inferredLineIds: Set<string>;
}

export function WorkloadForm({ 
  workload, 
  onUpdateLine, 
  onRemoveLine, 
  onAddLine, 
  onAnalyze, 
  isAnalyzing,
  inferredLineIds,
}: WorkloadFormProps) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  
  const { control, register, handleSubmit, watch, setValue, formState: { errors } } = useForm<WorkloadFormData>({
    resolver: zodResolver(workloadSchema),
    defaultValues: { lines: workload },
    mode: 'onChange',
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'lines' });

  const toggleExpanded = (id: string) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleProviderChange = (index: number, provider: Provider) => {
    const models = getModelsByProvider(provider);
    if (models.length > 0) {
      setValue(`lines.${index}.modelId` as const, models[0].id, { shouldValidate: true });
    }
    onUpdateLine(fields[index]?.id || '', { provider });
  };

  const handleModelChange = (index: number, modelId: string) => {
    const model = getModelById(modelId);
    if (model) {
      onUpdateLine(fields[index]?.id || '', { provider: model.provider });
    }
  };

  return (
    <form onSubmit={handleSubmit(onAnalyze)} className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-slate-900">Workload Lines</h2>
        <button
          type="button"
          onClick={onAddLine}
          className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-700 transition-colors text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          Add Line
        </button>
      </div>

      {fields.map((field, index) => {
        const line = workload[index];
        const isInferred = inferredLineIds.has(line?.id || '');
        const models = getModelsByProvider(line?.provider || 'openai');
        const currentModel = getModelById(line?.modelId || '');
        const lineErrors = errors.lines?.[index];

        return (
          <div
            key={field.id}
            className={cn(
              'border rounded-xl p-4 transition-all',
              isInferred ? 'border-cyan-200 bg-cyan-50' : 'border-slate-200 bg-white',
              expandedIds.has(field.id) ? 'shadow-lg' : ''
            )}
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex items-center gap-3 flex-1">
                <button
                  type="button"
                  onClick={() => toggleExpanded(field.id)}
                  className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
                  aria-label={expandedIds.has(field.id) ? 'Collapse' : 'Expand'}
                >
                  <Sparkles className={cn('w-5 h-5', isInferred ? 'text-cyan-600' : 'text-slate-400')} />
                </button>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-900">Line {index + 1}</span>
                    {isInferred && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium text-cyan-700 bg-cyan-100 rounded-full">
                        <Sparkles className="w-3 h-3" />
                        Inferred
                      </span>
                    )}
                  </div>
                  {lineErrors?.message && (
                    <p className="text-sm text-red-600 mt-1">{lineErrors.message}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onRemoveLine(line?.id || '');
                    remove(index);
                  }}
                  className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-red-600 transition-colors"
                  aria-label="Remove line"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>

            {expandedIds.has(field.id) && (
              <div className="space-y-4" style={{ animation: 'slideDown 0.2s ease-out' }}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Provider</label>
                    <select
                      {...register(`lines.${index}.provider`)}
                      value={line?.provider || ''}
                      onChange={(e) => handleProviderChange(index, e.target.value as Provider)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-transparent text-sm"
                    >
                      {PROVIDERS.map(p => (
                        <option key={p.value} value={p.value}>{p.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Model</label>
                    <select
                      {...register(`lines.${index}.modelId`)}
                      value={line?.modelId || ''}
                      onChange={(e) => handleModelChange(index, e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-transparent text-sm"
                    >
                      {models.map(m => (
                        <option key={m.id} value={m.id} style={{ borderLeft: `4px solid ${getProviderColor(m.provider)}` }}>
                          {m.name} ({m.tier})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Requests / Month</label>
                    <input
                      type="number"
                      {...register(`lines.${index}.requestsPerMonth`, { valueAsNumber: true })}
                      value={line?.requestsPerMonth || 0}
                      onChange={(e) => onUpdateLine(line?.id || '', { requestsPerMonth: parseInt(e.target.value) || 0 })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-transparent text-sm"
                      min="1"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Avg Input Tokens</label>
                    <input
                      type="number"
                      {...register(`lines.${index}.avgInputTokens`, { valueAsNumber: true })}
                      value={line?.avgInputTokens || 0}
                      onChange={(e) => onUpdateLine(line?.id || '', { avgInputTokens: parseInt(e.target.value) || 0 })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-transparent text-sm"
                      min="1"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Avg Output Tokens</label>
                    <input
                      type="number"
                      {...register(`lines.${index}.avgOutputTokens`, { valueAsNumber: true })}
                      value={line?.avgOutputTokens || 0}
                      onChange={(e) => onUpdateLine(line?.id || '', { avgOutputTokens: parseInt(e.target.value) || 0 })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-transparent text-sm"
                      min="1"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Task Type</label>
                    <select
                      {...register(`lines.${index}.taskType`)}
                      value={line?.taskType || ''}
                      onChange={(e) => onUpdateLine(line?.id || '', { taskType: e.target.value as TaskType })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-transparent text-sm"
                    >
                      {TASK_TYPES.map(t => (
                        <option key={t.value} value={t.value}>{t.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Quality Requirement</label>
                    <select
                      {...register(`lines.${index}.qualityRequirement`)}
                      value={line?.qualityRequirement || ''}
                      onChange={(e) => onUpdateLine(line?.id || '', { qualityRequirement: e.target.value as QualityRequirement })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-transparent text-sm"
                    >
                      {QUALITY_REQUIREMENTS.map(q => (
                        <option key={q.value} value={q.value}>{q.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Repeated Prefix Share <span className="text-slate-500 font-normal">(for caching)</span>
                    </label>
                    <input
                      type="range"
                      {...register(`lines.${index}.repeatedPrefixShare`, { valueAsNumber: true })}
                      value={line?.repeatedPrefixShare || 0}
                      onChange={(e) => onUpdateLine(line?.id || '', { repeatedPrefixShare: parseFloat(e.target.value) })}
                      min="0"
                      max="1"
                      step="0.05"
                      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-cyan-600"
                    />
                    <div className="flex justify-between text-xs text-slate-500 mt-1">
                      <span>0%</span>
                      <span>{Math.round((line?.repeatedPrefixShare || 0) * 100)}%</span>
                      <span>100%</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Batchable Share <span className="text-slate-500 font-normal">(can wait 24h)</span>
                    </label>
                    <input
                      type="range"
                      {...register(`lines.${index}.batchableShare`, { valueAsNumber: true })}
                      value={line?.batchableShare || 0}
                      onChange={(e) => onUpdateLine(line?.id || '', { batchableShare: parseFloat(e.target.value) })}
                      min="0"
                      max="1"
                      step="0.05"
                      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-cyan-600"
                    />
                    <div className="flex justify-between text-xs text-slate-500 mt-1">
                      <span>0%</span>
                      <span>{Math.round((line?.batchableShare || 0) * 100)}%</span>
                      <span>100%</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}

      {workload.length === 0 && (
        <div className="text-center py-12 border-2 border-dashed border-slate-300 rounded-xl">
          <p className="text-slate-500 mb-4">No workload lines yet</p>
          <button
            type="button"
            onClick={onAddLine}
            className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-700 transition-colors text-sm font-medium"
          >
            <Plus className="w-4 h-4" />
            Add First Line
          </button>
        </div>
      )}

      <div className="flex justify-end pt-4 border-t border-slate-200">
        <button
          type="submit"
          disabled={isAnalyzing || workload.length === 0}
          className="inline-flex items-center gap-2 px-8 py-3 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-lg font-semibold"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Analyzing...
            </>
          ) : (
            'Analyze Costs →'
          )}
        </button>
      </div>
    </form>
  );
}