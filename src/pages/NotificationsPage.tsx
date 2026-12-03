import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import NotificationsNoneRoundedIcon from '@mui/icons-material/NotificationsNoneRounded'
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined'
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded'
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded'
import PageHeading from '../components/PageHeading'
import Card from '../components/ui/Card'
import { SkeletonRows } from '../components/ui/Skeleton'
import type { WorkspaceNotifications } from '../context/WorkspaceNotificationsContext'

const timestamp = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Tashkent',
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
})

export default function NotificationsPage() {
  const { items, unread, noticeError, noticeLoaded, reading, read } = useOutletContext<WorkspaceNotifications>()
  const [unreadOnly, setUnreadOnly] = useState(false)
  const notices = unreadOnly ? items.filter((item) => !item.readAt) : items

  return (
    <div className="mx-auto w-full max-w-[1500px] px-3 pb-6 sm:px-5">
      <PageHeading
        eyebrow="Xabarlar"
        title="Bildirishnomalar"
        description="Dars jadvali va hujjatlar bo‘yicha xabarlaringiz."
        icon={<NotificationsNoneRoundedIcon />}
      />
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-5">
          <div role="group" aria-label="Xabarlarni filtrlash" className="flex flex-wrap gap-1 rounded-panel bg-surface-muted p-1">
            <button type="button" aria-pressed={!unreadOnly} onClick={() => setUnreadOnly(false)} className={`min-h-11 rounded-control px-3 py-2 text-sm font-semibold ${!unreadOnly ? 'bg-action-primary text-white' : 'text-slate-600 hover:text-accent-ink'}`}>
              Barchasi
            </button>
            <button type="button" aria-pressed={unreadOnly} onClick={() => setUnreadOnly(true)} className={`min-h-11 rounded-control px-3 py-2 text-sm font-semibold ${unreadOnly ? 'bg-action-primary text-white' : 'text-slate-600 hover:text-accent-ink'}`}>
              O‘qilmagan
            </button>
          </div>
          {noticeLoaded && !noticeError && (
            <p className="text-sm text-slate-600" aria-live="polite">
              {unread > 0 ? `${unread} ta yangi xabar` : 'Barcha xabarlar o‘qilgan'}
            </p>
          )}
        </div>
        <div aria-busy={!noticeLoaded}>
          {noticeError && <p role="alert" className="mx-4 mt-4 rounded-panel bg-rose-50 px-3 py-2 text-sm text-rose-700">{noticeError}</p>}
          {!noticeLoaded ? (
            <div role="status" aria-label="Xabarlar yuklanmoqda" className="p-4 sm:p-5"><SkeletonRows rows={4} /></div>
          ) : notices.length ? (
            <ul className="divide-y divide-slate-200">
              {notices.map((notice) => (
                <li key={notice._id}>
                  <button
                    type="button"
                    disabled={reading !== null}
                    onClick={() => void read(notice)}
                    className={`group flex w-full items-start gap-3 px-4 py-4 text-left transition-colors hover:bg-surface-muted focus-visible:outline-offset-[-2px] disabled:opacity-60 sm:gap-4 sm:px-5 ${notice.readAt ? '' : 'bg-accent-soft/50'}`}
                  >
                    <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-control bg-accent-soft text-accent-ink">
                      {notice.link.includes('documents') ? <DescriptionOutlinedIcon fontSize="small" /> : <NotificationsNoneRoundedIcon fontSize="small" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <strong className="block wrap-break-word text-sm font-semibold text-slate-900">{notice.title}</strong>
                      <span className="mt-1 block wrap-break-word text-sm leading-relaxed text-slate-600">{notice.message}</span>
                      <time dateTime={notice.createdAt} className="mt-2 block text-xs text-slate-500">{timestamp.format(new Date(notice.createdAt))}</time>
                    </span>
                    {!notice.readAt && <span role="img" aria-label="O‘qilmagan" className="mt-2 size-2 shrink-0 rounded-full bg-action-primary" />}
                    <ChevronRightRoundedIcon aria-hidden="true" fontSize="small" className="mt-0.5 shrink-0 text-slate-500" />
                  </button>
                </li>
              ))}
            </ul>
          ) : !noticeError ? (
            <div className="grid justify-items-center gap-2 px-4 py-12 text-center">
              <CheckCircleOutlineRoundedIcon aria-hidden="true" className="text-accent-ink" />
              <h2 className="text-sm font-semibold text-slate-900">{unreadOnly ? 'Yangi xabarlar yo‘q' : 'Hozircha bildirishnomalar yo‘q'}</h2>
            </div>
          ) : null}
        </div>
      </Card>
    </div>
  )
}
