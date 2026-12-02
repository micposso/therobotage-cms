import { randomUUID } from 'node:crypto'
import { act } from '@/lib/challenge/actions'
import { basePath } from '@/lib/challenge/calendar'
import { confirmationCookie, issueReceipt, receiptLifetimeSeconds } from '@/lib/challenge/confirmation-receipt'

export async function POST(request: Request) {
  const response = await act(request, 'confirm')
  const path = basePath + '/confirm'
  if (response.headers.get('Location') === path + '?status=confirmed') {
    const secure = process.env.NODE_ENV === 'production' ? '; Secure' : ''
    response.headers.append('Set-Cookie', confirmationCookie + '=' + issueReceipt(randomUUID()) +
      '; HttpOnly; SameSite=Lax; Max-Age=' + receiptLifetimeSeconds + '; Path=' + path + secure)
  }
  return response
}
