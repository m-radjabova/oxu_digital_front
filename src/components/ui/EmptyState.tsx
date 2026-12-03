import type { ReactNode } from 'react'
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined'
import CampusIllustration from '../CampusIllustration'

export default function EmptyState({
  icon,
  title,
  description,
  action,
  className = '',
}: {
  icon?: ReactNode
  title: string
  description?: string
  action?: ReactNode
  className?: string
}) {
  return (
    <div className={`flex flex-col items-center justify-center px-6 py-12 text-center ${className}`}>
      <div className="relative h-28 w-40 text-accent-ink">
        <CampusIllustration bg="var(--color-canvas)" className="size-full" />
        <span aria-hidden="true" className="absolute bottom-0 right-1 grid size-9 place-items-center rounded-control border border-slate-200 bg-surface text-accent-ink [&>svg]:size-5">{icon || <InboxOutlinedIcon />}</span>
      </div>
      <h3 className="mt-4 text-base font-semibold text-slate-900">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm leading-6 text-slate-500">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
