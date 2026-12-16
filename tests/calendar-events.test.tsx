import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import CalendarPage from '../src/pages/CalendarPage'

const { api } = vi.hoisted(() => ({ api: vi.fn() }))
vi.mock('../src/lib/api', () => ({ api }))
vi.mock('../src/utils/date', async importOriginal => ({ ...await importOriginal<typeof import('../src/utils/date')>(), getTodayDateKey: () => '2026-12-16' }))
vi.mock('../src/hooks/useAuth', () => ({ default: () => ({ user: { role: 'teacher' } }) }))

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
