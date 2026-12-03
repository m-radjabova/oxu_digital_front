import type { ReactNode } from 'react'
import CalendarTodayRoundedIcon from '@mui/icons-material/CalendarTodayRounded'
import CampusIllustration from '../CampusIllustration'
import { formatWeekdayDate, greeting } from '../../utils/date'

/** Dashboard sarlavhasi, asosiy amallar va keyingi dars bir qatorda. */
export default function DashboardHero({
  name,
  now,
  subtitle,
  badge,
  actions,
  aside,
}: {
  name: string
  now: Date
  subtitle: string
  badge?: ReactNode
  actions?: ReactNode
  aside?: ReactNode
}) {
  const firstName = name.trim().split(/\s+/)[0] || name

  return (
    <section className="relative isolate overflow-hidden border-b border-slate-200 text-slate-900">
      <div className="mx-auto grid w-full max-w-[1500px] items-center gap-5 py-6 sm:py-7 @[48rem]:grid-cols-[minmax(0,1fr)_minmax(100px,18%)_minmax(220px,30%)] xl:gap-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <CalendarTodayRoundedIcon sx={{ fontSize: 13 }} />
              {formatWeekdayDate(now, { year: true })}
            </span>
            {badge}
          </div>
          <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            {greeting(now)}, <span className="text-accent-ink">{firstName}</span>!
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500 sm:text-[15px]">{subtitle}</p>
          {actions && <div className="mt-4 flex flex-wrap gap-2">{actions}</div>}
        </div>
        <div aria-hidden="true" className="pointer-events-none relative hidden h-24 @[48rem]:flex min-w-0 items-end justify-center text-accent-ink @[48rem]:h-36">
          <CampusIllustration bg="var(--color-canvas)" className="relative h-16 w-full max-w-[17rem] opacity-60" />
        </div>
        {aside && <div className="min-w-0">{aside}</div>}
      </div>
    </section>
  )
}
