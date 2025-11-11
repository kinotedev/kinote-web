import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { z } from 'zod'
import { verifyAccessFromReq } from '@/lib/middleware'

const schema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  status: z.enum(['PENDING', 'DONE']).optional(),
  priority: z.number().int().min(1).max(5).optional(),
  deadline: z.string().optional(),
  category: z.string().optional(),
  difficulty: z.enum(['low', 'middle', 'high']).optional(),
})

export async function PUT(req: Request) {
  try {
    const user = await verifyAccessFromReq(req)
    const url = new URL(req.url)
    const id = parseInt(url.pathname.split('/').pop() || '')
    if (isNaN(id)) return NextResponse.json({ error: 'Invalid ID' }, { status: 400 })

    const body = await req.json()
    const s = schema.safeParse(body)
    if (!s.success) return NextResponse.json({ error: 'Invalid input', details: s.error.flatten() }, { status: 400 })

    const todo = await prisma.todo.findFirst({ where: { id, userId: user.sub } })
    if (!todo) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    const updated = await prisma.todo.update({
      where: { id },
      data: {
        ...s.data,
        deadline: s.data.deadline ? new Date(s.data.deadline) : todo.deadline,
      },
    })
    return NextResponse.json({ todo: updated })
  } catch (err) {
    console.error(err)
    if ((err as any).message === 'Unauthorized') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
