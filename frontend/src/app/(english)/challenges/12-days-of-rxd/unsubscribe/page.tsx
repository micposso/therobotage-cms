import { basePath } from '@/lib/challenge/calendar'
import Preference from '../Preference'
import { field, pageMeta, type Query } from '../presentation'

export const metadata = {
  ...pageMeta('Unsubscribe from challenge emails', 'Manage your 2026 Robot Experience Design challenge subscription.', basePath + '/unsubscribe'),
  robots: { index: false, follow: false },
  referrer: 'no-referrer' as const,
}

export default async function Page({ searchParams }: { searchParams: Promise<Query> }) {
  return <Preference operation="unsubscribe" status={field(await searchParams, 'status')} />
}
