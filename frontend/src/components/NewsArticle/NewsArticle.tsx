import { uiText } from '@/lib/i18n/messages'
import Link from 'next/link'
import MediaImage from '@/components/MediaImage'
import { contentHref } from '@/lib/i18n/localize'
import type { NewsArticle as NewsArticleType } from '@/lib/news'
import ShareButton from './ShareButton'
import WaitlistModal from './WaitlistModal'
import styles from './NewsArticle.module.css'
import type { Locale } from '@/lib/i18n/routing'

interface Props {
  article: NewsArticleType
  locale?: Locale
  originalHref?: string
}

export default function NewsArticle({ article, locale = 'en', originalHref }: Props) {
  const t = (text: string) => uiText(text, locale)
  return (
    <article className={styles.article}>

      {/* ── Header image with overlay ─────────────────────────────────────── */}
      <div className={styles.hero}>
        {article.headerImage && (
          <MediaImage
            src={article.headerImage}
            alt=""
            fill
            sizes="100vw"
            preload
            className={styles.heroImage}
          />
        )}
        <div className={styles.heroOverlay} />
        <div className={styles.heroContent}>
          <div className={styles.heroCategoryRow}>
            <span className={styles.heroCategory}>{article.category}</span>
            <span className={styles.heroDate}>{article.date}</span>
            {article.author && (
              <span className={styles.heroAuthor}>{article.author}</span>
            )}
          </div>
          <h1 className={styles.heroHeadline}>{article.title}</h1>
        </div>
      </div>

      <div className="container-fluid">
        <div className={styles.layout}>

          {/* ── Body ──────────────────────────────────────────────────────── */}
          <div className={styles.content}>
            {locale === 'es' && <p className={styles.translationNote}>{t("Traducido del inglés con IA. ")}<a href={`${originalHref}?lang=en`}>{t("Leer el original en inglés")}</a>.</p>}
            {article.audioUrl && (
              <section className={styles.audioPlayer} aria-label={t("Article narration")}>
                <p className={styles.audioLabel}>{t("Listen to this article")}</p>
                <audio controls preload="metadata" src={article.audioUrl} aria-label={`${t("Listen to this article")}: ${article.title}`}>{t("Your browser does not support audio playback.")}</audio>
                <p className={styles.audioDisclosure}>{t("AI-generated narration")}</p>
              </section>
            )}
            <div
              className={styles.markdown}
              dangerouslySetInnerHTML={{ __html: article.content }}
            />
            <div className={styles.back}>
              <Link href={locale === 'es' ? '/es' : '/'} className={styles.backLink}>
                {locale === 'es' ? '← Volver a las noticias' : '← Back to News'}
              </Link>
            </div>
          </div>

          {/* ── Sidebar ───────────────────────────────────────────────────── */}
          <aside className={styles.sidebar}>
            <p className={styles.sidebarLabel}>{t("Related")}</p>
            <nav className={styles.sidebarNav}>
              <Link href={contentHref("/learn#programs", locale)} className={styles.sidebarLink}>{t("Explore Professional Programs")}</Link>
              <Link href={contentHref("/robot-literacy", locale)} className={styles.sidebarLink}>{t("What is robot literacy?")}</Link>
              <Link href={contentHref("/live-robot-lab", locale)} className={styles.sidebarLink}>{t("Explore Live Robot Lab")}</Link>
              <ShareButton />
            </nav>
            <p className={styles.sidebarBlurb}>{t("Explore RXDP for robot experience design and RDP for commercial robot deployment.")}</p>
            <WaitlistModal />
          </aside>

        </div>
      </div>
    </article>
  )
}
