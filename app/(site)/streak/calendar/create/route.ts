import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { z } from 'zod'
import { verifyAccessFromReq } from '@/lib/middleware'

const schema = z.object({
  todoId: z.number().int(),
  difficulty: z.enum(['low', 'middle', 'high']).optional(),
})

export async function POST(req: Request) {
  try {
    const user = await verifyAccessFromReq(req)
    const body = await req.json()
    const s = schema.safeParse(body)
    if (!s.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 })

    const todo = await prisma.todo.findFirst({ where: { id: s.data.todoId, userId: user.sub } })
    if (!todo) return NextResponse.json({ error: 'Todo not found' }, { status: 404 })

    const event = await prisma.calendarEvent.create({
      data: {
        title: todo.title,
        startAt: todo.deadline || new Date(),
        endAt: todo.deadline,
        difficulty: s.data.difficulty || todo.difficulty,
        userId: user.sub,
      },
    })
    return NextResponse.json({ event }, { status: 201 })
  } catch (err) {
    console.error(err)
    if ((err as any).message === 'Unauthorized') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
