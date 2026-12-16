import { render, screen, within } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'
import WorkloadPage from '../src/pages/teacher/WorkloadPage'
const { api } = vi.hoisted(() => ({ api: vi.fn() }))
vi.mock('../src/lib/api', () => ({ api, apiDownload: vi.fn() }))
vi.mock('../src/lib/realtime', () => ({ subscribeToRealtime: () => () => {} }))
beforeEach(() => api.mockReset())
const data = {
  year: 2026, years: [2026], semester: 'fall',
  teacher: { name: 'Namuna o‘qituvchi', email: 'example@test.uz', departments: ['Sinov kafedrasi'] },
  position: { label: 'Assistent', hours: 800 }, employmentShare: 0.5,
  totals: { lecture: 120, practice: 80, lab: 0, total: 200 }, annual: { lecture: 120, practice: 80, lab: 0, total: 200 }, rows: [],
  quota: { expected: 400, planned: 200, completed: 120, remaining: 200, excess: 0, toComplete: 280, status: 'under' },
}
it('presents actual annual plan progress with an accessible label and an incomplete status', async () => {
  api.mockImplementation((path: string) => Promise.resolve(path === '/workspace/today-tasks' ? { tasks: [] } : data))
  render(<WorkloadPage />)
  const progress = await screen.findByRole('progressbar', { name: 'Yillik rejani to‘ldirish' })
  expect(progress).toHaveAttribute('max', '400')
  expect(progress).toHaveAttribute('value', '200')
  expect(screen.getByText('Reja to‘liq emas')).toBeInTheDocument()
  expect(screen.getByText('200 / 400 soat jadvalga kiritilgan')).toBeInTheDocument()
})
it('keeps overflow explicit even when the visual progress indicator is bounded', async () => {
  const workload = { ...data, quota: { ...data.quota, planned: 450, excess: 50, status: 'over' } }
  api.mockImplementation((path: string) => Promise.resolve(path === '/workspace/today-tasks' ? { tasks: [] } : workload))
  render(<WorkloadPage />)
  const progress = await screen.findByRole('progressbar')
  expect(progress).toHaveAttribute('value', '400')
  expect(screen.getByText('Me’yordan oshgan')).toBeInTheDocument()
  expect(screen.getByText('Me’yordan 50 soat ortiq. Jadvalni tuzating.')).toBeInTheDocument()
})
it('does not render an invalid progress indicator for a missing annual quota', async () => {
  const workload = { ...data, quota: { ...data.quota, expected: null, status: 'unconfigured' } }
  api.mockImplementation((path: string) => Promise.resolve(path === '/workspace/today-tasks' ? { tasks: [] } : workload))
  render(<WorkloadPage />)
  const section = await screen.findByRole('region', { name: 'Yillik me’yor nazorati' })
  expect(within(section).getByText(/Lavozim yoki ish hissasi belgilanmagan/)).toBeInTheDocument()
  expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
})
