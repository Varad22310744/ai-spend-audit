import { use } from 'react'

type Props = { params: { id: string } }

export default function AuditSharePage({ params }: Props) {
  const { id } = params
  return (
    <main style={{padding:40,fontFamily:'Arial, sans-serif'}}>
      <h1>Shared Audit</h1>
      <p>Public link for audit ID: {id}</p>
      <pre>{JSON.stringify({ id }, null, 2)}</pre>
    </main>
  )
}
