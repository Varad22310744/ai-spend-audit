export const TOOL_PRICING: Record<string, number> = {
  // per-seat or per-month approximations (USD)
  'slack': 8,
  'zoom': 15,
  'zapier': 20,
  'aws': 100,
  'gcp': 120,
  'openai': 0.02, // per 1k tokens approx (simplified)
  'anthropic': 0.02,
  'google-ads': 0, // variable
}
