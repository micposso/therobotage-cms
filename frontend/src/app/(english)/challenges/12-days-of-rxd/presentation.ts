import { cache } from 'react'
import type { Metadata } from 'next'
import { basePath, days } from '@/lib/challenge/calendar'
import { imageUrl } from '@/lib/image-assets'

export const editionPath = basePath + '/2026'
export const title = '12 Days of Robot Experience Design'
export const intro = 'Learn to design robot experiences in 12 days. Draw a route that keeps a bus stop clear, write a robot’s first words to a museum visitor, and design a way for someone to decline a recording.'
export const dayPath = (n: number) => editionPath + '/day-' + String(n).padStart(2, '0')
export type Query = Record<string, string | string[] | undefined>
export function field(query: Query, name: string) {
  return typeof query[name] === 'string' ? query[name] : ''
}
const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', timeZone: 'America/New_York' })
const timeFormat = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZoneName: 'short', timeZone: 'America/New_York' })
export function displayDate(instant: string) { return dateFormat.format(new Date(instant)) }
export function opening(instant: string) { return displayDate(instant) + ' at ' + timeFormat.format(new Date(instant)) }
export function pageMeta(name: string, description: string, canonical: string): Metadata {
  const image = { url: imageUrl('/images/academy/rpdp-designers-social.jpg'), width: 1200, height: 630, alt: 'Designers reviewing robot interaction sketches.' }
  return {
    title: name, description, alternates: { canonical },
    openGraph: { title: name, description, url: canonical, images: [image] },
    twitter: { card: 'summary_large_image', title: name, description, images: [image] },
  }
}

// One server timestamp for metadata and all segments of this request.
export const requestTime = cache(() => {
  const now = Date.now()
  if (process.env.NODE_ENV !== 'development') return now
  const preview = days.find(day => String(day.number) === process.env.CHALLENGE_PREVIEW_DAY)
  return preview ? Math.max(now, Date.parse(preview.releaseAt)) : now
})
