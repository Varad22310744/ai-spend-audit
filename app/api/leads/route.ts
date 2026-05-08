import { saveLead } from '../../../lib/supabase'

export async function POST(req: Request) {
  try {
    const { email } = await req.json()
    if (!email) return new Response(JSON.stringify({ error: 'Missing email' }), { status: 400 })
    try {
      await saveLead({ email })
    } catch (e) {
      // swallow DB errors
    }
    return new Response(JSON.stringify({ ok: true }), { status: 200 })
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err?.message || 'Bad request' }), { status: 400 })
  }
}
