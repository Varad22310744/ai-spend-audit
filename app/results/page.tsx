import AuditResults from '../../components/AuditResults'

export default async function ResultsPage() {
  return (
    <main style={{padding:40,fontFamily:'Arial, sans-serif'}}>
      <h1>Audit Results</h1>
      <p>Paste an audit ID or view recent results.</p>
      <AuditResults />
    </main>
  )
}
