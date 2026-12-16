import Badge from './ui/Badge'
import { Link } from 'react-router-dom'
import { getTodayDateKey } from '../utils/date'
import SwapHorizRoundedIcon from '@mui/icons-material/SwapHorizRounded'
export type SubstitutionEntry = { id: string; subject: string; groups: string[]; date: string; period: number; originalTeacher: string; reason: string; hours: number; completed: boolean }
export default function SubstitutionWorkload({ items }: { items: SubstitutionEntry[] }) {
  const completed = items.filter(item => item.completed).reduce((sum, item) => sum + item.hours, 0)
  const planned = items.reduce((sum, item) => sum + item.hours, 0)
  return (
    <section aria-label="O‘rinbosarlik darslari" className="min-w-0 overflow-hidden rounded-panel border border-slate-200 bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 px-4 py-4 sm:px-5">
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-control bg-accent-soft text-accent-ink"><SwapHorizRoundedIcon sx={{ fontSize: 22 }} /></span>
          <div><h2 className="text-base font-semibold text-slate-900">O‘rinbosarlik darslari</h2><p className="mt-0.5 text-xs text-slate-500">Tanlangan davrda boshqa o‘qituvchi o‘rniga biriktirilgan darslar</p></div>
        </div>
        {items.length > 0 && <span className="rounded-full bg-surface-muted px-3 py-1 text-xs font-medium text-slate-600">{items.length} ta dars</span>}
      </div>
      {items.length > 0 && <div className="flex flex-wrap gap-x-6 gap-y-2 border-b border-slate-100 bg-surface-muted/50 px-4 py-3 text-xs sm:px-5"><p className="text-slate-500">Jami biriktirilgan <strong className="ml-2 tabular-nums text-slate-900">{planned} soat</strong></p><p className="text-slate-500">O‘tilgan <strong className="ml-2 tabular-nums text-emerald-700">{completed} soat</strong></p><p className="text-slate-500">Kutilayotgan <strong className="ml-2 tabular-nums text-slate-900">{planned - completed} soat</strong></p></div>}
      {!items.length ? <p className="p-5 text-sm text-slate-500">Tanlangan davrda o‘rinbosarlik darslari yo‘q.</p> : <ul className="divide-y divide-slate-100">
        {[...items].sort((a, b) => a.date.localeCompare(b.date) || a.period - b.period).map(item => <li key={item.id} className="grid min-w-0 gap-3 p-4 sm:grid-cols-[112px_minmax(0,1fr)_auto] sm:gap-5 sm:p-5">
          <div className="flex items-center gap-2 text-xs sm:flex-col sm:items-start sm:justify-center sm:border-r sm:border-slate-200 sm:pr-4"><p className="font-semibold text-slate-800">{new Intl.DateTimeFormat('uz-UZ', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(`${item.date}T12:00:00+05:00`))}</p><p className="text-slate-500">{item.period}-para</p></div>
          <div className="min-w-0"><div className="flex flex-wrap items-baseline gap-x-3 gap-y-1"><h3 className="text-sm font-semibold text-slate-900">{item.subject}</h3><span className="text-xs text-slate-500">{item.groups.join(', ')}</span></div><p className="mt-1.5 text-xs leading-5 text-slate-500"><span className="font-medium text-slate-700">{item.originalTeacher || 'O‘qituvchi'}</span> o‘rniga</p><p className="mt-1 break-words text-xs leading-5 text-slate-500">Sabab: {item.reason || 'Ko‘rsatilmagan'}</p></div>
          <div className="flex items-center gap-3 sm:flex-col sm:items-end sm:justify-center"><p className="text-sm font-semibold tabular-nums text-slate-900">{item.hours} soat</p><Badge tone={item.completed ? 'success' : 'warning'}>{item.completed ? 'O‘tilgan' : 'Davomat kutilmoqda'}</Badge>{item.date === getTodayDateKey() && <Link className="text-xs font-semibold text-accent-ink underline" to={`/teacher/attendance/${item.id}?date=${item.date}`}>{item.completed ? 'Davomatni ko‘rish' : 'Davomat olish'}</Link>}</div>
        </li>)}
      </ul>}
      <p className="border-t border-slate-100 px-4 py-3 text-xs leading-5 text-slate-500 sm:px-5">Bu soatlar umumiy yuklamaga kiritilgan, qayta qo‘shilmaydi.</p>
    </section>
  )
}
