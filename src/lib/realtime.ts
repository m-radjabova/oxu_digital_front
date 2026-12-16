import { io, type Socket } from 'socket.io-client'

export type RealtimeEvent =
  | {
    type: 'lessons:changed'
    lessonId: string
    action: 'created' | 'updated' | 'deleted'
    slots: Array<{ weekStart: string; dayOfWeek: number; period: number }>
  }
  | { type: 'attendance:changed'; lessonId: string; date: string }
  | { type: 'teacher-availability:changed'; teacherId: string; weekStart: string }
  | { type: 'rooms:changed' }
  | { type: 'employment:changed' }
  | { type: 'salary:changed' }
  | { type: 'mentorship:changed' }
  | { type: 'reconnected' }

type RealtimeListener = (event: RealtimeEvent) => void

const listeners = new Set<RealtimeListener>()
let activeSocket: Socket | null = null
let fallbackTimer: number | null = null

function isRealtimeEvent(value: unknown): value is RealtimeEvent {
  if (!value || typeof value !== 'object' || !('type' in value)) return false
  const { type } = value
  return type === 'lessons:changed'
    || type === 'attendance:changed'
    || type === 'teacher-availability:changed'
    || type === 'rooms:changed'
    || type === 'employment:changed'
    || type === 'salary:changed'
    || type === 'mentorship:changed'
}

function publish(event: RealtimeEvent) {
  for (const listener of listeners) listener(event)
}

export function subscribeToRealtime(listener: RealtimeListener) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function connectRealtime() {
  disconnectRealtime()
  const socket = io(undefined, {
    path: import.meta.env.DEV ? '/socket.io' : '/api/socket.io',
    ...(import.meta.env.PROD ? { transports: ['polling'] } : {}),
    withCredentials: true,
    autoConnect: false,
    reconnection: true,
  })
  socket.on('data:changed', (value: unknown) => {
    if (isRealtimeEvent(value)) publish(value)
  })
  socket.on('connect', () => {
    if (fallbackTimer !== null) window.clearInterval(fallbackTimer)
    fallbackTimer = null
    publish({ type: 'reconnected' })
  })
  const startFallback = () => {
    if (fallbackTimer === null) fallbackTimer = window.setInterval(() => publish({ type: 'reconnected' }), 30000)
  }
  socket.on('disconnect', (reason) => {
    startFallback()
    if (reason === 'io server disconnect') socket.connect()
  })
  socket.on('connect_error', (error) => {
    startFallback()
    if (error.message === 'Authentication failed.' || error.message === 'Authentication required.') {
      socket.disconnect()
    }
  })

  activeSocket = socket
  socket.connect()

  return () => {
    if (activeSocket === socket) disconnectRealtime()
    else socket.disconnect()
  }
}

export function disconnectRealtime() {
  const socket = activeSocket
  activeSocket = null
  socket?.removeAllListeners()
  socket?.disconnect()
  if (fallbackTimer !== null) window.clearInterval(fallbackTimer)
  fallbackTimer = null
}
