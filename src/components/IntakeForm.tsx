'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Workload, IntakeResponse } from '@/types';
import { cn } from '@/utils';
import { Loader2, Zap, AlertTriangle, CheckCircle } from 'lucide-react';

const intakeSchema = z.object({
  description: z.string().min(20, 'Please describe your workload in more detail (at least 20 characters)').max(2000),
});

type IntakeFormData = z.infer<typeof intakeSchema>;

interface IntakeFormProps {
  onSuccess: (response: IntakeResponse) => void;
  onError: (message: string) => void;
  isLoading: boolean;
}

export function IntakeForm({ onSuccess, onError, isLoading }: IntakeFormProps) {
  const [description, setDescription] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const [previewData, setPreviewData] = useState<IntakeResponse | null>(null);
  const [step, setStep] = useState<'input' | 'review' | 'confirm'>('input');

  const { register, handleSubmit, formState: { errors }, reset } = useForm<IntakeFormData>({
    resolver: zodResolver(intakeSchema),
    mode: 'onChange',
  });

  const examples = [
    "We run a support bot on GPT-4o, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.",
    "Our code assistant uses Claude 3.5 Sonnet for 15k requests/month, 3k input tokens, 1k output tokens. We need frontier quality.",
    "We summarize legal documents with Gemini 1.5 Pro, 5k docs/month, 10k input tokens each. Good enough quality is fine.",
    "Classification pipeline on GPT-3.5 Turbo: 500k requests/month, short prompts, 50 output tokens. Cheapest that works.",
  ];

  const handleAnalyze = async (data: IntakeFormData) => {
    setStep('review');
    try {
      const response = await fetch('/api/intake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: data.description }),
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        if (result.fallback) {
          onError(result.message || 'AI intake unavailable. Please use the manual form.');
          return;
        }
        throw new Error(result.error || 'Failed to analyze');
      }
      
      setPreviewData(result);
      setShowPreview(true);
    } catch (error) {
      onError(error instanceof Error ? error.message : 'Failed to analyze. Please try again.');
      setStep('input');
    }
  };

  const handleConfirm = () => {
    if (previewData) {
      onSuccess(previewData);
    }
  };

  const handleEdit = () => {
    setStep('input');
    setShowPreview(false);
  };

  if (step === 'review' && previewData) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center gap-2 text-cyan-600">
          <CheckCircle className="w-5 h-5" />
          <h3 className="text-lg font-semibold">Workload Extracted</h3>
        </div>
        
        {previewData.warnings.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-amber-800">Review these notes:</p>
                <ul className="list-disc list-inside text-sm text-amber-700 mt-1 space-y-1">
                  {previewData.warnings.map((w, i) => <li key={i}>{w}</li>)}
                </ul>
              </div>
            </div>
          </div>
        )}

        {previewData.inferredFields.length > 0 && (
          <div className="bg-cyan-50 border border-cyan-200 rounded-lg p-4">
            <p className="font-medium text-cyan-800 mb-2">Inferred fields (please verify):</p>
            <div className="flex flex-wrap gap-2">
              {previewData.inferredFields.map((f, i) => (
                <span key={i} className="px-2 py-1 text-xs bg-cyan-100 text-cyan-700 rounded">{f}</span>
              ))}
            </div>
          </div>
        )}

        <div className="bg-slate-50 rounded-lg p-4 max-h-96 overflow-auto">
          <pre className="text-sm text-slate-700 font-mono whitespace-pre-wrap">
{JSON.stringify(previewData.workload, null, 2)}
          </pre>
        </div>

        <div className="flex gap-4">
          <button
            onClick={handleEdit}
            className="flex-1 px-4 py-3 border border-slate-300 rounded-lg text-slate-700 font-medium hover:bg-slate-50 transition-colors"
          >
            Edit Description
          </button>
          <button
            onClick={handleConfirm}
            className="flex-1 px-4 py-3 bg-cyan-600 text-white rounded-lg font-medium hover:bg-cyan-700 transition-colors"
          >
            Confirm & Analyze Costs
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-slate-600">
        <Zap className="w-5 h-5 text-cyan-600" />
        <h3 className="text-lg font-semibold">Describe in Plain English</h3>
      </div>
      
      <p className="text-slate-600">
        Skip the form. Tell us what you&apos;re running in your own words.
      </p>

      <form onSubmit={handleSubmit(handleAnalyze)} className="space-y-4">
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-slate-700 mb-2">
            Workload Description
          </label>
          <textarea
            id="description"
            {...register('description')}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={5}
            placeholder={examples[0]}
            className={cn(
              'w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent text-sm resize-none transition-colors',
              errors.description ? 'border-red-300' : 'border-slate-300'
            )}
            maxLength={2000}
          />
          {errors.description && (
            <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
          )}
          <p className="mt-1 text-xs text-slate-500 text-right">
            {description.length}/2000 characters
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {examples.map((ex, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                setDescription(ex);
                reset({ description: ex });
              }}
              className="text-left p-3 border border-slate-200 rounded-lg hover:border-cyan-300 hover:bg-cyan-50 transition-colors text-sm text-slate-600"
            >
              {ex}
            </button>
          ))}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3 bg-cyan-600 text-white rounded-lg font-medium hover:bg-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Analyzing...
            </>
          ) : (
            'Extract Workload →'
          )}
        </button>
      </form>

      <p className="text-xs text-slate-500 text-center">
        Powered by GPT-4o-mini. Your description is not stored.
      </p>
    </div>
  );
}