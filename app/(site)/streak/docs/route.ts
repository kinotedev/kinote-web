import { NextResponse } from 'next/server'
import { swaggerConfig } from '@/lib/swagger'

export function GET() {
  return NextResponse.json(swaggerConfig)
}
