// Minimal supabase client wrapper. Keep usage optional and tolerant of missing env.
import { createClient } from '@supabase/supabase-js'
import { AuditResult } from './types'

const url = process.env.SUPABASE_URL || ''
const key = process.env.SUPABASE_KEY || ''

let supabase: ReturnType<typeof createClient> | null = null
if (url && key) {
  supabase = createClient(url, key)
}

export async function saveAudit(result: AuditResult) {
  if (!supabase) return null
  const payload = { ...result }
  try {
    const { data, error } = await supabase.from('audits').insert([payload]).select().limit(1)
    if (error) throw error
    return data?.[0] ?? null
  } catch (e) {
    throw e
  }
}

export async function saveLead(lead: { email: string }) {
  if (!supabase) return null
  try {
    const { data, error } = await supabase.from('leads').insert([lead]).select().limit(1)
    if (error) throw error
    return data?.[0] ?? null
  } catch (e) {
    throw e
  }
}

export { supabase }
