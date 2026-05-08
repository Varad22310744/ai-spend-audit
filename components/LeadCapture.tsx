"use client"
import { useState } from 'react'

export default function LeadCapture() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<string | null>(null)

  async function submit(e: any) {
    e.preventDefault()
    try {
      const res = await fetch('/api/leads', { method: 'POST', body: JSON.stringify({ email }) })
      if (res.ok) setStatus('Thanks — we saved your email.')
      else setStatus('Failed to save email')
    } catch (e) {
      setStatus('Error saving email')
    }
  }

  return (
    <form onSubmit={submit} style={{display:'grid',gap:8,maxWidth:360}}>
      <label>
        Email:
        <input value={email} onChange={e=>setEmail(e.target.value)} />
      </label>
      <button type="submit">Save</button>
      {status && <div>{status}</div>}
    </form>
  )
}
