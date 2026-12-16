import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import TodayRoundedIcon from '@mui/icons-material/TodayRounded'
import { api } from '../../lib/api'

type Task = { id: string; title: string; detail: string; link: string; tone: 'warning' | 'info' }

export default function TodayTasks() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    api<{ tasks: Task[] }>('/workspace/today-tasks')
      .then((result) => {
        if (!Array.isArray(result?.tasks)) throw new Error('Bugungi vazifalar javobi noto‘g‘ri.')
        if (active) setTasks(result.tasks)
      })
      .catch((requestError) => {
        if (active) setError(requestError instanceof Error ? requestError.message : 'Bugungi vazifalarni yuklab bo‘lmadi.')
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [retry])

  if (loading) return null
  if (error) return <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error} <button type="button" className="ml-2 underline" onClick={() => setRetry((value) => value + 1)}>Qayta urinish</button></p>
  if (!tasks.length) return null

  return (
    <section aria-labelledby="today-tasks-title" className="rounded-panel border border-slate-200 bg-surface p-4 sm:p-5">
      <div className="flex items-center gap-2">
        <span className="grid size-9 place-items-center rounded-xl bg-brand-50 text-brand-700"><TodayRoundedIcon sx={{ fontSize: 19 }} /></span>
        <div>
          <h2 id="today-tasks-title" className="text-sm font-bold text-slate-900">Bugungi ishlarim</h2>
          <p className="mt-0.5 text-xs text-slate-500">Diqqat talab qiladigan vazifalar</p>
        </div>
      </div>
      <div className="mt-3 grid gap-2 lg:grid-cols-3">
        {tasks.map((task) => (
          <Link key={task.id} to={task.link} className={`flex min-w-0 items-center justify-between gap-3 rounded-xl border px-3 py-3 text-sm transition hover:-translate-y-0.5 hover:shadow-card ${task.tone === 'warning' ? 'border-amber-200 bg-amber-50/60' : 'border-sky-200 bg-sky-50/60'}`}>
            <span className="min-w-0">
              <span className="block font-bold text-slate-900">{task.title}</span>
              <span className="mt-1 block truncate text-xs text-slate-500">{task.detail}</span>
            </span>
            <span aria-hidden="true" className="text-slate-400">›</span>
          </Link>
        ))}
      </div>
    </section>
  )
}
