import { basePath } from '@/lib/challenge/calendar'
import Hub from './Hub'
import { intro, pageMeta, title, type Query } from './presentation'

export const metadata = pageMeta(title, intro, basePath)

export default async function Initiative({ searchParams }: { searchParams: Promise<Query> }) {
  return <Hub query={await searchParams} initiative />
}
