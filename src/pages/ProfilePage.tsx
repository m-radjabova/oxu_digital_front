import { groupLabel } from '../utils/groups'
import { useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react'
import { Navigate, useSearchParams } from 'react-router-dom'
import { useForm, useWatch, type UseFormRegisterReturn } from 'react-hook-form'
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined'
import AlternateEmailRoundedIcon from '@mui/icons-material/AlternateEmailRounded'
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded'
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined'
import MenuBookRoundedIcon from '@mui/icons-material/MenuBookRounded'
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded'
import CheckRoundedIcon from '@mui/icons-material/CheckRounded'
import RadioButtonUncheckedRoundedIcon from '@mui/icons-material/RadioButtonUncheckedRounded'
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined'
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined'
import ContrastRoundedIcon from '@mui/icons-material/ContrastRounded'
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded'
import LockOutlinedIcon from '@mui/icons-material/LockOutlined'
import KeyRoundedIcon from '@mui/icons-material/KeyRounded'
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded'
import TelegramIcon from '@mui/icons-material/Telegram'
import ContentCopyRoundedIcon from '@mui/icons-material/ContentCopyRounded'
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded'
import NotificationsActiveOutlinedIcon from '@mui/icons-material/NotificationsActiveOutlined'
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined'
import LightModeRoundedIcon from '@mui/icons-material/LightModeRounded'
import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded'
import SettingsBrightnessRoundedIcon from '@mui/icons-material/SettingsBrightnessRounded'
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded'
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded'
import { api } from '../lib/api'
import useAuth from '../hooks/useAuth'
import { useLessons } from '../hooks/useLessons'
import { useSubjects } from '../hooks/useSubjects'
import useToast from '../hooks/useToast'
import useTheme from '../hooks/useTheme'
import useTelegram from '../hooks/useTelegram'
import type { ThemePreference } from '../context/ThemeContext'
import type { Lesson, Role, User } from '../types'
import TelegramConnectCard from '../components/TelegramConnectCard'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Card, { SectionHeader } from '../components/ui/Card'
import { FormField } from '../components/ui/Field'
import { inputBase } from '../components/ui/fieldStyles'
import { Skeleton } from '../components/ui/Skeleton'

interface PasswordValues {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

type TabId = 'overview' | 'security' | 'telegram' | 'appearance' | 'subjects'

interface TabItem {
  id: TabId
  label: string
  description: string
  icon: ReactNode
  status?: ReactNode
}

const ROLE_LABELS: Record<Role, string> = {
  scientific_department: 'Ilmiy bo‘lim',
  department_head: 'Kafedra mudiri',
  admin: 'Administrator',
  teacher: 'O‘qituvchi',
  student: 'Talaba',
}

/** Parol kuchliligi — talablar ro‘yxatidan alohida, haqiqiy murakkablik bo‘yicha. */
const STRENGTH = [
  { label: 'Kiritilmagan', text: 'text-slate-500', bar: 'bg-slate-200' },
  { label: 'Zaif', text: 'text-rose-600', bar: 'bg-rose-500' },
  { label: 'O‘rtacha', text: 'text-amber-600', bar: 'bg-amber-500' },
  { label: 'Yaxshi', text: 'text-emerald-600', bar: 'bg-emerald-500' },
  { label: 'Kuchli', text: 'text-emerald-700', bar: 'bg-emerald-600' },
] as const

function passwordStrength(password: string): number {
  if (!password) return 0
  let points = 0
  if (password.length >= 8) points++
  if (password.length >= 12) points++
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) points++
  if (/\d/.test(password)) points++
  if (/[^A-Za-z0-9]/.test(password)) points++
  if (points <= 1) return 1
  if (points <= 3) return 2
  if (points === 4) return 3
  return 4
}

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-400'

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

/**
 * Profil sahifasi: tepada shaxsiy "muqova" kartasi, ostida sozlamalar uslubidagi tartib —
 * katta ekranda chapda vertikal menyu, kichik ekranda gorizontal suriladigan tablar.
 * Tanlangan bo‘lim `?tab=` orqali saqlanadi.
 */
export default function ProfilePage() {
  const { user, logout } = useAuth()
  const { status: telegramStatus } = useTelegram()
  const isTeacher = user?.role === 'teacher' || user?.role === 'department_head'
  const { data: lessons, isLoading: lessonsLoading } = useLessons(isTeacher)
  const { data: catalogSubjects, isLoading: catalogSubjectsLoading } = useSubjects(isTeacher)
  const [searchParams, setSearchParams] = useSearchParams()
  const panelRef = useRef<HTMLElement>(null)

  const scheduledSubjects = useMemo(() => {
    const map = new Map<string, { subject: Lesson['subject']; count: number }>()
    for (const lesson of lessons) {
      const entry = map.get(lesson.subject.id)
      if (entry) entry.count += 1
      else map.set(lesson.subject.id, { subject: lesson.subject, count: 1 })
    }
    return [...map.values()].sort((a, b) => b.count - a.count)
  }, [lessons])

  // Profil fanlari jadvaldan emas, o‘qituvchining hisobiga biriktirilgan ro‘yxatdan olinadi.
  const subjects = useMemo(() => {
    const scheduledCounts = new Map(scheduledSubjects.map(({ subject, count }) => [subject.id, count]))
    const assignedIds = new Set(user?.subjectIds || [])
    return catalogSubjects
      .filter((subject) => assignedIds.has(subject.id))
      .map((subject) => ({ subject, count: scheduledCounts.get(subject.id) || 0 }))
      .sort((a, b) => b.count - a.count || a.subject.name.localeCompare(b.subject.name))
  }, [catalogSubjects, scheduledSubjects, user?.subjectIds])

  const groupCount = useMemo(
    () => new Set(lessons.flatMap((lesson) => lesson.groups.map((group) => group.id))).size,
    [lessons],
  )

  if (!user) return null
  if (isTeacher && searchParams.get('tab') === 'salary') return <Navigate to={`/${user.role}/salary`} replace />

  const telegramLinked = telegramStatus ? Boolean(telegramStatus.linked) : null
  const subjectsLoading = lessonsLoading || catalogSubjectsLoading

  const tabs: TabItem[] = [
    { id: 'overview', label: 'Shaxsiy ma’lumotlar', description: 'Ism, email va rol', icon: <PersonOutlineRoundedIcon /> },
    ...(isTeacher
      ? [{ id: 'subjects' as const, label: 'Fanlarim', description: 'Biriktirilgan fanlar', icon: <MenuBookRoundedIcon /> }]
      : []),
    { id: 'security', label: 'Xavfsizlik', description: 'Parolni yangilash', icon: <LockOutlinedIcon /> },
    {
      id: 'telegram',
      label: 'Telegram',
      description: telegramLinked === null ? 'Bot orqali ulanish' : telegramLinked ? 'Ulangan' : 'Hali ulanmagan',
      icon: <TelegramIcon />,
      status: telegramLinked === null ? undefined : <StatusDot ok={telegramLinked} />,
    },
    { id: 'appearance', label: 'Ko‘rinish', description: 'Kunduzgi va tungi rejim', icon: <ContrastRoundedIcon /> },
  ]

  const requestedTab = searchParams.get('tab')
  const activeTab: TabId = tabs.some((tab) => tab.id === requestedTab) ? (requestedTab as TabId) : 'overview'

  function openTab(tab: TabId, options: { focusPanel?: boolean } = {}) {
    setSearchParams(tab === 'overview' ? {} : { tab }, { replace: true })
    if (options.focusPanel) {
      // Boshqa joydan (muqova, tezkor havolalar) ochilganda bo‘limga silliq o‘tish.
      requestAnimationFrame(() => {
        panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        panelRef.current?.focus({ preventScroll: true })
      })
    }
  }

  return (
    <div className="mx-auto w-full min-w-0 max-w-[1500px] space-y-4 px-3 pb-8 pt-5 sm:px-5 lg:space-y-5 lg:px-6">
      <ProfileHero
        user={user}
        telegramLinked={telegramLinked}
        teacherStats={
          isTeacher
            ? { subjects: subjects.length, lessons: lessons.length, groups: groupCount, loading: subjectsLoading }
            : null
        }
        onChangePassword={() => openTab('security', { focusPanel: true })}
        onLogout={logout}
      />

      <div className="grid min-w-0 gap-4 lg:grid-cols-[272px_minmax(0,1fr)] lg:items-start lg:gap-5">
        <ProfileTabs tabs={tabs} active={activeTab} onChange={(tab) => openTab(tab)} />

        <section
          ref={panelRef}
          key={activeTab}
          id="profile-panel"
          role="tabpanel"
          tabIndex={-1}
          aria-labelledby={`profile-tab-${activeTab}`}
          className={`min-w-0 scroll-mt-4 rounded-control ${focusRing}`}
        >
          {activeTab === 'overview' && (
            <OverviewSection
              user={user}
              telegramLinked={telegramLinked}
              onOpenTab={(tab) => openTab(tab, { focusPanel: true })}
            />
          )}
          {activeTab === 'subjects' && isTeacher && <SubjectsSection subjects={subjects} loading={subjectsLoading} />}
          {activeTab === 'security' && <SecuritySection />}
          {activeTab === 'telegram' && <TelegramSection isTeacher={isTeacher} />}
          {activeTab === 'appearance' && <AppearanceSection />}
        </section>
      </div>
    </div>
  )
}

function StatusDot({ ok }: { ok: boolean }) {
  return (
    <span
      className={`size-2 shrink-0 rounded-full ${
        ok ? 'bg-emerald-500' : 'bg-amber-500 shadow-[0_0_0_3px_rgb(245_158_11/0.2)]'
      }`}
      aria-hidden="true"
    />
  )
}

/* ------------------------------------------------------------------ */
/* Muqova kartasi                                                      */
/* ------------------------------------------------------------------ */

function ProfileHero({
  user,
  telegramLinked,
  teacherStats,
  onChangePassword,
  onLogout,
}: {
  user: User
  telegramLinked: boolean | null
  teacherStats: { subjects: number; lessons: number; groups: number; loading: boolean } | null
  onChangePassword: () => void
  onLogout: () => void
}) {
  const toast = useToast()
  const [copied, setCopied] = useState(false)
  const isActive = user.isActive !== false

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(user.email)
      setCopied(true)
      toast.success('Email nusxalandi.', 'Nusxalandi')
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      toast.error('Nusxalab bo‘lmadi. Brauzer ruxsatini tekshiring.')
    }
  }

  const stats = teacherStats
    ? [
        { label: 'Biriktirilgan fanlar', value: teacherStats.subjects, icon: <MenuBookRoundedIcon sx={{ fontSize: 16 }} /> },
        { label: 'Jadvaldagi darslar', value: teacherStats.lessons, icon: <CalendarMonthRoundedIcon sx={{ fontSize: 16 }} /> },
        { label: 'Darsdagi guruhlar', value: teacherStats.groups, icon: <GroupsRoundedIcon sx={{ fontSize: 16 }} /> },
      ].map((stat) => ({ ...stat, loading: teacherStats.loading }))
    : [
        ...(user.role === 'student'
          ? [{ label: 'Guruh', value: user.group ? groupLabel(user.group) : 'Biriktirilmagan', icon: <GroupsRoundedIcon sx={{ fontSize: 16 }} />, loading: false }]
          : []),
        {
          label: 'Telegram',
          value: telegramLinked ? 'Ulangan' : 'Ulanmagan',
          icon: <TelegramIcon sx={{ fontSize: 16 }} />,
          loading: telegramLinked === null,
        },
      ]

  return (
    <Card className="overflow-hidden">
      <div className="h-1 bg-action-primary" aria-hidden="true" />
      <div className="flex min-w-0 flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex min-w-0 flex-1 items-center gap-3.5 sm:gap-4">
          <span className="relative shrink-0" aria-hidden="true">
            <span className="grid size-14 place-items-center rounded-panel border border-brand-100 bg-brand-50 font-display text-xl font-semibold text-brand-700 sm:size-16 sm:text-2xl">
              {getInitials(user.name)}
            </span>
            <span
              className={`absolute -bottom-0.5 -right-0.5 size-3.5 rounded-full border-2 border-[var(--color-surface)] ${
                isActive ? 'bg-emerald-500' : 'bg-slate-400'
              }`}
            />
          </span>

          <div className="min-w-0">
            <h1 className="break-words font-display text-xl font-semibold leading-tight tracking-tight text-slate-900 sm:text-2xl">
              {user.name}
            </h1>
            <button
              type="button"
              aria-label={`Emailni nusxalash: ${user.email}`}
              className={`group mt-1 inline-flex max-w-full items-center gap-1.5 rounded-control text-left text-sm leading-5 text-slate-500 transition-colors hover:text-brand-700 ${focusRing}`}
              onClick={() => void copyEmail()}
            >
              <span className="min-w-0 break-all">{user.email}</span>
              {copied ? (
                <CheckRoundedIcon aria-hidden="true" sx={{ fontSize: 15 }} className="shrink-0 text-emerald-600" />
              ) : (
                <ContentCopyRoundedIcon
                  aria-hidden="true"
                  sx={{ fontSize: 14 }}
                  className="shrink-0 opacity-60 transition-opacity group-hover:opacity-100"
                />
              )}
            </button>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              <Badge tone="brand">
                <ShieldOutlinedIcon aria-hidden="true" sx={{ fontSize: 13 }} />
                {ROLE_LABELS[user.role]}
              </Badge>
              <Badge tone={isActive ? 'success' : 'neutral'}>
                <CheckCircleRoundedIcon aria-hidden="true" sx={{ fontSize: 13 }} />
                {isActive ? 'Faol hisob' : 'Nofaol hisob'}
              </Badge>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 sm:flex sm:shrink-0 sm:border-0 sm:pt-0">
          <Button variant="secondary" size="sm" startIcon={<KeyRoundedIcon sx={{ fontSize: 16 }} />} onClick={onChangePassword}>
            Parolni o‘zgartirish
          </Button>
          <Button variant="dangerGhost" size="sm" startIcon={<LogoutRoundedIcon sx={{ fontSize: 16 }} />} onClick={onLogout}>
            Chiqish
          </Button>
        </div>
      </div>

      <dl
        className={`grid border-t border-slate-200 bg-surface-muted/50 ${
          stats.length >= 3 ? 'grid-cols-3' : stats.length === 2 ? 'grid-cols-2' : 'grid-cols-1'
        } divide-x divide-slate-200`}
      >
        {stats.map((stat) => (
          <div key={stat.label} className="flex min-w-0 flex-col gap-1 px-3 py-3 sm:flex-row sm:items-center sm:gap-3 sm:px-5">
            <span
              aria-hidden="true"
              className="hidden size-8 shrink-0 place-items-center rounded-control border border-slate-200 bg-surface text-slate-500 sm:grid"
            >
              {stat.icon}
            </span>
            <div className="min-w-0">
              <dt className="truncate text-[11px] leading-4 text-slate-500 sm:text-xs">{stat.label}</dt>
              <dd className="mt-0.5 break-words text-base font-semibold tabular-nums text-slate-900">
                {stat.loading ? <Skeleton className="mt-1 h-4 w-10 rounded" /> : stat.value}
              </dd>
            </div>
          </div>
        ))}
      </dl>
    </Card>
  )
}

