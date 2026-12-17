import { NextRequest, NextResponse } from 'next/server';
import { INTAKE_SYSTEM_PROMPT, INTAKE_USER_PROMPT_TEMPLATE } from '@/lib/intake-prompt';
import { getModelById } from '@/lib/models';
import { Workload, WorkloadLine } from '@/types';

const GROQ_API_KEY = process.env.GROQ_API_KEY;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const DAILY_LLM_COST_LIMIT = 5; // $5/day
const MAX_INPUT_LENGTH = 2000;

let dailyCost = 0;
let lastReset = new Date().toDateString();

function checkAndResetDailyCost() {
  const today = new Date().toDateString();
  if (today !== lastReset) {
    dailyCost = 0;
    lastReset = today;
  }
}

function estimateCost(tokens: number, provider: 'groq' | 'openai'): number {
  if (provider === 'groq') {
    return (tokens / 1_000_000) * 0.80; // qwen/qwen3.8-27b pricing ~$0.80/1M input
  }
  return (tokens / 1_000_000) * 0.15; // gpt-4o-mini pricing
}

async function callGroq(description: string) {
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'qwen/qwen3.8-27b',
      messages: [
        { role: 'system', content: INTAKE_SYSTEM_PROMPT },
        { role: 'user', content: INTAKE_USER_PROMPT_TEMPLATE(description) },
      ],
      temperature: 0,
      response_format: { type: 'json_object' },
      max_tokens: 2000,
    }),
  });
  return response;
}

async function callOpenAI(description: string) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: INTAKE_SYSTEM_PROMPT },
        { role: 'user', content: INTAKE_USER_PROMPT_TEMPLATE(description) },
      ],
      temperature: 0,
      response_format: { type: 'json_object' },
      max_tokens: 2000,
    }),
  });
  return response;
}

export async function POST(request: NextRequest) {
  checkAndResetDailyCost();
  
  const clientIp = request.headers.get('x-forwarded-for') || 'unknown';
  
  try {
    const body = await request.json();
    const { description } = body;
    
    if (!description || typeof description !== 'string') {
      return NextResponse.json({ error: 'Description is required' }, { status: 400 });
    }
    
    if (description.length > MAX_INPUT_LENGTH) {
      return NextResponse.json({ error: 'Description too long' }, { status: 400 });
    }
    
    const estimatedInputTokens = description.length / 4 + 500;
    
    // Try Groq first (free tier), fallback to OpenAI
    let response: Response | null = null;
    let provider: 'groq' | 'openai' = 'groq';
    let estimatedCost = estimateCost(estimatedInputTokens + 1000, 'groq');
    
    if (GROQ_API_KEY) {
      response = await callGroq(description);
      provider = 'groq';
      estimatedCost = estimateCost(estimatedInputTokens + 1000, 'groq');
    } else if (OPENAI_API_KEY) {
      response = await callOpenAI(description);
      provider = 'openai';
      estimatedCost = estimateCost(estimatedInputTokens + 1000, 'openai');
    } else {
      return NextResponse.json({ 
        error: 'AI intake unavailable', 
        fallback: true,
        message: 'No LLM API keys configured. Please use the manual form.' 
      }, { status: 503 });
    }
    
    if (dailyCost + estimatedCost > DAILY_LLM_COST_LIMIT) {
      return NextResponse.json({ 
        error: 'Daily AI limit reached', 
        fallback: true,
        message: 'Daily AI budget exceeded. Please use the manual form.' 
      }, { status: 429 });
    }
    
    if (!response) {
      return NextResponse.json({ 
        error: 'No LLM provider available', 
        fallback: true,
        message: 'AI service unavailable. Please use the manual form.' 
      }, { status: 503 });
    }
    
    if (!response.ok) {
      if (response.status === 429) {
        // Try fallback provider if primary fails with rate limit
        if (provider === 'groq' && OPENAI_API_KEY) {
          response = await callOpenAI(description);
          provider = 'openai';
          estimatedCost = estimateCost(estimatedInputTokens + 1000, 'openai');
        } else {
          return NextResponse.json({ 
            error: 'Rate limit exceeded', 
            fallback: true,
            message: 'AI service temporarily unavailable. Please use the manual form.' 
          }, { status: 503 });
        }
      }
      
      if (!response.ok) {
        throw new Error(`${provider} API error: ${response.status}`);
      }
    }
    
    const data = await response.json();
    const content = data.choices[0]?.message?.content;
    
    if (!content) {
      throw new Error('Empty response from LLM');
    }
    
    let parsed;
    try {
      parsed = JSON.parse(content);
    } catch {
      throw new Error('Invalid JSON from LLM');
    }
    
    const validatedLines: WorkloadLine[] = [];
    const warnings: string[] = [...(parsed.warnings || [])];
    const inferredFields: string[] = [...(parsed.inferredFields || [])];
    
    for (const line of parsed.lines || []) {
      const model = getModelById(line.model);
      if (!model) {
        warnings.push(`Unknown model: ${line.model}, using gpt-4o-mini`);
        line.model = 'gpt-4o-mini';
        inferredFields.push(`model for line ${validatedLines.length + 1}`);
      }
      
      if (model && model.provider !== line.provider) {
        warnings.push(`Provider mismatch for ${line.model}, using ${model.provider}`);
        line.provider = model.provider;
        inferredFields.push(`provider for line ${validatedLines.length + 1}`);
      }
      
      validatedLines.push({
        id: crypto.randomUUID(),
        provider: line.provider,
        modelId: line.model,
        requestsPerMonth: Math.max(1, Math.floor(line.requestsPerMonth)),
        avgInputTokens: Math.max(1, Math.floor(line.avgInputTokens)),
        avgOutputTokens: Math.max(1, Math.floor(line.avgOutputTokens)),
        taskType: line.taskType,
        qualityRequirement: line.qualityRequirement,
        repeatedPrefixShare: Math.max(0, Math.min(1, line.repeatedPrefixShare)),
        batchableShare: Math.max(0, Math.min(1, line.batchableShare)),
        isInferred: true,
      });
    }
    
    if (validatedLines.length === 0) {
      throw new Error('No valid workload lines extracted');
    }
    
    const workload: Workload = {
      lines: validatedLines,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    dailyCost += estimatedCost;
    
    return NextResponse.json({
      workload,
      inferredFields: [...new Set(inferredFields)],
      warnings: [...new Set(warnings)],
    });
    
  } catch (error) {
    console.error('Intake error:', error);
    return NextResponse.json({ 
      error: 'Failed to parse workload', 
      fallback: true,
      message: error instanceof Error ? error.message : 'Please use the manual form.' 
    }, { status: 503 });
  }
}