import { runAudit } from '../../../lib/audit-engine'
import { saveAudit } from '../../../lib/supabase'

export async function POST(req: Request) {
  try {
    const payload = await req.json()
    const result = await runAudit(payload)
    // attempt to save, but don't fail if DB is unavailable
    try {
      const saved = await saveAudit(result)
      if (saved?.id) result.id = saved.id
    } catch (e) {
      // ignore DB errors
    }
    return new Response(JSON.stringify(result), { status: 200 })
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err?.message || 'Bad request' }), { status: 400 })
  }
}
