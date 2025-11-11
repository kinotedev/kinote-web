import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { z } from 'zod'
import { verifyAccessFromReq } from '@/lib/middleware'

const schema = z.object({
  date: z.string(),
  minutes: z.number().int().min(1),
  proofUrl: z.string().optional(),
})

export async function POST(req: Request) {
  try {
    const user = await verifyAccessFromReq(req)
    const body = await req.json()
    const s = schema.safeParse(body)
    if (!s.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 })

    const streak = await prisma.streak.create({
      data: {
        userId: user.sub,
        date: new Date(s.data.date),
        minutes: s.data.minutes,
        proofUrl: s.data.proofUrl,
      },
    })
    return NextResponse.json({ streak }, { status: 201 })
  } catch (err) {
    console.error(err)
    if ((err as any).message === 'Unauthorized') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
