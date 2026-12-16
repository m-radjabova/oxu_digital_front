import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, expect, it, vi } from 'vitest'
import SalaryPage from '../src/pages/teacher/SalaryPage'
import ScientificBonusesPage from '../src/pages/scientific/BonusesPage'
const { api } = vi.hoisted(() => ({ api: vi.fn() }))
vi.mock('../src/lib/api', () => ({ api }))
vi.mock('../src/lib/realtime', () => ({ subscribeToRealtime: () => () => {} }))
vi.mock('../src/hooks/useAcademicPositions', () => ({ default: () => ({ items: [{ value: 'intern', label: 'Stajyor-o‘qituvchi' }] }) }))
beforeEach(() => api.mockReset())
const calculation = { base: 10000000, hours: 850, bonus: 500000, total: 10500000, items: { article: { percent: 5, amount: 500000 }, openLesson: { percent: 0, amount: 0 }, social: { percent: 0, amount: 0 } } }
const salary = { calculation, position: { label: 'Stajyor-o‘qituvchi', salary: 10000000, hours: 850 }, employmentShare: 1, articles: [{ id: 'article', documentName: 'Namuna maqola', reviewedAt: '2026-12-01' }], lessons: [] }
it('keeps salary data, formulas and approved evidence accessible', async () => {
  api.mockResolvedValue(salary)
  const user = userEvent.setup()
  render(<MemoryRouter><SalaryPage /></MemoryRouter>)
  const summary = await screen.findByRole('region', { name: 'Oylik hisobi' })
  expect(within(summary).getByText('10 500 000 so‘m')).toBeInTheDocument()
  expect(within(summary).getByText('850 soat', { selector: 'dd' })).toBeInTheDocument()
  await user.click(screen.getByText('Hisoblash formulasi'))
  expect(screen.getByText('10 000 000 so‘m × 1 ÷ 1 =')).toBeVisible()
  await user.click(screen.getByText('Tasdiqlangan ishlar'))
  expect(screen.getByText('Namuna maqola')).toBeVisible()
  expect(screen.getByText('Bu oyda tasdiqlangan dars yo‘q.')).toBeVisible()
})
it('preserves the missing employment state and retry after salary loading errors', async () => {
  api.mockRejectedValueOnce(new Error('Sinov xatosi')).mockResolvedValue({ ...salary, calculation: null })
  const user = userEvent.setup()
  render(<MemoryRouter><SalaryPage /></MemoryRouter>)
  expect(await screen.findByRole('alert')).toHaveTextContent('Sinov xatosi')
  await user.click(screen.getByRole('button', { name: 'Qayta urinish' }))
  expect(await screen.findByText('Oylikni hisoblab bo‘lmadi')).toBeInTheDocument()
})
it('preserves scientific search, sorting, reset and the keyboard-focusable table', async () => {
  const item = { email: 'test@example.test', role: 'teacher', isActive: true, positionKey: 'intern', position: salary.position, employmentShare: 1, departments: [], percentages: { article: 5, openLesson: 0, social: 0 }, totalPercent: 5, calculation }
  api.mockResolvedValue({ items: [{ ...item, id: 'a', name: 'Alpha' }, { ...item, id: 'b', name: 'Beta' }] })
  const user = userEvent.setup()
  render(<MemoryRouter><ScientificBonusesPage /></MemoryRouter>)
  const table = await screen.findByRole('table')
  expect(screen.getByRole('region', { name: /O‘qituvchilar maoshi va ustamalari/ })).toHaveAttribute('tabindex', '0')
  expect(within(table).getAllByRole('rowheader')[0]).toHaveTextContent('Alpha')
  await user.click(screen.getByRole('button', { name: 'O‘qituvchi / kafedra' }))
  expect(within(table).getAllByRole('rowheader')[0]).toHaveTextContent('Beta')
  await user.type(screen.getByRole('searchbox', { name: 'Qidirish' }), 'Alpha')
  expect(within(table).getAllByRole('rowheader')).toHaveLength(1)
  await user.click(screen.getByRole('button', { name: 'Filtrlarni tozalash' }))
  expect(within(table).getAllByRole('rowheader')).toHaveLength(2)
})
it('uses real teacher coverage and preserves the existing activity selector', async () => {
  const item = { email: 'test@example.test', role: 'teacher', isActive: true, positionKey: 'intern', position: salary.position, employmentShare: 1, departments: [], calculation }
  api.mockResolvedValue({ items: [
    { ...item, id: 'a', name: 'Alpha', percentages: { article: 5, openLesson: 0, social: 0 }, totalPercent: 5 },
    { ...item, id: 'b', name: 'Beta', percentages: { article: 0, openLesson: 5, social: 0 }, totalPercent: 5 },
    { ...item, id: 'c', name: 'Gamma', percentages: { article: 0, openLesson: 0, social: 0 }, totalPercent: 0 },
  ] })
  const user = userEvent.setup()
  const { rerender } = render(<MemoryRouter><ScientificBonusesPage view="dashboard" /></MemoryRouter>)
  await screen.findByRole('region', { name: 'Ustama qamrovi' })
  await screen.findByText('67%')
  expect(screen.queryByRole('table')).not.toBeInTheDocument()
  expect(within(screen.getByRole('region', { name: 'Ustama qamrovi' })).getByText('67%')).toBeInTheDocument()
  expect(screen.queryByRole('group', { name: 'Faoliyat bo‘yicha tezkor filtr' })).not.toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Ustamalar jadvali' })).toHaveAttribute('href', '/scientific_department/bonuses/table')
  rerender(<MemoryRouter><ScientificBonusesPage view="table" /></MemoryRouter>)
  expect(screen.queryByRole('region', { name: 'Ustama qamrovi' })).not.toBeInTheDocument()
  await screen.findByRole('table')
  const activity = screen.getByLabelText('Ustama turi')
  await user.selectOptions(activity, 'article')
  expect(activity).toHaveValue('article')
  expect(within(screen.getByRole('table')).getAllByRole('rowheader')).toHaveLength(1)
  await user.selectOptions(activity, '')
  expect(within(screen.getByRole('table')).getAllByRole('rowheader')).toHaveLength(3)
})

