# Metrics

## North Star Metric

**Reports Generated per Week**

**Why:** 
- Directly measures tool utility (user had a workload → got value)
- Correlates with lead generation (20% save rate → 5% call rate)
- Not gameable (requires real workload input)
- Fits "used a few times a year" pattern — weekly cohort retention > daily active users

**Target:** 500 reports/week by Month 3

## Input Metrics (Drivers)

| Metric | Definition | Target | Why It Drives North Star |
|--------|------------|--------|-------------------------|
| **Unique Visitors/Week** | Distinct users landing on homepage | 3,000 | Top of funnel; 15% → intake |
| **Intake Completion Rate** | % visitors who submit intake (AI or manual) | 15% | Measures hook strength; AI intake lowers barrier |
| **Report Generation Rate** | % intakes that produce results | 67% | Measures form clarity + engine reliability |
| **Save Rate** | % reports where user enters email | 20% | Measures value perception; enables follow-up |

**Funnel Math:** 3,000 visitors × 15% × 67% × 20% = 60 saved reports/week → 3 calls/week (5%) → 1 customer/week (30%)

## Instrumentation Priority

| Priority | Event | Properties | Tool |
|----------|-------|------------|------|
| 1 | `intake_started` | mode: 'ai' \| 'manual', referrer | PostHog/GA4 |
| 2 | `intake_completed` | mode, lines_count, has_inferred_fields | PostHog |
| 3 | `report_generated` | current_monthly, optimized_monthly, annual_savings, provider_mix | PostHog |
| 4 | `report_saved` | report_id, email_domain, spend_band | PostHog + Supabase |
| 5 | `report_shared` | report_id, platform: 'copy' \| 'email' \| 'social' | PostHog |
| 6 | `lead_call_booked` | report_id, savings_tier | Calendly webhook → PostHog |
| 7 | `customer_closed` | report_id, contract_value | CRM (Attio/HubSpot) → PostHog |

**Implementation:** Client-side `analytics.track()` for 1–5. Server-side for 6–7.

## Pivot Triggers

| Metric | Threshold | Action |
|--------|-----------|--------|
| **Intake Completion Rate** | <8% for 2 weeks | Redesign intake: shorter form, better examples, remove fields |
| **Report Generation Rate** | <50% | Fix cost engine errors; add fallback messaging |
| **Save Rate** | <10% | Improve results page: clearer savings, stronger CTA, remove friction |
| **High-Savings Share** | <5% of reports >$1K/mo | Re-evaluate target audience; adjust GTM to larger spenders |
| **Weekly Active Reports** | Declining 3 weeks straight | Investigate churn: price changes, competitor launch, seasonality |
| **Call → Close Rate** | <20% | Sales process issue: demo quality, pricing, timing |

**Number That Changes Direction:**  
If **Intake Completion Rate < 8%** for 2 consecutive weeks → pause marketing, rebuild intake UX. This is the "canary" — if users won't describe their workload, nothing else matters.