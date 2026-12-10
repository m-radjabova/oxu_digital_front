import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BrowserRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import LoginPage from '../src/pages/auth/LoginPage'

const { login, error } = vi.hoisted(() => ({ login: vi.fn(), error: vi.fn() }))
vi.mock('../src/hooks/useAuth', () => ({ default: () => ({ user: null, isLoading: false, authError: null, login }) }))
vi.mock('../src/hooks/useToast', () => ({ default: () => ({ error }) }))

beforeEach(() => { login.mockReset(); error.mockReset() })

describe('Login', () => {
  it('validates the accessible email and password fields', async () => {
    const user = userEvent.setup()
    render(<BrowserRouter><LoginPage /></BrowserRouter>)
    await user.click(screen.getByRole('button', { name: 'Kirish' }))
    expect(await screen.findByText('Elektron pochta manzilini kiriting.')).toBeInTheDocument()
    expect(screen.getByText('Parolni kiriting.')).toBeInTheDocument()
    expect(screen.getByLabelText('Elektron pochta')).toBeInTheDocument()
    expect(screen.getByLabelText('Parol')).toBeInTheDocument()
  })

  it('submits email, password and remember flag only once while pending', async () => {
    login.mockImplementation(() => new Promise(() => {}))
    const user = userEvent.setup()
    render(<BrowserRouter><LoginPage /></BrowserRouter>)
    await user.type(screen.getByLabelText('Elektron pochta'), 'test@example.test')
    await user.type(screen.getByLabelText('Parol'), 'example-password')
    await user.dblClick(screen.getByRole('button', { name: 'Kirish' }))
    expect(login).toHaveBeenCalledTimes(1)
    expect(login).toHaveBeenCalledWith('test@example.test', 'example-password', true)
  })
})
