import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useContext } from 'react'
import { beforeEach, afterEach, expect, it, vi } from 'vitest'
import TelegramProvider from '../src/components/providers/TelegramProvider'
import TelegramConnectPrompt from '../src/components/TelegramConnectPrompt'
import TelegramContext from '../src/context/TelegramContext'
const { api, account, toast } = vi.hoisted(() => ({ api: vi.fn(), account: { role: 'admin', name: 'Namuna admin' }, toast: { success: vi.fn(), error: vi.fn() } }))
vi.mock('../src/lib/api', () => ({ api }))
vi.mock('../src/hooks/useAuth', () => ({ default: () => ({ user: account }) }))
vi.mock('../src/hooks/useToast', () => ({ default: () => toast }))
function Controls() {
  const context = useContext(TelegramContext)!
  return <><span>{context.isLoading ? 'Yuklanmoqda' : 'Tayyor'}</span><output aria-label="Modal holati">{String(context.promptOpen)}</output><button onClick={context.openPrompt}>Modalni ochish</button><TelegramConnectPrompt /></>
}
beforeEach(() => { account.role = 'admin'; sessionStorage.clear(); api.mockReset(); api.mockResolvedValue({ linked: false, botUrl: null }) })
afterEach(() => { vi.useRealTimers() })
it('does not automatically show the Telegram modal for an unlinked administrator', async () => {
  vi.useFakeTimers()
  render(<TelegramProvider><Controls /></TelegramProvider>)
  await act(async () => { await Promise.resolve() })
  expect(screen.getByText('Tayyor')).toBeInTheDocument()
  await act(async () => { await vi.advanceTimersByTimeAsync(1000) })
  expect(screen.getByLabelText('Modal holati')).toHaveTextContent('false')
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})
it('does not open the administrator modal through the context action', async () => {
  const user = userEvent.setup()
  render(<TelegramProvider><Controls /></TelegramProvider>)
  await screen.findByText('Tayyor')
  await user.click(screen.getByRole('button', { name: 'Modalni ochish' }))
  expect(screen.getByLabelText('Modal holati')).toHaveTextContent('false')
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})
it('preserves the automatic Telegram prompt for teachers', async () => {
  account.role = 'teacher'
  vi.useFakeTimers()
  render(<TelegramProvider><Controls /></TelegramProvider>)
  await act(async () => { await Promise.resolve() })
  expect(screen.getByText('Tayyor')).toBeInTheDocument()
  await act(async () => { await vi.advanceTimersByTimeAsync(1000) })
  expect(screen.getByLabelText('Modal holati')).toHaveTextContent('true')
  expect(screen.getByRole('dialog', { name: 'Telegram botga ulanish' })).toBeInTheDocument()
})
it('hides an already open prompt if the authenticated role becomes administrator', async () => {
  account.role = 'teacher'
  const user = userEvent.setup()
  const page = render(<TelegramProvider><Controls /></TelegramProvider>)
  await screen.findByText('Tayyor')
  await user.click(screen.getByRole('button', { name: 'Modalni ochish' }))
  expect(screen.getByRole('dialog')).toBeInTheDocument()
  account.role = 'admin'
  page.rerender(<TelegramProvider><Controls /></TelegramProvider>)
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  expect(screen.getByLabelText('Modal holati')).toHaveTextContent('false')
})
