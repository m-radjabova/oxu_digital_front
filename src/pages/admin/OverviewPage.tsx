import GroupProgressNotice from '../../components/GroupProgressNotice'
import CampusIllustration from '../../components/CampusIllustration'
import { MiniBar, StackedStrip } from '../../components/charts/Charts'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import TodayRoundedIcon from '@mui/icons-material/TodayRounded'
import SchoolRoundedIcon from '@mui/icons-material/SchoolRounded'
import PeopleAltRoundedIcon from '@mui/icons-material/PeopleAltRounded'
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded'
import MenuBookRoundedIcon from '@mui/icons-material/MenuBookRounded'
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded'
import PersonAddAltRoundedIcon from '@mui/icons-material/PersonAddAltRounded'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import BarChartRoundedIcon from '@mui/icons-material/BarChartRounded'
import BoltRoundedIcon from '@mui/icons-material/BoltRounded'
import DonutSmallRoundedIcon from '@mui/icons-material/DonutSmallRounded'
import MeetingRoomRoundedIcon from '@mui/icons-material/MeetingRoomRounded'
import PlayCircleRoundedIcon from '@mui/icons-material/PlayCircleRounded'
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded'
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded'
import useAuth from '../../hooks/useAuth'
import useNow from '../../hooks/useNow'
import { useLessons } from '../../hooks/useLessons'
import { useGroups } from '../../hooks/useGroups'
import { useSubjects } from '../../hooks/useSubjects'
import { api } from '../../lib/api'
import { formatWeekdayDate, greeting, startOfWeek, toDateKey, weekdayNumber } from '../../utils/date'
import { LESSON_TYPES } from '../../utils/lessons'
import { periodStatus } from '../../utils/periods'
import { countByDay, lessonsOfDay } from '../../utils/schedule'
import StatCard from '../../components/dashboard/StatCard'
import LessonTimeline from '../../components/dashboard/LessonTimeline'
import WeekBars from '../../components/dashboard/WeekBars'
import QuickActions from '../../components/dashboard/QuickActions'
import { subjectColor } from '../../components/dashboard/styles'
import TelegramBanner from '../../components/TelegramBanner'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import { buttonClass } from '../../components/ui/buttonStyles'
import Card, { SectionHeader } from '../../components/ui/Card'
import EmptyState from '../../components/ui/EmptyState'
import { SkeletonRows } from '../../components/ui/Skeleton'
import TodayTasks from '../../components/dashboard/TodayTasks'

const TIMELINE_LIMIT = 8
const TYPE_COLORS: Record<string, string> = { lecture: 'var(--color-chart-primary)', practice: 'var(--color-chart-secondary)', lab: 'var(--color-chart-accent)' }

interface Totals {
  teachers: number
  students: number
}

function useAccountTotals() {
  const [totals, setTotals] = useState<Totals | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let active = true
    Promise.all([
      api<{ total: number }>('/users?role=teacher&page=1&limit=1'),
      api<{ total: number }>('/users?role=student&page=1&limit=1'),
    ])
      .then(([teachers, students]) => {
        if (active) setTotals({ teachers: teachers.total, students: students.total })
      })
      .catch(() => {
        if (active) setFailed(true)
      })
    return () => { active = false }
  }, [])
  return { totals, failed }
}

