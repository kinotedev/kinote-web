import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { z } from 'zod'
import { verifyAccessFromReq } from '@/lib/middleware'

const schema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  deadline: z.string().optional(),
  priority: z.number().int().min(1).max(5).optional(),
  category: z.string().optional(),
  difficulty: z.enum(['low', 'middle', 'high']).optional(),
})

export async function POST(req: Request) {
  try {
    const user = await verifyAccessFromReq(req)
    const body = await req.json()
    const s = schema.safeParse(body)
    if (!s.success) return NextResponse.json({ error: 'Invalid input', details: s.error.flatten() }, { status: 400 })
    const todo = await prisma.todo.create({
      data: {
        ...s.data,
        userId: user.sub,
        deadline: s.data.deadline ? new Date(s.data.deadline) : null,
      },
    })
    return NextResponse.json({ todo }, { status: 201 })
  } catch (err) {
    console.error(err)
    if ((err as any).message === 'Unauthorized') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
