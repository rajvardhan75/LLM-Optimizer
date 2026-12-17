'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import Link from 'next/link';
import { CostBreakdown, LineCostBreakdown, LeverContribution } from '@/types';
import { cn, formatCurrency, formatNumber, getProviderColor, getTierColor } from '@/utils';
import { 
  TrendingDown, DollarSign, Zap, Database, Share2, 
  Mail, Building2, Briefcase, ExternalLink, CheckCircle, Loader2 
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend 
} from 'recharts';

interface ResultsPageProps {
  breakdown: CostBreakdown;
  reportId?: string;
  isPublic?: boolean;
  onSaveReport?: () => void;
  onShare?: () => void;
}

interface EmailFormData {
  email: string;
  companyName?: string;
  role?: string;
  monthlySpendBand?: string;
}

const LEVER_COLORS = {
  downgrade: '#22d3ee',
  caching: '#a855f7',
  batch: '#f59e0b',
  routing: '#ef4444',
  committed: '#22c55e',
};

const LEVER_LABELS: Record<string, string> = {
  downgrade: 'Model Downgrade',
  caching: 'Prompt Caching',
  batch: 'Batch Pricing',
  routing: 'Request Routing',
  committed: 'Committed Capacity',
};

export function ResultsPage({ 
  breakdown, 
  reportId, 
  isPublic = false, 
  onSaveReport, 
  onShare 
}: ResultsPageProps) {
  const [showEmailCapture, setShowEmailCapture] = useState(false);
  const [emailStatus, setEmailStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [emailError, setEmailError] = useState('');

  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    defaultValues: {
      email: '',
      companyName: '',
      role: '',
      monthlySpendBand: '',
    },
  });

  const monthlySavings = breakdown.currentMonthlyCost - breakdown.optimizedMonthlyCost;
  const savingsPercent = breakdown.currentMonthlyCost > 0 
    ? ((monthlySavings / breakdown.currentMonthlyCost) * 100).toFixed(1) 
    : 0;

  const handleEmailSubmit = async (data: EmailFormData) => {
    if (!reportId) return;
    
    setEmailStatus('loading');
    setEmailError('');
    
    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, reportId }),
      });
      
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Failed to save');
      }
      
      setEmailStatus('success');
      setTimeout(() => {
        setShowEmailCapture(false);
        setEmailStatus('idle');
      }, 3000);
    } catch (error) {
      setEmailStatus('error');
      setEmailError(error instanceof Error ? error.message : 'Failed to save');
    }
  };

  const shareUrl = reportId 
    ? `${window.location.origin}/report/${reportId}` 
    : '';

  const copyShareUrl = async () => {
    await navigator.clipboard.writeText(shareUrl);
  };

  if (breakdown.lines.length === 0) {
    return (
      <div className="text-center py-12">
        <DollarSign className="w-16 h-16 text-slate-300 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-slate-900 mb-2">No Results Yet</h3>
        <p className="text-slate-600">Add workload lines and click Analyze to see cost breakdown.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {!isPublic && (
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-900">Cost Analysis Results</h2>
          <div className="flex items-center gap-3">
            <button
              onClick={copyShareUrl}
              className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors flex items-center gap-2"
            >
              <Share2 className="w-4 h-4" />
              Copy Link
            </button>
            {onSaveReport && (
              <button
                onClick={onSaveReport}
                className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-700 transition-colors"
              >
                Save Report
              </button>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className={cn(
          'rounded-xl p-6 text-center',
          monthlySavings > 1000 ? 'bg-emerald-50 border-2 border-emerald-200' : 
          monthlySavings > 50 ? 'bg-cyan-50 border-2 border-cyan-200' :
          'bg-slate-50 border-2 border-slate-200'
        )}>
          <div className="flex items-center justify-center gap-2 mb-2">
            <TrendingDown className="w-6 h-6 text-emerald-600" />
            <span className="text-sm font-medium text-slate-600">Monthly Savings</span>
          </div>
          <div className="text-4xl font-bold text-emerald-600 mb-1">
            {formatCurrency(monthlySavings)}
          </div>
          <div className="text-sm text-slate-500">{savingsPercent}% reduction</div>
        </div>

        <div className="rounded-xl p-6 text-center bg-slate-50 border border-slate-200">
          <div className="flex items-center justify-center gap-2 mb-2">
            <DollarSign className="w-6 h-6 text-slate-600" />
            <span className="text-sm font-medium text-slate-600">Current Monthly</span>
          </div>
          <div className="text-4xl font-bold text-slate-900 mb-1">
            {formatCurrency(breakdown.currentMonthlyCost)}
          </div>
        </div>

        <div className="rounded-xl p-6 text-center bg-slate-50 border border-slate-200">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Zap className="w-6 h-6 text-slate-600" />
            <span className="text-sm font-medium text-slate-600">Optimized Monthly</span>
          </div>
          <div className="text-4xl font-bold text-slate-900 mb-1">
            {formatCurrency(breakdown.optimizedMonthlyCost)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-200 p-6 bg-white">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Savings by Lever</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={breakdown.leverContributions.filter(l => l.savings > 0)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis 
                  dataKey="lever" 
                  tick={{ fontSize: 11 }}
                  tickFormatter={(v) => LEVER_LABELS[v as keyof typeof LEVER_LABELS] || v}
                />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `$${v}`} />
                  <Tooltip 
                    // @ts-expect-error - Recharts formatter type mismatch
                    formatter={(value: number | undefined) => value !== undefined ? [formatCurrency(value), 'Savings'] as [string, string] : ['', '']}
                    labelFormatter={(v) => LEVER_LABELS[v as keyof typeof LEVER_LABELS] || v}
                  />
                <Bar 
                  dataKey="savings" 
                  radius={[4, 4, 0, 0]}
                  barSize={40}
                >
                  {breakdown.leverContributions.filter(l => l.savings > 0).map((l, i) => (
                    <Cell key={i} fill={LEVER_COLORS[l.lever as keyof typeof LEVER_COLORS] || '#64748b'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          
          <div className="mt-4 space-y-2">
            {breakdown.leverContributions.filter(l => l.savings > 0).map((lever) => (
              <div key={lever.lever} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded" 
                    style={{ backgroundColor: LEVER_COLORS[lever.lever as keyof typeof LEVER_COLORS] }}
                  />
                  <span className="text-slate-600">{LEVER_LABELS[lever.lever]}</span>
                </div>
                <span className="font-medium text-slate-900">
                  {formatCurrency(lever.savings)} ({lever.percentage.toFixed(1)}%)
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 p-6 bg-white">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Annual Savings Projection</h3>
          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={[
                    { name: 'Optimized Cost', value: breakdown.optimizedMonthlyCost * 12, color: '#64748b' },
                    { name: 'Savings', value: breakdown.annualSavings, color: '#22d3ee' },
                  ]}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                  nameKey="name"
                  label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {[
                    { name: 'Optimized Cost', value: breakdown.optimizedMonthlyCost * 12, color: '#64748b' },
                    { name: 'Savings', value: breakdown.annualSavings, color: '#22d3ee' },
                  ].map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                {/* @ts-expect-error - Recharts formatter type mismatch */}
                <Tooltip formatter={(value: number | undefined) => value !== undefined ? [formatCurrency(value), 'Annual'] as [string, string] : ['', '']} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
          
          <div className="mt-4 text-center">
            <div className="text-3xl font-bold text-emerald-600">
              {formatCurrency(breakdown.annualSavings)}
            </div>
            <div className="text-sm text-slate-500">Annual Savings</div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h3 className="text-lg font-semibold text-slate-900">Per-Line Breakdown</h3>
        </div>
        <div className="divide-y divide-slate-200">
          {breakdown.lines.map((line, index) => (
            <LineBreakdownCard key={line.lineId} line={line} index={index} />
          ))}
        </div>
      </div>

      {monthlySavings > 1000 && !isPublic && (
        <div className="rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold mb-1">Capture More Savings with Meterline</h3>
              <p className="text-cyan-100">Your workload qualifies for committed-use discounts. Get 20% off list price plus dedicated capacity.</p>
            </div>
            <button className="px-6 py-3 bg-white text-cyan-600 rounded-lg font-semibold hover:bg-cyan-50 transition-colors">
              Schedule a Call
            </button>
          </div>
        </div>
      )}

      {monthlySavings <= 50 && monthlySavings > 0 && !isPublic && (
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-6">
          <div className="flex items-center gap-3">
            <CheckCircle className="w-6 h-6 text-emerald-600 flex-shrink-0" />
            <div>
              <h3 className="font-semibold text-slate-900">Already Efficient</h3>
              <p className="text-slate-600 text-sm">Your setup is well-optimized. Savings under $50/month.</p>
            </div>
          </div>
        </div>
      )}

      {!isPublic && (
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Save & Share This Report</h3>
          <p className="text-slate-600 mb-6">Enter your email to get a link to this report and price-drop alerts.</p>
          
          {showEmailCapture ? (
            <form onSubmit={handleSubmit(handleEmailSubmit)} className="space-y-4 max-w-md">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email *</label>
                <input
                  type="email"
                  {...register('email', { required: 'Email is required' })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent text-sm"
                  placeholder="you@company.com"
                />
                {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Company</label>
                  <input
                    type="text"
                    {...register('companyName')}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent text-sm"
                    placeholder="Acme Inc"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
                  <input
                    type="text"
                    {...register('role')}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent text-sm"
                    placeholder="Engineering Lead"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Monthly LLM Spend</label>
                <select {...register('monthlySpendBand')} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent text-sm">
                  <option value="">Select...</option>
                  <option value="under_50">Under $50</option>
                  <option value="50_200">$50–$200</option>
                  <option value="200_1000">$200–$1,000</option>
                  <option value="1000_5000">$1,000–$5,000</option>
                  <option value="5000_plus">$5,000+</option>
                </select>
              </div>
              {emailStatus === 'error' && (
                <p className="text-sm text-red-600">{emailError}</p>
              )}
              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={emailStatus === 'loading'}
                  className="flex-1 px-4 py-2 bg-cyan-600 text-white rounded-lg font-medium hover:bg-cyan-700 disabled:opacity-50 transition-colors"
                >
                  {emailStatus === 'loading' ? (
                    <Loader2 className="w-4 h-4 animate-spin mx-auto" />
                  ) : emailStatus === 'success' ? (
                    'Saved!'
                  ) : (
                    'Save Report'
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setShowEmailCapture(false)}
                  className="px-4 py-2 border border-slate-300 rounded-lg font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <button
              onClick={() => setShowEmailCapture(true)}
              className="inline-flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-lg font-medium hover:bg-slate-700 transition-colors"
            >
              <Mail className="w-5 h-5" />
              Save Report via Email
            </button>
          )}
        </div>
      )}

      {isPublic && reportId && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-center">
          <p className="text-slate-600 mb-4">This is a public report. <Link href="/" className="text-cyan-600 hover:underline font-medium">Create your own</Link>.</p>
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm">
            <ExternalLink className="w-4 h-4" />
            <span className="font-mono text-slate-700">{shareUrl}</span>
            <button onClick={copyShareUrl} className="text-slate-500 hover:text-slate-700">Copy</button>
          </div>
        </div>
      )}
    </div>
  );
}

function LineBreakdownCard({ line, index }: { line: LineCostBreakdown; index: number }) {
  const currentModel = line.currentModel;
  const recommendedModel = line.recommendedModel;
  const isSame = currentModel.id === recommendedModel.id;

  return (
    <div className="p-6">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex items-center gap-3">
          <span className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center font-bold text-slate-600">
            {index + 1}
          </span>
          <div>
            <h4 className="font-semibold text-slate-900">{currentModel.name}</h4>
            <p className="text-sm text-slate-500">
              {line.workloadLine.provider} • {formatNumber(line.workloadLine.requestsPerMonth)} req/mo • {formatNumber(line.workloadLine.avgInputTokens)}/{formatNumber(line.workloadLine.avgOutputTokens)} tokens
            </p>
          </div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-slate-900">
            {formatCurrency(line.currentCost)}
          </div>
          <div className="text-sm text-slate-500">/month</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <div className={cn(
          'rounded-lg p-4 text-center',
          isSame ? 'bg-slate-50 border border-slate-200' : 'bg-emerald-50 border border-emerald-200'
        )}>
          <div className="text-sm text-slate-500 mb-1">Current</div>
          <div className="font-semibold text-slate-900">{currentModel.name}</div>
          <div className="text-lg font-bold text-slate-900 mt-1">{formatCurrency(line.currentCost)}</div>
          <div className="text-xs text-slate-500 mt-1">{currentModel.tier}</div>
        </div>

        <div className="flex items-center justify-center">
          <span className="text-slate-400">→</span>
        </div>

        <div className={cn(
          'rounded-lg p-4 text-center',
          isSame ? 'bg-slate-50 border border-slate-200' : 'bg-emerald-50 border border-emerald-200'
        )}>
          <div className="text-sm text-slate-500 mb-1">Recommended</div>
          <div className="font-semibold text-slate-900">{recommendedModel.name}</div>
          <div className="text-lg font-bold text-emerald-600 mt-1">{formatCurrency(line.recommendedCost)}</div>
          <div className="text-xs text-slate-500 mt-1">{recommendedModel.tier}</div>
        </div>
      </div>

      {!isSame && (
        <div className="bg-cyan-50 border border-cyan-200 rounded-lg p-4 mb-4">
          <div className="flex items-center gap-2 text-cyan-800 mb-2">
            <span className="font-medium">Savings: {formatCurrency(line.savings)}/mo</span>
          </div>
          <p className="text-sm text-cyan-700">{line.reason}</p>
        </div>
      )}

      <div className="border-t border-slate-200 pt-4">
        <h5 className="font-medium text-slate-900 mb-3">Top 3 Options</h5>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {line.topOptions.map((option, i) => (
            <div key={option.model.id} className={cn(
              'rounded-lg p-3 text-center border',
              i === 0 ? 'border-emerald-300 bg-emerald-50' : 'border-slate-200 bg-white'
            )}>
              <div className="font-medium text-sm text-slate-900">{option.model.name}</div>
              <div className="text-lg font-bold text-slate-900 mt-1">{formatCurrency(option.monthlyCost)}</div>
              <div className="flex items-center justify-center gap-1 mt-2">
                <span 
                  className="px-2 py-0.5 text-xs rounded-full"
                  style={{ 
                    backgroundColor: `${getTierColor(option.qualityTier)}20`,
                    color: getTierColor(option.qualityTier)
                  }}
                >
                  {option.qualityTier}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-2">{option.tradeoff}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-slate-200">
        <h5 className="font-medium text-slate-900 mb-2">Lever Breakdown</h5>
        <div className="grid grid-cols-5 gap-4 text-center text-sm">
          <LeverStat label="Downgrade" value={line.leverBreakdown.downgradeSavings} color="#22d3ee" />
          <LeverStat label="Caching" value={line.leverBreakdown.cachingSavings} color="#a855f7" />
          <LeverStat label="Batch" value={line.leverBreakdown.batchSavings} color="#f59e0b" />
          <LeverStat label="Routing" value={line.leverBreakdown.routingSavings} color="#ef4444" />
          <LeverStat label="Committed" value={line.leverBreakdown.committedSavings} color="#22c55e" />
        </div>
      </div>
    </div>
  );
}

function LeverStat({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div>
      <div className="text-xs text-slate-500 mb-1">{label}</div>
      <div className="font-semibold text-slate-900" style={{ color: value > 0 ? color : 'inherit' }}>
        {value > 0 ? formatCurrency(value) : '—'}
      </div>
    </div>
  );
}