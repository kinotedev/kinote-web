import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { verifyAccessFromReq } from '@/lib/middleware'

export async function GET(req: Request) {
  try {
    const user = await verifyAccessFromReq(req)
    const url = new URL(req.url)
    const search = url.searchParams.get('search') || ''
    const category = url.searchParams.get('category')
    const difficulty = url.searchParams.get('difficulty')
    const status = url.searchParams.get('status')
    const sortBy = url.searchParams.get('sortBy') || 'createdAt'
    const order = (url.searchParams.get('order') as 'asc' | 'desc') || 'desc'
    const page = parseInt(url.searchParams.get('page') || '1')
    const limit = parseInt(url.searchParams.get('limit') || '10')

    const where: any = { userId: user.sub }
    if (search) where.OR = [{ title: { contains: search } }, { description: { contains: search } }]
    if (category) where.category = category
    if (difficulty) where.difficulty = difficulty
    if (status) where.status = status

    const [todos, total] = await Promise.all([
      prisma.todo.findMany({
        where,
        orderBy: { [sortBy]: order },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.todo.count({ where }),
    ])

    return NextResponse.json({
      todos,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    })
  } catch (err) {
    console.error(err)
    if ((err as any).message === 'Unauthorized') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
