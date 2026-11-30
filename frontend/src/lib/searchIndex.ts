import { localize } from '@/lib/i18n/localize'
import type { Locale } from '@/lib/i18n/routing'
import { articles } from './articles'
import { fieldSignals } from './fieldSignals'
import { certifications } from './certifications'
import { getAllNewsArticles } from './news'
import { getJobCards } from './jobsQueries'
import { robotWeekEvents } from './events'

export interface SearchResult {
  type: 'News' | 'Field Signal' | 'Certification' | 'Research' | 'Page' | 'Job'
  title: string
  excerpt: string
  url: string
  tag?: string
}

const STATIC_PAGES: SearchResult[] = [
  { type: 'Page', title: 'Events calendar · Robot Week NYC', excerpt: 'November 2026, December 2026 and January 2027. Explore the Robot Week NYC program, dates, eligibility and registration links.', url: '/calendar' },
  ...robotWeekEvents.map((event): SearchResult => ({
    type: 'Page', title: event.title,
    excerpt: `Robot Week NYC · November 17–22, 2026. ${event.summary} ${event.access}.`,
    url: event.url, tag: 'Robot Week NYC',
  })),
  { type: 'Page', title: 'Live Robot Lab', excerpt: 'Guided, hands-on experiences with real robots for schools, universities, organizations, and events.', url: '/live-robot-lab' },
  {
    type: 'Page',
    title: 'Research',
    excerpt: 'Original research, frameworks, and critical perspectives on the human side of robotics — published for the people designing what comes next.',
    url: '/research',
  },
  {
    type: 'Page',
    title: 'Robot Experience Design (RXD)',
    excerpt: 'A six-dimension model for evaluating robot interactions the way users actually experience them — built for practitioners, not engineers.',
    url: '/rxd',
  },
  {
    type: 'Page',
    title: 'Academy',
    excerpt: 'Explore RXDP for robot experience design and RDP for commercial robot deployment.',
    url: '/learn',
  },
  {
    type: 'Page',
    title: 'Robot Literacy',
    excerpt: 'What robot literacy means, why it matters, and how The Robot Age approaches the experience side of working with robots.',
    url: '/robot-literacy',
  },
  {
    type: 'Page',
    title: 'Summit',
    excerpt: 'A gathering for designers, strategists, and leaders shaping human-robot experience. Coming to New York City.',
    url: '/summit',
  },
  {
    type: 'Page',
    title: 'Enterprise',
    excerpt: 'Deployment readiness education for organizations introducing robots to their workforce.',
    url: '/enterprise',
  },
  {
    type: 'Page',
    title: 'Connect',
    excerpt: 'Get in touch with The Robot Age for research, press, speaking, or general enquiries.',
    url: '/connect',
  },
]

function score(query: string, fields: string[]): number {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean)
  const haystack = fields.join(' ').toLowerCase()
  return terms.reduce((acc, term) => {
    const re = new RegExp(term, 'g')
    return acc + (haystack.match(re) ?? []).length
  }, 0)
}

function titleScore(query: string, title: string): number {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean)
  return terms.reduce((acc, term) => {
    const re = new RegExp(term, 'g')
    return acc + (title.toLowerCase().match(re) ?? []).length * 3
  }, 0)
}

export async function runSearch(query: string, locale: Locale = 'en'): Promise<SearchResult[]> {
  if (!query.trim()) return []

  const newsArticles = getAllNewsArticles().map(a => localize(a, `/news/${a.slug}`, locale))

  const candidates: Array<SearchResult & { _score: number }> = []

  // News markdown articles
  for (const n of newsArticles) {
    const s = titleScore(query, n.title) + score(query, [n.excerpt, n.category])
    if (s > 0) candidates.push({ type: 'News', title: n.title, excerpt: n.excerpt, url: `/news/${n.slug}`, tag: n.category, _score: s })
  }

  // Static articles (research page)
  for (const a of articles.filter(a => a.category !== 'ARCHIVE').map(a => localize(a, `/research/${a.slug}`, locale))) {
    const s = titleScore(query, a.headline) + score(query, [a.body[0], a.category])
    if (s > 0) candidates.push({ type: 'Research', title: a.headline, excerpt: a.body[0], url: `/research/${a.slug}`, tag: a.category, _score: s })
  }

  // Field Signals
  for (const f of fieldSignals.map(a => localize(a, `/research/field-signals/${a.slug}`, locale))) {
    const s = titleScore(query, f.headline) + score(query, [f.body[0], f.refDimension])
    if (s > 0) candidates.push({ type: 'Field Signal', title: f.headline, excerpt: f.body[0], url: `/research/field-signals/${f.slug}`, tag: f.refDimension, _score: s })
  }

  // Certifications
  for (const c of certifications) {
    const moduleText = c.modules.map((m) => `${m.title} ${m.description}`).join(' ')
    const s = titleScore(query, c.name) + score(query, [c.description, c.overview, moduleText])
    if (s > 0) candidates.push({ type: 'Certification', title: c.name, excerpt: c.description, url: `/learn/${c.slug}`, tag: c.abbr, _score: s })
  }

  // Job listings. Search must keep working if Supabase is unreachable, so this block
  // degrades to no job results rather than failing the whole query.
  try {
    for (const job of (await getJobCards()).map(a => localize(a, `/jobs/${a.slug}`, locale))) {
      const s =
        titleScore(query, job.title) +
        score(query, [job.companyName, job.summary, job.roleFamilyLabel, ...job.tags])
      if (s > 0) {
        candidates.push({
          type: 'Job',
          title: `${job.title} — ${job.companyName}`,
          excerpt: job.summary,
          url: `/jobs/${job.slug}`,
          tag: job.roleFamilyLabel,
          _score: s,
        })
      }
    }
  } catch (error) {
    console.error('search: failed to load jobs', error)
  }

  // Static pages
  for (const p of STATIC_PAGES) {
    const s = titleScore(query, p.title) + score(query, [p.excerpt])
    if (s > 0) candidates.push({ ...p, _score: s })
  }

  return candidates
    .sort((a, b) => b._score - a._score)
    .map((candidate) => {
      const { _score, ...result } = candidate
      void _score
      return result
    })
}
