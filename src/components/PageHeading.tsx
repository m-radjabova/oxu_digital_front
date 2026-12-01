import type { ReactNode } from 'react'

export default function PageHeading({ eyebrow, title, description, icon, action }: {
  eyebrow: string
  title: string
  description: string
  icon?: ReactNode
  action?: ReactNode
}) {
  return (
    <section className="relative isolate mx-[calc(50%_-_50cqw)] mb-4 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/70 bg-surface px-3 py-5 text-slate-900 sm:px-5 sm:py-6 lg:px-6">
      <div className="flex min-w-0 flex-1 basis-72 items-start gap-3 sm:gap-4">
        {icon && <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-brand-200/60 bg-brand-50 text-brand-600 sm:size-12 [&_svg]:size-6">{icon}</span>}
        <div className="min-w-0">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[.1em] text-brand-600 before:size-1.5 before:rounded-full before:bg-brand-500">{eyebrow}</span>
          <h1 className="mt-1.5 break-words font-display text-xl font-semibold leading-tight tracking-tight text-slate-900 sm:text-2xl">{title}</h1>
          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-slate-500 sm:text-sm">{description}</p>
        </div>
      </div>
      {action && <div className="relative flex max-w-full flex-wrap items-center gap-2 max-sm:w-full">{action}</div>}
    </section>
  )
}
