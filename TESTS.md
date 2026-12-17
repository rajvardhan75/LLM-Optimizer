# Tests

## Test Suite Overview

| # | File | Type | Coverage | Run Command |
|---|------|------|----------|-------------|
| 1 | `src/lib/cost-engine.test.ts` | Unit | Cost engine core logic | `npm run test src/lib/cost-engine.test.ts` |
| 2 | `src/lib/cost-engine.test.ts` | Unit | Caching savings | `npm run test src/lib/cost-engine.test.ts` |
| 3 | `src/lib/cost-engine.test.ts` | Unit | Batch savings | `npm run test src/lib/cost-engine.test.ts` |
| 4 | `src/lib/cost-engine.test.ts` | Unit | **No double-counting** (caching + batch ≤ sum) | `npm run test src/lib/cost-engine.test.ts` |
| 5 | `src/lib/cost-engine.test.ts` | Unit | Models without caching/batch | `npm run test src/lib/cost-engine.test.ts` |
| 6 | `src/lib/cost-engine.test.ts` | Unit | Lever order: downgrade → caching → batch → routing → committed | `npm run test src/lib/cost-engine.test.ts` |
| 7 | `src/lib/cost-engine.test.ts` | Unit | Quality tiers respected | `npm run test src/lib/cost-engine.test.ts` |
| 8 | `src/lib/cost-engine.test.ts` | Unit | Multi-line aggregation + lever contributions | `npm run test src/lib/cost-engine.test.ts` |
| 9 | `src/lib/cost-engine.test.ts` | Unit | Already-optimized workloads | `npm run test src/lib/cost-engine.test.ts` |
| 10 | `src/app/api/intake/validation.test.ts` | Unit | Prompt schema completeness | `npm run test src/app/api/intake/validation.test.ts` |
| 11 | `src/app/api/intake/validation.test.ts` | Unit | Model ID validation | `npm run test src/app/api/intake/validation.test.ts` |
| 12 | `src/app/api/intake/validation.test.ts` | Unit | Input sanitization (length) | `npm run test src/app/api/intake/validation.test.ts` |
| 13 | `src/app/api/intake/validation.test.ts` | Unit | Response schema validation | `npm run test src/app/api/intake/validation.test.ts` |
| 14 | `src/utils/index.test.ts` | Unit | Currency/number formatting | `npm run test src/utils/index.test.ts` |
| 15 | `src/utils/index.test.ts` | Unit | Classname merging (Tailwind conflicts) | `npm run test src/utils/index.test.ts` |
| 16 | `src/utils/index.test.ts` | Unit | Provider/tier color mapping | `npm run test src/utils/index.test.ts` |
| 17 | `src/utils/index.test.ts` | Unit | Debounce timing & args | `npm run test src/utils/index.test.ts` |

**Total: 17 tests** (9 cost engine, 4 intake validation, 4 utils)

## Cost Engine Tests Detail (Tests 1–9)

### Test 1: Basic Cost Calculation
```typescript
calculateMonthlyCost(gpt4o, 10000, 2000, 500, 0, 0)
// Expect: (20M/1M)*2.50 + (5M/1M)*10.00 = 50 + 50 = $100
```

### Test 2: Caching Savings
```typescript
costWithoutCache = calculateMonthlyCost(gpt4o, 10000, 2000, 500, 0, 0)
costWithCache = calculateMonthlyCost(gpt4o, 10000, 2000, 500, 0.5, 0)
// Expect: costWithCache < costWithoutCache
```

### Test 3: Batch Savings
```typescript
costWithoutBatch = calculateMonthlyCost(gpt4o, 10000, 2000, 500, 0, 0)
costWithBatch = calculateMonthlyCost(gpt4o, 10000, 2000, 500, 0, 0.5)
// Expect: costWithBatch < costWithoutBatch
```

### Test 4: No Double-Counting (Critical)
```typescript
baseCost = calculateMonthlyCost(model, req, inTok, outTok, 0, 0)
cacheOnly = calculateMonthlyCost(model, req, inTok, outTok, 0.5, 0)
batchOnly = calculateMonthlyCost(model, req, inTok, outTok, 0, 0.5)
both = calculateMonthlyCost(model, req, inTok, outTok, 0.5, 0.5)

cacheSavings = baseCost - cacheOnly
batchSavings = baseCost - batchOnly
combinedSavings = baseCost - both

// Expect: combinedSavings ≤ cacheSavings + batchSavings (+0.01 floating point)
```

