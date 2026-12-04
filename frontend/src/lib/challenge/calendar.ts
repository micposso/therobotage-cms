import 'server-only'
import { days as scheduledDays } from './schedule'

export { basePath } from './schedule'

// Website publication can precede the scheduled subscriber email.
export const days = scheduledDays.map(day => day.number === 3
  ? { ...day, releaseAt: '2026-12-03T05:31:00Z' }
  : day.number === 4 ? { ...day, releaseAt: '2026-12-04T05:00:00Z' } : day)
