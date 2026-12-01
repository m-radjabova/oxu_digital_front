import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import NotificationsNoneRoundedIcon from '@mui/icons-material/NotificationsNoneRounded'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined'
import GridViewRoundedIcon from '@mui/icons-material/GridViewRounded'
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded'
import KeyboardArrowUpRoundedIcon from '@mui/icons-material/KeyboardArrowUpRounded'
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded'
import Modal from '../ui/Modal'
import { api } from '../../lib/api'
import { navItemsFor } from './navigation'
import type { Role } from '../../types'

type Result = { id: string; label: string; type: string; detail?: string; link: string }
type Notice = { _id: string; title: string; message: string; link: string; readAt: string | null; createdAt: string }

const timestamp = (value: string) =>
  new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Tashkent',
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-300'

const iconButtonClass = `ws-header-button relative grid size-10 place-items-center rounded-xl border border-slate-200/80 bg-surface text-slate-600 transition-all duration-200 hover:border-brand-200 hover:bg-brand-50/60 hover:text-brand-700 active:scale-95 ${focusRing}`

export default function WorkspaceControls({ role }: { role: Role }) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [result, setResult] = useState<{ query: string; items: Result[]; error?: string } | null>(null)
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState<Notice[]>([])
  const [unread, setUnread] = useState(0)
  const [noticeError, setNoticeError] = useState('')
  const [noticeLoaded, setNoticeLoaded] = useState(false)
  const [unreadOnly, setUnreadOnly] = useState(false)
  const [reading, setReading] = useState<string | null>(null)
  const noticeRef = useRef<HTMLDivElement>(null)
  const bellRef = useRef<HTMLButtonElement>(null)
  const searchResultsRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

  const base = role === 'department_head' ? 'teacher' : role
  const term = query.trim()

  // ===== Search debounced =====
  useEffect(() => {
    if (!searchOpen || term.length < 2) return
    let active = true
    const timer = setTimeout(async () => {
      try {
        const items = await api<Result[]>(`/workspace/search?q=${encodeURIComponent(term)}`)
        if (active) setResult({ query: term, items })
      } catch {
        if (active)
          setResult({
            query: term,
            items: [],
            error: 'Qidiruvni yuklab bo‘lmadi. Qayta qidirib ko‘ring.',
          })
      }
    }, 300)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [term, searchOpen])

  // ===== Notifications polling =====
  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        const data = await api<{ items: Notice[]; unread: number }>(
          '/workspace/notifications',
          { dedupe: false }
        )
        if (active) {
          setItems(data.items)
          setUnread(data.unread)
          setNoticeError('')
          setNoticeLoaded(true)
        }
      } catch {
        if (active) {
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
  }, [open])

  // ===== Keyboard shortcut Cmd/Ctrl+K =====
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((value) => !value)
        setOpen(false)
      }
    }
    document.addEventListener('keydown', shortcut)
    return () => document.removeEventListener('keydown', shortcut)
  }, [])

  // ===== Outside click / Esc for notifications =====
  useEffect(() => {
    if (!open) return
    function outside(e: PointerEvent) {
      if (!noticeRef.current?.contains(e.target as Node)) setOpen(false)
    }
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false)
        bellRef.current?.focus()
      }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  const navigation = navItemsFor(base as Role).map((item) => ({
    id: item.path,
    label: item.title,
    type: 'Sahifa',
    link: `/${base}/${item.path}`,
  }))

  const pages =
    term.length >= 2
      ? navigation.filter((item) => item.label.toLocaleLowerCase().includes(term.toLocaleLowerCase()))
      : navigation.slice(0, 5)

  const results = term.length >= 2 && result?.query === term ? result.items : []
  const loading = term.length >= 2 && result?.query !== term
  const error = term.length >= 2 && result?.query === term ? result.error : ''
  const notices = unreadOnly ? items.filter((item) => !item.readAt) : items

  async function read(item: Notice) {
    setReading(item._id)
    try {
      if (!item.readAt) {
        await api(`/workspace/notifications/${item._id}/read`, { method: 'PATCH' })
        setItems((old) =>
          old.map((x) => (x._id === item._id ? { ...x, readAt: new Date().toISOString() } : x))
        )
        setUnread((x) => Math.max(0, x - 1))
      }
      setOpen(false)
      navigate(item.link)
    } catch {
      setNoticeError('Bildirishnomani ochib bo‘lmadi. Qayta urinib ko‘ring.')
    } finally {
      setReading(null)
    }
  }

  function go(link: string) {
    setSearchOpen(false)
    setQuery('')
    navigate(link)
  }

  function resultRows(list: Result[]) {
    return list.map((r) => (
      <button
        key={`${r.type}-${r.id}`}
        className="ws-result group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all hover:bg-slate-50 focus-visible:bg-slate-50"
        onClick={() => go(r.link)}
      >
        <span
          className={`grid size-9 shrink-0 place-items-center rounded-lg ring-1 ring-inset transition-all group-hover:scale-105 ${
            r.type === 'Sahifa'
              ? 'bg-brand-50 text-brand-600 ring-brand-100'
              : 'bg-sky-50 text-sky-600 ring-sky-100'
          }`}
        >
          {r.type === 'Sahifa' ? (
            <GridViewRoundedIcon sx={{ fontSize: 18 }} />
          ) : (
            <DescriptionOutlinedIcon sx={{ fontSize: 18 }} />
          )}
        </span>
        <span className="min-w-0 flex-1">
          <strong className="block truncate text-sm font-semibold text-slate-800">{r.label}</strong>
          <small className="block truncate text-[11px] font-medium text-slate-400">
            {r.type}
            {r.detail ? ` · ${r.detail}` : ''}
          </small>
        </span>
        <ArrowForwardRoundedIcon
          sx={{ fontSize: 16 }}
          className="shrink-0 text-slate-300 transition-all group-hover:translate-x-0.5 group-hover:text-brand-500"
        />
      </button>
    ))
  }

  return (
    <>
      {/* ===== SEARCH TRIGGER ===== */}
      <button
        type="button"
        className={`${iconButtonClass} xl:flex xl:w-auto xl:gap-2 xl:px-3`}
        aria-label="Umumiy qidiruv"
        title="Qidiruv (Ctrl / ⌘ K)"
        onClick={() => {
          setSearchOpen(true)
          setOpen(false)
        }}
      >
        <SearchRoundedIcon sx={{ fontSize: 19 }} />
        <span className="hidden text-xs font-medium text-slate-400 xl:inline">Qidiruv</span>
        <kbd className="hidden rounded-md border border-slate-200/80 bg-slate-50 px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 xl:inline">
          ⌘K
        </kbd>
      </button>

      {/* ===== NOTIFICATIONS ===== */}
      <div className="relative" ref={noticeRef}>
        <button
          ref={bellRef}
          type="button"
          className={`${iconButtonClass} ${open ? 'border-brand-300 bg-surface ring-4 ring-brand-100/50' : ''}`}
          aria-label={`Bildirishnomalar, ${unread} ta o‘qilmagan`}
          aria-expanded={open}
          aria-controls="workspace-notifications"
          onClick={() => setOpen(!open)}
        >
          <NotificationsNoneRoundedIcon sx={{ fontSize: 20 }} />
          {unread > 0 && (
            <span className="absolute -right-1 -top-1 grid min-w-[18px] place-items-center rounded-full bg-gradient-to-br from-rose-500 to-rose-600 px-1 text-[10px] font-bold text-white shadow-sm ring-2 ring-surface animate-pulse motion-reduce:animate-none">
              {unread > 99 ? '99+' : unread}
            </span>
          )}
        </button>

        {open && (
          <section
            id="workspace-notifications"
            aria-label="Bildirishnomalar"
            className="absolute right-0 top-full z-40 mt-2.5 w-[380px] max-w-[calc(100vw-2rem)] origin-top-right animate-scale-in overflow-hidden rounded-2xl border border-slate-200/70 bg-surface shadow-[0_20px_50px_-12px_var(--shadow-ink-strong)] backdrop-blur-xl max-sm:fixed max-sm:inset-x-3 max-sm:top-[72px] max-sm:mt-0 max-sm:w-auto max-sm:max-w-none"
          >
            {/* Header */}
            <div className="theme-fixed relative overflow-hidden bg-gradient-to-br from-[var(--color-sidebar-start)] via-[var(--color-sidebar-end)] to-[var(--identity-navy)] px-4 py-3.5 text-white">
              <div
                className="pointer-events-none absolute -right-8 -top-8 size-28 rounded-full bg-white/20 blur-2xl"
                aria-hidden="true"
              />
              <div className="relative flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-xl bg-white/20 ring-1 ring-white/30 backdrop-blur-sm">
                  <NotificationsNoneRoundedIcon sx={{ fontSize: 18 }} />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-sm font-bold">Bildirishnomalar</h2>
                  <p className="mt-0.5 text-[11px] font-medium text-white/70">
                    {unread > 0 ? `${unread} ta yangi xabar` : 'Barcha xabarlar o‘qilgan'}
                  </p>
                </div>
                <button
                  className={`grid size-8 place-items-center rounded-lg bg-white/10 text-white/90 transition hover:bg-white/20 active:scale-95 ${focusRing}`}
                  aria-label="Bildirishnomalarni yopish"
                  onClick={() => {
                    setOpen(false)
                    bellRef.current?.focus()
                  }}
                >
                  <CloseRoundedIcon sx={{ fontSize: 16 }} />
                </button>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 border-b border-slate-100 px-2 py-2">
              <button
                aria-pressed={!unreadOnly}
                onClick={() => setUnreadOnly(false)}
                className={`flex-1 rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                  !unreadOnly
                    ? 'bg-brand-50 text-brand-700 ring-1 ring-brand-100'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                } ${focusRing}`}
              >
                Barchasi
              </button>
              <button
                aria-pressed={unreadOnly}
                onClick={() => setUnreadOnly(true)}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                  unreadOnly
                    ? 'bg-brand-50 text-brand-700 ring-1 ring-brand-100'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                } ${focusRing}`}
              >
                O‘qilmagan
                {unread > 0 && (
                  <span className="grid min-w-[18px] place-items-center rounded-full bg-action-primary px-1 text-[10px] font-bold text-white">
                    {unread}
                  </span>
                )}
              </button>
            </div>

            {/* List */}
            <div
              className="max-h-[420px] overflow-y-auto overscroll-contain"
              aria-busy={!noticeLoaded}
            >
              {noticeError && (
                <p
                  role="alert"
                  className="mx-3 mt-2 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
                >
                  {noticeError}
                </p>
              )}
              {!noticeLoaded ? (
                <div className="flex flex-col items-center gap-2 py-12">
                  <span className="size-6 animate-spin rounded-full border-2 border-slate-200 border-t-brand-500 motion-reduce:animate-none" />
                  <p className="text-xs font-medium text-slate-400">Xabarlar yuklanmoqda…</p>
                </div>
              ) : !notices.length ? (
                <div className="flex flex-col items-center gap-3 px-4 py-12 text-center">
                  <span className="grid size-12 place-items-center rounded-2xl bg-emerald-50 text-emerald-500 ring-1 ring-emerald-100">
                    <CheckCircleOutlineRoundedIcon sx={{ fontSize: 24 }} />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">
                      {unreadOnly ? 'Yangi xabarlar yo‘q' : 'Hozircha bildirishnomalar yo‘q'}
                    </h3>
                    <p className="mt-1 max-w-[220px] text-xs leading-relaxed text-slate-500">
                      Dars jadvali va hujjatlar bo‘yicha xabarlar shu yerda ko‘rinadi.
                    </p>
                  </div>
                </div>
              ) : (
                notices.map((n) => (
                  <button
                    key={n._id}
                    disabled={reading !== null}
                    onClick={() => void read(n)}
                    className={`group relative flex w-full items-start gap-3 border-b border-slate-100 px-3 py-3 text-left transition-all last:border-b-0 hover:bg-slate-50 focus-visible:bg-slate-50 disabled:opacity-60 ${
                      !n.readAt ? 'bg-brand-50/40' : ''
                    }`}
                  >
                    <span
                      className={`grid size-9 shrink-0 place-items-center rounded-lg ring-1 ring-inset ${
                        n.link.includes('documents')
                          ? 'bg-sky-50 text-sky-600 ring-sky-100'
                          : 'bg-brand-50 text-brand-600 ring-brand-100'
                      }`}
                    >
                      {n.link.includes('documents') ? (
                        <DescriptionOutlinedIcon sx={{ fontSize: 18 }} />
                      ) : (
                        <NotificationsNoneRoundedIcon sx={{ fontSize: 18 }} />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <strong className="block truncate text-[13px] font-bold text-slate-800">
                        {n.title}
                      </strong>
                      <span className="mt-0.5 line-clamp-2 block text-xs leading-snug text-slate-500">
                        {n.message}
                      </span>
                      <time
                        dateTime={n.createdAt}
                        className="mt-1 block text-[10px] font-medium uppercase tracking-wider text-slate-400"
                      >
                        {timestamp(n.createdAt)}
                      </time>
                    </span>
                    {!n.readAt && (
                      <span
                        className="mt-1 size-2 shrink-0 rounded-full bg-brand-500 ring-2 ring-surface"
                        aria-label="O‘qilmagan"
                      />
                    )}
                  </button>
                ))
              )}
            </div>

            {/* Footer */}
            <footer className="border-t border-slate-100 bg-slate-50/60 px-4 py-2.5 text-center text-[11px] font-medium text-slate-400">
              Xabarni bosing — tegishli bo‘lim ochiladi
            </footer>
          </section>
        )}
      </div>

      {/* ===== SEARCH MODAL ===== */}
      <Modal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        title="Umumiy qidiruv"
        description="Kerakli ma’lumot yoki sahifani tez toping."
        size="md"
        scrollable
        panelClassName="shadow-pop"
        icon={<SearchRoundedIcon />}
      >
        <div className="flex flex-col gap-3">
          {/* Search input */}
          <div className="relative">
            <SearchRoundedIcon
              sx={{ fontSize: 20 }}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              ref={searchInputRef}
              autoFocus
              aria-label="Fan, guruh, talaba yoki hujjatni qidirish"
              placeholder="Nimani qidirmoqchisiz?"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') {
                  e.preventDefault()
                  searchResultsRef.current?.querySelector<HTMLButtonElement>('button')?.focus()
                }
              }}
              className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-12 pr-24 text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:border-brand-300 focus:bg-surface focus:outline-none focus:ring-4 focus:ring-brand-100/50"
            />
            <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1">
              {query && (
                <button
                  aria-label="Qidiruvni tozalash"
                  onClick={() => setQuery('')}
                  className={`grid size-8 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 active:scale-95 ${focusRing}`}
                >
                  <CloseRoundedIcon sx={{ fontSize: 16 }} />
                </button>
              )}
              <kbd className="hidden rounded-md border border-slate-200 bg-surface px-1.5 py-0.5 text-[10px] font-bold text-slate-500 sm:inline">
                Esc
              </kbd>
            </div>
          </div>

          {/* Results */}
          <div
            className="max-h-[50vh] overflow-y-auto overscroll-contain"
            ref={searchResultsRef}
            onKeyDown={(e) => {
              if (!['ArrowDown', 'ArrowUp'].includes(e.key)) return
              const buttons = Array.from(
                searchResultsRef.current?.querySelectorAll('button') || []
              )
              const index = buttons.indexOf(document.activeElement as HTMLButtonElement)
              e.preventDefault()
              buttons[(index + (e.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length]?.focus()
            }}
          >
            {term.length < 2 && (
              <p className="mb-1 px-3 pt-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Tezkor o‘tish
              </p>
            )}
            {term.length >= 2 && pages.length > 0 && (
              <p className="mb-1 px-3 pt-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Sahifalar
              </p>
            )}
            {resultRows(pages)}

            {loading && (
              <p
                role="status"
                className="flex items-center justify-center gap-2 py-6 text-xs font-medium text-slate-500"
              >
                <span className="size-4 animate-spin rounded-full border-2 border-slate-200 border-t-brand-500 motion-reduce:animate-none" />
                Qidirilmoqda…
              </p>
            )}
            {error && (
              <p
                role="alert"
                className="mx-3 my-2 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
              >
                {error}
              </p>
            )}
            {results.length > 0 && (
              <>
                <p className="mb-1 mt-2 px-3 pt-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Topilgan ma’lumotlar · {results.length}
                </p>
                {resultRows(results)}
              </>
            )}
            {!loading && !error && term.length >= 2 && !pages.length && !results.length && (
              <div className="flex flex-col items-center gap-3 px-4 py-12 text-center">
                <span className="grid size-12 place-items-center rounded-2xl bg-slate-100 text-slate-400">
                  <SearchRoundedIcon sx={{ fontSize: 24 }} />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-slate-800">Natija topilmadi</h3>
                  <p className="mt-1 max-w-[240px] text-xs leading-relaxed text-slate-500">
                    Boshqa nom yoki qisqaroq so‘z bilan qidirib ko‘ring.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex flex-col gap-2 border-t border-slate-100 pt-3 text-[11px] font-medium text-slate-400 sm:flex-row sm:items-center sm:justify-between">
            <span>
              {term.length < 2
                ? 'Ma’lumot qidirish uchun kamida 2 ta belgi kiriting.'
                : 'Faqat sizga ruxsat berilgan ma’lumotlar ko‘rsatiladi.'}
            </span>
            <span className="hidden items-center gap-1 sm:inline-flex">
              <kbd className="rounded-md border border-slate-200 bg-surface px-1.5 py-0.5 text-[10px] font-bold text-slate-500">
                <KeyboardArrowUpRoundedIcon sx={{ fontSize: 10 }} />
              </kbd>
              <kbd className="rounded-md border border-slate-200 bg-surface px-1.5 py-0.5 text-[10px] font-bold text-slate-500">
                <KeyboardArrowDownRoundedIcon sx={{ fontSize: 10 }} />
              </kbd>
              tanlash · Enter ochish
            </span>
          </div>
        </div>
      </Modal>
    </>
  )
}