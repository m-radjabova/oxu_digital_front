import { Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import MenuRoundedIcon from '@mui/icons-material/MenuRounded'
import HomeRoundedIcon from '@mui/icons-material/HomeRounded'
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded'
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded'
import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined'
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded'
import TelegramIcon from '@mui/icons-material/Telegram'
import TodayRoundedIcon from '@mui/icons-material/TodayRounded'
import SpaceDashboardOutlinedIcon from '@mui/icons-material/SpaceDashboardOutlined'
import Sidebar from './Sidebar'
import WorkspaceControls from './WorkspaceControls'
import MobileTabBar from './MobileTabBar'
import TelegramProvider from '../providers/TelegramProvider'
import TelegramConnectPrompt from '../TelegramConnectPrompt'
import ThemeToggleButton, { ThemeSegmented } from '../ThemeSwitcher'
import Card from '../ui/Card'
import { Skeleton } from '../ui/Skeleton'
import { ROLE_LABELS } from './navigation'
import useAuth from '../../hooks/useAuth'
import useTelegram from '../../hooks/useTelegram'
import { formatWeekdayDate } from '../../utils/date'
import { cabinetRoleFor } from '../../utils/cabinet'
import type { Role } from '../../types'

const TITLES: Record<string, string> = {
  dashboard: 'Dashboard',
  calendar: 'Kalendar',
  schedule: 'Dars jadvali',
  limits: 'Kafedra limitlari',
  availability: 'Band vaqtlarim',
  workload: 'Mening yuklamalarim',
  accounts: 'Hisoblar',
  groups: 'Guruhlar',
  subjects: 'Fanlar',
  'academic-load': 'Akademik soatlar nazorati',
  structure: 'Ta’lim tuzilmasi',
  buildings: 'Binolar va xonalar',
  rooms: 'Xonalar',
  profile: 'Profil',
  attendance: 'Davomat',
  documents: 'Hujjatlarim',
  'research-rating': 'Ilmiy hujjatlarim',
  research: 'Hujjatlarni tasdiqlash',
  'research-documents': 'Ilmiy hujjatlar',
  'open-lessons': 'Ochiq darslar',
  'my-teaching': 'Mening fanlarim',
}

const ROLE_DOTS: Record<Role, string> = {
  department_head: 'bg-emerald-500',
  admin: 'bg-brand-500',
  teacher: 'bg-sky-500',
  student: 'bg-amber-500',
}

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-300'

const headerControlClass =
  'oxu-header-control border border-slate-200/80 bg-surface text-slate-600 transition-all duration-200 hover:border-brand-200 hover:bg-brand-50/60 hover:text-brand-700'

const SIDEBAR_STORAGE_KEY = 'oxu-sidebar-collapsed'

function getInitials(name: string) {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0])
      .join('')
      .toUpperCase() || 'U'
  )
}

export default function AppLayout() {
  return (
    <TelegramProvider>
      <LayoutShell />
      <TelegramConnectPrompt />
    </TelegramProvider>
  )
}

