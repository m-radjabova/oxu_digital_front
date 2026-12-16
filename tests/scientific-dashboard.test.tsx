import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, expect, it, vi } from 'vitest'
import ScientificOverviewPage from '../src/pages/scientific/OverviewPage'
import { navItemsFor } from '../src/components/layout/navigation'
const { api } = vi.hoisted(() => ({ api: vi.fn() }))
vi.mock('../src/lib/api', () => ({ api }))
vi.mock('../src/hooks/useAuth', () => ({ default: () => ({ user: { name: 'Namuna foydalanuvchi' } }) }))
vi.mock('../src/lib/realtime', () => ({ subscribeToRealtime: () => () => {} }))
const documents = { counts: { pending: 1 }, items: [{ id: 'doc', documentName: 'Tekshiriladigan maqola', teacher: { name: 'Namuna o‘qituvchi' } }] }
const lessons = [
  { id: 'lesson', subject: 'Namunaviy dars', date: '2026-12-15', status: 'pending', teacher: { name: 'Namuna' } },
  { id: 'report', subject: 'Namunaviy bayonnoma', date: '2026-12-10', status: 'report_review', teacher: { name: 'Namuna' } },
  { id: 'done', subject: 'Oldin tasdiqlangan dars', status: 'approved' },
]
beforeEach(() => {
  api.mockReset()
  api.mockImplementation((path: string) => {
    if (path === '/workspace/today-tasks') return Promise.resolve({ tasks: [] })
    if (path.startsWith('/research/documents?')) return Promise.resolve(documents)
    if (path === '/open-lessons') return Promise.resolve(lessons)
    if (path === '/mentorship/groups') return Promise.resolve([{ id: 'group1', mentor: { id: 'teacher' } }, { id: 'group2', mentor: null }])
    return Promise.reject(new Error(`Unexpected request: ${path}`))
  })
})
it('presents scientific review work independently from monthly salary calculations', async () => {
  render(<MemoryRouter><ScientificOverviewPage /></MemoryRouter>)
  expect(await screen.findByText('Tekshiriladigan maqola')).toBeInTheDocument()
  expect(screen.getByText('Namunaviy dars')).toBeInTheDocument()
  expect(screen.getByText('Namunaviy bayonnoma')).toBeInTheDocument()
  expect(screen.queryByText('Oldin tasdiqlangan dars')).not.toBeInTheDocument()
  expect(screen.getByRole('progressbar', { name: 'Guruhlarga ustoz biriktirish holati' })).toHaveAttribute('value', '1')
  expect(screen.getAllByRole('link', { name: /Ustamalar/ })[0]).toHaveAttribute('href', '/scientific_department/bonuses')
  expect(screen.queryByLabelText('Oyni tanlash')).not.toBeInTheDocument()
  expect(api.mock.calls.some(([path]) => path.includes('teacher-salaries'))).toBe(false)
})
it('handles an empty scientific queue without requiring salary data', async () => {
  api.mockImplementation((path: string) => path === '/workspace/today-tasks'
    ? Promise.resolve({ tasks: [] })
    : Promise.resolve(path.startsWith('/research/') ? { counts: {}, items: [] } : []))
  render(<MemoryRouter><ScientificOverviewPage /></MemoryRouter>)
  expect(await screen.findByText('Kutilayotgan ishlar yo‘q')).toBeInTheDocument()
  expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
})
it('shows a loading failure and supports retry without displaying false zero metrics', async () => {
  api.mockImplementation((path: string) => path === '/workspace/today-tasks'
    ? Promise.resolve({ tasks: [] })
    : Promise.reject(new Error('Ma’lumot yuklanmadi')))
  const user = userEvent.setup()
  render(<MemoryRouter><ScientificOverviewPage /></MemoryRouter>)
  expect(await screen.findByRole('alert')).toHaveTextContent('Ma’lumot yuklanmadi')
  const before = api.mock.calls.length
  await user.click(screen.getByRole('button', { name: 'Qayta urinish' }))
  await waitFor(() => expect(api.mock.calls.length).toBeGreaterThan(before))
})
it('offers separate dashboard and bonus navigation only to the scientific role', () => {
  const scientific = navItemsFor('scientific_department')
  expect(scientific.find(item => item.path === 'dashboard')?.title).toBe('Dashboard')
  expect(scientific.find(item => item.path === 'bonuses')?.title).toBe('Ustamalar')
  expect(scientific.filter(item => item.tab).map(item => item.path)).toContain('bonuses')
  for (const role of ['admin', 'teacher', 'student', 'department_head'] as const) expect(navItemsFor(role).some(item => item.path === 'bonuses')).toBe(false)
})
