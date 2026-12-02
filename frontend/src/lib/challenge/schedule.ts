import { Temporal } from '@js-temporal/polyfill'
import briefs from './briefs.json'

export const basePath = '/challenges/12-days-of-rxd'
export const edition = '2026'
export const zone = 'America/New_York'
const start = Temporal.PlainDate.from('2026-12-01')
export type Artwork = { src: string; alt: string }
type Brief = (typeof briefs)[number] & { artwork?: Artwork }
const content: Brief[] = briefs
export const days = content.map((brief, index) => {
  const date = start.add({days: index})
  const instant = (day: Temporal.PlainDate, hour: number) => day.toZonedDateTime({
    timeZone: zone, plainTime: Temporal.PlainTime.from({hour}),
  }).toInstant().toString()
  return {...brief, number: index + 1, releaseAt: instant(date, 9), expiresAt: instant(date.add({days: 1}), 0)}
})
export const schedule = days.map(({number, releaseAt, expiresAt}) => ({number, releaseAt, expiresAt}))
export const finalRelease = days[days.length - 1].releaseAt