it('keeps month selection and navigation in the page header', async () => {
  api.mockResolvedValue({ items: [] })
  const user = userEvent.setup()
  render(<MemoryRouter><ScientificBonusesPage /></MemoryRouter>)
  const header = screen.getByRole('heading', { name: 'Ustamalar jadvali' }).closest('section')!
  const input = within(header).getByLabelText('Oyni tanlash') as HTMLInputElement
  const initialMonth = input.value
  expect(within(header).getByRole('button', { name: 'Keyingi oy' })).toBeDisabled()
  await user.click(within(header).getByRole('button', { name: 'Oldingi oy' }))
  expect(input.value).not.toBe(initialMonth)
  expect(within(header).getByRole('button', { name: 'Keyingi oy' })).toBeEnabled()
  await user.click(within(header).getByRole('button', { name: 'Joriy oy' }))
  expect(input.value).toBe(initialMonth)
})


it('saves responsibility for the selected teacher and month and reloads the server calculation', async () => {
  let responsibility = 0
  const item = { id: 'teacher-a', name: 'Alpha', email: 'a@example.test', role: 'teacher', isActive: true, positionKey: 'intern', position: salary.position, employmentShare: 1, departments: [] }
  api.mockImplementation(async (_url: string, options?: { method?: string; body?: string }) => {
    if (options?.method === 'PUT') {
      responsibility = JSON.parse(options.body!).percent
      return { teacherId: item.id, percent: responsibility }
    }
    return { items: [{ ...item, percentages: { article: 0, openLesson: 0, social: 0, lms: 0, mentorship: 5, responsibility }, totalPercent: 5 + responsibility, calculation: { ...calculation, bonus: 10000000 * (5 + responsibility) / 100, total: 10000000 * (105 + responsibility) / 100 } }] }
  })
  const user = userEvent.setup()
  render(<MemoryRouter><ScientificBonusesPage /></MemoryRouter>)
  const table = await screen.findByRole('table')
  expect(within(table).getByText('Tez kunda')).toBeInTheDocument()
  expect(screen.queryByRole('option', { name: 'LMS' })).not.toBeInTheDocument()
  const month = (screen.getByLabelText('Oyni tanlash') as HTMLInputElement).value
  await user.click(within(table).getByRole('button', { name: 'Alpha: mas’uliyat ustamasini belgilash' }))
  const dialog = screen.getByRole('dialog', { name: 'Mas’uliyat ustamasi' })
  await user.selectOptions(within(dialog).getByLabelText('Mas’uliyat foizi'), '10')
  expect(within(dialog).getByText(/1.*000.*000 so‘m/)).toBeInTheDocument()
  await user.click(within(dialog).getByRole('button', { name: 'Saqlash' }))
  const updated = await screen.findByRole('table')
  expect(within(updated).getByText('15%')).toBeInTheDocument()
  expect(api).toHaveBeenCalledWith('/research/teacher-salaries/teacher-a/responsibility', { method: 'PUT', body: JSON.stringify({ month, percent: 10 }) })
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})
it('retains the selected responsibility percentage after a failed save and allows retry', async () => {
  const item = { id: 'teacher-a', name: 'Alpha', email: 'a@example.test', role: 'teacher', isActive: true, positionKey: 'intern', position: salary.position, employmentShare: 1, departments: [], percentages: { article: 0, openLesson: 0, social: 0, lms: 0, mentorship: 0, responsibility: 0 }, totalPercent: 0, calculation }
  let fail = true
  api.mockImplementation(async (_url: string, options?: { method?: string }) => {
    if (options?.method === 'PUT' && fail) throw new Error('Saqlashda xatolik')
    return { items: [item] }
  })
  const user = userEvent.setup()
  render(<MemoryRouter><ScientificBonusesPage /></MemoryRouter>)
  const table = await screen.findByRole('table')
  await user.click(within(table).getByRole('button', { name: 'Alpha: mas’uliyat ustamasini belgilash' }))
  const dialog = screen.getByRole('dialog')
  await user.selectOptions(within(dialog).getByLabelText('Mas’uliyat foizi'), '5')
  await user.click(within(dialog).getByRole('button', { name: 'Saqlash' }))
  expect(await within(dialog).findByRole('alert')).toHaveTextContent('Saqlashda xatolik')
  expect(within(dialog).getByLabelText('Mas’uliyat foizi')).toHaveValue('5')
  fail = false
  await user.selectOptions(within(dialog).getByLabelText('Mas’uliyat foizi'), '0')
  await user.click(within(dialog).getByRole('button', { name: 'Saqlash' }))
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(api.mock.calls.filter(([, options]) => options?.method === 'PUT').at(-1)?.[1].body).toContain('"percent":0')
})
it('shows automatic mentorship and monthly responsibility in the teacher salary while LMS has no percentage', async () => {
  api.mockResolvedValue({ ...salary, calculation: { ...calculation, bonus: 2000000, total: 12000000, items: { ...calculation.items, mentorship: { percent: 5, amount: 500000 }, responsibility: { percent: 10, amount: 1000000 }, lms: { percent: 0, amount: 0 } } } })
  render(<MemoryRouter><SalaryPage /></MemoryRouter>)
  const summary = await screen.findByRole('region', { name: 'Oylik hisobi' })
  expect(within(summary).getByText('12 000 000 so‘m')).toBeInTheDocument()
  const lms = screen.getByRole('heading', { name: 'LMS' }).closest('li')!
  expect(within(lms).getByText('Tez kunda')).toBeInTheDocument()
  expect(within(lms).queryByRole('progressbar')).not.toBeInTheDocument()
  expect(within(screen.getByRole('heading', { name: 'Mas’uliyat' }).closest('li')!).getByText('+10% / 10%')).toBeInTheDocument()
})

