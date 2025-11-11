'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

interface Streak {
  id: number
  date: string
  minutes: number
  proofUrl?: string
  verified: boolean
}

export default function StreakPage() {
  const router = useRouter()
  const [streaks, setStreaks] = useState<Streak[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [page, setPage] = useState(1)

  useEffect(() => {
    fetchStreaks()
  }, [page])

  const fetchStreaks = async () => {
    try {
      const token = localStorage.getItem('accessToken')
      if (!token) {
        router.push('/login')
        return
      }

      const res = await fetch(`/api/streak/list?page=${page}&limit=10`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (!res.ok) throw new Error('Failed to fetch streaks')
      const data = await res.json()
      setStreaks(data.streaks)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const totalMinutes = streaks.reduce((sum: number, s: any) => sum + s.minutes, 0)
  const verifiedCount = streaks.filter((s: any) => s.verified).length

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800">Activity Streak</h1>
          <button
            onClick={() => router.push('/streak/start')}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium"
          >
            + Start Activity
          </button>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-gray-600 text-sm mb-2">Total Minutes</div>
            <div className="text-3xl font-bold text-blue-600">{totalMinutes}</div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-gray-600 text-sm mb-2">Verified Activities</div>
            <div className="text-3xl font-bold text-green-600">{verifiedCount}</div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-gray-600 text-sm mb-2">Total Activities</div>
            <div className="text-3xl font-bold text-purple-600">{streaks.length}</div>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12 text-gray-500">Loading streaks...</div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        ) : streaks.length === 0 ? (
          <div className="bg-gray-100 rounded-lg p-12 text-center text-gray-600">
            <p>No activity streaks yet. Start your first activity!</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-100 border-b">
                <tr>
                  <th className="px-6 py-3 text-left font-semibold text-gray-800">Date</th>
                  <th className="px-6 py-3 text-left font-semibold text-gray-800">Minutes</th>
                  <th className="px-6 py-3 text-left font-semibold text-gray-800">Proof</th>
                  <th className="px-6 py-3 text-left font-semibold text-gray-800">Status</th>
                  <th className="px-6 py-3 text-left font-semibold text-gray-800">Actions</th>
                </tr>
              </thead>
              <tbody>
                {streaks.map((streak: any) => (
                  <tr key={streak.id} className="border-b hover:bg-gray-50">
                    <td className="px-6 py-3">
                      {new Date(streak.date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-3">{streak.minutes} min</td>
                    <td className="px-6 py-3">
                      {streak.proofUrl ? (
                        <a href={streak.proofUrl} className="text-blue-600 hover:underline">
                          View
                        </a>
                      ) : (
                        <span className="text-gray-500">-</span>
                      )}
                    </td>
                    <td className="px-6 py-3">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${
                          streak.verified
                            ? 'bg-green-100 text-green-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {streak.verified ? 'Verified' : 'Pending'}
                      </span>
                    </td>
                    <td className="px-6 py-3">
                      <button
                        onClick={() => router.push(`/streak/${streak.id}`)}
                        className="text-blue-600 hover:text-blue-800 font-medium"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
