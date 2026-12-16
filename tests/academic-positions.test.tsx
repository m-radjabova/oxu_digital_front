import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, it, vi } from 'vitest'
import AcademicPositionsPage from '../src/pages/admin/AcademicPositionsPage'
import EmploymentPreview from '../src/components/EmploymentPreview'

const { api, success, listeners } = vi.hoisted(() => ({ api: vi.fn(), success: vi.fn(), listeners: new Set<(event: { type: string }) => void>() }))
vi.mock('../src/lib/api', () => ({ api }))
vi.mock('../src/hooks/useToast', () => ({ default: () => ({ success }) }))
vi.mock('../src/lib/realtime', () => ({ subscribeToRealtime: (fn: (event: { type: string }) => void) => { listeners.add(fn); return () => listeners.delete(fn) } }))
const position = { value: 'new_teacher', label: 'Yangi lavozim', salary: 12000000, hours: 800 }
beforeEach(() => { api.mockReset(); success.mockReset(); listeners.clear(); api.mockResolvedValue([position]) })
it('renders server tariffs and keeps the form open when backend rejects a quota reduction', async () => {
  const user = userEvent.setup()
  render(<AcademicPositionsPage />)
  await screen.findByRole('cell', { name: position.label })
  await user.click(screen.getByRole('button', { name: `${position.label} turini tahrirlash` }))
  const hours = screen.getByLabelText('Yillik dars soati')
  await user.clear(hours); await user.type(hours, '100')
  api.mockRejectedValueOnce(new Error('Yillik me’yor oshib ketadi'))
  await user.click(screen.getByRole('button', { name: 'Saqlash' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Yillik me’yor oshib ketadi')
  expect(screen.getByRole('dialog')).toBeInTheDocument()
  expect(api).toHaveBeenCalledWith('/academic-positions/new_teacher', expect.objectContaining({ method: 'PUT' }))
})
it('creates a new type with a backend request then refreshes the table', async () => {
  const user = userEvent.setup()
  render(<AcademicPositionsPage />)
  await screen.findByText(position.label)
  await user.click(screen.getByRole('button', { name: 'Yangi tur qo‘shish' }))
  await user.type(screen.getByLabelText('Nomi'), 'Yangi tur')
  await user.type(screen.getByLabelText(/Kod/), 'custom_teacher')
  await user.clear(screen.getByLabelText('Bazaviy oylik (so‘m)'))
  await user.type(screen.getByLabelText('Bazaviy oylik (so‘m)'), '10000000')
  await user.clear(screen.getByLabelText('Yillik dars soati'))
  await user.type(screen.getByLabelText('Yillik dars soati'), '600')
  await user.clear(screen.getByLabelText('Tarif hissasi'))
  await user.type(screen.getByLabelText('Tarif hissasi'), '0.5')
  await user.click(screen.getByRole('button', { name: 'Saqlash' }))
  await waitFor(() => expect(success).toHaveBeenCalled())
  const request = api.mock.calls.find(([, options]) => options?.method === 'POST')!
  expect(request[0]).toBe('/academic-positions')
  expect(JSON.parse(request[1].body)).toEqual({ value: 'custom_teacher', label: 'Yangi tur', salary: 10000000, hours: 600, tariffShare: 0.5 })
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})
it('shows a retryable loading error and refreshes persisted tariffs on employment events', async () => {
  api.mockRejectedValueOnce(new Error('Tariflar yuklanmadi'))
  const user = userEvent.setup()
  render(<AcademicPositionsPage />)
  expect(await screen.findByRole('alert')).toHaveTextContent('Tariflar yuklanmadi')
  await user.click(screen.getByRole('button', { name: 'Qayta urinish' }))
  await screen.findByText(position.label)
  api.mockResolvedValue([{ ...position, label: 'Yangilangan lavozim' }])
  act(() => listeners.forEach(fn => fn({ type: 'employment:changed' })))
  expect(await screen.findByText('Yangilangan lavozim')).toBeInTheDocument()
})
it('previews fractional annual hours from the server catalog', () => {
  render(<EmploymentPreview position={position.value} share="0.25" positions={[position]} />)
  expect(screen.getByText('200 soat')).toBeInTheDocument()
})

it('scales a fractional tariff to the employee share', () => {
  render(<EmploymentPreview position={position.value} share="1" positions={[{ ...position, tariffShare: 0.5 }]} />)
  expect(screen.getByText('1 600 soat')).toBeInTheDocument()
})
