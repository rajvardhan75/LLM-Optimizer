import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { calculateWorkloadCostBreakdown } from '@/lib/cost-engine';
import { Workload, SavedReport, CostBreakdown } from '@/types';

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { workload } = body as { workload: Workload };
    
    if (!workload || !workload.lines || workload.lines.length === 0) {
      return NextResponse.json({ error: 'Workload is required' }, { status: 400 });
    }
    
    const costBreakdown = calculateWorkloadCostBreakdown(workload.lines);
    
    const reportId = crypto.randomUUID();
    const report: SavedReport = {
      id: reportId,
      workload,
      costBreakdown,
      createdAt: new Date().toISOString(),
      isPublic: true,
    };
    
    const supabase = getSupabase();
    const { error } = await supabase
      .from('reports')
      .insert({
        id: reportId,
        workload: workload,
        cost_breakdown: costBreakdown,
        created_at: report.createdAt,
        is_public: true,
      });
    
    if (error) {
      console.error('Report insert error:', error);
      return NextResponse.json({ error: 'Failed to save report' }, { status: 500 });
    }
    
    return NextResponse.json({ reportId, reportUrl: `/report/${reportId}` });
    
  } catch (error) {
    console.error('Report creation error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const reportId = searchParams.get('id');
  
  if (!reportId) {
    return NextResponse.json({ error: 'Report ID required' }, { status: 400 });
  }
  
  try {
    const supabase = getSupabase();
    const { data: report, error } = await supabase
      .from('reports')
      .select('*')
      .eq('id', reportId)
      .eq('is_public', true)
      .single();
    
    if (error || !report) {
      return NextResponse.json({ error: 'Report not found' }, { status: 404 });
    }
    
    const publicReport = {
      id: report.id,
      workload: report.workload,
      costBreakdown: report.cost_breakdown,
      createdAt: report.created_at,
    };
    
    return NextResponse.json(publicReport);
    
  } catch (error) {
    console.error('Report fetch error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}