import { createContext } from 'react'

export type Notice = { _id: string; title: string; message: string; link: string; readAt: string | null; createdAt: string }

export type WorkspaceNotifications = {
  items: Notice[]
  unread: number
  noticeError: string
  noticeLoaded: boolean
  reading: string | null
  read: (item: Notice) => Promise<void>
}

export const WorkspaceNotificationsContext = createContext<WorkspaceNotifications | null>(null)
