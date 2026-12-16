import type { ReactNode } from 'react'

export default function PageHeading({ eyebrow, title, description, icon, action }: {
  eyebrow: string
  title: string
  description: string
  icon?: ReactNode
  action?: ReactNode
}) {
  return (
    <section className="oxu-page-heading mb-6 flex flex-wrap items-start justify-between gap-x-6 gap-y-4 border-b border-slate-200 pb-5 pt-6 text-slate-900 sm:pt-7">
      <div className="flex min-w-0 flex-1 basis-72 items-start gap-3">
        {icon && <span className="grid size-10 shrink-0 place-items-center rounded-control border border-brand-100 bg-brand-50 text-accent-ink [&_svg]:size-5">{icon}</span>}
        <div className="min-w-0">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent-ink">{eyebrow}</span>
          <h1 className="mt-1 break-words font-display text-2xl font-semibold leading-tight tracking-tight text-slate-900 sm:text-[28px]">{title}</h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-500">{description}</p>
        </div>
      </div>
      {action && <div className="oxu-page-actions flex max-w-full flex-wrap items-center gap-2 self-center max-sm:w-full max-sm:[&>*]:w-full max-sm:[&_.oxu-button-primary]:flex-1">{action}</div>}
    </section>
  )
}

