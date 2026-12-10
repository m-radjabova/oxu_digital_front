import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import DepartmentStaffPage from '../src/pages/department/DepartmentStaffPage'

const { api } = vi.hoisted(() => ({ api: vi.fn() }))
vi.mock('../src/lib/api', () => ({ api }))

const staff = (id: string) => ({ id, name: `Test ${id}`, email: `${id}@example.test`, role: 'teacher', employmentShare: 1, lastLoginAt: null, total: 1, lecture: 1 })
const report = { department: 'Test department', year: 2025, semester: 'fall', teachers: [staff('one'), staff('two')] }
const schedule = (subject: string) => ({ lessons: [{ id: subject, subject, groups: [], type: 'lecture', dayOfWeek: 1, period: 1, room: '' }], unavailable: [] })

beforeEach(() => {
  api.mockReset()
  api.mockImplementation((path: string) => path.includes('/schedule?') ? Promise.resolve(schedule('Example class')) : Promise.resolve(report))
})

describe('Department staff', () => {
  it('loads the report and reuses an employee schedule when reopened', async () => {
    const user = userEvent.setup()
    render(<DepartmentStaffPage />)
    const row = (await screen.findByText('Test one')).closest('tr')!
    await user.click(within(row).getByRole('button', { name: 'Bo‘sh vaqtlari' }))
    expect(await screen.findByText('Example class')).toBeInTheDocument()
    await user.keyboard('{Escape}')
    await user.click(within(row).getByRole('button', { name: 'Bo‘sh vaqtlari' }))
    expect(await screen.findByText('Example class')).toBeInTheDocument()
    expect(api.mock.calls.filter(([path]) => String(path).includes('/one/schedule?'))).toHaveLength(1)
  })

  it('does not show an earlier employee response after switching', async () => {
    let resolveFirst!: (value: ReturnType<typeof schedule>) => void
    api.mockImplementation((path: string) => {
      if (path.includes('/one/schedule?')) return new Promise(resolve => { resolveFirst = resolve })
      if (path.includes('/two/schedule?')) return Promise.resolve(schedule('Second employee class'))
      return Promise.resolve(report)
    })
    const user = userEvent.setup()
    render(<DepartmentStaffPage />)
    const first = (await screen.findByText('Test one')).closest('tr')!
    const second = screen.getByText('Test two').closest('tr')!
    await user.click(within(first).getByRole('button', { name: 'Bo‘sh vaqtlari' }))
    await user.keyboard('{Escape}')
    await user.click(within(second).getByRole('button', { name: 'Bo‘sh vaqtlari' }))
    expect(await screen.findByText('Second employee class')).toBeInTheDocument()
    resolveFirst(schedule('Old employee class'))
    await waitFor(() => expect(screen.queryByText('Old employee class')).not.toBeInTheDocument())
    expect(screen.getByText('Second employee class')).toBeInTheDocument()
  })

  it('refetches an expired schedule after 30 seconds', async () => {
    let now = Date.now()
    vi.spyOn(Date, 'now').mockImplementation(() => now)
    const user = userEvent.setup()
    render(<DepartmentStaffPage />)
    const row = (await screen.findByText('Test one')).closest('tr')!
    const open = () => user.click(within(row).getByRole('button', { name: 'Bo‘sh vaqtlari' }))
    await open()
    await screen.findByText('Example class')
    await user.keyboard('{Escape}')
    now += 30001
    await open()
    await screen.findByText('Example class')
    expect(api.mock.calls.filter(([path]) => String(path).includes('/one/schedule?'))).toHaveLength(2)
  })

  it('shows a report loading error', async () => {
    api.mockRejectedValue(new Error('Test loading error'))
    render(<DepartmentStaffPage />)
    expect(await screen.findByRole('alert')).toHaveTextContent('Test loading error')
  })
})