/* ------------------------------------------------------------------ */
/* Bo‘limlar navigatsiyasi                                             */
/* ------------------------------------------------------------------ */

function ProfileTabs({ tabs, active, onChange }: { tabs: TabItem[]; active: TabId; onChange: (tab: TabId) => void }) {
  function select(button: HTMLButtonElement, tab: TabId) {
    // Mobil gorizontal ro‘yxatda tanlangan tab ko‘rinish maydoniga suriladi.
    button.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' })
    onChange(tab)
  }

  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % tabs.length
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + tabs.length) % tabs.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = tabs.length - 1
    else return
    event.preventDefault()
    const target = event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]
    if (target) {
      target.focus()
      select(target, tabs[next].id)
    }
  }

  return (
    <nav aria-label="Profil bo‘limlari" className="min-w-0 lg:sticky lg:top-4">
      <Card className="p-1.5 lg:p-2">
        <div
          role="tablist"
          aria-label="Profil bo‘limini tanlash"
          className="-mx-0.5 flex min-w-0 snap-x gap-1 overflow-x-auto px-0.5 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden"
        >
          {tabs.map((tab, index) => {
            const selected = tab.id === active
            return (
              <button
                key={tab.id}
                id={`profile-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls="profile-panel"
                tabIndex={selected ? 0 : -1}
                onKeyDown={(event) => navigate(event, index)}
                onClick={(event) => select(event.currentTarget, tab.id)}
                className={`relative flex shrink-0 snap-start items-center gap-2.5 rounded-control px-3 py-2 text-left transition-colors lg:w-full lg:py-2.5 ${focusRing} ${
                  selected ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-surface-muted hover:text-slate-900'
                }`}
              >
                {selected && (
                  <span aria-hidden="true" className="absolute inset-y-2 left-0 hidden w-[3px] rounded-full bg-action-primary lg:block" />
                )}
                <span
                  aria-hidden="true"
                  className={`grid size-8 shrink-0 place-items-center rounded-lg transition-colors [&_svg]:!size-[18px] ${
                    selected ? 'bg-action-primary text-white' : 'bg-surface-muted text-slate-500'
                  }`}
                >
                  {tab.icon}
                </span>
                <span className="min-w-0 lg:flex-1">
                  <span className="block whitespace-nowrap text-[13px] font-semibold leading-5 lg:whitespace-normal">{tab.label}</span>
                  <span className={`hidden text-xs leading-4 lg:block ${selected ? 'text-brand-600/80' : 'text-slate-500'}`}>
                    {tab.description}
                  </span>
                </span>
                {tab.status}
              </button>
            )
          })}
        </div>
      </Card>
    </nav>
  )
}

/* ------------------------------------------------------------------ */
/* Shaxsiy ma‘lumotlar                                                 */
/* ------------------------------------------------------------------ */

function OverviewSection({
  user,
  telegramLinked,
  onOpenTab,
}: {
  user: User
  telegramLinked: boolean | null
  onOpenTab: (tab: TabId) => void
}) {
  const isActive = user.isActive !== false
  const { preference } = useTheme()
  const themeLabel = THEME_OPTIONS.find((option) => option.value === preference)?.label ?? 'Tizim'

  const shortcuts: { tab: TabId; title: string; text: string; icon: ReactNode; status?: ReactNode }[] = [
    { tab: 'security', title: 'Xavfsizlik', text: 'Parolni yangilash', icon: <LockOutlinedIcon sx={{ fontSize: 18 }} /> },
    {
      tab: 'telegram',
      title: 'Telegram',
      text: telegramLinked === null ? 'Holat tekshirilmoqda' : telegramLinked ? 'Bot ulangan' : 'Bildirishnomalarni yoqing',
      icon: <TelegramIcon sx={{ fontSize: 18 }} />,
      status: telegramLinked === null ? undefined : <StatusDot ok={telegramLinked} />,
    },
    { tab: 'appearance', title: 'Ko‘rinish', text: `Joriy rejim: ${themeLabel.toLowerCase()}`, icon: <ContrastRoundedIcon sx={{ fontSize: 18 }} /> },
  ]

  return (
    <div className="grid gap-4">
      <Card className="p-4 sm:p-5">
        <SectionHeader
          icon={<PersonOutlineRoundedIcon sx={{ fontSize: 18 }} />}
          title="Shaxsiy ma’lumotlar"
          description="Tizimdagi hisobingiz shu ma’lumotlar bilan ko‘rinadi."
        />
        <dl className="mt-4 grid gap-px overflow-hidden rounded-control border border-slate-200 bg-slate-200 sm:grid-cols-2 sm:[&>div:last-child:nth-child(odd)]:col-span-2">
          <InfoRow icon={<BadgeOutlinedIcon sx={{ fontSize: 18 }} />} label="F.I.Sh." value={user.name} />
          <InfoRow icon={<AlternateEmailRoundedIcon sx={{ fontSize: 18 }} />} label="Email (login)" value={user.email} />
          <InfoRow icon={<ShieldOutlinedIcon sx={{ fontSize: 18 }} />} label="Rol" value={ROLE_LABELS[user.role]} />
          {user.role === 'student' && (
            <InfoRow
              icon={<GroupsRoundedIcon sx={{ fontSize: 18 }} />}
              label="Guruh"
              value={user.group ? groupLabel(user.group) : <span className="text-slate-500">Guruh biriktirilmagan</span>}
            />
          )}
          <InfoRow
            icon={<VerifiedUserOutlinedIcon sx={{ fontSize: 18 }} />}
            label="Hisob holati"
            value={
              <span className={`inline-flex items-center gap-2 ${isActive ? 'text-emerald-700' : 'text-slate-600'}`}>
                <span
                  aria-hidden="true"
                  className={`size-1.5 rounded-full ${
                    isActive ? 'bg-emerald-500 shadow-[0_0_0_3px_rgb(16_185_129/0.18)]' : 'bg-slate-400'
                  }`}
                />
                {isActive ? 'Faol' : 'Nofaol'}
              </span>
            }
          />
        </dl>
        {user.role !== 'admin' && (
          <p className="mt-4 flex items-start gap-2 rounded-control bg-surface-muted p-3 text-xs leading-5 text-slate-500">
            <InfoOutlinedIcon aria-hidden="true" sx={{ fontSize: 16 }} className="mt-px shrink-0" />
            Ism, email yoki guruhni o‘zgartirish uchun administratorga murojaat qiling.
          </p>
        )}
      </Card>

      <ul className="grid gap-3 sm:grid-cols-3">
        {shortcuts.map((item) => (
          <li key={item.tab}>
            <button
              type="button"
              onClick={() => onOpenTab(item.tab)}
              className={`group flex w-full items-center gap-3 rounded-panel border border-slate-200 bg-surface p-3.5 text-left transition-colors hover:border-brand-200 hover:bg-brand-50/40 ${focusRing}`}
            >
              <span
                aria-hidden="true"
                className="grid size-9 shrink-0 place-items-center rounded-control border border-slate-200 bg-surface-muted text-slate-600 transition-colors group-hover:border-brand-100 group-hover:bg-brand-50 group-hover:text-brand-700"
              >
                {item.icon}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  {item.title}
                  {item.status}
                </span>
                <span className="mt-0.5 block truncate text-xs text-slate-500">{item.text}</span>
              </span>
              <ChevronRightRoundedIcon
                aria-hidden="true"
                sx={{ fontSize: 20 }}
                className="shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-600 motion-reduce:transition-none"
              />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

function InfoRow({ icon, label, value }: { icon: ReactNode; label: string; value: ReactNode }) {
  return (
    <div className="min-w-0 bg-surface px-4 py-3.5">
      <dt className="flex items-center gap-2 text-xs text-slate-500">
        <span aria-hidden="true" className="text-slate-400">
          {icon}
        </span>
        {label}
      </dt>
      <dd className="mt-1.5 min-w-0 break-words text-sm font-medium text-slate-900 [overflow-wrap:anywhere]">{value}</dd>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Xavfsizlik                                                          */
/* ------------------------------------------------------------------ */

function SecuritySection() {
  const toast = useToast()
  const { logout } = useAuth()
  const {
    register,
    handleSubmit,
    getValues,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PasswordValues>({ mode: 'onTouched' })

  const newPassword = useWatch({ control, name: 'newPassword' }) || ''
  const confirmPassword = useWatch({ control, name: 'confirmPassword' }) || ''
  const currentPassword = useWatch({ control, name: 'currentPassword' }) || ''

  const checks = [
    { ok: newPassword.length >= 8, text: 'Kamida 8 ta belgi' },
    { ok: /\d/.test(newPassword) && /[A-Za-z]/.test(newPassword), text: 'Harf va raqam aralash' },
    { ok: Boolean(newPassword) && newPassword !== currentPassword, text: 'Joriy paroldan farqli' },
    { ok: Boolean(confirmPassword) && confirmPassword === newPassword, text: 'Tasdiq paroli mos' },
  ]
  const level = passwordStrength(newPassword)
  const strength = STRENGTH[level]
  const ready = checks.every((check) => check.ok) && Boolean(currentPassword)

  async function onSubmit(values: PasswordValues) {
    try {
      await api<{ message: string }>('/auth/password', {
        method: 'PATCH',
        body: JSON.stringify({ currentPassword: values.currentPassword, newPassword: values.newPassword }),
      })
      toast.success('Parol yangilandi. Yangi parol bilan qayta kiring.', 'Xavfsizlik')
      reset()
      logout()
    } catch (requestError) {
      toast.error(requestError instanceof Error ? requestError.message : 'Parolni yangilab bo‘lmadi.')
    }
  }

  return (
    <Card className="overflow-hidden">
      <div className="p-4 sm:p-5">
        <SectionHeader
          icon={<LockOutlinedIcon sx={{ fontSize: 18 }} />}
          title="Parolni yangilash"
          description="Boshqa saytlarda ishlatilmagan, uzunroq parol tanlang."
        />
        <form className="mt-5 grid gap-6 md:grid-cols-[minmax(0,1fr)_272px]" onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="grid content-start gap-4">
            <FormField label="Joriy parol" htmlFor="current-password" error={errors.currentPassword?.message}>
              <PasswordInput
                id="current-password"
                autoComplete="current-password"
                placeholder="Hozirgi parolingiz"
                invalid={Boolean(errors.currentPassword)}
                registration={register('currentPassword', { required: 'Joriy parolni kiriting.' })}
              />
            </FormField>

            <div className="h-px bg-slate-100" aria-hidden="true" />

            <FormField label="Yangi parol" htmlFor="new-password" error={errors.newPassword?.message}>
              <PasswordInput
                id="new-password"
                autoComplete="new-password"
                placeholder="Kamida 8 ta belgi"
                invalid={Boolean(errors.newPassword)}
                describedBy="password-strength"
                registration={register('newPassword', {
                  required: 'Yangi parolni kiriting.',
                  minLength: { value: 8, message: 'Parol kamida 8 ta belgidan iborat bo‘lsin.' },
                  validate: (value) =>
                    value !== getValues('currentPassword') || 'Yangi parol joriy paroldan farq qilishi kerak.',
                })}
              />
              <div id="password-strength" className="mt-2.5 flex items-center gap-3">
                <div className="grid flex-1 grid-cols-4 gap-1" aria-hidden="true">
                  {[1, 2, 3, 4].map((step) => (
                    <span
                      key={step}
                      className={`h-1 rounded-full transition-colors duration-300 motion-reduce:transition-none ${
                        step <= level ? strength.bar : 'bg-slate-200'
                      }`}
                    />
                  ))}
                </div>
                <span className={`w-20 text-right text-xs font-semibold ${strength.text}`} aria-live="polite">
                  {strength.label}
                </span>
              </div>
            </FormField>

            <FormField label="Yangi parolni tasdiqlang" htmlFor="confirm-password" error={errors.confirmPassword?.message}>
              <PasswordInput
                id="confirm-password"
                autoComplete="new-password"
                placeholder="Yangi parolni qayta kiriting"
                invalid={Boolean(errors.confirmPassword)}
                registration={register('confirmPassword', {
                  required: 'Yangi parolni qayta kiriting.',
                  validate: (value) => value === getValues('newPassword') || 'Parollar mos emas.',
                })}
              />
            </FormField>

            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-start gap-1.5 text-xs leading-5 text-slate-500">
                <InfoOutlinedIcon aria-hidden="true" sx={{ fontSize: 15 }} className="mt-0.5 shrink-0" />
                Saqlangach tizimdan chiqasiz va yangi parol bilan kirasiz.
              </p>
              <Button
                type="submit"
                loading={isSubmitting}
                loadingText="Saqlanmoqda..."
                startIcon={<CheckCircleRoundedIcon sx={{ fontSize: 18 }} />}
                className="w-full sm:w-auto"
                variant={ready ? 'primary' : 'secondary'}
              >
                Parolni saqlash
              </Button>
            </div>
          </div>

          <aside aria-label="Parol talablari" className="h-fit rounded-panel bg-surface-muted p-4 ring-1 ring-inset ring-slate-200/70 md:mt-7">
            <p className="text-xs font-semibold text-slate-700">Parol talablari</p>
            <ul className="mt-3 grid gap-2.5">
              {checks.map((check) => (
                <li
                  key={check.text}
                  className={`flex items-center gap-2 text-xs font-medium transition-colors ${check.ok ? 'text-emerald-700' : 'text-slate-500'}`}
                >
                  {check.ok ? (
                    <CheckCircleRoundedIcon aria-hidden="true" sx={{ fontSize: 16 }} />
                  ) : (
                    <RadioButtonUncheckedRoundedIcon aria-hidden="true" sx={{ fontSize: 16 }} className="text-slate-300" />
                  )}
                  <span>
                    {check.text}
                    <span className="sr-only">{check.ok ? ' — bajarildi' : ' — bajarilmagan'}</span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-4 border-t border-slate-200/70 pt-3 text-[11px] leading-5 text-slate-500">
              Eslab qolish oson, topish qiyin parol: uch-to‘rtta tasodifiy so‘zni raqam yoki belgi bilan bog‘lang.
            </p>
          </aside>
        </form>
      </div>
    </Card>
  )
}

function PasswordInput({
  id,
  autoComplete,
  placeholder,
  registration,
  invalid,
  describedBy,
}: {
  id: string
  autoComplete: string
  placeholder?: string
  registration: UseFormRegisterReturn
  invalid?: boolean
  describedBy?: string
}) {
  const [visible, setVisible] = useState(false)
  const [capsLock, setCapsLock] = useState(false)

  function trackCaps(event: KeyboardEvent<HTMLInputElement>) {
    setCapsLock(event.getModifierState?.('CapsLock') ?? false)
  }

  return (
    <div className="mt-2">
      <div className="relative">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          placeholder={placeholder}
          spellCheck={false}
          aria-invalid={invalid || undefined}
          aria-describedby={[describedBy, capsLock ? `${id}-caps` : null].filter(Boolean).join(' ') || undefined}
          className={`${inputBase} h-11 pr-12 ${invalid ? 'border-rose-400 focus:border-rose-500' : ''}`}
          onKeyDown={trackCaps}
          onKeyUp={trackCaps}
          {...registration}
          onBlur={(event) => {
            setCapsLock(false)
            void registration.onBlur(event)
          }}
        />
        <button
          type="button"
          className={`absolute right-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-slate-500 transition hover:bg-surface-muted hover:text-slate-700 ${focusRing}`}
          aria-label={visible ? 'Parolni yashirish' : 'Parolni ko‘rsatish'}
          aria-pressed={visible}
          aria-controls={id}
          onClick={() => setVisible((current) => !current)}
        >
          {visible ? <VisibilityOffOutlinedIcon sx={{ fontSize: 18 }} /> : <VisibilityOutlinedIcon sx={{ fontSize: 18 }} />}
        </button>
      </div>
      {capsLock && (
        <p id={`${id}-caps`} className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-amber-600">
          <WarningAmberRoundedIcon aria-hidden="true" sx={{ fontSize: 15 }} />
          Caps Lock yoqilgan
        </p>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Telegram                                                            */
/* ------------------------------------------------------------------ */

function TelegramSection({ isTeacher }: { isTeacher: boolean }) {
  const features = [
    { icon: <CalendarMonthRoundedIcon sx={{ fontSize: 18 }} />, title: 'Dars jadvali', text: 'Jadvalingizni bot orqali tez ko‘ring.' },
    ...(isTeacher
      ? [{ icon: <NotificationsActiveOutlinedIcon sx={{ fontSize: 18 }} />, title: 'Bildirishnomalar', text: 'Dars qo‘shilsa, o‘zgarsa yoki o‘chirilsa xabar keladi.' }]
      : []),
    { icon: <VerifiedUserOutlinedIcon sx={{ fontSize: 18 }} />, title: 'Xavfsiz ulanish', text: 'Bir martalik havola orqali — Telegram parolingiz so‘ralmaydi.' },
  ]

  return (
    <div className="grid gap-4">
      <TelegramConnectCard />
      <Card className="p-4 sm:p-5">
        <h3 className="text-sm font-semibold text-slate-900">Bot nima beradi?</h3>
        <ul className={`mt-3 grid gap-3 ${features.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
          {features.map((feature) => (
            <li key={feature.title} className="flex gap-3 rounded-panel bg-surface-muted p-3.5 ring-1 ring-inset ring-slate-200/70 sm:flex-col">
              <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-control bg-sky-50 text-sky-700">
                {feature.icon}
              </span>
              <span className="min-w-0">
                <strong className="block text-sm font-semibold text-slate-800">{feature.title}</strong>
                <span className="mt-0.5 block text-xs leading-5 text-slate-500">{feature.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Ko‘rinish                                                           */
/* ------------------------------------------------------------------ */

const THEME_OPTIONS: { value: ThemePreference; label: string; text: string; icon: ReactNode }[] = [
  { value: 'light', label: 'Kunduzgi', text: 'Yorug‘ fon', icon: <LightModeRoundedIcon sx={{ fontSize: 17 }} /> },
  { value: 'dark', label: 'Tungi', text: 'Kechqurun ko‘zga yumshoq', icon: <DarkModeRoundedIcon sx={{ fontSize: 17 }} /> },
  { value: 'system', label: 'Tizim', text: 'Qurilmaga moslashadi', icon: <SettingsBrightnessRoundedIcon sx={{ fontSize: 17 }} /> },
]

function AppearanceSection() {
  const { preference, theme, setPreference } = useTheme()

  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const delta = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0
    if (!delta) return
    event.preventDefault()
    const next = (index + delta + THEME_OPTIONS.length) % THEME_OPTIONS.length
    setPreference(THEME_OPTIONS[next].value)
    event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus()
  }

  return (
    <Card className="p-4 sm:p-5">
      <SectionHeader
        icon={<ContrastRoundedIcon sx={{ fontSize: 18 }} />}
        title="Ko‘rinish"
        description="Interfeys uchun qulay rejimni tanlang. Tanlov shu brauzerda saqlanadi."
      />
      <div className="mt-5 grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Ko‘rinish rejimi">
        {THEME_OPTIONS.map((option, index) => {
          const active = preference === option.value
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={active}
              tabIndex={active ? 0 : -1}
              onKeyDown={(event) => navigate(event, index)}
              className={`group rounded-panel p-2 text-left transition ${focusRing} ${
                active ? 'bg-brand-50 ring-2 ring-brand-500' : 'ring-1 ring-slate-200 hover:ring-slate-300'
              }`}
              onClick={() => setPreference(option.value)}
            >
              <ThemePreview variant={option.value} />
              <span className="flex items-center gap-2.5 px-1.5 pb-1 pt-3">
                <span
                  aria-hidden="true"
                  className={`grid size-8 shrink-0 place-items-center rounded-lg ${active ? 'bg-action-primary text-white' : 'bg-surface-muted text-slate-500'}`}
                >
                  {option.icon}
                </span>
                <span className="min-w-0 flex-1">
                  <span className={`block text-sm font-semibold ${active ? 'text-brand-700' : 'text-slate-800'}`}>{option.label}</span>
                  <span className="block truncate text-xs text-slate-500">{option.text}</span>
                </span>
                {active ? (
                  <CheckCircleRoundedIcon aria-hidden="true" sx={{ fontSize: 20 }} className="shrink-0 text-brand-600" />
                ) : (
                  <RadioButtonUncheckedRoundedIcon aria-hidden="true" sx={{ fontSize: 20 }} className="shrink-0 text-slate-300" />
                )}
              </span>
            </button>
          )
        })}
      </div>
      <p className="mt-4 flex items-start gap-1.5 text-xs leading-5 text-slate-500">
        <InfoOutlinedIcon aria-hidden="true" sx={{ fontSize: 15 }} className="mt-0.5 shrink-0" />
        {preference === 'system'
          ? `Qurilma sozlamasiga moslashadi — hozir ${theme === 'dark' ? 'tungi' : 'kunduzgi'} rejim.`
          : 'Yuqori paneldagi oy/quyosh tugmasi bilan ham tez almashtirish mumkin.'}
      </p>
    </Card>
  )
}

const PREVIEW_PALETTES = {
  light: { bg: '#f5f7fb', panel: '#ffffff', sidebar: '#123d68', line: '#e2e8f0', accent: '#2563eb', soft: '#eff3ff' },
  dark: { bg: '#101e29', panel: '#172937', sidebar: '#162b3c', line: '#334b5c', accent: '#41677f', soft: '#3b3425' },
}

/** Rejimning kichik "skrinshoti" — ranglar ataylab qat‘iy, joriy mavzuga bog‘liq emas. */
function ThemePreview({ variant }: { variant: ThemePreference }) {
  return (
    <span className="relative block aspect-[16/10] overflow-hidden rounded-control ring-1 ring-black/5" aria-hidden="true">
      <PreviewMock palette={PREVIEW_PALETTES[variant === 'dark' ? 'dark' : 'light']} />
      {variant === 'system' && (
        <span className="absolute inset-0" style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 100%)' }}>
          <PreviewMock palette={PREVIEW_PALETTES.dark} />
        </span>
      )}
    </span>
  )
}

function PreviewMock({ palette }: { palette: (typeof PREVIEW_PALETTES)['light'] }) {
  const bar = (width: string, color: string, extra: CSSProperties = {}) => (
    <span className="block h-1.5 rounded-full" style={{ width, backgroundColor: color, ...extra }} />
  )
  return (
    <span className="absolute inset-0 flex" style={{ backgroundColor: palette.bg }}>
      <span className="flex w-[26%] flex-col gap-1.5 p-2" style={{ backgroundColor: palette.sidebar }}>
        <span className="mb-1 block size-3 rounded" style={{ backgroundColor: palette.accent }} />
        {bar('80%', 'rgba(255,255,255,0.28)')}
        {bar('65%', 'rgba(255,255,255,0.16)')}
        {bar('72%', 'rgba(255,255,255,0.16)')}
      </span>
      <span className="flex flex-1 flex-col gap-2 p-2.5">
        {bar('45%', palette.line, { height: 8 })}
        <span className="grid flex-1 grid-cols-2 gap-2">
          <span className="flex flex-col gap-1.5 rounded-md p-1.5" style={{ backgroundColor: palette.panel }}>
            <span className="block size-3 rounded" style={{ backgroundColor: palette.soft }} />
            {bar('85%', palette.line)}
            {bar('60%', palette.line)}
          </span>
          <span className="flex flex-col gap-1.5 rounded-md p-1.5" style={{ backgroundColor: palette.panel }}>
            <span className="block size-3 rounded" style={{ backgroundColor: palette.accent }} />
            {bar('70%', palette.line)}
            {bar('50%', palette.line)}
          </span>
        </span>
      </span>
    </span>
  )
}

/* ------------------------------------------------------------------ */
/* Fanlarim (o‘qituvchi)                                               */
/* ------------------------------------------------------------------ */

function SubjectsSection({
  subjects,
  loading,
}: {
  subjects: { subject: Lesson['subject']; count: number }[]
  loading: boolean
}) {
  const totalLessons = subjects.reduce((sum, item) => sum + item.count, 0)
  const maxCount = Math.max(1, ...subjects.map((item) => item.count))

  return (
    <Card className="p-4 sm:p-5">
      <SectionHeader
        icon={<MenuBookRoundedIcon sx={{ fontSize: 18 }} />}
        title="Fanlarim"
        description={
          loading || !subjects.length
            ? 'Hisobingizga administrator biriktirgan fanlar.'
            : `${subjects.length} ta fan, jadvalda jami ${totalLessons} ta dars.`
        }
        action={loading ? undefined : <Badge tone="brand">{subjects.length} ta fan</Badge>}
      />
      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {loading ? (
          Array.from({ length: 3 }, (_, index) => <Skeleton key={index} className="h-[84px] rounded-panel" />)
        ) : subjects.length ? (
          subjects.map(({ subject, count }) => (
            <div
              key={subject.id}
              className="flex min-w-0 items-center gap-3 rounded-panel p-3.5 ring-1 ring-inset ring-slate-200/80"
              style={{ backgroundColor: `color-mix(in srgb, ${subject.color} 7%, var(--color-surface))` }}
            >
              <span
                aria-hidden="true"
                className="grid size-11 shrink-0 place-items-center rounded-control text-base font-semibold text-white shadow-sm"
                style={{ backgroundColor: subject.color }}
              >
                {subject.name.slice(0, 1).toUpperCase()}
              </span>
              <span className="min-w-0 flex-1">
                <strong className="block truncate text-sm font-semibold text-slate-800" title={subject.name}>
                  {subject.name}
                </strong>
                <small className="mt-0.5 block text-xs text-slate-500">
                  {count ? `${count} ta dars jadvalda` : 'Jadvalga hali qo‘yilmagan'}
                </small>
                <span className="mt-2 block h-1 overflow-hidden rounded-full bg-slate-200/70" aria-hidden="true">
                  <span
                    className="block h-full rounded-full"
                    style={{ width: `${(count / maxCount) * 100}%`, backgroundColor: subject.color }}
                  />
                </span>
              </span>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center gap-2 rounded-panel border border-dashed border-slate-200 bg-surface-muted/60 px-4 py-8 text-center sm:col-span-2 xl:col-span-3">
            <span aria-hidden="true" className="grid size-10 place-items-center rounded-full bg-surface text-slate-400 ring-1 ring-slate-200">
              <MenuBookRoundedIcon sx={{ fontSize: 20 }} />
            </span>
            <p className="text-sm font-semibold text-slate-700">Hali fan biriktirilmagan</p>
            <p className="max-w-sm text-xs leading-5 text-slate-500">
              Administrator “Hisoblar” bo‘limida sizga fanlarni biriktirgach, ular shu yerda ko‘rinadi.
            </p>
          </div>
        )}
      </div>
    </Card>
  )
}