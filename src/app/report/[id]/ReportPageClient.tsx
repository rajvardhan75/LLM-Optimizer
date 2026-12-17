'use client';

import { ResultsPage } from '@/components/ResultsPage';
import { CostBreakdown, Workload } from '@/types';
import { cn } from '@/utils';
import { Sparkles, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

interface ReportData {
  id: string;
  workload: Workload;
  cost_breakdown: CostBreakdown;
  created_at: string;
}

interface ReportPageClientProps {
  report: ReportData;
}

export function ReportPageClient({ report }: ReportPageClientProps) {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/" className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-600 to-blue-600 flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-slate-900">Meterline Cost Optimizer</h1>
                  <p className="text-sm text-slate-500">Shared Cost Analysis Report</p>
                </div>
              </Link>
            </div>
            <Link 
              href="/" 
              className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-700 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Create Your Own
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-2 text-sm text-slate-500 mb-2">
            <span>Report ID: {report.id.slice(0, 8)}...</span>
            <span>•</span>
            <span>Created: {new Date(report.created_at).toLocaleDateString()}</span>
          </div>
          <p className="text-slate-600">
            This report shows cost optimization analysis for an LLM workload. 
            Email and company details have been removed from this public version.
          </p>
        </div>

        <ResultsPage 
          breakdown={report.cost_breakdown} 
          reportId={report.id}
          isPublic={true}
        />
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