import React from 'react'

export default function AuditResults({ data }: { data?: any }) {
  return (
    <section style={{maxWidth:800}}>
      {data ? (
        <div>
          <h2>Results</h2>
          <pre>{JSON.stringify(data, null, 2)}</pre>
        </div>
      ) : (
        <div>
          <p>No results available. Run an audit from the landing page.</p>
        </div>
      )}
    </section>
  )
}
