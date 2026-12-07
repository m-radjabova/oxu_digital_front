import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../../lib/api'

import { WorkspaceNotificationsContext, type Notice } from '../../context/WorkspaceNotificationsContext'

export default function WorkspaceNotificationsProvider({ isViewing, userId, children }: {
  isViewing: boolean
  userId?: string
  children: ReactNode
}) {
  const navigate = useNavigate()
  const [items, setItems] = useState<Notice[]>([])
  const [unread, setUnread] = useState(0)
  const [noticeError, setNoticeError] = useState('')
  const [noticeLoaded, setNoticeLoaded] = useState(false)
  const [reading, setReading] = useState<string | null>(null)
  const mutation = useRef(0)
  const readInFlight = useRef(false)

  useEffect(() => {
    if (!userId) return
    let active = true
    const load = async () => {
      if (readInFlight.current) return
      const revision = mutation.current
      try {
        const data = await api<{ items: Notice[]; unread: number }>('/workspace/notifications')
        if (!active || revision !== mutation.current) return
        setItems(data.items)
        setUnread(data.unread)
        setNoticeError('')
        setNoticeLoaded(true)
      } catch {
        if (active && revision === mutation.current) {
          setNoticeError('Bildirishnomalarni yuklab bo‘lmadi.')
          setNoticeLoaded(true)
        }
      }
    }
    void load()
    const timer = window.setInterval(load, 60000)
    return () => {
      active = false
      window.clearInterval(timer)
    }
  }, [isViewing, userId])

  async function updateRead(item: Notice, openLink: boolean) {
    if (readInFlight.current) return
    readInFlight.current = true
    mutation.current += 1
    setReading(item._id)
    try {
      if (!item.readAt) {
        await api(`/workspace/notifications/${item._id}/read`, { method: 'PATCH' })
        setItems((old) => old.map((x) => x._id === item._id ? { ...x, readAt: new Date().toISOString() } : x))
        setUnread((x) => Math.max(0, x - 1))
      }
      setNoticeError('')
      if (openLink) navigate(item.link)
    } catch {
      setNoticeError(openLink ? 'Bildirishnomani ochib bo‘lmadi. Qayta urinib ko‘ring.' : 'Bildirishnomani ko‘rildi deb belgilab bo‘lmadi. Qayta urinib ko‘ring.')
    } finally {
      readInFlight.current = false
      setReading(null)
    }
  }

  async function markAllRead() {
    if (readInFlight.current) return
    readInFlight.current = true
    mutation.current += 1
    setReading('all')
    try {
      await api('/workspace/notifications/read-all', { method: 'PATCH' })
      const data = await api<{ items: Notice[]; unread: number }>('/workspace/notifications')
      setItems(data.items)
      setUnread(data.unread)
      setNoticeError('')
    } catch {
      setNoticeError('Bildirishnomalarni yangilab bo‘lmadi. Qayta urinib ko‘ring.')
    } finally {
      readInFlight.current = false
      setReading(null)
    }
  }

  return (
    <WorkspaceNotificationsContext.Provider value={{ items, unread, noticeError, noticeLoaded, reading, read: (item) => updateRead(item, true), markRead: (item) => updateRead(item, false), markAllRead }}>
      {children}
    </WorkspaceNotificationsContext.Provider>
  )
}