### Test 5: Missing Feature Support
```typescript
noCacheModel = { ...gpt4o, supportsCaching: false }
cost = calculateMonthlyCost(noCacheModel, req, inTok, outTok, 0.5, 0)
noCacheCost = calculateMonthlyCost(noCacheModel, req, inTok, outTok, 0, 0)
// Expect: cost === noCacheCost (caching ignored)
```

### Test 6: Lever Order
```typescript
result = calculateCostWithLevers(gpt4o, 10000, 2000, 500, 0.3, 0.2, 'good_enough', 'chat')

// Expect: 
// downgradeSavings ≥ 0
// cachingSavings ≥ 0 (applied to recommended model, not original)
// batchSavings ≥ 0 (applied after caching)
// routingSavings ≥ 0 (30% easy → small model)
// committedSavings = 0.20 * costAfterRouting
// finalCost = baseCost - sum(all savings)
```

### Test 7: Quality Tiers
```typescript
frontier = calculateCostWithLevers(..., 'must_stay_frontier', 'chat')
goodEnough = calculateCostWithLevers(..., 'good_enough', 'chat')
cheapest = calculateCostWithLevers(..., 'cheapest_that_works', 'chat')

// Expect: frontier.finalCost ≥ goodEnough.finalCost ≥ cheapest.finalCost
```

### Test 8: Multi-Line Aggregation
```typescript
lines = [chatLine, codeLine]
breakdown = calculateWorkloadCostBreakdown(lines)

// Expect:
// breakdown.lines.length === 2
// breakdown.currentMonthlyCost === sum(line.currentCost)
// breakdown.optimizedMonthlyCost === sum(line.recommendedCost)
// breakdown.annualSavings === (current - optimized) * 12
// breakdown.leverContributions percentages sum to 100%
```

### Test 9: Already Optimized
```typescript
lines = [{ model: 'llama-3.1-8b-instant', quality: 'cheapest_that_works', ... }]
breakdown = calculateWorkloadCostBreakdown(lines)

// Expect: annualSavings < 50 (already at floor)
```

## Intake Validation Tests (Tests 10–13)

### Test 10: Prompt Schema Completeness
Verifies system prompt contains all 7 providers, 6 task types, 3 quality requirements, fallback instructions.

### Test 11: Model ID Validation
```typescript
validModels.forEach(id => expect(getModelById(id)).toBeDefined())
expect(getModelById('unknown')).toBeUndefined()
```

### Test 12: Input Sanitization
```typescript
validate('') → false
validate('short') → false
validate('a'.repeat(2001)) → false
validate('valid description...') → true
```

### Test 13: Response Schema
```typescript
validResponse = { lines: [...], inferredFields: [], warnings: [] }
// Validates: required fields, enum values, 0-1 ranges, array types
```

## Utils Tests (Tests 14–17)

### Test 14: Currency Formatting
`formatCurrency(1000) === '$1,000'`, `formatCurrency(1234567) === '$1,234,567'`

### Test 15: Classname Merging
`cn('p-2', 'p-4') === 'p-4'` (Tailwind conflict resolution)

### Test 16: Color Mapping
`getProviderColor('openai') === '#00a67e'`, `getTierColor('frontier') === '#22d3ee'`

### Test 17: Debounce
```typescript
const fn = vi.fn()
const debounced = debounce(fn, 100)
debounced(); debounced(); debounced()
await wait(150)
expect(fn).toHaveBeenCalledTimes(1)
```

## Running Tests

```bash
# All tests
npm run test

# With UI
npm run test:ui

# Coverage report
npm run test:coverage

# Specific file
npm run test src/lib/cost-engine.test.ts

# Watch mode
npm run test -- --watch
```

## CI Integration

Tests run in GitHub Actions (`.github/workflows/ci.yml`):
1. `npm ci --legacy-peer-deps`
2. `npm run lint`
3. `npx tsc --noEmit`
4. `npm run test -- --run`
5. `npm run build`

All must pass for merge to main.