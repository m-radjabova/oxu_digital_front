import type { HTMLAttributes, ReactNode } from 'react'
import IconTile from './IconTile'

export default function Card({ className = '', ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`oxu-surface min-w-0 rounded-panel border border-slate-200 bg-surface shadow-card ${className}`} {...rest} />
}

export function SectionHeader({
  title,
  description,
  action,
  icon,
}: {
  title: string
  description?: string
  action?: ReactNode
  icon?: ReactNode
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex min-w-0 items-start gap-2.5">
        {icon && (
          <IconTile className="size-10 border border-brand-100 bg-brand-50 text-brand-700">
            {icon}
          </IconTile>
        )}
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-slate-900 sm:text-lg">{title}</h2>
          {description && <p className="mt-1 text-sm leading-6 text-slate-500">{description}</p>}
        </div>
      </div>
      {action}
    </div>
  )
}
