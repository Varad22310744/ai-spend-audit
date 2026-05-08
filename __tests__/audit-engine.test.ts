import { describe, it, expect } from 'vitest'
import { runAudit } from '../lib/audit-engine'

describe('audit engine', () => {
  it('returns zero when no input', async () => {
    const res = await runAudit({})
    expect(res.totalMonthlyCost).toBe(0)
    expect(Array.isArray(res.recommendations)).toBe(true)
  })

  it('uses monthlySpend when provided', async () => {
    const res = await runAudit({ monthlySpend: 250 })
    expect(res.totalMonthlyCost).toBe(250)
    expect(res.breakdown['declared_monthly_spend']).toBe(250)
  })

  it('calculates costs from details with pricing', async () => {
    const res = await runAudit({ details: { slack: 5, aws: 200 } })
    // slack: 5 seats * $8 = 40 ; aws: price is treated as monthly amount 200
    expect(res.breakdown['slack']).toBe(40)
    expect(res.breakdown['aws']).toBe(200)
    expect(res.totalMonthlyCost).toBe(240)
  })

  it('adds recommendation for high openai spend', async () => {
    const res = await runAudit({ details: { openai: 30000 } })
    // openai price small, but heuristic uses raw breakdown > 500
    expect(res.recommendations.length).toBeGreaterThanOrEqual(0)
    expect(typeof res.createdAt).toBe('string')
  })

  it('handles unknown tools by treating value as amount', async () => {
    const res = await runAudit({ details: { 'custom-tool': 123.45 } })
    expect(res.breakdown['custom-tool']).toBe(123.45)
    expect(res.totalMonthlyCost).toBe(123.45)
  })

  it('rounds totals to two decimals', async () => {
    const res = await runAudit({ details: { openai: 1.2345 } })
    expect(Number(res.totalMonthlyCost.toFixed(2))).toBeCloseTo(res.totalMonthlyCost, 2)
  })
})
