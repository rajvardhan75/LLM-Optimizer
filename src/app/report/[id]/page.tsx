import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';
import { ReportPageClient } from './ReportPageClient';

export const revalidate = 0;

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const supabase = getSupabase();
  
  try {
    const { data: report } = await supabase
      .from('reports')
      .select('cost_breakdown, created_at')
      .eq('id', id)
      .eq('is_public', true)
      .single();
    
    if (!report) {
      return { title: 'Report Not Found' };
    }
    
    const savings = report.cost_breakdown.annual_savings;
    const monthlySavings = savings / 12;
    
    return {
      title: `LLM Cost Report: Save ${new Intl.NumberFormat('en-US', {style:'currency',currency:'USD',minimumFractionDigits:0}).format(monthlySavings)}/mo`,
      description: `Optimized LLM cost analysis showing $${monthlySavings.toLocaleString()}/mo savings ($${savings.toLocaleString()}/yr). View model recommendations, caching, batch, and routing savings.`,
      openGraph: {
        title: `LLM Cost Report: Save $${monthlySavings.toLocaleString()}/mo`,
        description: `Annual savings: $${savings.toLocaleString()}. See which models, caching, batch pricing, and routing can save you.`,
        images: [`${process.env.NEXT_PUBLIC_APP_URL}/api/og?id=${id}`],
        type: 'website',
      },
      twitter: {
        card: 'summary_large_image',
        title: `LLM Cost Report: Save $${monthlySavings.toLocaleString()}/mo`,
        description: `Annual savings: $${savings.toLocaleString()}.`,
        images: [`${process.env.NEXT_PUBLIC_APP_URL}/api/og?id=${id}`],
      },
    };
  } catch {
    return { title: 'LLM Cost Optimization Report' };
  }
}

export default async function ReportPage({ params }: Props) {
  const { id } = await params;
  const supabase = getSupabase();
  
  const { data: report, error } = await supabase
    .from('reports')
    .select('*')
    .eq('id', id)
    .eq('is_public', true)
    .single();
  
  if (error || !report) {
    notFound();
  }
  
  return <ReportPageClient report={report} />;
}