'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

interface Todo {
  id: number
  title: string
  description?: string
  status: string
  priority?: number
  deadline?: string
  category?: string
  difficulty?: string
  createdAt: string
}

export default function TodoListPage() {
  const router = useRouter()
  const [todos, setTodos] = useState<Todo[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState({ category: '', difficulty: '', status: '' })
  const [page, setPage] = useState(1)

  useEffect(() => {
    fetchTodos()
  }, [search, filter, page])

  const fetchTodos = async () => {
    try {
      const token = localStorage.getItem('accessToken')
      if (!token) {
        router.push('/login')
        return
      }

      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
        ...(search && { search }),
        ...(filter.category && { category: filter.category }),
        ...(filter.difficulty && { difficulty: filter.difficulty }),
        ...(filter.status && { status: filter.status }),
      })

      const res = await fetch(`/api/todo/list?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (!res.ok) throw new Error('Failed to fetch todos')
      const data = await res.json()
      setTodos(data.todos)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const deleteTodo = async (id: number) => {
    try {
      const token = localStorage.getItem('accessToken')
      const res = await fetch(`/api/todo/delete`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok) {
        setTodos(todos.filter((t) => t.id !== id))
      }
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800">My Tasks</h1>
          <button
            onClick={() => router.push('/todo/create')}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium"
          >
            + Add Task
          </button>
        </div>

        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input
              type="text"
              placeholder="Search tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
            <select
              value={filter.category}
              onChange={(e) => setFilter({ ...filter, category: e.target.value })}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Categories</option>
              <option value="work">Work</option>
              <option value="personal">Personal</option>
              <option value="shopping">Shopping</option>
            </select>
            <select
              value={filter.difficulty}
              onChange={(e) => setFilter({ ...filter, difficulty: e.target.value })}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Difficulty</option>
              <option value="low">Low</option>
              <option value="middle">Medium</option>
              <option value="high">High</option>
            </select>
            <select
              value={filter.status}
              onChange={(e) => setFilter({ ...filter, status: e.target.value })}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Status</option>
              <option value="PENDING">Pending</option>
              <option value="DONE">Done</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12 text-gray-500">Loading tasks...</div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        ) : todos.length === 0 ? (
          <div className="bg-gray-100 rounded-lg p-12 text-center text-gray-600">
            <p>No tasks found. Create your first task to get started!</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {todos.map((todo) => (
              <div key={todo.id} className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-800">{todo.title}</h3>
                    {todo.description && <p className="text-gray-600 text-sm mt-1">{todo.description}</p>}
                    <div className="flex gap-2 mt-3">
                      {todo.category && (
                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                          {todo.category}
                        </span>
                      )}
                      {todo.difficulty && (
                        <span
                          className={`text-xs px-2 py-1 rounded ${
                            todo.difficulty === 'high'
                              ? 'bg-red-100 text-red-800'
                              : todo.difficulty === 'middle'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-green-100 text-green-800'
                          }`}
                        >
                          {todo.difficulty}
                        </span>
                      )}
                      <span
                        className={`text-xs px-2 py-1 rounded ${
                          todo.status === 'DONE'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {todo.status}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => router.push(`/todo/${todo.id}`)}
                      className="text-blue-600 hover:text-blue-800 font-medium"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteTodo(todo.id)}
                      className="text-red-600 hover:text-red-800 font-medium"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
