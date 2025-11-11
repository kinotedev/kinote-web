import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import bcrypt from 'bcryptjs'
import { signAccess, signRefresh, setRefreshCookie } from '@/lib/auth'
import { z } from 'zod'

const schema = z.object({ email: z.string().email(), password: z.string().min(8) })
export async function POST(req: Request) {
  try {
    const body = await req.json()
    const s = schema.safeParse(body)
    if (!s.success) return NextResponse.json({ error: 'Invalid' }, { status: 400 })
    const { email, password } = s.data
    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
    const ok = await bcrypt.compare(password, user.password)
    if (!ok) return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })

    const accessToken = signAccess({ sub: user.id, email: user.email })
    const refreshToken = signRefresh({ sub: user.id })
    const expiresAt = new Date(Date.now() + (30 * 24 * 60 * 60 * 1000))
    await prisma.refreshToken.create({ data: { token: refreshToken, userId: user.id, expiresAt } })
    const res = NextResponse.json({ accessToken, user: { id: user.id, email: user.email, name: user.name } })
    res.headers.set('Set-Cookie', setRefreshCookie(refreshToken))
    return res
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
