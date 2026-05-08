import { AuditInput, AuditResult } from './types'
import { TOOL_PRICING } from './pricing-data'

function formatDate(d = new Date()) {
  return d.toISOString()
}

export async function runAudit(input: AuditInput): Promise<AuditResult> {
  const details = input.details || {}
  const breakdown: Record<string, number> = {}
  let total = 0

  // If a monthlySpend top-level is provided, use it as a base
  if (typeof input.monthlySpend === 'number') {
    total += input.monthlySpend
    breakdown['declared_monthly_spend'] = input.monthlySpend
  }

  // Walk provided tooling details and apply pricing where available
  for (const [key, value] of Object.entries(details)) {
    const price = TOOL_PRICING[key] ?? 0
    // Treat value as count (seats) or monthly amount depending on price
    const cost = price > 0 ? price * value : value
    breakdown[key] = cost
    total += cost
  }

  // Basic recommendations derived from simple heuristics
  const recommendations: string[] = []
  if (total === 0) recommendations.push('No spend detected; verify input details.')
  if ((breakdown['openai'] ?? 0) > 500) recommendations.push('OpenAI spend is high; consider optimizing token usage or batching requests.')
  if ((breakdown['aws'] ?? 0) > 1000) recommendations.push('High cloud spend; consider rightsizing or reserved instances.')

  const result: AuditResult = {
    totalMonthlyCost: Math.round(total * 100) / 100,
    breakdown,
    recommendations,
    createdAt: formatDate(),
  }

  return result
}

export default runAudit
