# Unit Economics

## Customer Value (LTV)

**Assumptions:**
- Meterline sells committed-use capacity at 20% discount off list price
- Average contract: 12 months, $10,000/month list price → $8,000/month Meterline price
- Meterline margin: 30% (after underlying GPU/cloud costs)
- Monthly gross profit per customer: $8,000 × 30% = $2,400
- 12-month LTV (gross): $2,400 × 12 = **$28,800**
- Net LTV (after CAC): ~$25,000

## Customer Acquisition Cost (CAC) by Channel

| Channel | Cost | Leads | Qualified | CAC |
|---------|------|-------|-----------|-----|
| Content/SEO (blog, HN, newsletters) | $0 (founder time) | 200/mo | 40 | **$0** (time-only) |
| Podcast/guest appearances | $0 | 50/mo | 15 | **$0** |
| Discord/Reddit engagement | $0 | 100/mo | 10 | **$0** |
| Paid: Newsletter sponsorship (TLDR AI) | $2,000 | 500 clicks | 50 | **$40** |
| Paid: X/Twitter ads (targeted) | $1,000 | 200 clicks | 15 | **$67** |
| Outbound: Sales calls (from waitlist) | $5,000/mo (SDR) | 30 calls | 10 | **$500** |

**Blended CAC (organic-heavy):** ~$150  
**Blended CAC (with paid):** ~$250

## Conversion Funnel

| Stage | Conversion Rate | Volume (per 1000 visitors) |
|-------|----------------|---------------------------|
| Visitor → Intake Start | 15% | 150 |
| Intake → Report Generated | 67% | 100 |
| Report → Email Save | 20% | 20 |
| Email Save → Call Booked | **5%** (high-savings only) | 1 |
| Call Booked → Paying Customer | **30%** | 0.3 |

**Required for profitability (CAC $250, LTV $28,800):**
- Report → Call: **≥3%** (we target 5%)
- Call → Close: **≥25%** (we target 30%)
- Current funnel: 0.3 customers per 1000 visitors → $86,400 LTV per 1000 visitors
- CAC per 1000 visitors: $250 × 0.3 = $75
- **ROI: 1,152x** (highly profitable at scale)

## $1M ARR in 18 Months — What Must Be True

| Month | Customers | ARR | Cumulative |
|-------|-----------|-----|------------|
| 1–3 | 5 | $480K | $480K |
| 4–6 | 15 | $1.44M | $1.92M |
| 7–12 | 35 | $3.36M | $5.28M |
| 13–18 | 60 | $5.76M | **$11.04M** |

**Assumptions for $1M ARR by Month 6:**
1. **15 paying customers** at $8K/mo average
2. **2 calls/week** from waitlist (30% close rate = 2.4 customers/mo)
3. **500 reports/week** generated (10% high-savings = 50, 20% save = 10, 5% book call = 0.5/week → 2/mo)
4. **Traffic:** 5,000 visitors/week (15% intake = 750, 67% report = 500)
5. **Traffic sources:** 60% organic (HN, SEO, referrals), 40% paid/partnerships

**Key Risks:**
- Conversion rates drop at scale (early adopters ≠ mainstream)
- Competitor launches free tool (OpenAI/Anthropic native cost optimizer)
- Meterline pricing changes (20% discount assumption invalid)
- Churn >10% annually (committed contracts reduce this)

**Mitigations:**
- Build moat: proprietary tier data, price-change alerts, usage import
- Partner with providers for native integration
- Expand to team/workspace features (retention)