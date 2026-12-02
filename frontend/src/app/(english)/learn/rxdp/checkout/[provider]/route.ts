import { rxdpCheckout } from '@/lib/rxdp-checkout'

export async function GET(request: Request, { params }: { params: Promise<{ provider: string }> }) {
  const { provider } = await params
  const audience = new URL(request.url).searchParams.get('audience')
  const headers = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' }
  if ((provider !== 'stripe' && provider !== 'paypal') || (audience !== 'professional' && audience !== 'student')) {
    return new Response('Checkout option not found.', { status: 404, headers })
  }
  const config = rxdpCheckout()
  const url = config.links[provider][audience]
  if (!config.ready || !url) return new Response('Paid enrollment is not open. Register your interest at /learn/rxdp.', { status: 503, headers })
  // Standard tuition only; preserved founding offers are issued individually using the recorded quote.
  return new Response(null, { status: 303, headers: { ...headers, Location: url } })
}
