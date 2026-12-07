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

const timestamp = new Intl.DateTimeFormat('uz-UZ', {
  timeZone: 'Asia/Tashkent',
  day: 'numeric',
  month: 'long',
  hour: '2-digit',
  minute: '2-digit',
})

export default function NotificationsPage() {
  const { items, unread, noticeError, noticeLoaded, reading, read, markAllRead } = useOutletContext<WorkspaceNotifications>()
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
        <div className="flex flex-col gap-4 border-b border-slate-200 px-4 py-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <div role="group" aria-label="Xabarlarni filtrlash" className="inline-flex gap-1 rounded-panel bg-surface-muted p-1">
              <button
                type="button"
                aria-pressed={!unreadOnly}
                onClick={() => setUnreadOnly(false)}
                className={`inline-flex min-h-11 items-center gap-2 rounded-control px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring ${!unreadOnly ? 'bg-surface text-slate-900 shadow-xs' : 'text-slate-600 hover:text-accent-ink'}`}
              >
                Barchasi
                <span className={`min-w-6 rounded-full px-1.5 py-0.5 text-xs tabular-nums ${!unreadOnly ? 'bg-accent-soft text-accent-ink' : 'text-slate-500'}`}>
                  {items.length}
                </span>
              </button>
              <button
                type="button"
                aria-pressed={unreadOnly}
                onClick={() => setUnreadOnly(true)}
                className={`inline-flex min-h-11 items-center gap-2 rounded-control px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring ${unreadOnly ? 'bg-surface text-slate-900 shadow-xs' : 'text-slate-600 hover:text-accent-ink'}`}
              >
                O‘qilmagan
                <span className={`min-w-6 rounded-full px-1.5 py-0.5 text-xs tabular-nums ${unreadOnly ? 'bg-accent-soft text-accent-ink' : 'text-slate-500'}`}>
                  {unread}
                </span>
              </button>
            </div>
            {noticeLoaded && !noticeError && (
              <p className="text-sm text-slate-600" aria-live="polite">
                {unread > 0 ? `${unread} ta yangi xabar` : 'Barcha xabarlar o‘qilgan'}
              </p>
            )}
          </div>
          {noticeLoaded && !noticeError && unread > 0 && (
            <button
              type="button"
              disabled={reading !== null}
              onClick={() => void markAllRead()}
              className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-control px-3 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:cursor-not-allowed disabled:opacity-60 lg:self-auto"
            >
              <CheckCircleOutlineRoundedIcon fontSize="small" />
              {reading === 'all' ? 'Belgilanmoqda…' : 'Barchasini o‘qildi deb belgilash'}
            </button>
          )}
        </div>
        <div aria-busy={!noticeLoaded}>
          {noticeError && <p role="alert" className="mx-4 mt-4 rounded-panel border border-rose-200 bg-rose-50 px-3 py-3 text-sm text-rose-700 sm:mx-5">{noticeError}</p>}
          {!noticeLoaded ? (
            <div role="status" aria-label="Xabarlar yuklanmoqda" className="p-4 sm:p-5"><SkeletonRows rows={4} /></div>
          ) : notices.length ? (
            <ul className="divide-y divide-slate-100">
              {notices.map((notice) => (
                <li
                  key={notice._id}
                  className={`border-l-2 transition-colors ${notice.readAt ? 'border-transparent' : 'border-action-primary bg-accent-soft/40'}`}
                >
                  <button
                    type="button"
                    disabled={reading !== null}
                    onClick={() => void read(notice)}
                    className="group flex min-h-20 w-full min-w-0 items-start gap-3 px-4 py-4 text-left transition-colors hover:bg-surface-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus-ring disabled:cursor-wait disabled:opacity-60 sm:gap-4 sm:px-5"
                  >
                    <span aria-hidden="true" className={`grid size-11 shrink-0 place-items-center rounded-control ${notice.link.includes('documents') ? 'bg-rose-50 text-rose-700' : 'bg-accent-soft text-accent-ink'}`}>
                      {notice.link.includes('documents') ? <DescriptionOutlinedIcon fontSize="small" /> : <NotificationsNoneRoundedIcon fontSize="small" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <strong className="block wrap-break-word text-sm font-semibold text-slate-900">{notice.title}</strong>
                        {!notice.readAt && <span className="rounded-full bg-action-primary/10 px-2 py-0.5 text-[11px] font-semibold text-accent-ink">Yangi</span>}
                      </span>
                      <span className="mt-1 block wrap-break-word text-sm leading-relaxed text-slate-600">{notice.message}</span>
                      <time dateTime={notice.createdAt} className="mt-2 block text-xs text-slate-500">
                        {timestamp.format(new Date(notice.createdAt))}
                      </time>
                    </span>
                    <span className="mt-1 flex shrink-0 items-center gap-1 text-xs font-medium text-slate-400 transition-colors group-hover:text-accent-ink">
                      <span className="hidden opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 sm:inline">Ochish</span>
                      <ChevronRightRoundedIcon aria-hidden="true" fontSize="small" />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : !noticeError ? (
            <div className="grid justify-items-center px-4 py-14 text-center sm:py-16">
              <span className="grid size-14 place-items-center rounded-full bg-surface-muted text-slate-500">
                <CheckCircleOutlineRoundedIcon aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-base font-semibold text-slate-900">
                {unreadOnly ? 'Yangi xabarlar yo‘q' : 'Hozircha bildirishnomalar yo‘q'}
              </h2>
              <p className="mt-1 max-w-sm text-sm leading-6 text-slate-500">
                {unreadOnly
                  ? 'Yangi bildirishnomalar kelganda, ularni shu yerdan ko‘rishingiz mumkin.'
                  : 'Dars jadvali va hujjatlarga oid xabarlar shu yerda ko‘rinadi.'}
              </p>
            </div>
          ) : null}
        </div>
      </Card>
    </div>
  )
}
