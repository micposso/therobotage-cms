import 'server-only'
import { days as scheduledDays } from './schedule'

export { basePath } from './schedule'

// Day 3 opened on the website ahead of its scheduled subscriber email.
export const days = scheduledDays.map(day => day.number === 3
  ? { ...day, releaseAt: '2026-12-03T05:31:00Z' }
  : day)
