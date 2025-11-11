import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { verifyRefresh, signAccess, signRefresh, setRefreshCookie, clearRefreshCookie } from '@/lib/auth'

export async function POST(req: Request) {
  try {
    const cookie = req.headers.get('cookie') || ''
    const match = cookie.match(/refreshToken=([^;]+)/)
    if (!match) return NextResponse.json({ error: 'No token' }, { status: 401 })
    const token = match[1]
    const db = await prisma.refreshToken.findUnique({ where: { token } })
    if (!db) return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
    try {
      const payload: any = verifyRefresh(token) as any
      const userId = payload.sub
      const access = signAccess({ sub: userId })
      const newRefresh = signRefresh({ sub: userId })
      const expiresAt = new Date(Date.now() + (30 * 24 * 60 * 60 * 1000))
      await prisma.refreshToken.create({ data: { token: newRefresh, userId, expiresAt } })
      await prisma.refreshToken.delete({ where: { id: db.id } })
      const res = NextResponse.json({ accessToken: access })
      res.headers.set('Set-Cookie', setRefreshCookie(newRefresh))
      return res
    } catch (err) {
      await prisma.refreshToken.delete({ where: { id: db.id } }).catch(() => {})
      const r = NextResponse.json({ error: 'Invalid token' }, { status: 401 })
      r.headers.set('Set-Cookie', clearRefreshCookie())
      return r
    }
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
