import type { ReactElement } from 'react'
import ThemeContext from '../src/context/ThemeContext'
import { render as renderView, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { beforeAll, afterAll, beforeEach, expect, it, vi } from 'vitest'
import ProfilePage from '../src/pages/ProfilePage'
import { navItemsFor } from '../src/components/layout/navigation'
const testTheme = { preference: 'light' as const, theme: 'light' as const, setPreference: () => {}, toggleTheme: () => {} }
const render = (ui: ReactElement) => renderView(<ThemeContext.Provider value={testTheme}>{ui}</ThemeContext.Provider>)
const { api, account } = vi.hoisted(() => ({ api: vi.fn(), account: { id: 'teacher', name: 'Namuna o‘qituvchi', email: 'teacher@example.test', role: 'teacher', isActive: true, subjectIds: [] } }))
vi.mock('../src/lib/api', () => ({ api }))
vi.mock('../src/hooks/useAuth', () => ({ default: () => ({ user: account, logout: vi.fn() }) }))
vi.mock('../src/hooks/useLessons', () => ({ useLessons: () => ({ data: [], isLoading: false }) }))
vi.mock('../src/hooks/useSubjects', () => ({ useSubjects: () => ({ data: [], isLoading: false }) }))
vi.mock('../src/hooks/useTelegram', () => ({ default: () => ({ status: { linked: false } }) }))
vi.mock('../src/hooks/useToast', () => ({ default: () => ({ success: vi.fn(), error: vi.fn() }) }))
vi.mock('../src/lib/realtime', () => ({ subscribeToRealtime: () => () => {} }))
beforeAll(() => { Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', { configurable: true, value: vi.fn() }) })
afterAll(() => { Reflect.deleteProperty(HTMLElement.prototype, 'scrollIntoView') })
beforeEach(() => {
  account.role = 'teacher'
  api.mockReset()
  api.mockResolvedValue({ calculation: null, position: null, employmentShare: null, articles: [], lessons: [] })
})
it('keeps salary outside the teacher profile', () => {
  render(<MemoryRouter initialEntries={['/teacher/profile']}><ProfilePage /></MemoryRouter>)
  expect(screen.queryByRole('tab', { name: /Maosh va ustamalar/ })).not.toBeInTheDocument()
  expect(api).not.toHaveBeenCalled()
})
it('redirects legacy profile salary links to the standalone page', async () => {
  account.role = 'department_head'
  render(<MemoryRouter initialEntries={['/department_head/profile?tab=salary']}><Routes><Route path="/department_head/profile" element={<ProfilePage />} /><Route path="/department_head/salary" element={<h1>Yangi maosh sahifasi</h1>} /></Routes></MemoryRouter>)
  expect(await screen.findByRole('heading', { name: 'Yangi maosh sahifasi' })).toBeInTheDocument()
})
it('does not expose the salary tab or request salary data for students', () => {
  account.role = 'student'
  render(<MemoryRouter initialEntries={['/student/profile?tab=salary']}><ProfilePage /></MemoryRouter>)
  expect(screen.queryByRole('tab', { name: /Maosh va ustamalar/ })).not.toBeInTheDocument()
  expect(api).not.toHaveBeenCalled()
})
it('keeps a single profile destination in teacher navigation', () => {
  const items = navItemsFor('teacher')
  expect(items.some(item => item.path === 'salary')).toBe(true)
  expect(items.some(item => item.path === 'penalties')).toBe(true)
  expect(navItemsFor('student').some(item => ['salary', 'penalties'].includes(item.path))).toBe(false)
  expect(items.find(item => item.path === 'profile')?.title).toBe('Profil')
  expect(navItemsFor('student').find(item => item.path === 'profile')?.title).toBe('Profil')
})
it('offers a single keyboard-accessible set of profile tabs with an associated panel', async () => {
  const user = userEvent.setup()
  render(<MemoryRouter initialEntries={['/teacher/profile']}><ProfilePage /></MemoryRouter>)
  expect(screen.getAllByRole('tablist')).toHaveLength(1)
  const overview = screen.getByRole('tab', { name: /Shaxsiy ma’lumotlar/ })
  expect(overview).toHaveAttribute('tabindex', '0')
  expect(overview).toHaveAttribute('aria-controls', 'profile-panel')
  expect(screen.getByRole('tabpanel', { name: /Shaxsiy ma’lumotlar/ })).toHaveAttribute('id', 'profile-panel')
  await user.click(overview)
  await user.keyboard('{ArrowRight}')
  expect(screen.getByRole('tab', { name: /Fanlarim/ })).toHaveFocus()
  expect(screen.getByRole('tab', { name: /Fanlarim/ })).toHaveAttribute('aria-selected', 'true')
  expect(api).not.toHaveBeenCalled()
  await user.keyboard('{End}')
  expect(screen.getByRole('tab', { name: /Ko‘rinish/ })).toHaveFocus()
  expect(screen.getByRole('tabpanel', { name: /Ko‘rinish/ })).toBeInTheDocument()
  await user.keyboard('{Home}')
  expect(overview).toHaveFocus()
  expect(overview).toHaveAttribute('aria-selected', 'true')
})
it('retains password validation through the profile header action', async () => {
  const user = userEvent.setup()
  render(<MemoryRouter initialEntries={['/teacher/profile']}><ProfilePage /></MemoryRouter>)
  await user.click(screen.getByRole('button', { name: 'Parolni o‘zgartirish' }))
  expect(screen.getByRole('tabpanel', { name: /Xavfsizlik/ })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Parolni saqlash' }))
  expect(await screen.findByText('Joriy parolni kiriting.')).toBeInTheDocument()
  expect(api).not.toHaveBeenCalled()
})