function LayoutShell() {
  const { user, logout } = useAuth()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const cabinetRole = cabinetRoleFor(user?.role || 'teacher', pathname)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => localStorage.getItem(SIDEBAR_STORAGE_KEY) === '1')
  const [menuOpen, setMenuOpen] = useState(false)
  const [menuPathname, setMenuPathname] = useState(pathname)
  const [scrolled, setScrolled] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  const closeSidebar = useCallback(() => setSidebarOpen(false), [])
  const openSidebar = useCallback(() => setSidebarOpen(true), [])
  const toggleSidebarCollapsed = useCallback(() => setSidebarCollapsed((current) => !current), [])

  const titleKey = pathname.split('/').filter(Boolean)[1] || 'dashboard'

  useEffect(() => {
    localStorage.setItem(SIDEBAR_STORAGE_KEY, sidebarCollapsed ? '1' : '0')
  }, [sidebarCollapsed])

  if (menuPathname !== pathname) {
    setMenuPathname(pathname)
    setMenuOpen(false)
  }

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname])

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 4)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    function onPointerDown(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false)
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen])

  if (!user) return null

  const initials = getInitials(user.name)

  return (
    <div className="oxu-workspace relative min-h-dvh bg-canvas">
      {/* Ambient background glow — yumshoq gradient nurlar */}
      <div
        className={`pointer-events-none fixed inset-y-0 right-0 left-0 z-0 ${sidebarCollapsed ? 'lg:left-[84px]' : 'lg:left-[272px]'}`}
        aria-hidden="true"
      >
        <div className="absolute -top-32 right-0 size-[480px] rounded-full bg-gradient-to-br from-brand-200/30 to-sky-100/15 blur-3xl dark:from-brand-500/10" />
        <div className="absolute left-1/3 top-1/2 size-[420px] rounded-full bg-gradient-to-br from-sky-200/25 to-brand-100/10 blur-3xl dark:from-sky-500/[0.06]" />
      </div>

      <a
        href="#asosiy-kontent"
        className="sr-only z-[200] rounded-xl bg-action-primary px-4 py-2 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Asosiy kontentga o‘tish
      </a>

      <Sidebar
        user={user}
        onLogout={logout}
        open={sidebarOpen}
        collapsed={sidebarCollapsed}
        onToggleCollapsed={toggleSidebarCollapsed}
        onClose={closeSidebar}
      />

      <div
        className={`@container/workspace-frame relative z-10 flex min-h-dvh min-w-0 flex-col transition-[padding] duration-300 ease-out motion-reduce:transition-none ${
          sidebarCollapsed ? 'lg:pl-[84px]' : 'lg:pl-[272px]'
        }`}
      >
        {/* ===== MODERN HEADER ===== */}
        <header
          className={`oxu-app-header sticky top-0 z-20 transition-all duration-300 motion-reduce:transition-none ${
            scrolled
              ? 'border-b border-slate-200/70 bg-surface/95 shadow-[0_8px_28px_-14px_var(--shadow-ink-soft)] backdrop-blur-xl'
              : 'border-b border-slate-200/70 bg-surface'
          }`}
        >
          <div className="flex h-16 items-center justify-between gap-3 px-3 sm:px-5 lg:px-6">
            {/* LEFT: Mobile menu + Breadcrumb */}
            <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                className={`grid size-10 shrink-0 place-items-center rounded-xl active:scale-95 lg:hidden ${headerControlClass} ${focusRing}`}
                aria-label="Menyuni ochish"
                onClick={openSidebar}
              >
                <MenuRoundedIcon sx={{ fontSize: 20 }} />
              </button>

              <nav
                className="flex min-w-0 items-center gap-2 text-sm @max-[1050px]/workspace-frame:max-w-[210px] @max-[700px]/workspace-frame:hidden"
                aria-label="Bo‘limlar"
              >
                <Link
                  to={`/${cabinetRole}/dashboard`}
                  className={`group hidden size-9 shrink-0 place-items-center rounded-xl bg-slate-100/80 text-slate-500 transition-all hover:bg-brand-50 hover:text-brand-600 sm:grid ${focusRing}`}
                  aria-label="OXU Digital bosh sahifa"
                >
                  <HomeRoundedIcon sx={{ fontSize: 17 }} className="transition-transform group-hover:scale-110" />
                </Link>
                <span className="hidden shrink-0 text-xs font-medium text-slate-400 xl:inline">OXU Digital</span>
                <ChevronRightRoundedIcon
                  sx={{ fontSize: 15 }}
                  className="hidden shrink-0 text-slate-300 xl:block"
                />
                <strong
                  className="truncate font-display text-[15px] font-bold tracking-tight text-slate-900"
                  aria-current="page"
                >
                  {TITLES[titleKey] || 'Panel'}
                </strong>
              </nav>
            </div>

            {/* RIGHT: Tools */}
            <div className="flex shrink-0 items-center gap-2 @max-[400px]/workspace-frame:gap-1.5">
              {/* Date pill */}
              <span className="hidden items-center gap-2 rounded-xl bg-slate-100/75 px-3 py-2 text-xs font-medium text-slate-600 lg:inline-flex @max-[1050px]/workspace-frame:!hidden">
                <TodayRoundedIcon sx={{ fontSize: 15 }} className="text-brand-600" />
                {formatWeekdayDate(new Date())}
              </span>

              {/* Cabinet switch — segmented pill */}
              {user.role === 'department_head' ? (
                <div className="flex items-center gap-1 rounded-xl bg-slate-100/80 p-1 ring-1 ring-inset ring-slate-200/60 @max-[600px]/workspace-frame:hidden">
                  {(['department_head', 'teacher'] as const).map((role) => {
                    const active = cabinetRole === role
                    return (
                      <button
                        key={role}
                        type="button"
                        onClick={() => navigate(`/${role}/dashboard`)}
                        className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-all ${
                          active
                            ? 'bg-surface text-brand-700 shadow-xs ring-1 ring-slate-200/70'
                            : 'text-slate-500 hover:text-slate-800'
                        } ${focusRing}`}
                        aria-pressed={active}
                      >
                        <span
                          className={`size-1.5 rounded-full ${ROLE_DOTS[role]}`}
                          aria-hidden="true"
                        />
                        <span className="hidden sm:inline">
                          {role === 'department_head' ? 'Kafedra' : 'O‘qituvchi'}
                        </span>
                      </button>
                    )
                  })}
                </div>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-brand-50/90 px-2.5 py-1.5 text-xs font-semibold text-brand-700 ring-1 ring-inset ring-brand-200/60 @max-[700px]/workspace-frame:hidden">
                  <span className={`size-1.5 rounded-full ${ROLE_DOTS[cabinetRole]}`} aria-hidden="true" />
                  {ROLE_LABELS[cabinetRole]}
                </span>
              )}

              <WorkspaceControls role={cabinetRole} />
              <TelegramHeaderButton role={user.role} />

              <ThemeToggleButton
                className={`oxu-header-theme size-10 shrink-0 rounded-xl active:scale-95 ${headerControlClass} ${focusRing}`}
              />

              <span className="mx-0.5 hidden h-5 w-px bg-slate-200/80 sm:block" aria-hidden="true" />

              {/* User menu */}
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  className={`oxu-header-profile-button group flex h-10 items-center gap-2.5 rounded-xl border px-1.5 text-left transition-all duration-200 sm:pr-2.5 ${focusRing} ${
                    menuOpen
                      ? 'border-brand-300 bg-surface ring-4 ring-brand-100/50'
                      : 'border-slate-200/80 bg-surface hover:border-brand-200 hover:bg-brand-50/40'
                  }`}
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  onClick={() => setMenuOpen((current) => !current)}
                >
                  <span className="relative grid size-7.5 place-items-center rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 text-[11px] font-bold text-white shadow-xs transition-transform group-hover:scale-105">
                    {initials}
                    <span className="absolute -bottom-0.5 -right-0.5 size-2 rounded-full bg-emerald-500 ring-2 ring-surface" />
                  </span>
                  <span className="hidden min-w-0 leading-tight sm:block @max-[1050px]/workspace-frame:!hidden">
                    <span className="block max-w-[140px] truncate text-[12.5px] font-bold text-slate-800">
                      {user.name}
                    </span>
                    <span className="block text-[10.5px] font-medium text-slate-400">
                      {ROLE_LABELS[cabinetRole]}
                    </span>
                  </span>
                  <KeyboardArrowDownRoundedIcon
                    sx={{ fontSize: 17 }}
                    className={`hidden transition-transform duration-300 sm:block ${
                      menuOpen
                        ? 'rotate-180 text-brand-600'
                        : 'text-slate-400 group-hover:text-slate-700'
                    }`}
                  />
                </button>

                {menuOpen && (
                  <div
                    role="menu"
                    className="theme-adaptive absolute right-0 top-full z-30 mt-2.5 w-72 origin-top-right animate-scale-in overflow-hidden rounded-2xl border border-slate-200/70 bg-surface shadow-[0_20px_50px_-12px_var(--shadow-ink-strong)] backdrop-blur-xl"
                  >
                    {/* Gradient header */}
                    <div className="theme-fixed relative overflow-hidden bg-gradient-to-br from-[var(--color-sidebar-start)] via-[var(--color-sidebar-end)] to-[var(--identity-navy)] px-4 py-4 text-white">
                      <div
                        className="pointer-events-none absolute -right-10 -top-10 size-36 rounded-full bg-brand-400/25 blur-2xl"
                        aria-hidden="true"
                      />
                      <div
                        className="pointer-events-none absolute -bottom-8 -left-4 size-24 rounded-full bg-sky-400/20 blur-2xl"
                        aria-hidden="true"
                      />
                      <div className="relative flex items-center gap-3">
                        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white/20 text-sm font-bold ring-1 ring-white/30 backdrop-blur-sm">
                          {initials}
                        </span>
                        <div className="min-w-0 leading-tight">
                          <p className="truncate text-sm font-bold">{user.name}</p>
                          <p className="mt-1 truncate text-xs text-white/60">{user.email}</p>
                        </div>
                      </div>
                    </div>

                    {/* Cabinet switch */}
                    {user.role === 'department_head' && (
                      <div className="border-b border-slate-100 p-3">
                        <p className="mb-2 px-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Kabinetni almashtirish
                        </p>
                        <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100/80 p-1">
                          {(
                            [
                              { role: 'department_head', label: 'Kafedra mudiri' },
                              { role: 'teacher', label: 'O‘qituvchi' },
                            ] as const
                          ).map((option) => (
                            <button
                              key={option.role}
                              type="button"
                              role="menuitem"
                              className={`rounded-lg px-2 py-2 text-[11px] font-bold transition-all ${
                                cabinetRole === option.role
                                  ? 'bg-surface text-brand-700 shadow-sm ring-1 ring-brand-100'
                                  : 'text-slate-500 hover:text-brand-700'
                              }`}
                              onClick={() => {
                                setMenuOpen(false)
                                navigate(`/${option.role}/dashboard`)
                              }}
                            >
                              {option.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Links */}
                    <div className="p-1.5">
                      <MenuLink
                        to={`/${cabinetRole}/dashboard`}
                        icon={<SpaceDashboardOutlinedIcon sx={{ fontSize: 18 }} />}
                        onClick={() => setMenuOpen(false)}
                      >
                        Dashboard
                      </MenuLink>
                      <MenuLink
                        to={`/${cabinetRole}/profile`}
                        icon={<AccountCircleOutlinedIcon sx={{ fontSize: 18 }} />}
                        onClick={() => setMenuOpen(false)}
                      >
                        Profil va sozlamalar
                      </MenuLink>
                    </div>

                    {/* Theme */}
                    <div className="border-t border-slate-100 px-3 pb-3 pt-2.5">
                      <p className="mb-2 px-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Ko‘rinish
                      </p>
                      <ThemeSegmented />
                    </div>

                    {/* Logout */}
                    <div className="border-t border-slate-100 p-1.5">
                      <button
                        role="menuitem"
                        type="button"
                        className={`group flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-50/70 ${focusRing}`}
                        onClick={() => {
                          setMenuOpen(false)
                          logout()
                        }}
                      >
                        <span className="grid size-8 place-items-center rounded-lg bg-rose-50 text-rose-500 transition group-hover:bg-surface">
                          <LogoutRoundedIcon sx={{ fontSize: 18 }} />
                        </span>
                        Tizimdan chiqish
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main
          id="asosiy-kontent"
          className="@container min-w-0 flex-1 pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:pb-0"
        >
          <Suspense fallback={<RouteSkeleton />}>
            <div key={pathname} className="animate-fade-in">
              <Outlet />
            </div>
          </Suspense>
        </main>
      </div>

      <MobileTabBar role={cabinetRole} onMenu={openSidebar} />
    </div>
  )
}

function MenuLink({
  to,
  icon,
  onClick,
  children,
}: {
  to: string
  icon: React.ReactNode
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <Link
      role="menuitem"
      to={to}
      onClick={onClick}
      className={`group flex items-center gap-3 rounded-xl px-2.5 py-2 text-sm font-semibold text-slate-600 transition-all hover:bg-slate-50 hover:text-slate-900 ${focusRing}`}
    >
      <span className="grid size-8 place-items-center rounded-lg bg-slate-100 text-slate-500 transition-all group-hover:bg-brand-50 group-hover:text-brand-600 group-hover:scale-105">
        {icon}
      </span>
      {children}
    </Link>
  )
}

function TelegramHeaderButton({ role }: { role: Role }) {
  const { status, isInsideTelegram, openPrompt } = useTelegram()

  if (!status || isInsideTelegram) return null

  const baseClass = `relative grid size-10 shrink-0 place-items-center rounded-xl border transition-all duration-200 active:scale-95 @max-[400px]/workspace-frame:hidden ${focusRing}`

  if (status.linked) {
    return (
      <Link
        to={`/${role}/profile`}
        className={`${baseClass} border-emerald-200/70 bg-emerald-50/70 text-emerald-600 backdrop-blur-md hover:border-emerald-300 hover:bg-emerald-50`}
        aria-label="Telegram bot ulangan"
        title="Telegram bot ulangan"
      >
        <TelegramIcon sx={{ fontSize: 20 }} />
        <span className="absolute right-1.5 top-1.5 size-2.5 rounded-full bg-emerald-400 ring-2 ring-surface" />
      </Link>
    )
  }

  return (
    <button
      type="button"
      onClick={openPrompt}
      className={`${baseClass} border-brand-200/80 bg-brand-50/80 text-brand-700 hover:border-brand-300 hover:bg-brand-100/80 sm:flex sm:w-auto sm:gap-2 sm:px-3 sm:text-xs sm:font-semibold`}
      aria-label="Telegram botga ulanish"
    >
      <TelegramIcon sx={{ fontSize: 18 }} />
      <span className="hidden sm:inline">Telegramga ulash</span>
      <span className="absolute right-1.5 top-1.5 size-2 animate-pulse rounded-full bg-rose-500 ring-2 ring-surface motion-reduce:animate-none sm:static sm:ring-0" />
    </button>
  )
}

function RouteSkeleton() {
  return (
    <div
      className="mx-auto w-full max-w-[1600px] px-3 pb-5 sm:px-4 lg:px-5 lg:pb-6"
      role="status"
      aria-live="polite"
      aria-label="Sahifa yuklanmoqda"
    >
      <div className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Card className="p-4" key={index}>
            <div className="flex items-center gap-2.5">
              <Skeleton className="size-9 rounded-xl" />
              <Skeleton className="h-2.5 w-20" />
            </div>
            <Skeleton className="mt-3 h-6 w-14" />
          </Card>
        ))}
      </div>
      <Card className="mt-5 overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4">
          <Skeleton className="h-4 w-40" />
        </div>
        <div className="divide-y divide-slate-100 px-5">
          {Array.from({ length: 5 }, (_, index) => (
            <div className="flex items-center gap-3 py-4" key={index}>
              <Skeleton className="size-10 shrink-0 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3 w-40 max-w-full" />
                <Skeleton className="h-2.5 w-56 max-w-full" />
              </div>
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}