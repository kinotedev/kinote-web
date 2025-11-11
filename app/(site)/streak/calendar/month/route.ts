import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { verifyAccessFromReq } from '@/lib/middleware'

export async function GET(req: Request) {
  try {
    const user = await verifyAccessFromReq(req)
    const url = new URL(req.url)
    const month = parseInt(url.searchParams.get('month') || new Date().getMonth().toString())
    const year = parseInt(url.searchParams.get('year') || new Date().getFullYear().toString())
    const difficulty = url.searchParams.get('difficulty')

    const startDate = new Date(year, month, 1)
    const endDate = new Date(year, month + 1, 0, 23, 59, 59)

    const where: any = {
      userId: user.sub,
      startAt: { gte: startDate, lte: endDate },
    }
    if (difficulty) where.difficulty = difficulty

    const events = await prisma.calendarEvent.findMany({ where, orderBy: { startAt: 'asc' } })
    return NextResponse.json({ events, month, year })
  } catch (err) {
    console.error(err)
    if ((err as any).message === 'Unauthorized') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
