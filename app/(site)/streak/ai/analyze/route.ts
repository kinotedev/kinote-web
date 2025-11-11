import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { analyzeCareerPath } from '@/lib/openai'
import { z } from 'zod'
import { verifyAccessFromReq } from '@/lib/middleware'

const schema = z.object({
  streakIds: z.array(z.number().int()).min(1),
  goal: z.enum(['career', 'contest', 'course']),
})

export async function POST(req: Request) {
  try {
    const user = await verifyAccessFromReq(req)
    const body = await req.json()
    const s = schema.safeParse(body)
    if (!s.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 })

    const streaks = await prisma.streak.findMany({
      where: { id: { in: s.data.streakIds }, userId: user.sub },
    })
    if (streaks.length === 0) return NextResponse.json({ error: 'No streaks found' }, { status: 404 })

    const analysis = await analyzeCareerPath(streaks, s.data.goal)

    const result = await prisma.aIResult.create({
      data: {
        userId: user.sub,
        inputJson: { streakIds: s.data.streakIds, goal: s.data.goal } as any,
        resultJson: analysis as any,
      },
    })

    return NextResponse.json({ result, analysis }, { status: 200 })
  } catch (err) {
    console.error(err)
    if ((err as any).message === 'Unauthorized') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    if ((err as any).message.includes('OpenAI')) return NextResponse.json({ error: (err as any).message }, { status: 503 })
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
