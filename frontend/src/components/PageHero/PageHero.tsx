'use client'

import { useEffect, useState, type ReactNode } from 'react'
import Image from '@/components/MediaImage'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import styles from './PageHero.module.css'

const DEFAULT_IMAGES = ['/images/robot.png', '/images/human.png', '/images/hand.png']

interface PageHeroProps {
  eyebrow: ReactNode
  title: ReactNode
  belowTitle?: ReactNode
  subtitle: string
  subtitleClassName?: string
  imageSrc?: string
  images?: string[]
  firstSlideContent?: ReactNode
  backgroundSlides?: { firstSlideAlt: string }
  imageSizes?: string
  roundImage?: boolean
  children?: ReactNode
  footerContent?: ReactNode
  imageContent?: ReactNode
  imageWrapClassName?: string
  rotationControl?: boolean
  compact?: boolean
}

export default function PageHero({
  eyebrow,
  title,
  belowTitle,
  subtitle,
  subtitleClassName,
  imageSrc,
  images,
  firstSlideContent,
  backgroundSlides,
  imageSizes = '(max-width: 767px) 90vw, 456px',
  roundImage = false,
  children,
  footerContent,
  imageContent,
  imageWrapClassName,
  rotationControl = false,
  compact = false,
}: PageHeroProps) {
  const suppliedImages = [...new Set((images?.length ? images : [imageSrc]).filter(
    (src): src is string => Boolean(src) && src !== '/images/placeholder.jpg',
  ))]
  const slides = suppliedImages.length > 1
    ? suppliedImages
    : [...new Set([...suppliedImages, ...DEFAULT_IMAGES])]
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const reducedMotion = useReducedMotion()
  const currentSrc = slides[index % slides.length]

  useEffect(() => {
    if (compact || imageContent || paused || reducedMotion || slides.length <= 1) return
    const timer = setInterval(() => setIndex((i) => (i + 1) % slides.length), 3500)
    return () => clearInterval(timer)
  }, [compact, imageContent, paused, reducedMotion, slides.length])

  return (
    <section className={`${styles.hero}${compact ? ` ${styles.compact}` : ''}`}>
      <div className="container-fluid">
        <div className={styles.inner}>
          <div className={styles.copy}>
            <p className={styles.eyebrow}>{eyebrow}</p>
            <h1 className={styles.title}>
              {title}
              <span className={styles.colorSquare} aria-hidden="true" />
            </h1>
            {belowTitle}
            <p className={[styles.subtitle, subtitleClassName].filter(Boolean).join(' ')}>{subtitle}</p>
            {children}
          </div>
          {!compact && <div className={styles.imageCol}>
            <div className={[styles.imageWrap, roundImage && styles.imageWrapRound, imageWrapClassName].filter(Boolean).join(' ')}>
              {imageContent ?? <AnimatePresence initial={false}>
                <motion.div
                  key={currentSrc}
                  className={styles.imageSlide}
                  style={backgroundSlides && {
                    backgroundImage: `url("${currentSrc}")`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat',
                  }}
                  role={backgroundSlides && index === 0 ? 'img' : undefined}
                  aria-label={index === 0 ? backgroundSlides?.firstSlideAlt : undefined}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reducedMotion ? 0 : 0.8 }}
                >
                  {!backgroundSlides && (index === 0 && firstSlideContent ? firstSlideContent : <Image
                    src={currentSrc}
                    alt=""
                    fill
                    sizes={imageSizes}
                    className={styles.image}
                    loading="eager"
                  />)}
                </motion.div>
              </AnimatePresence>}
            </div>
            {rotationControl && !imageContent && !reducedMotion && slides.length > 1 && (
              <button type="button" className={styles.rotationControl} onClick={() => setPaused(!paused)}>
                {paused ? 'Play slideshow' : 'Pause slideshow'}
              </button>
            )}
          </div>}
        </div>
        {footerContent}
      </div>
    </section>
  )
}
