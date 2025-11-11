import { NextRequest } from 'next/server'
import { verifyAccess } from './auth'

export type AccessPayload = { sub: number; email?: string } | any

export async function verifyAccessFromReq(req: Request | NextRequest): Promise<AccessPayload> {
  // Try Authorization header first
  try {
    const auth = (req as any).headers?.get ? (req as any).headers.get('authorization') : undefined
    if (auth && auth.startsWith('Bearer ')) {
      const token = auth.slice(7)
      const payload = verifyAccess(token) as AccessPayload
      return payload
    }

    // fallback: check cookie header for accessToken (less common)
    const cookie = (req as any).headers?.get ? (req as any).headers.get('cookie') || '' : ''
    const match = cookie.match(/accessToken=([^;]+)/)
    if (match) {
      const payload = verifyAccess(match[1]) as AccessPayload
      return payload
    }

    throw new Error('Unauthorized')
  } catch (err) {
    throw new Error('Unauthorized')
  }
}
