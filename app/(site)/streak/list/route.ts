import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { verifyAccessFromReq } from '@/lib/middleware'

export async function GET(req: Request) {
  try {
    const user = await verifyAccessFromReq(req)
    const url = new URL(req.url)
    const page = parseInt(url.searchParams.get('page') || '1')
    const limit = parseInt(url.searchParams.get('limit') || '10')

    const [streaks, total] = await Promise.all([
      prisma.streak.findMany({
        where: { userId: user.sub },
        orderBy: { date: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.streak.count({ where: { userId: user.sub } }),
    ])

    return NextResponse.json({
      streaks,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    })
  } catch (err) {
    console.error(err)
    if ((err as any).message === 'Unauthorized') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
