import type { Redirect } from 'next/dist/lib/load-custom-routes'

/**
 * App-level permanent redirects.
 *
 * Add entries here to manage all URL changes and legacy aliases in one place.
 * Each redirect is a 308 permanent redirect unless you set `permanent: false`.
 *
 * Format:
 *   { source: '/old-path', destination: '/new-path', permanent: true }
 *
 * For external destinations use a full URL as the destination.
 */
const redirects: Redirect[] = [
  // Query strings pass through; unchanged fragment IDs preserve campaign bookmarks.
  { source: '/learn/rpdp/curriculum', destination: '/learn/rxdp#curriculum', permanent: true },
  { source: '/es/learn/rpdp/curriculum', destination: '/es/learn/rxdp#curriculum', permanent: true },
  { source: '/learn/rpdp', destination: '/learn/rxdp', permanent: true },
  { source: '/es/learn/rpdp', destination: '/es/learn/rxdp', permanent: true },
  { source: '/notify', destination: '/learn#academy-updates', permanent: true },
  { source: '/es/notify', destination: '/es/learn#academy-updates', permanent: true },
  // ── Robot literacy page ─────────────────────────────────────────────────
  // Old naming leaned toward the technical field; the new URL centers the human experience.
  { source: '/robotics-literacy', destination: '/robot-literacy', permanent: true },

  // ── RXD framework page ───────────────────────────────────────────────────
  // Old short URL shared in early LinkedIn outreach
  { source: '/href', destination: '/rxd', permanent: true },
  // Alternate short URL used in some early cold DM campaigns
  { source: '/hrx', destination: '/rxd', permanent: true },

  // ── RXD white paper PDF ──────────────────────────────────────────────────
  { source: '/pdf/rxd-therobotage-v2.pdf', destination: '/rxd#whitepaper', permanent: false },
  // Old PDF filename — redirect anyone who bookmarked the original link
  { source: '/pdf/href-therobotage-v2.pdf', destination: '/rxd#whitepaper', permanent: false },
]

export default redirects