export default function AdminOverviewPage() {
  const { user } = useAuth()
  const now = useNow()
  const weekStart = toDateKey(startOfWeek(now))
  const today = weekdayNumber(now)

  const [progressAlerts, setProgressAlerts] = useState<{ subject: string; group: string; hours: number; maximum: number }[]>([])
  useEffect(() => {
    let active = true
    api<typeof progressAlerts>('/subjects/progress-alerts').then((items) => { if (active) setProgressAlerts(items) }).catch(() => {})
    return () => { active = false }
  }, [])
  const { totals, failed: totalsFailed } = useAccountTotals()
  const { data: groups, isLoading: groupsLoading } = useGroups()
  const { data: subjects, isLoading: subjectsLoading } = useSubjects()
  const { data: fetched, isLoading, error, refresh } = useLessons(true, { weekStart })
  const lessons = useMemo(() => fetched.filter((lesson) => lesson.weekStart === weekStart), [fetched, weekStart])

  const todayLessons = useMemo(() => lessonsOfDay(lessons, today), [lessons, today])
  const liveLessons = todayLessons.filter((lesson) => periodStatus(lesson.period, now) === 'live')
  const remaining = todayLessons.filter((lesson) => periodStatus(lesson.period, now) !== 'done')
  const timelineLessons = (remaining.length ? remaining : todayLessons).slice(0, TIMELINE_LIMIT)
  const hiddenCount = (remaining.length ? remaining.length : todayLessons.length) - timelineLessons.length
  const counts = useMemo(() => countByDay(lessons), [lessons])
  const activeGroups = groups.filter((group) => group.isActive !== false).length

  const typeStats = LESSON_TYPES.map((type) => ({
    ...type,
    count: lessons.filter((lesson) => lesson.type === type.value).length,
  }))

  const topSubjects = useMemo(() => {
    const map = new Map<string, { id: string; name: string; color: string; count: number }>()
    for (const lesson of lessons) {
      const item = map.get(lesson.subject.id) || { ...lesson.subject, count: 0 }
      item.count += 1
      map.set(lesson.subject.id, item)
    }
    return [...map.values()].sort((a, b) => b.count - a.count).slice(0, 5)
  }, [lessons])
  const topMax = Math.max(1, ...topSubjects.map((subject) => subject.count))

  const firstLoad = isLoading && !fetched.length

  if (!user) return null

  const subtitle = todayLessons.length
    ? `Bugun jami ${todayLessons.length} ta dars rejalashtirilgan${liveLessons.length ? `, hozir ${liveLessons.length} tasi davom etmoqda` : ''}.`
    : 'Bugun uchun darslar rejalashtirilmagan. Jadvalni boshqarish bo‘limidan dars qo‘shishingiz mumkin.'

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-4 px-3 pb-6 sm:px-5 lg:px-6">
      <section className="overflow-hidden border-b border-slate-200 pt-2">
        <div className="grid items-center @[28rem]:grid-cols-[minmax(0,1fr)_minmax(8.5rem,30%)]">
          <div className="min-w-0 py-5 sm:py-6">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-600">
              <span className="rounded-full border border-brand-200 bg-surface px-2.5 py-1 font-semibold text-accent-ink">Administrator</span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <TodayRoundedIcon sx={{ fontSize: 15 }} aria-hidden="true" />
                {formatWeekdayDate(now, { year: true })}
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-[30px]">Dashboard</h1>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">{greeting(now)}, <b className="font-semibold text-slate-900">{user.name.trim().split(/\s+/)[0] || user.name}</b>! {subtitle}</p>
          </div>
          <div aria-hidden="true" className="pointer-events-none flex h-[76px] min-w-0 items-end justify-center overflow-hidden text-brand-700 @[28rem]:h-full @[28rem]:min-h-[130px] @[28rem]:justify-end">
            <CampusIllustration bg="var(--color-canvas)" className="h-full max-h-44 w-full max-w-[17rem]" />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 pb-5 max-sm:[&>a]:flex-1 sm:justify-start">
          <Link to="/admin/accounts" className={buttonClass({ variant: 'secondary' })}>
            <PersonAddAltRoundedIcon sx={{ fontSize: 18 }} /> Hisob qo‘shish
          </Link>
          <Link to="/admin/schedule" className={buttonClass({ variant: 'primary' })}>
            <CalendarMonthRoundedIcon sx={{ fontSize: 18 }} /> Jadvalni boshqarish
          </Link>
        </div>
      </section>

      <GroupProgressNotice items={progressAlerts} />

      <TelegramBanner />
      <TodayTasks />

      {error && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <span className="flex items-center gap-2"><ErrorOutlineRoundedIcon sx={{ fontSize: 18 }} />{error}</span>
          <Button variant="dangerSoft" size="sm" startIcon={<RefreshRoundedIcon sx={{ fontSize: 16 }} />} onClick={() => void refresh()}>
            Qayta urinish
          </Button>
        </div>
      )}

      <section aria-label="Dashboard ko‘rsatkichlari" className="oxu-metric-strip grid grid-cols-2 rounded-panel border border-slate-200 bg-surface xl:grid-cols-4">
        <StatCard icon={<SchoolRoundedIcon />} label="O‘qituvchilar" value={totals?.teachers ?? '—'} hint={totalsFailed ? 'Ma’lumot yuklanmadi' : 'Faol va nofaol hisoblar'} tone="brand" to="/admin/accounts" loading={!totals && !totalsFailed} />
        <StatCard icon={<PeopleAltRoundedIcon />} label="Talabalar" value={totals?.students ?? '—'} hint={totalsFailed ? 'Ma’lumot yuklanmadi' : 'Barcha guruhlarda'} tone="sky" to="/admin/accounts" loading={!totals && !totalsFailed} delay={60} />
        <StatCard icon={<GroupsRoundedIcon />} label="Faol guruhlar" value={activeGroups} hint={`Jami ${groups.length} ta guruh`} tone="indigo" to="/admin/groups" loading={groupsLoading && !groups.length} delay={120} />
        <StatCard icon={<MenuBookRoundedIcon />} label="Fanlar" value={subjects.length} hint={`Shu hafta ${lessons.length} ta dars`} tone="emerald" to="/admin/subjects" loading={subjectsLoading && !subjects.length} delay={180} />
      </section>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(295px,1fr)]">
        <Card className="overflow-hidden">
          <div className="px-4 py-4 sm:px-5">
            <SectionHeader
              icon={<TodayRoundedIcon sx={{ fontSize: 20 }} />}
              title="Bugungi darslar"
              description={remaining.length ? 'Davom etayotgan va kutilayotgan darslar' : 'Bugungi barcha darslar'}
              action={<Link to="/admin/schedule" className={buttonClass({ variant: 'ghost', size: 'sm' })}>Jadval <ArrowForwardRoundedIcon sx={{ fontSize: 16 }} /></Link>}
            />
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-2 border-y border-slate-200 bg-surface-muted px-4 py-3 sm:px-5">
            {[
              { icon: <PlayCircleRoundedIcon sx={{ fontSize: 20 }} />, value: liveLessons.length, label: 'Hozir darsda' },
              { icon: <MeetingRoomRoundedIcon sx={{ fontSize: 20 }} />, value: new Set(liveLessons.map((lesson) => lesson.room).filter(Boolean)).size, label: 'Band xona' },
              { icon: <TodayRoundedIcon sx={{ fontSize: 20 }} />, value: remaining.length, label: 'Qolgan dars' },
            ].map((item) => (
              <div key={item.label} className="inline-flex items-center gap-2 text-xs text-slate-600">
                <span className="text-accent-ink" aria-hidden="true">{item.icon}</span>
                <span>{item.label}</span>
                <b className="font-semibold tabular-nums text-slate-900">{firstLoad ? '…' : item.value}</b>
              </div>
            ))}
          </div>
          <div className="px-4 py-3 sm:px-5">
            {firstLoad ? (
              <SkeletonRows rows={4} />
            ) : timelineLessons.length ? (
              <>
                <LessonTimeline lessons={timelineLessons} now={now} showTeacher />
                {hiddenCount > 0 && (
                  <Link
                    to="/admin/schedule"
                    className="mt-4 flex items-center justify-center gap-1.5 rounded-2xl border border-dashed border-slate-200 py-3 text-sm font-semibold text-brand-700 transition hover:border-brand-200 hover:bg-brand-50/50"
                  >
                    Yana {hiddenCount} ta darsni jadvalda ko‘rish
                    <ArrowForwardRoundedIcon sx={{ fontSize: 16 }} />
                  </Link>
                )}
              </>
            ) : (
              <EmptyState
                icon={<TodayRoundedIcon />}
                title="Bugun darslar yo‘q"
                description="Haftalik jadvalga dars qo‘shib, guruhlar uchun jadval tuzing."
                action={<Link to="/admin/schedule" className={buttonClass({ variant: 'primary', size: 'sm' })}>Dars qo‘shish</Link>}
              />
            )}
          </div>
        </Card>

        <div className="grid content-start gap-4 md:grid-cols-2 xl:grid-cols-1">
          <Card className="p-3 sm:p-4">
            <SectionHeader
              icon={<BarChartRoundedIcon sx={{ fontSize: 20 }} />}
              title="Haftalik yuklama"
              description="Kunlar bo‘yicha darslar soni"
              action={<Badge tone="brand">{lessons.length} ta dars</Badge>}
            />
            <div className="mt-5"><WeekBars counts={counts} today={today} height={120} /></div>
          </Card>

          <Card className="p-3 sm:p-4">
            <SectionHeader icon={<BoltRoundedIcon sx={{ fontSize: 20 }} />} title="Tezkor amallar" />
            <div className="mt-3">
              <QuickActions
                items={[
                  { to: '/admin/schedule', icon: <CalendarMonthRoundedIcon sx={{ fontSize: 20 }} />, title: 'Dars jadvali', text: 'Dars qo‘shish va tahrirlash', tone: 'brand' },
                  { to: '/admin/accounts', icon: <PersonAddAltRoundedIcon sx={{ fontSize: 20 }} />, title: 'Hisoblar', text: 'O‘qituvchi va talabalar', tone: 'sky' },
                  { to: '/admin/groups', icon: <GroupsRoundedIcon sx={{ fontSize: 20 }} />, title: 'Guruhlar', text: 'Guruh yaratish va boshqarish', tone: 'indigo' },
                  { to: '/admin/subjects', icon: <MenuBookRoundedIcon sx={{ fontSize: 20 }} />, title: 'Fanlar', text: 'Fanlar ro‘yxati va ranglari', tone: 'emerald' },
                ]}
              />
            </div>
          </Card>
          <Card className="p-3 sm:p-4">
            <SectionHeader icon={<DonutSmallRoundedIcon sx={{ fontSize: 20 }} />} title="Dars turlari va fanlar" description="Shu hafta bo‘yicha" />
            <div className="mt-5"><StackedStrip title="Dars turlari" data={typeStats.map((type) => ({ name: type.label, value: type.count, color: TYPE_COLORS[type.value] }))} /></div>
            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
              {typeStats.map((type) => (
                <li key={type.value} className="inline-flex items-center gap-1.5 text-slate-600">
                  <span className="size-2.5 rounded-full" style={{ backgroundColor: TYPE_COLORS[type.value] }} />
                  {type.label} <b className="text-slate-900">{type.count}</b>
                </li>
              ))}
            </ul>

            {topSubjects.length > 0 ? (
              <ul className="mt-6 grid gap-3.5 border-t border-slate-100 pt-5">
                {topSubjects.map((subject) => (
                  <li key={subject.id}>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="inline-flex min-w-0 items-center gap-2 font-semibold text-slate-700">
                        <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: subjectColor(subject.color) }} />
                        <span className="truncate">{subject.name}</span>
                      </span>
                      <span className="shrink-0 font-bold text-slate-500">{subject.count} ta</span>
                    </div>
                    <div className="mt-1.5"><MiniBar value={subject.count} max={topMax} color={subjectColor(subject.color)} height={8} title={subject.name} /></div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-5 text-sm text-slate-400">Shu hafta uchun darslar hali qo‘shilmagan.</p>
            )}
          </Card>

        </div>
      </div>
    </div>
  )
}
