import Hub from '../Hub'
import { editionPath, intro, pageMeta, title, type Query } from '../presentation'

export const metadata = pageMeta(title + ' · 2026 challenge calendar', intro, editionPath)

export default async function Edition({ searchParams }: { searchParams: Promise<Query> }) {
  return <Hub query={await searchParams} />
}
