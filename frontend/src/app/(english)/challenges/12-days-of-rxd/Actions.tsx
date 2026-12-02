'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import cards from '@/components/Certification/Certification.module.css'
import styles from './challenge.module.css'

function track(event: string) {
  try {
    const prefs = JSON.parse(localStorage.getItem('tra-cookie-consent') || 'null')
    if (prefs?.version === 1 && prefs.analytics === true) {
      (window as Window & { dataLayer?: object[] }).dataLayer?.push({ event, edition: '2026' })
    }
  } catch { /* Optional analytics. */ }
}

export function ConfirmedEvent() {
  const sent = useRef(false)
  useEffect(() => {
    if (!sent.current) {
      sent.current = true
      track('rxd_challenge_signup_confirmed')
      const url = new URL(window.location.href)
      url.searchParams.set('status', 'already')
      window.history.replaceState(window.history.state, '', url)
    }
  }, [])
  return null
}

export function CourseLink({ inline = false }: { inline?: boolean }) {
  return <Link className={inline ? styles.inlineLink : cards.headerCta} href="/learn/rxdp" onClick={() => track('rxd_challenge_course_click')}>{inline ? '2027 Robot Experience Design Practitioner (RXDP) certification course' : 'Explore the RXDP program'}</Link>
}

export function CopyLink({ path }: { path: string }) {
  const [message, setMessage] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(new URL(path, 'https://therobotage.com').href)
      setMessage('Link copied.')
    } catch {
      setMessage('Copy this page’s address from your browser.')
    }
  }
  return <div className={styles.actions}>
    <button className={`${cards.headerCta} ${styles.copy}`} onClick={copy}>Copy link</button>
    <span role="status">{message}</span>
  </div>
}
