import { WeeklyChart } from '../charts/Charts'
const DAYS = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh']
export default function WeekBars({ counts, today, height = 140 }: { counts: Record<number, number>; today?: number; height?: number }) {
  return <WeeklyChart height={height + 44} data={DAYS.map((name, index) => ({ name, value: counts[index + 1] || 0, color: index + 1 === today ? 'var(--color-chart-primary)' : 'var(--color-brand-300)' }))} />
}
