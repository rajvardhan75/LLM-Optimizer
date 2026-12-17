'use client';

import { useState } from 'react';
import { useWorkload } from '@/hooks/useWorkload';
import { calculateWorkloadCostBreakdown } from '@/lib/cost-engine';
import { Workload, IntakeResponse } from '@/types';
import { WorkloadForm } from '@/components/WorkloadForm';
import { IntakeForm } from '@/components/IntakeForm';
import { ResultsPage } from '@/components/ResultsPage';
import { cn } from '@/utils';
import { Sparkles, Loader2, ArrowRight, CheckCircle } from 'lucide-react';

export default function HomePage() {
  const { workload, isLoaded, addLine, updateLine, removeLine, replaceWorkload, clearWorkload } = useWorkload();
  const [mode, setMode] = useState<'intake' | 'form'>('intake');
  const [results, setResults] = useState<ReturnType<typeof calculateWorkloadCostBreakdown> | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [intakeError, setIntakeError] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [inferredLineIds, setInferredLineIds] = useState<Set<string>>(new Set());

  const handleAnalyze = async () => {
    if (workload.lines.length === 0) return;
    
    setIsAnalyzing(true);
    setIntakeError('');
    
    try {
      const breakdown = calculateWorkloadCostBreakdown(workload.lines);
      setResults(breakdown);
      setShowResults(true);
      setMode('form');
    } catch (error) {
      setIntakeError(error instanceof Error ? error.message : 'Analysis failed');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleIntakeSuccess = (response: IntakeResponse) => {
    replaceWorkload(response.workload);
    setInferredLineIds(new Set(response.workload.lines.map(l => l.id)));
    setMode('form');
    handleAnalyze();
  };

  const handleIntakeError = (message: string) => {
    setIntakeError(message);
    setMode('form');
  };

  const handleSaveReport = async () => {
    if (!results) return;
    
    try {
      const response = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          workload: { lines: workload.lines, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() } 
        }),
      });
      
      if (response.ok) {
        const { reportId } = await response.json();
        window.location.href = `/report/${reportId}`;
      }
    } catch (error) {
      console.error('Save failed:', error);
    }
  };

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-cyan-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-600 to-blue-600 flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900">Meterline Cost Optimizer</h1>
                <p className="text-sm text-slate-500">Cut your LLM bill in 60 seconds</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setMode('intake')}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                  mode === 'intake' ? 'bg-cyan-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                )}
              >
                <Sparkles className="w-4 h-4 inline mr-1" /> AI Intake
              </button>
              <button 
                onClick={() => setMode('form')}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                  mode === 'form' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
                )}
              >
                Manual Form
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {intakeError && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
                <div className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5">⚠</div>
                <p className="text-sm text-red-700">{intakeError}</p>
              </div>
            )}

            {mode === 'intake' ? (
              <IntakeForm 
                onSuccess={handleIntakeSuccess} 
                onError={handleIntakeError}
                isLoading={isAnalyzing}
              />
            ) : (
              <WorkloadForm
                workload={workload.lines}
                onUpdateLine={updateLine}
                onRemoveLine={removeLine}
                onAddLine={addLine}
                onAnalyze={handleAnalyze}
                isAnalyzing={isAnalyzing}
                inferredLineIds={inferredLineIds}
              />
            )}

            {showResults && results && (
              <ResultsPage
                breakdown={results}
                onSaveReport={handleSaveReport}
              />
            )}

            {!showResults && workload.lines.length === 0 && mode === 'form' && (
              <div className="text-center py-12 border-2 border-dashed border-slate-300 rounded-xl">
                <Sparkles className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-slate-900 mb-2">Ready to Analyze?</h3>
                <p className="text-slate-600 mb-6">Add workload lines above or use AI Intake to get started.</p>
                <button
                  onClick={() => setMode('intake')}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-cyan-600 text-white rounded-lg font-medium hover:bg-cyan-700 transition-colors"
                >
                  <Sparkles className="w-5 h-5" />
                  Try AI Intake
                </button>
              </div>
            )}
          </div>

          <aside className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              <div className="bg-white rounded-xl border border-slate-200 p-6">
                <h3 className="font-semibold text-slate-900 mb-4">How It Works</h3>
                <div className="space-y-4 text-sm text-slate-600">
                  <div className="flex gap-3">
                    <div className="w-6 h-6 rounded-full bg-cyan-100 text-cyan-600 flex items-center justify-center text-xs font-bold flex-shrink-0">1</div>
                    <p>Describe your workload in plain English or fill the form</p>
                  </div>
                  <div className="flex gap-3">
                    <div className="w-6 h-6 rounded-full bg-cyan-100 text-cyan-600 flex items-center justify-center text-xs font-bold flex-shrink-0">2</div>
                    <p>We calculate costs across 20+ models from 7 providers</p>
                  </div>
                  <div className="flex gap-3">
                    <div className="w-6 h-6 rounded-full bg-cyan-100 text-cyan-600 flex items-center justify-center text-xs font-bold flex-shrink-0">3</div>
                    <p>Applied levers: downgrade, caching, batch, routing, committed</p>
                  </div>
                  <div className="flex gap-3">
                    <div className="w-6 h-6 rounded-full bg-cyan-100 text-cyan-600 flex items-center justify-center text-xs font-bold flex-shrink-0">4</div>
                    <p>Get shareable report with exact savings breakdown</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-6">
                <h3 className="font-semibold text-slate-900 mb-4">Supported Providers</h3>
                <div className="space-y-2 text-sm">
                  {[
                    { name: 'OpenAI', models: 'GPT-4o, 4o-mini, 3.5-Turbo' },
                    { name: 'Anthropic', models: 'Claude 3.5 Sonnet, Haiku, 3 Haiku' },
                    { name: 'Google', models: 'Gemini 1.5 Pro, Flash, Flash-8B' },
                    { name: 'Mistral', models: 'Large 2, Small 3, NeMo' },
                    { name: 'DeepSeek', models: 'V3, R1' },
                    { name: 'Groq', models: 'Llama 3.3 70B, 3.1 8B' },
                    { name: 'Together AI', models: 'Llama 3.1 405B, 70B, 8B' },
                  ].map(p => (
                    <div key={p.name} className="flex justify-between">
                      <span className="font-medium text-slate-900">{p.name}</span>
                      <span className="text-slate-500">{p.models}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-gradient-to-br from-cyan-600 to-blue-600 rounded-xl p-6 text-white">
                <h3 className="font-semibold mb-2">Built for Meterline</h3>
                <p className="text-cyan-100 text-sm mb-4">
                  Meterline sells committed-use API capacity at 20% off list price. 
                  Teams with high savings are our ideal customers.
                </p>
                <button className="px-4 py-2 bg-white text-cyan-600 rounded-lg font-medium text-sm hover:bg-cyan-50 transition-colors">
                  Learn More
                </button>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 py-8 text-center text-sm text-slate-500">
          <p>Meterline Cost Optimizer — Free tool for LLM cost optimization</p>
          <p className="mt-1">Pricing from public provider pages. Not affiliated with any provider.</p>
        </div>
      </footer>
    </div>
  );
}