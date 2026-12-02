import MediaImage from '@/components/MediaImage'
import type { Artwork } from '@/lib/challenge/schedule'
import styles from './challenge.module.css'

export default function ChallengeArtwork({ artwork, thumbnail = false }: { artwork?: Artwork; thumbnail?: boolean }) {
  return (
    <div className={styles.artwork} aria-hidden={!artwork || thumbnail || undefined}>
      {artwork && <MediaImage
        src={artwork.src}
        alt={thumbnail ? '' : artwork.alt}
        fill
        sizes={thumbnail ? '(max-width: 767px) 45vw, (max-width: 991px) 30vw, 24vw' : '(max-width: 767px) 90vw, 456px'}
        loading={thumbnail ? 'lazy' : 'eager'}
      />}
    </div>
  )
}
