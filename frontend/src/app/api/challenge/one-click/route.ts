import { rpc, verify } from '@/lib/challenge/service'
export async function POST(request:Request) {
  try {
    const id=verify(new URL(request.url).searchParams.get('token') || '','unsubscribe')
    if (!id || (await request.formData()).get('List-Unsubscribe')!=='One-Click') return new Response(null,{status:400})
    return new Response(null,{status:await rpc('unsubscribe',{id}) ? 204:400})
  } catch {return new Response(null,{status:503})}
}
