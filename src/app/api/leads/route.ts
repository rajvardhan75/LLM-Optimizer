import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { Resend } from 'resend';
import { LeadCapture } from '@/types';

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

function getResend() {
  return new Resend(process.env.RESEND_API_KEY);
}

const RATE_LIMIT_WINDOW = 60 * 60 * 1000; // 1 hour
const MAX_SUBMISSIONS_PER_HOUR = 5;
const submissionCounts = new Map<string, { count: number; resetTime: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const record = submissionCounts.get(ip);
  
  if (!record || now > record.resetTime) {
    submissionCounts.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
    return true;
  }
  
  if (record.count >= MAX_SUBMISSIONS_PER_HOUR) {
    return false;
  }
  
  record.count++;
  return true;
}

export async function POST(request: NextRequest) {
  const clientIp = request.headers.get('x-forwarded-for') || 'unknown';
  
  if (!checkRateLimit(clientIp)) {
    return NextResponse.json({ error: 'Rate limit exceeded. Try again later.' }, { status: 429 });
  }
  
  try {
    const body = await request.json();
    const { email, companyName, role, monthlySpendBand, reportId } = body;
    
    if (!email || !email.includes('@')) {
      return NextResponse.json({ error: 'Valid email is required' }, { status: 400 });
    }
    
    if (!reportId) {
      return NextResponse.json({ error: 'Report ID is required' }, { status: 400 });
    }
    
    const supabase = getSupabase();
    const { data: report, error: reportError } = await supabase
      .from('reports')
      .select('*')
      .eq('id', reportId)
      .single();
    
    if (reportError || !report) {
      return NextResponse.json({ error: 'Report not found' }, { status: 404 });
    }
    
    const lead: LeadCapture = {
      email,
      companyName,
      role,
      monthlySpendBand,
      reportId,
      createdAt: new Date().toISOString(),
    };
    
    const { error: leadError } = await supabase
      .from('leads')
      .insert(lead);
    
    if (leadError) {
      console.error('Lead insert error:', leadError);
      return NextResponse.json({ error: 'Failed to save lead' }, { status: 500 });
    }
    
    const reportUrl = `${process.env.NEXT_PUBLIC_APP_URL}/report/${reportId}`;
    
    if (process.env.RESEND_API_KEY) {
      try {
        const resend = getResend();
        await resend.emails.send({
          from: 'Meterline <reports@meterline.dev>',
          to: email,
          subject: 'Your LLM Cost Optimization Report',
          html: `
            <h1>Your LLM Cost Optimization Report</h1>
            <p>Thanks for using Meterline's Cost Optimizer!</p>
            <p><strong>Current monthly spend:</strong> $${report.cost_breakdown.current_monthly_cost.toFixed(2)}</p>
            <p><strong>Optimized monthly spend:</strong> $${report.cost_breakdown.optimized_monthly_cost.toFixed(2)}</p>
            <p><strong>Annual savings:</strong> $${report.cost_breakdown.annual_savings.toFixed(2)}</p>
            <p><a href="${reportUrl}">View your full report</a></p>
            <hr>
            <p><small>If you didn't request this, please ignore this email.</small></p>
          `,
        });
      } catch (emailError) {
        console.error('Email send error:', emailError);
      }
    }
    
    return NextResponse.json({ success: true, reportUrl });
    
  } catch (error) {
    console.error('Lead capture error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}