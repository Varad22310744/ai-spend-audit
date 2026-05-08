"use client"
import { useState } from 'react'
import ShareButton from './ShareButton'

export default function SpendForm() {
  const [openai, setOpenai] = useState(0)
  const [aws, setAws] = useState(0)
  const [result, setResult] = useState<any>(null)

  async function submit(e: any) {
    e.preventDefault()
    const payload = { details: { openai: Number(openai), aws: Number(aws) } }
    const res = await fetch('/api/audit', { method: 'POST', body: JSON.stringify(payload) })
    const json = await res.json()
    setResult(json)
  }

  return (
    <form onSubmit={submit} style={{display:'grid',gap:12,maxWidth:480}}>
      <label>
        OpenAI monthly units (approx):
        <input type="number" value={openai} onChange={e=>setOpenai(Number(e.target.value))} />
      </label>
      <label>
        AWS monthly cost estimate (USD):
        <input type="number" value={aws} onChange={e=>setAws(Number(e.target.value))} />
      </label>
      <div style={{display:'flex',gap:8}}>
        <button type="submit">Run Audit</button>
        <ShareButton result={result} />
      </div>
      {result && (
        <pre style={{whiteSpace:'pre-wrap'}}>{JSON.stringify(result, null, 2)}</pre>
      )}
    </form>
  )
}
