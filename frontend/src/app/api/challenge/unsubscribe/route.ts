import { act } from '@/lib/challenge/actions'
export function POST(request:Request) {
  return act(request,'unsubscribe')
}
