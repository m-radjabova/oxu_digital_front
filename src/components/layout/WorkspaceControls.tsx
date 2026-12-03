import { useEffect, useRef, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import NotificationsNoneRoundedIcon from '@mui/icons-material/NotificationsNoneRounded'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined'
import GridViewRoundedIcon from '@mui/icons-material/GridViewRounded'
import KeyboardArrowUpRoundedIcon from '@mui/icons-material/KeyboardArrowUpRounded'
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded'
import Modal from '../ui/Modal'
import { api } from '../../lib/api'
import { navItemsFor } from './navigation'
import type { Role } from '../../types'

type Result = { id: string; label: string; type: string; detail?: string; link: string }
const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-300'

const iconButtonClass = `ws-header-button relative grid size-9 place-items-center rounded-panel border border-transparent bg-surface-muted text-slate-700 transition-colors duration-200 hover:border-brand-200 hover:bg-accent-soft hover:text-accent-ink ${focusRing}`

export default function WorkspaceControls({ role, unread }: { role: Role; unread: number }) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [result, setResult] = useState<{ query: string; items: Result[]; error?: string } | null>(null)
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

  // ===== Keyboard shortcut Cmd/Ctrl+K =====
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((value) => !value)
      }
    }
    document.addEventListener('keydown', shortcut)
    return () => document.removeEventListener('keydown', shortcut)
  }, [])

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
        className={`${iconButtonClass} @[66rem]/workspace-frame:flex @[66rem]/workspace-frame:w-48 @[66rem]/workspace-frame:gap-2 @[66rem]/workspace-frame:border-slate-200 @[66rem]/workspace-frame:px-3`}
        aria-label="Umumiy qidiruv"
        title="Qidiruv (Ctrl / ⌘ K)"
        onClick={() => {
          setSearchOpen(true)
          }}
      >
        <SearchRoundedIcon sx={{ fontSize: 19 }} />
        <span className="hidden text-xs font-medium text-slate-600 @[66rem]/workspace-frame:inline">Qidiruv</span>
        <kbd className="ms-auto hidden rounded-md border border-slate-200 bg-surface px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 @[66rem]/workspace-frame:inline">
          ⌘K
        </kbd>
      </button>

      <NavLink
        to={`/${role}/notifications`}
        className={({ isActive }) => `${iconButtonClass} ${isActive ? 'border-brand-300 bg-accent-soft text-accent-ink' : ''}`}
        aria-label={`Bildirishnomalar, ${unread} ta o‘qilmagan`}
      >
        <NotificationsNoneRoundedIcon sx={{ fontSize: 20 }} />
        {unread > 0 && (
          <span aria-hidden="true" className="absolute -right-1 -top-1 grid min-w-[18px] place-items-center rounded-full bg-action-danger px-1 text-[10px] font-bold text-white ring-2 ring-surface">
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </NavLink>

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