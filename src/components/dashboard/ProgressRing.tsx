import type { ReactNode } from 'react'
import { DonutChart } from '../charts/Charts'
export default function ProgressRing({ value, size = 132, stroke = 12, label, color }: { value: number; size?: number; stroke?: number; label?: ReactNode; color?: string }) {
  const clamped = Math.min(100, Math.max(0, Number.isFinite(value) ? value : 0))
  const tone = color || (clamped >= 80 ? 'var(--color-status-success)' : clamped >= 60 ? 'var(--color-status-warning)' : 'var(--color-status-danger)')
  return <DonutChart title="Davomat foizi" size={size} stroke={stroke} label={label} data={[{ name: 'Davomat', value: clamped, color: tone }, { name: 'Qoldiq', value: 100 - clamped, color: 'var(--color-slate-100)' }]} />
}
