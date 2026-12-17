import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const reportId = searchParams.get('id');
  
  if (!reportId) {
    return new NextResponse('Report ID required', { status: 400 });
  }
  
  try {
    const supabase = getSupabase();
    const { data: report, error } = await supabase
      .from('reports')
      .select('cost_breakdown')
      .eq('id', reportId)
      .single();
    
    if (error || !report) {
      return new NextResponse('Report not found', { status: 404 });
    }
    
    const savings = report.cost_breakdown.annual_savings;
    const monthlySavings = savings / 12;
    
    const svg = `
      <svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:#0f172a"/>
            <stop offset="100%" style="stop-color:#1e293b"/>
          </linearGradient>
        </defs>
        <rect width="1200" height="630" fill="url(#bg)"/>
        
        <circle cx="100" cy="100" r="80" fill="#22d3ee" opacity="0.1"/>
        <circle cx="1100" cy="530" r="120" fill="#a855f7" opacity="0.1"/>
        
        <text x="600" y="180" font-family="system-ui, sans-serif" font-size="32" font-weight="600" fill="#94a3b8" text-anchor="middle">LLM Cost Optimization Report</text>
        
        <text x="600" y="300" font-family="system-ui, sans-serif" font-size="72" font-weight="800" fill="#22d3ee" text-anchor="middle">$${monthlySavings.toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 0})}</text>
        <text x="600" y="360" font-family="system-ui, sans-serif" font-size="24" fill="#64748b" text-anchor="middle">Monthly Savings</text>
        
        <text x="600" y="430" font-family="system-ui, sans-serif" font-size="48" font-weight="700" fill="#f8fafc" text-anchor="middle">$${savings.toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 0})}</text>
        <text x="600" y="480" font-family="system-ui, sans-serif" font-size="20" fill="#64748b" text-anchor="middle">Annual Savings</text>
        
        <rect x="500" y="520" width="200" height="3" fill="#22d3ee" rx="1.5"/>
        
        <text x="600" y="570" font-family="system-ui, sans-serif" font-size="16" fill="#475569" text-anchor="middle">meterline.dev • Optimize your LLM costs</text>
      </svg>
    `;
    
    return new NextResponse(svg, {
      headers: {
        'Content-Type': 'image/svg+xml',
        'Cache-Control': 'public, max-age=3600',
      },
    });
    
  } catch (error) {
    console.error('OG image error:', error);
    return new NextResponse('Error generating image', { status: 500 });
  }
}