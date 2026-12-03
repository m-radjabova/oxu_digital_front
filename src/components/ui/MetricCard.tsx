import type { CSSProperties, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import ArrowOutwardRoundedIcon from '@mui/icons-material/ArrowOutwardRounded'
import { Skeleton } from './Skeleton'

export type MetricTone = 'brand' | 'sky' | 'emerald' | 'amber' | 'rose' | 'indigo' | 'slate'

export default function MetricCard({ icon, label, value, hint, tone = 'brand', to, loading = false, delay = 0 }: {
  icon: ReactNode; label: string; value: ReactNode; hint?: ReactNode; tone?: MetricTone
  to?: string; loading?: boolean; delay?: number
}) {
  const style = { '--metric-ink': `var(--color-${tone}-700)`, animationDelay: `${delay}ms` } as CSSProperties
  const className = `metric-card group relative block min-w-0 rounded-panel border border-slate-200 bg-surface p-3 sm:p-4 ${to ? 'transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-focus-ring' : ''}`
  const body = (
    <>
      <div className="flex items-center gap-2.5 sm:gap-3">
        <span className="grid size-8 shrink-0 place-items-center rounded-control bg-accent-soft [&_svg]:size-4 sm:size-10 sm:[&_svg]:size-5" style={{ color: 'var(--metric-ink)' }} aria-hidden="true">
          {icon}
        </span>
        <div className="min-w-0">
          <p className="break-words text-xs font-semibold leading-snug text-slate-600">{label}</p>
          {loading ? <Skeleton className="mt-1 h-7 w-12 max-w-full" /> : <p className="mt-0.5 break-words text-xl font-semibold leading-tight tabular-nums text-slate-900 sm:text-2xl">{value}</p>}
        </div>
      </div>
      <div className="mt-2 flex min-h-4 items-center justify-between gap-1.5">
        <span className="min-w-0 text-xs leading-4 text-slate-500">{hint}</span>
        {to && <ArrowOutwardRoundedIcon className="shrink-0 text-slate-500 transition-colors group-hover:text-accent-ink" sx={{ fontSize: 14 }} aria-hidden="true" />}
      </div>
    </>
  )
  return to ? <Link to={to} className={className} style={style}>{body}</Link> : <div className={className} style={style}>{body}</div>
}
