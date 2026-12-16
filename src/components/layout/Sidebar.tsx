import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import MenuRoundedIcon from '@mui/icons-material/MenuRounded'
import MenuOpenRoundedIcon from '@mui/icons-material/MenuOpenRounded'
import SchoolRoundedIcon from '@mui/icons-material/SchoolRounded'
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded'
import { cabinetRoleFor } from '../../utils/cabinet'
import type { User } from '../../types'
import ConfirmDialog from '../ui/ConfirmDialog'
import StructureNavigation from '../StructureNavigation'
import MentorshipNavigation from '../MentorshipNavigation'
import BonusNavigation from '../BonusNavigation'
import SubjectNavigation from '../SubjectNavigation'
import ScheduleNavigation from '../ScheduleNavigation'
import { NAV_SECTIONS, ROLE_LABELS, navItemsFor } from './navigation'

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring'

/* ---------- Sidebar ---------- */

export default function Sidebar({
  user,
  onLogout,
  open,
  collapsed = false,
  onToggleCollapsed,
  onClose,
}: {
  user: User
  onLogout: () => void
  open: boolean
  /** Faqat desktopda: sidebar ikonkalar qatoriga yig'iladi */
  collapsed?: boolean
  onToggleCollapsed?: () => void
  onClose: () => void
}) {
  const { pathname } = useLocation()
  const [confirmLogout, setConfirmLogout] = useState(false)
  const [pendingPath, setPendingPath] = useState('')
  const [pendingFrom, setPendingFrom] = useState(pathname)
  if (pendingFrom !== pathname) {
    setPendingFrom(pathname)
    setPendingPath('')
  }
  const cabinetRole = cabinetRoleFor(user.role, pathname)
  const items = navItemsFor(cabinetRole)
  // Yig'ilgan holatda desktopda yashiriladigan elementlar uchun
  const hideWhenCollapsed = collapsed ? 'lg:hidden' : ''

  // Eslatma: ota komponentda onClose useCallback bilan o'ralgan bo'lishi kerak
  useEffect(() => {
    onClose()
  }, [pathname, onClose])

  useEffect(() => {
    if (!open) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose])

  // ⚠️ Agar User turida maydon nomi boshqacha bo'lsa (masalan fullName), shu yerni moslang
  const displayName: string = (user as { name?: string }).name ?? ROLE_LABELS[cabinetRole]
  const initials =
    displayName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0])
      .join('')
      .toUpperCase() || 'U'

  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-[var(--color-sidebar-end)]/60 transition-opacity duration-200 motion-reduce:transition-none lg:hidden ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        aria-hidden="true"
        onClick={onClose}
      />

      <aside
        className={`oxu-sidebar fixed inset-y-0 left-0 z-50 isolate flex w-[min(272px,calc(100vw-2rem))] flex-col overflow-hidden border-e border-slate-200 bg-nav-surface text-slate-900 transition-[transform,width] duration-300 ease-out motion-reduce:transition-none lg:z-30 lg:translate-x-0 ${
          open ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        } ${collapsed ? 'lg:w-[var(--oxu-rail-collapsed)]' : 'lg:w-[var(--oxu-rail-width)]'}`}
        aria-label="Yon menyu"
      >
        {/* Logo */}
        <div
          className={`relative z-10 flex shrink-0 items-center justify-between gap-2 px-3 pb-3 pt-4 ${
            collapsed ? 'lg:flex-col lg:justify-start lg:gap-3 lg:px-[18px]' : ''
          }`}
        >
          <NavLink
            to={`/${cabinetRole}/dashboard`}
            onClick={onClose}
            title={collapsed ? 'OXU Digital' : undefined}
            className={`group flex min-w-0 items-center gap-2 rounded-panel ${focusRing}`}
          >
            <span className="relative grid size-9 shrink-0 place-items-center rounded-panel bg-sidebar-active text-white ring-1 ring-white/15">
              <SchoolRoundedIcon className="relative" sx={{ fontSize: 26 }} />
            </span>
            <span className={`min-w-0 leading-tight ${hideWhenCollapsed}`}>
              <span className="block truncate font-display text-[17px] font-bold tracking-tight text-slate-900">
                OXU <span className="text-accent-ink">Digital</span>
              </span>
              <span className="mt-1 block truncate text-[11px] font-medium tracking-wide text-slate-500">
                {ROLE_LABELS[cabinetRole]} portali
              </span>
            </span>
          </NavLink>
          <button
            type="button"
            className={`grid size-9 shrink-0 place-items-center rounded-xl text-slate-600 transition hover:bg-accent-soft hover:text-accent-ink lg:hidden ${focusRing}`}
            aria-label="Menyuni yopish"
            onClick={onClose}
          >
            <CloseRoundedIcon sx={{ fontSize: 20 }} />
          </button>
          {onToggleCollapsed && (
            <button
              type="button"
              className={`hidden size-9 shrink-0 place-items-center rounded-xl text-slate-600 ring-1 ring-inset ring-slate-200 transition hover:bg-accent-soft hover:text-accent-ink lg:grid ${focusRing}`}
              aria-label={collapsed ? 'Menyuni ochish' : 'Menyuni yig‘ish'}
              aria-expanded={!collapsed}
              title={collapsed ? 'Menyuni ochish' : 'Menyuni yig‘ish'}
              onClick={onToggleCollapsed}
            >
              {collapsed ? <MenuRoundedIcon sx={{ fontSize: 20 }} /> : <MenuOpenRoundedIcon sx={{ fontSize: 20 }} />}
            </button>
          )}
        </div>

        <div className={`relative z-10 mx-5 h-px shrink-0 bg-slate-200 ${collapsed ? 'lg:mx-3' : ''}`} />

        {/* Navigatsiya */}
        <nav
          className="relative z-10 mt-3 flex-1 space-y-3 overflow-y-auto overflow-x-hidden px-3 pb-4 [scrollbar-width:thin]"
          aria-label="Asosiy menyu"
        >
          {NAV_SECTIONS.map((section) => {
            const sectionItems = items.filter((item) => item.section === section.key)
            if (!sectionItems.length) return null
            return (
              <div key={section.key}>
                <p className={`px-3 pb-1.5 text-xs font-semibold text-slate-500 ${hideWhenCollapsed}`}>{section.title}</p>
                {collapsed && <span className="mx-auto mb-2 hidden h-px w-8 bg-accent-soft lg:block" aria-hidden="true" />}
                <ul className="grid gap-0.5">
                  {sectionItems.map(({ path, title, icon: Icon }) => path === 'schedule' && user.role === 'admin' ? (
                    <ScheduleNavigation key={path} collapsed={collapsed} onClose={onClose} />

                  ) : path === 'structure' ? (
                    <StructureNavigation key={path} collapsed={collapsed} onClose={onClose} />
                  ) : path === 'mentorship' && cabinetRole === 'scientific_department' ? (
                    <MentorshipNavigation key={path} collapsed={collapsed} onClose={onClose} />
                  ) : path === 'bonuses' && cabinetRole === 'scientific_department' ? (
                    <BonusNavigation key={path} collapsed={collapsed} onClose={onClose} />
                  ) : path === 'subjects' ? (
                    <SubjectNavigation key={path} collapsed={collapsed} onClose={onClose} />
                  ) : (
                    <li key={path}>
                      <NavLink
                        to={`/${cabinetRole}/${path}`}
                        onClick={(event) => {
                          onClose()
                          if (!event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && pathname !== `/${cabinetRole}/${path}`) {
                            setPendingPath(path)
                          }
                        }}
                        onMouseEnter={() => {
                          if (cabinetRole !== 'department_head') return
                          if (path === 'dashboard') void import('../../pages/department/DepartmentDashboard').catch(() => {})
                          if (path === 'staff') void import('../../pages/department/DepartmentStaffPage').catch(() => {})
                          if (path === 'limits') void import('../../pages/department/DepartmentLimitsPage').catch(() => {})
                        }}
                        onFocus={() => {
                          if (cabinetRole !== 'department_head') return
                          if (path === 'dashboard') void import('../../pages/department/DepartmentDashboard').catch(() => {})
                          if (path === 'staff') void import('../../pages/department/DepartmentStaffPage').catch(() => {})
                          if (path === 'limits') void import('../../pages/department/DepartmentLimitsPage').catch(() => {})
                        }}
                        title={collapsed ? title : undefined}
                        className={({ isActive }) =>
                          `group relative flex min-h-11 items-center gap-1.5 rounded-control px-3 text-sm transition-colors duration-200 motion-reduce:transition-none ${focusRing} ${
                            collapsed ? 'lg:justify-center lg:px-0' : ''
                          } ${
                            isActive
                              ? 'bg-accent-soft font-semibold text-accent-ink ring-1 ring-inset ring-brand-200'
                              : 'font-medium text-slate-700 hover:bg-surface hover:text-slate-900'
                          }`
                        }
                      >
                        {({ isActive }) => (
                          <>
                            {isActive && (
                              <span
                                className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-r-full bg-sidebar-active"
                                aria-hidden="true"
                              />
                            )}
                            <span
                              className={`grid size-8 shrink-0 place-items-center rounded-control transition-colors duration-200 motion-reduce:transition-none ${
                                isActive
                                  ? 'text-accent-ink'
                                  : 'text-slate-500 group-hover:text-accent-ink'
                              }`}
                            >
                              <Icon sx={{ fontSize: 20 }} />
                            </span>
                            <span className={`truncate ${hideWhenCollapsed}`}>{title}</span>
                            {pendingPath === path && <span role="status" aria-label="Sahifa yuklanmoqda" className={`ml-auto size-4 shrink-0 animate-spin rounded-full border-2 border-brand-300 border-t-brand-700 motion-reduce:animate-none ${collapsed ? 'lg:absolute lg:right-0 lg:top-0 lg:size-3' : ''}`} />}
                          </>
                        )}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </nav>

        {/* Foydalanuvchi va chiqish */}
        <div className="relative z-10 shrink-0 border-t border-slate-200 p-3">
          <div className={`flex items-center gap-3 rounded-panel bg-surface p-2 ${collapsed ? 'lg:flex-col lg:gap-2' : ''}`}>
            <span
              className="grid size-10 shrink-0 place-items-center rounded-control bg-accent-soft text-sm font-semibold text-accent-ink"
              title={collapsed ? displayName : undefined}
            >
              {initials}
            </span>
            <span className={`min-w-0 flex-1 leading-tight ${hideWhenCollapsed}`}>
              <span className="block truncate text-sm font-semibold text-slate-900">{displayName}</span>
              <span className="mt-0.5 block truncate text-xs text-slate-500">{ROLE_LABELS[cabinetRole]}</span>
            </span>
            <button
              type="button"
              className={`grid size-9 shrink-0 place-items-center rounded-xl text-slate-600 transition hover:bg-rose-50 hover:text-rose-700 ${focusRing}`}
              aria-label="Tizimdan chiqish"
              title="Tizimdan chiqish"
              onClick={() => setConfirmLogout(true)}
            >
              <LogoutRoundedIcon sx={{ fontSize: 20 }} />
            </button>
          </div>
        </div>
      </aside>

      <ConfirmDialog
        open={confirmLogout}
        title="Tizimdan chiqasizmi?"
        description="Seans tugatiladi va qayta kirish uchun login ma’lumotlari so‘raladi."
        confirmLabel="Chiqish"
        tone="danger"
        onConfirm={() => {
          setConfirmLogout(false)
          onLogout()
        }}
        onClose={() => setConfirmLogout(false)}
      />
    </>
  )
}
