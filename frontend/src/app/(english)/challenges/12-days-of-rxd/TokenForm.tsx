'use client'

import { useSyncExternalStore, useState } from 'react'
import alerts from '@/components/JobAlerts/JobAlertSignup.module.css'

function watchHash(update: () => void) {
  window.addEventListener('hashchange', update)
  return () => window.removeEventListener('hashchange', update)
}
type LinkWindow = Window & { __challengeEmailLink?: { path: string; token: string } }
function readToken() {
  const stored = (window as LinkWindow).__challengeEmailLink
  if (stored?.path === window.location.pathname.replace(/\/$/, '')) return stored.token
  return new URLSearchParams(window.location.hash.slice(1)).get('token') || ''
}

export default function TokenForm({ operation }: { operation: 'confirm' | 'unsubscribe' }) {
  const token = useSyncExternalStore(watchHash, readToken, () => null)
  const [pending, setPending] = useState(false)
  if (token === null) return <p role="status">Loading your email link…</p>
  if (!token) return <p role="alert">Open the complete link from your challenge email to continue.</p>
  return <form action={'/api/challenge/' + operation} method="post" onSubmit={() => {
    window.addEventListener('pagehide', () => {
      delete (window as LinkWindow).__challengeEmailLink
    }, { once: true })
    setPending(true)
  }}>
    <input type="hidden" name="token" value={token} />
    <button type="submit" className={alerts.submit} disabled={pending}>
      {pending ? 'Saving…' : operation === 'confirm' ? 'Confirm my subscription' : 'Unsubscribe from the 2026 edition'}
    </button>
  </form>
}
