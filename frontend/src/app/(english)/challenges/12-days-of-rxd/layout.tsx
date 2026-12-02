import type { CSSProperties, ReactNode } from 'react'
import { randomInt } from 'node:crypto'
import { connection } from 'next/server'
import Nav from '@/components/Nav/Nav'
import Footer from '@/components/Footer/Footer'
import styles from './challenge.module.css'

export const dynamic = 'force-dynamic'

function snowDotStyle(): CSSProperties {
  const duration = randomInt(4200, 7601)
  return {
    left: `${randomInt(0, 10000) / 100}%`,
    '--size': `${randomInt(4, 13)}px`,
    '--duration': `${duration}ms`,
    // Negative delays put some dots mid-fall on arrival. Every dot finishes within ten seconds.
    '--delay': `${randomInt(-Math.floor(duration * 0.8), 10001 - duration)}ms`,
    '--sway': `${randomInt(-42, 43)}px`,
    '--drift': `${randomInt(-64, 65)}px`,
  } as CSSProperties
}

export default async function ChallengeLayout({ children }: { children: ReactNode }) {
  await connection()
  return <>
    <Nav pinned />
    <main className={styles.page}>
      <div className={styles.snow} aria-hidden="true" inert>
        {Array.from({ length: 80 }, (_, i) => (
          <span key={i} style={snowDotStyle()} />
        ))}
      </div>
      {children}
    </main>
    <Footer />
  </>
}
