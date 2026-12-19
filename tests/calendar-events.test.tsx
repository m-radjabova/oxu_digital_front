import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, it, vi } from 'vitest'
import CalendarPage from '../src/pages/CalendarPage'

const { api, auth } = vi.hoisted(() => ({ api: vi.fn(), auth: { role: 'teacher' } }))
vi.mock('../src/lib/api', () => ({ api }))
vi.mock('../src/utils/date', async importOriginal => ({ ...await importOriginal<typeof import('../src/utils/date')>(), getTodayDateKey: () => '2026-12-16' }))
vi.mock('../src/hooks/useAuth', () => ({ default: () => ({ user: { role: auth.role } }) }))

beforeEach(() => {
  auth.role = 'teacher'
  api.mockReset()
})

it('sends the selected period when a teacher creates an event', async () => {
  api.mockResolvedValue([])
  const user = userEvent.setup()
  render(<CalendarPage />)
  await user.click(screen.getByRole('button', { name: 'Tadbir qo‘shish' }))
  await user.type(screen.getByLabelText('Tadbir nomi'), 'Konferensiya')
  await user.clear(screen.getByLabelText('Sana'))
  await user.type(screen.getByLabelText('Sana'), '2099-12-07')
  await user.selectOptions(screen.getByLabelText(/Dars jadvalidagi vaqt/), '2')
  await user.click(screen.getByRole('button', { name: 'Saqlash' }))
  await waitFor(() => expect(api.mock.calls.some(([path, options]) => path === '/workspace/calendar' && JSON.parse(options.body).period === 2)).toBe(true))
})

it('disables adding an event for a selected past day', async () => {
  api.mockResolvedValue([])
  const user = userEvent.setup()
  render(<CalendarPage />)
  await user.click(await screen.findByRole('button', { name: /^6-dekabr, 2026, 0 ta tadbir$/ }))
  expect(screen.getByRole('button', { name: 'Shu kunga tadbir qo‘shish' })).toBeDisabled()
  expect(screen.getAllByText(/Tadbirni faqat ertangi yoki undan keyingi kunga qo‘shish mumkin/).length).toBeGreaterThan(0)
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

it('disables today and opens the main form with tomorrow as the earliest date', async () => {
  api.mockResolvedValue([])
  const user = userEvent.setup()
  render(<CalendarPage />)
  expect(screen.getByRole('button', { name: 'Shu kunga tadbir qo‘shish' })).toBeDisabled()
  await user.click(screen.getByRole('button', { name: 'Tadbir qo‘shish' }))
  expect(screen.getByLabelText('Sana')).toHaveAttribute('min', '2026-12-17')
  expect(screen.getByLabelText('Sana')).toHaveValue('2026-12-17')
})

it('shows students lessons only and removes event controls', async () => {
  auth.role = 'student'
  api.mockResolvedValue([
    { id: 'lesson-1', title: 'Matematika', date: '2026-12-16', type: 'lesson', description: '1-para' },
    { id: 'conference-1', title: 'Konferensiya', date: '2026-12-16', type: 'conference', description: '' },
    { id: 'deadline-1', title: 'Muhim muddat', date: '2026-12-16', type: 'deadline', description: '' },
  ])
  render(<CalendarPage />)

  expect(await screen.findAllByText('Matematika')).toHaveLength(2)
  expect(screen.queryByText('Konferensiya')).not.toBeInTheDocument()
  expect(screen.queryByText('Muhim muddat')).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /Tadbir qo‘shish/ })).not.toBeInTheDocument()
  expect(screen.queryByRole('group', { name: 'Tadbir turi bo‘yicha filtr' })).not.toBeInTheDocument()
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})
