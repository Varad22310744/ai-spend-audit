export type AuditInput = {
  monthlySpend?: number
  details?: Record<string, number>
  metadata?: Record<string, any>
}

export type AuditResult = {
  id?: string
  totalMonthlyCost: number
  breakdown: Record<string, number>
  recommendations: string[]
  createdAt?: string
}
