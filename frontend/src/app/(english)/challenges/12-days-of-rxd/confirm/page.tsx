import { cookies } from 'next/headers'
import { validReceipt, confirmationCookie } from '@/lib/challenge/confirmation-receipt'
import { basePath } from '@/lib/challenge/calendar'
import Preference from '../Preference'
import { field, pageMeta, type Query } from '../presentation'

export const metadata = {
  ...pageMeta('Confirm challenge emails', 'Manage your 2026 Robot Experience Design challenge subscription.', basePath + '/confirm'),
  robots: { index: false, follow: false },
  referrer: 'no-referrer' as const,
}

export default async function Page({ searchParams }: { searchParams: Promise<Query> }) {
  const status = field(await searchParams, 'status')
  const confirmed = status === 'confirmed' && validReceipt((await cookies()).get(confirmationCookie)?.value)
  return <Preference operation="confirm" status={status} trackConfirmation={confirmed} />
}
