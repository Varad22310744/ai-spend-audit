"use client"
import React from 'react'

export default function ShareButton({ result }: { result: any }) {
  function share() {
    if (!result) return alert('Run an audit first')
    const id = result.id ?? `local-${Date.now()}`
    const url = `${location.origin}/audit/${id}`
    navigator.clipboard?.writeText(url)
    alert('Share URL copied to clipboard: ' + url)
  }

  return <button type="button" onClick={share}>Share</button>
}
