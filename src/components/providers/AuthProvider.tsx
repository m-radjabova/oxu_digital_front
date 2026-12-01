import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import AuthContext from '../../context/AuthContext'
import { API_ERROR_EVENT, ApiError, api, type ApiErrorNotification } from '../../lib/api'
import { connectRealtime, disconnectRealtime } from '../../lib/realtime'
import type { User } from '../../types'

const AUTH_TIMEOUT_MS = 8000

type TelegramWebAppWindow = Window & {
  Telegram?: {
    WebApp?: {
      initData?: string
      initDataUnsafe?: { user?: { id?: number } }
      ready?: () => void
      expand?: () => void
    }
  }
}

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [authError, setAuthError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const userId = user?.id

  const handleAuthFailure = useCallback((error: unknown) => {
    if (!(error instanceof ApiError) || error.status === 0 || error.status >= 500) {
      setAuthError(error instanceof Error ? error.message : 'Hisobni tekshirib bo‘lmadi.')
      return
    }
    localStorage.removeItem('oxu-token')
    sessionStorage.removeItem('oxu-token')
    localStorage.removeItem('oxu-telegram-id')
    disconnectRealtime()
    setUser(null)
  }, [])

  useEffect(() => {
    function onApiError(event: Event) {
      const { status, route } = (event as CustomEvent<ApiErrorNotification>).detail
      if (status !== 401 || route !== '/401') return
      disconnectRealtime()
      setUser(null)
      setAuthError(null)
    }
    window.addEventListener(API_ERROR_EVENT, onApiError)
    return () => window.removeEventListener(API_ERROR_EVENT, onApiError)
  }, [])

  useEffect(() => {
    if (!userId) return
    return connectRealtime()
  }, [userId])

  useEffect(() => {
    localStorage.removeItem('oxu-token')
    sessionStorage.removeItem('oxu-token')
    const webApp = (window as TelegramWebAppWindow).Telegram?.WebApp
    const controller = new AbortController()
    let active = true
    const timeout = window.setTimeout(() => controller.abort(), AUTH_TIMEOUT_MS)
    const finish = () => {
      window.clearTimeout(timeout)
      if (active) setIsLoading(false)
    }
    const fail = (error: unknown) => {
      if (active) handleAuthFailure(error)
    }
    const cleanup = () => {
      active = false
      window.clearTimeout(timeout)
      controller.abort()
    }
    if (webApp?.initData) {
      webApp.ready?.()
      webApp.expand?.()
      api<{ user: User; telegramUserId: string }>('/auth/telegram-webapp', {
        method: 'POST',
        body: JSON.stringify({ initData: webApp.initData }),
        auth: false,
        signal: controller.signal,
      })
        .then((result) => {
          if (!active) return
          localStorage.setItem('oxu-telegram-id', result.telegramUserId)
          setUser(result.user)
        })
        .catch(fail)
        .finally(finish)
      return cleanup
    }
    api<{ user: User | null }>('/auth/session', { signal: controller.signal, silent: true })
      .then((result) => { if (active) setUser(result.user) })
      .catch(fail)
      .finally(finish)
    return cleanup
  }, [handleAuthFailure])

  const login = useCallback(async (email: string, password: string, remember = true) => {
    setAuthError(null)
    const result = await api<{ user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, remember }),
      auth: false,
    })
    localStorage.removeItem('oxu-token')
    sessionStorage.removeItem('oxu-token')
    localStorage.removeItem('oxu-telegram-id')
    sessionStorage.removeItem('oxu-telegram-prompt')
    setUser(result.user)
    setAuthError(null)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('oxu-token')
    sessionStorage.removeItem('oxu-token')
    localStorage.removeItem('oxu-telegram-id')
    disconnectRealtime()
    void api('/auth/logout', { method: 'POST', auth: false }).catch(() => {})
    setUser(null)
    setAuthError(null)
  }, [])

  const value = useMemo(
    () => ({ user, isLoading, authError, login, logout }),
    [user, isLoading, authError, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
