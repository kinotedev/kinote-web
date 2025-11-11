'use client'

import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import type { SwaggerUIBundle } from 'swagger-ui-dist'

const SwaggerUI = dynamic(() => import('swagger-ui-react'), { ssr: false })

export default function DocsPage() {
  const [url, setUrl] = useState('')

  useEffect(() => {
    setUrl(`${typeof window !== 'undefined' ? window.location.origin : ''}/api/docs`)
  }, [])

  if (!url) return <div className="p-8 text-center">Loading API documentation...</div>

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-blue-600 text-white p-6">
        <h1 className="text-3xl font-bold">Kinote API Documentation</h1>
        <p className="text-blue-100 mt-2">Explore and test our REST API endpoints</p>
      </div>
      <div className="p-4">
        <SwaggerUI url={url} />
      </div>
    </div>
  )
}
