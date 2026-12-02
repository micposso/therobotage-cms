'use client'

import { useState, useEffect, useCallback } from 'react'
import Image from '@/components/MediaImage'
import styles from './RxdDimensionsGrid.module.css'
import { useCopy } from '@/lib/i18n/useCopy'

import { DIMENSIONS, type Dimension } from '@/lib/rxd/dimensions'

export default function RxdDimensionsGrid() {
  const { t } = useCopy()
  const [active, setActive] = useState<Dimension | null>(null)

  const close = useCallback(() => setActive(null), [])

  useEffect(() => {
    if (!active) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [active, close])

  return (
    <>
      <div className={styles.dimensionsGrid}>
        {DIMENSIONS.map((dim) => (
          <button
            key={dim.number}
            className={styles.dimensionCard}
            onClick={() => setActive(dim)}
            aria-label={`Learn more about ${dim.title}`}
          >
            <div className={styles.dimensionCardText}>
              <span className={styles.dimensionNumber}>{dim.number}</span>
              <h2 className={styles.dimensionTitle}>{t(dim.title)}</h2>
              <p className={styles.dimensionDescription}>{t(dim.description)}</p>
            </div>
            <div className={styles.dimensionCardImageWrap}>
              <Image
                src={dim.image}
                alt={dim.title}
                fill
                className={styles.dimensionCardImage}
                sizes="160px"
              />
            </div>
          </button>
        ))}
      </div>

      {active && (
        <div
          className={styles.overlay}
          onClick={close}
          role="dialog"
          aria-modal="true"
          aria-label={active.title}
        >
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <button className={styles.closeButton} onClick={close} aria-label="Close">
              &#215;
            </button>
            <div className={styles.modalImageWrap}>
              <Image
                src={active.image}
                alt={active.title}
                fill
                className={styles.modalImage}
                sizes="(max-width: 640px) 100vw, 640px"
              />
            </div>
            <div className={styles.modalContent}>
              <span className={styles.modalNumber}>{active.number}</span>
              <h3 className={styles.modalTitle}>{t(active.title)}</h3>
              <p className={styles.modalBody}>{t(active.body)}</p>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
