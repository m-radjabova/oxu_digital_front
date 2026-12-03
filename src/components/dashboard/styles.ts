export const heroActionClass =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-control border border-slate-200 bg-surface px-4 text-sm font-semibold text-slate-700 transition hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring'

export const heroPrimaryActionClass =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-control bg-action-primary px-4 text-sm font-semibold text-white transition hover:bg-action-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring'

export type DashboardTone = 'brand' | 'sky' | 'emerald' | 'amber' | 'rose' | 'indigo'

export const TONE_ICON: Record<DashboardTone, string> = {
  brand: 'bg-brand-50 text-brand-600 ring-brand-100',
  sky: 'bg-sky-50 text-sky-600 ring-sky-100',
  emerald: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
  amber: 'bg-amber-50 text-amber-600 ring-amber-100',
  rose: 'bg-rose-50 text-rose-600 ring-rose-100',
  indigo: 'bg-indigo-50 text-indigo-600 ring-indigo-100',
}

export const TONE_GLOW: Record<DashboardTone, string> = {
  brand: 'bg-brand-200/50',
  sky: 'bg-sky-200/50',
  emerald: 'bg-emerald-200/50',
  amber: 'bg-amber-200/50',
  rose: 'bg-rose-200/50',
  indigo: 'bg-indigo-200/50',
}

const FALLBACK_COLOR = '#3B82F6'

export function subjectColor(color?: string) {
  return color && /^#[0-9a-fA-F]{6}$/.test(color) ? color : FALLBACK_COLOR
}