it('shows penalty reasons in the salary table and opens the selected reason', async () => {
  const item = { id: 'a', name: 'Alpha', email: 'a@example.test', role: 'teacher', isActive: true, positionKey: 'intern', position: salary.position, employmentShare: 1, departments: [], percentages: { article: 5 }, totalPercent: 5, calculation, penalties: [{ id: 'p1', percent: 5, reason: 'Ochiq dars' }, { id: 'p2', percent: 10, reason: 'Ochiq dars' }, { id: 'p3', percent: 5, reason: 'Maxsus sabab' }] }
  api.mockImplementation((path: string) => Promise.resolve(path?.includes('/penalties?') ? { items: [] } : { items: [item] }))
  const user = userEvent.setup()
  render(<MemoryRouter><ScientificBonusesPage /></MemoryRouter>)
  const table = await screen.findByRole('table')
  expect(within(table).getByRole('columnheader', { name: 'Jarima bandlari · 1–50%' })).toHaveAttribute('colspan', '12')
  expect(within(table).getByRole('button', { name: 'Alpha: Ochiq dars (jarima), 2 ta jarima' })).toHaveTextContent('−15%')
  expect(within(table).getByRole('button', { name: 'Alpha: Boshqa sabablar, 1 ta jarima' })).toHaveTextContent('−5%')
  await user.click(within(table).getByRole('button', { name: 'Alpha: Ochiq dars (jarima), 2 ta jarima' }))
  expect(await screen.findByLabelText('Jarima bandi')).toHaveValue('Ochiq dars')
  expect(screen.getByLabelText('Jarima bandi')).toHaveAttribute('readonly')
  expect(screen.queryByRole('combobox', { name: 'Jarima bandi' })).not.toBeInTheDocument()
})

it('separates salary content from penalty details', async () => {
  api.mockResolvedValue({ ...salary, penalties: [{ id: 'p', percent: 5, reason: 'Darsga kechikish', note: 'Darsga kech keldi', createdAt: '2026-12-12' }] })
  const { unmount } = render(<MemoryRouter><SalaryPage /></MemoryRouter>)
  expect(await screen.findByRole('region', { name: 'Oylik hisobi' })).toBeInTheDocument()
  expect(screen.queryByText('Darsga kech keldi')).not.toBeInTheDocument()
  unmount()
  render(<MemoryRouter><SalaryPage view="penalties" /></MemoryRouter>)
  expect(await screen.findByText('Darsga kech keldi')).toBeInTheDocument()
  expect(screen.queryByRole('region', { name: 'Oylik hisobi' })).not.toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Mening jarimalarim' })).toBeInTheDocument()
})
