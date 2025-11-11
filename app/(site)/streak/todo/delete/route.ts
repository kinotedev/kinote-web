import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { verifyAccessFromReq } from '@/lib/middleware'

export async function DELETE(req: Request) {
  try {
    const user = await verifyAccessFromReq(req)
    const url = new URL(req.url)
    const id = parseInt(url.pathname.split('/').pop() || '')
    if (isNaN(id)) return NextResponse.json({ error: 'Invalid ID' }, { status: 400 })

    const todo = await prisma.todo.findFirst({ where: { id, userId: user.sub } })
    if (!todo) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    await prisma.todo.delete({ where: { id } })
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error(err)
    if ((err as any).message === 'Unauthorized') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
