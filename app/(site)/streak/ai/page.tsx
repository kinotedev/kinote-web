'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

interface Recommendation {
  strengths?: string[]
  careerPaths?: string[]
  resources?: string[]
  actionItems?: string[]
  opportunities?: string[]
  text?: string
}

export default function AICoachPage() {
  const router = useRouter()
  const [streaks, setStreaks] = useState<any[]>([])
  const [selectedStreaks, setSelectedStreaks] = useState<number[]>([])
  const [goal, setGoal] = useState('')
  const [loading, setLoading] = useState(true)
  const [analyzing, setAnalyzing] = useState(false)
  const [error, setError] = useState('')
  const [recommendation, setRecommendation] = useState<Recommendation | null>(null)

  useEffect(() => {
    fetchStreaks()
  }, [])

  const fetchStreaks = async () => {
    try {
      const token = localStorage.getItem('accessToken')
      if (!token) {
        router.push('/login')
        return
      }

      const res = await fetch('/api/streak/list?limit=100', {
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

  const handleAnalyze = async () => {
    if (selectedStreaks.length === 0) {
      setError('Please select at least one activity')
      return
    }
    if (!goal) {
      setError('Please select a goal')
      return
    }

    setAnalyzing(true)
    setError('')
    setRecommendation(null)

    try {
      const token = localStorage.getItem('accessToken')
      const res = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ streakIds: selectedStreaks, goal }),
      })

      if (!res.ok) throw new Error('Analysis failed')
      const data = await res.json()
      setRecommendation(data.analysis)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setAnalyzing(false)
    }
  }

  const toggleStreak = (id: number) => {
    setSelectedStreaks((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-800 mb-8">AI Career Path Coach</h1>

        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Step 1: Select Activities</h2>
          {loading ? (
            <div className="text-gray-500">Loading activities...</div>
          ) : streaks.length === 0 ? (
            <div className="text-gray-500">
              No activities yet. <button
                onClick={() => router.push('/streak/start')}
                className="text-blue-600 hover:underline"
              >
                Start an activity
              </button>
            </div>
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {streaks.map((streak: any) => (
                <label key={streak.id} className="flex items-center p-3 hover:bg-gray-50 cursor-pointer rounded">
                  <input
                    type="checkbox"
                    checked={selectedStreaks.includes(streak.id)}
                    onChange={() => toggleStreak(streak.id)}
                    className="w-5 h-5 text-blue-600"
                  />
                  <span className="ml-3 text-gray-700">
                    {new Date(streak.date).toLocaleDateString()} - {streak.minutes} min
                  </span>
                </label>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Step 2: Select Goal</h2>
          <div className="space-y-2">
            {['career', 'contest', 'course'].map((g) => (
              <label key={g} className="flex items-center p-3 hover:bg-gray-50 cursor-pointer rounded">
                <input
                  type="radio"
                  name="goal"
                  value={g}
                  checked={goal === g}
                  onChange={(e) => setGoal(e.target.value)}
                  className="w-5 h-5 text-blue-600"
                />
                <span className="ml-3 text-gray-700 capitalize">{g}</span>
              </label>
            ))}
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        <button
          onClick={handleAnalyze}
          disabled={analyzing || selectedStreaks.length === 0 || !goal}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-3 rounded-lg transition"
        >
          {analyzing ? 'Analyzing with AI...' : 'Generate Recommendations'}
        </button>

        {recommendation && (
          <div className="mt-8 bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Your Personalized Recommendations</h2>

            {recommendation.strengths && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">🎯 Key Strengths</h3>
                <ul className="list-disc list-inside space-y-1 text-gray-700">
                  {recommendation.strengths.map((s: string, i: number) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            )}

            {recommendation.careerPaths && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">💼 Recommended Career Paths</h3>
                <ul className="list-disc list-inside space-y-1 text-gray-700">
                  {recommendation.careerPaths.map((p: string, i: number) => (
                    <li key={i}>{p}</li>
                  ))}
                </ul>
              </div>
            )}

            {recommendation.resources && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">📚 Learning Resources</h3>
                <ul className="list-disc list-inside space-y-1 text-gray-700">
                  {recommendation.resources.map((r: string, i: number) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
            )}

            {recommendation.actionItems && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">✅ Action Items (Next 3 Months)</h3>
                <ul className="list-disc list-inside space-y-1 text-gray-700">
                  {recommendation.actionItems.map((a: string, i: number) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              </div>
            )}

            {recommendation.opportunities && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">🚀 Opportunities</h3>
                <ul className="list-disc list-inside space-y-1 text-gray-700">
                  {recommendation.opportunities.map((opp: string, i: number) => (
                    <li key={i}>{opp}</li>
                  ))}
                </ul>
              </div>
            )}

            {recommendation.text && (
              <div className="bg-blue-50 border border-blue-200 p-4 rounded">
                <p className="text-gray-700">{recommendation.text}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
