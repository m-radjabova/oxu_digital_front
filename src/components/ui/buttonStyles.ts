export type ButtonVariant = 'primary' | 'secondary' | 'soft' | 'ghost' | 'danger' | 'dangerSoft' | 'dangerGhost' | 'success' | 'telegram'
export type ButtonSize = 'sm' | 'md' | 'lg'

const BASE = 'oxu-button relative isolate inline-flex select-none items-center justify-center gap-2 rounded-control font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:cursor-not-allowed disabled:opacity-55'

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'oxu-button-primary bg-action-primary text-white shadow-sm hover:bg-action-primary-hover',
  secondary: 'oxu-button-secondary border border-slate-200 bg-surface text-slate-700 hover:border-slate-300 hover:bg-slate-50',
  soft: 'bg-brand-50 text-brand-700 hover:bg-brand-100',
  ghost: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
  danger: 'bg-action-danger text-white shadow-sm hover:bg-action-danger-hover',
  dangerSoft: 'bg-rose-50 text-rose-700 hover:bg-rose-100',
  dangerGhost: 'text-rose-600 hover:bg-rose-50 hover:text-rose-700',
  success: 'bg-action-success text-white shadow-sm hover:bg-action-success-hover',
  telegram: 'bg-action-primary text-white hover:bg-action-primary-hover',
}

const SIZES: Record<ButtonSize, string> = {
  sm: 'min-h-11 sm:min-h-9 px-3 text-xs',
  md: 'h-11 px-4 text-sm',
  lg: 'h-12 px-5 text-sm',
}

export function buttonClass({
  variant = 'primary',
  size = 'md',
  className = '',
}: { variant?: ButtonVariant; size?: ButtonSize; className?: string } = {}) {
  return `${BASE} ${VARIANTS[variant]} ${SIZES[size]} ${className}`.trim()
}
