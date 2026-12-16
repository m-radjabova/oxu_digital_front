import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import TeacherPenalties from '../src/components/TeacherPenalties'
const { api } = vi.hoisted(() => ({ api: vi.fn() }))
vi.mock('../src/lib/api', () => ({ api }))
it('saves a custom percentage and note without a saved-penalties list', async () => {
  const user = userEvent.setup(); const changed = vi.fn()
  let entries: unknown[] = []
  api.mockImplementation((_path: string, options?: { method?: string; body?: string }) => {
    if (options?.method === 'POST') { entries = [{ id: 'p', ...JSON.parse(options.body!), createdAt: '2026-12-10T10:00:00Z' }]; return Promise.resolve({}) }
    if (options?.method === 'PATCH') { entries = [{ id: 'p', reason: 'Darsga kech keldi', createdAt: '2026-12-10T10:00:00Z', voidedAt: '2026-12-11T10:00:00Z', voidReason: 'Xato' }]; return Promise.resolve({}) }
    return Promise.resolve({ items: entries })
  })
  render(<TeacherPenalties teacherId="teacher" teacherName="Aziza" month="2026-12" editable onClose={() => {}} onChanged={changed} />)
  const dialog = screen.getByRole('dialog'); await within(dialog).findByText('Jarima belgilanmagan')
  await user.selectOptions(within(dialog).getByLabelText('Jarima bandi'), 'other')
  await user.type(within(dialog).getByLabelText('Boshqa sabab'), 'Darsga kech keldi')
  expect(within(dialog).getByLabelText('Jarima foizi')).toHaveValue(null)
  await user.type(within(dialog).getByLabelText('Jarima izohi'), 'Darsga kechikkan')
  await user.clear(within(dialog).getByLabelText('Jarima foizi'))
  await user.type(within(dialog).getByLabelText('Jarima foizi'), '10')
  expect(within(dialog).getByRole('status', { name: 'Jarima hisobining ko‘rinishi' })).toHaveTextContent('Yangi jarima: −10%')
  expect(within(dialog).getByRole('status', { name: 'Jarima hisobining ko‘rinishi' })).toHaveTextContent('Saqlangandan keyin jami: −10%')
  await user.click(within(dialog).getByRole('button', { name: '−10% jarima qo‘shish' }))
  await within(dialog).findByText('Jarima va izoh saqlandi. O‘qituvchi panelida ko‘rinadi.')
  expect(api).toHaveBeenCalledWith('/research/teacher-salaries/teacher/penalties', expect.objectContaining({ method: 'POST', body: JSON.stringify({ month: '2026-12', percent: 10, reason: 'Darsga kech keldi', note: 'Darsga kechikkan' }) }))
  expect(within(dialog).queryByRole('region', { name: 'Saqlangan jarimalar' })).not.toBeInTheDocument()
  expect(within(dialog).queryByText('Saqlangan jarimalar va izohlar')).not.toBeInTheDocument()
  await waitFor(() => expect(changed).toHaveBeenCalledTimes(1))
})
it('past month is read only', async () => {
  api.mockResolvedValue({ items: [] })
  render(<TeacherPenalties teacherId="teacher" teacherName="Aziza" month="2020-01" editable={false} onClose={() => {}} onChanged={() => {}} />)
  await screen.findByText('Jarima belgilanmagan')
  expect(screen.queryByRole('button', { name: '−1% jarima qo‘shish' })).not.toBeInTheDocument()
})

it('keeps the clicked penalty reason locked after saving', async () => {
  api.mockResolvedValue({ items: [] })
  const user = userEvent.setup()
  render(<TeacherPenalties teacherId="teacher" teacherName="Aziza" month="2026-12" editable initialReason="Ochiq dars" onClose={() => {}} onChanged={() => {}} />)
  await screen.findByText('Jarima belgilanmagan')
  expect(screen.getByLabelText('Jarima bandi')).toHaveAttribute('readonly')
  await user.type(screen.getByLabelText('Jarima foizi'), '1')
  await user.type(screen.getByLabelText('Jarima izohi'), 'Dars o‘tkazilmagan')
  await user.click(screen.getByRole('button', { name: '−1% jarima qo‘shish' }))
  await screen.findByText('Jarima va izoh saqlandi. O‘qituvchi panelida ko‘rinadi.')
  expect(screen.getByLabelText('Jarima bandi')).toHaveValue('Ochiq dars')
  expect(api).toHaveBeenCalledWith('/research/teacher-salaries/teacher/penalties', expect.objectContaining({ body: JSON.stringify({ month: '2026-12', percent: 1, reason: 'Ochiq dars', note: 'Dars o‘tkazilmagan' }) }))
})
