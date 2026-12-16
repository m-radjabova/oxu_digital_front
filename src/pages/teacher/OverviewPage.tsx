import TeacherFeedback from '../../components/research/TeacherFeedback'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import EventNoteRoundedIcon from '@mui/icons-material/EventNoteRounded'
import TodayRoundedIcon from '@mui/icons-material/TodayRounded'
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded'
import FactCheckRoundedIcon from '@mui/icons-material/FactCheckRounded'
import MenuBookRoundedIcon from '@mui/icons-material/MenuBookRounded'
import EventBusyRoundedIcon from '@mui/icons-material/EventBusyRounded'
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded'
import AccountCircleRoundedIcon from '@mui/icons-material/AccountCircleRounded'
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import BarChartRoundedIcon from '@mui/icons-material/BarChartRounded'
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded'
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded'
import ScheduleRoundedIcon from '@mui/icons-material/ScheduleRounded'
import useAuth from '../../hooks/useAuth'
import useNow from '../../hooks/useNow'
import { useLessons } from '../../hooks/useLessons'
import { useSubjects } from '../../hooks/useSubjects'
import { useAttendanceStatuses } from '../../hooks/useAttendanceStatuses'
import { startOfWeek, toDateKey, weekdayNumber, tashkentWallTime } from '../../utils/date'
import { countByDay, findUpcomingLesson, lessonsOfDay } from '../../utils/schedule'
import DashboardHero from '../../components/dashboard/DashboardHero'
import NextLessonCard from '../../components/dashboard/NextLessonCard'
import StatCard from '../../components/dashboard/StatCard'
import LessonTimeline from '../../components/dashboard/LessonTimeline'
import WeekBars from '../../components/dashboard/WeekBars'
import { heroActionClass, heroPrimaryActionClass } from '../../components/dashboard/styles'
import TelegramBanner from '../../components/TelegramBanner'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import { buttonClass } from '../../components/ui/buttonStyles'
import Card, { SectionHeader } from '../../components/ui/Card'
import EmptyState from '../../components/ui/EmptyState'
import { Skeleton, SkeletonRows } from '../../components/ui/Skeleton'
import TodayTasks from '../../components/dashboard/TodayTasks'

export default function TeacherOverviewPage() {
  const { user } = useAuth()
  const currentTime = useNow(5_000)
  const now = useMemo(() => tashkentWallTime(currentTime), [currentTime])
  const weekStart = toDateKey(startOfWeek(now))
  const todayKey = toDateKey(now)
  const today = weekdayNumber(now)

  const { data: fetched, isLoading, error, refresh } = useLessons(true, { weekStart })
  const { data: catalogSubjects, isLoading: subjectsLoading } = useSubjects(true)
  const lessons = useMemo(() => fetched.filter((lesson) => lesson.weekStart === weekStart), [fetched, weekStart])
  const { data: statuses } = useAttendanceStatuses(todayKey)
  const takenIds = useMemo(() => new Set(statuses.map(({ lessonId }) => lessonId)), [statuses])

  const todayLessons = useMemo(() => lessonsOfDay(lessons, today), [lessons, today])
  const upcoming = useMemo(() => findUpcomingLesson(lessons, now), [lessons, now])
  const counts = useMemo(() => countByDay(lessons), [lessons])
  const groupCount = useMemo(
    () => new Set(lessons.flatMap((lesson) => lesson.groups.map((group) => group.id))).size,
    [lessons],
  )

  // Biriktirilgan fanlar + shu haftadagi darslar soni (ko‘pidan kamiga).
  const assignedSubjects = useMemo(() => {
    const assigned = new Set(user?.subjectIds || [])
    const weekCounts = new Map<string, number>()
    for (const lesson of lessons) weekCounts.set(lesson.subject.id, (weekCounts.get(lesson.subject.id) || 0) + 1)
    return catalogSubjects
      .filter((subject) => assigned.has(subject.id))
      .map((subject) => ({ subject, count: weekCounts.get(subject.id) || 0 }))
      .sort((a, b) => b.count - a.count || a.subject.name.localeCompare(b.subject.name))
  }, [catalogSubjects, lessons, user?.subjectIds])

  const subjectCount = assignedSubjects.length
  const takenToday = todayLessons.filter((lesson) => takenIds.has(lesson.id)).length
  const allTaken = todayLessons.length > 0 && takenToday === todayLessons.length
  const firstLoad = isLoading && !fetched.length
  const busiestDay = Math.max(0, ...Object.values(counts as Record<string, number>))

  if (!user) return null

  const subtitle = todayLessons.length
    ? allTaken
      ? `Bugungi ${todayLessons.length} ta darsning hammasi uchun davomat olingan.`
      : `Bugun ${todayLessons.length} ta dars bor${takenToday ? `, ${takenToday} tasi uchun davomat olingan` : ''}.`
    : 'Bugun darslaringiz yo‘q. Haftalik jadval va band vaqtlaringizni ko‘rib chiqishingiz mumkin.'

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-4 px-3 pb-6 sm:px-4 lg:px-5">
      <DashboardHero
        name={user.name}
        now={now}
        subtitle={subtitle}
        badge={<span className="rounded-control bg-accent-soft px-3 py-1 text-xs font-semibold text-accent-ink">O‘qituvchi</span>}
        actions={
          <>
            <Link to="/teacher/schedule" className={heroPrimaryActionClass}>
              <CalendarMonthRoundedIcon sx={{ fontSize: 18 }} />
              Haftalik jadval
            </Link>
            <Link to="/teacher/availability" className={heroActionClass}>
              <EventBusyRoundedIcon sx={{ fontSize: 18 }} />
              Band vaqtlarim
            </Link>
            <Link to="/teacher/profile?tab=salary" className={heroActionClass}>
              <AccountCircleRoundedIcon sx={{ fontSize: 18 }} />
              Profil va maosh
            </Link>
          </>
        }
        aside={<NextLessonCard upcoming={upcoming} loading={firstLoad} />}
      />
      <TodayTasks />

      {/* Qisqa ko‘rsatkichlar — sahifaning eng yuqorisida, bir qarashda */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard
          icon={<TodayRoundedIcon />}
          label="Bugungi darslar"
          value={todayLessons.length}
          hint={todayLessons.length ? 'Jadval bo‘yicha' : 'Bugun bo‘sh kun'}
          tone="brand"
          loading={firstLoad}
        />
        <StatCard
          icon={<FactCheckRoundedIcon />}
          label="Bugungi davomat"
          value={todayLessons.length ? `${takenToday}/${todayLessons.length}` : '—'}
          hint={allTaken ? 'Hammasi olingan' : todayLessons.length ? 'Olingan / jami' : 'Dars yo‘q'}
          tone="emerald"
          loading={firstLoad}
          delay={60}
        />
        <StatCard
          icon={<EventNoteRoundedIcon />}
          label="Shu haftada"
          value={lessons.length}
          hint="Jami darslar"
          tone="sky"
          to="/teacher/schedule"
          loading={firstLoad}
          delay={120}
        />
        <StatCard
          icon={<GroupsRoundedIcon />}
          label="Guruhlar"
          value={groupCount}
          hint={`${subjectCount} ta fan`}
          tone="indigo"
          loading={firstLoad}
          delay={180}
        />
      </div>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-panel border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <span className="flex min-w-0 items-center gap-2">
            <ErrorOutlineRoundedIcon aria-hidden="true" sx={{ fontSize: 18 }} className="shrink-0" />
            <span className="min-w-0 break-words">{error}</span>
          </span>
          <Button variant="dangerSoft" size="sm" startIcon={<RefreshRoundedIcon sx={{ fontSize: 16 }} />} onClick={() => void refresh()}>
            Qayta urinish
          </Button>
        </div>
      )}

      <TeacherFeedback />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] lg:items-start">
        {/* Bugungi darslar */}
        <Card className="p-4 sm:p-5">
          <SectionHeader
            icon={<TodayRoundedIcon sx={{ fontSize: 20 }} />}
            title="Bugungi darslar"
            description="Dars vaqtida davomatni shu yerdan oling."
            action={
              <Link to="/teacher/schedule" className={buttonClass({ variant: 'ghost', size: 'sm' })}>
                Jadval
                <ArrowForwardRoundedIcon aria-hidden="true" sx={{ fontSize: 16 }} />
              </Link>
            }
          />

          {!firstLoad && todayLessons.length > 0 && (
            <div className="mt-4 flex items-center gap-3">
              <div
                className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100"
                role="progressbar"
                aria-label="Bugungi davomat"
                aria-valuemin={0}
                aria-valuemax={todayLessons.length}
                aria-valuenow={takenToday}
              >
                <span
                  className="block h-full rounded-full bg-emerald-500 transition-[width] duration-500 motion-reduce:transition-none"
                  style={{ width: `${(takenToday / todayLessons.length) * 100}%` }}
                />
              </div>
              <span className={`shrink-0 text-xs font-semibold tabular-nums ${allTaken ? 'text-emerald-700' : 'text-slate-500'}`}>
                {allTaken ? 'Hammasi olingan' : `${takenToday}/${todayLessons.length} davomat`}
              </span>
            </div>
          )}

          <div className="mt-4">
            {firstLoad ? (
              <SkeletonRows rows={3} />
            ) : todayLessons.length ? (
              <LessonTimeline
                lessons={todayLessons}
                now={now}
                renderAction={(lesson, status) => {
                  const href = `/teacher/attendance/${lesson.id}?date=${todayKey}`
                  if (takenIds.has(lesson.id)) {
                    return (
                      <Link
                        to={href}
                        className="inline-flex items-center gap-1.5 rounded-control text-xs font-semibold text-emerald-700 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-400"
                      >
                        <CheckCircleRoundedIcon aria-hidden="true" sx={{ fontSize: 16 }} />
                        Davomat olingan
                      </Link>
                    )
                  }
                  if (status === 'live') {
                    return (
                      <Link to={href} className={buttonClass({ variant: 'success', size: 'sm' })}>
                        <FactCheckRoundedIcon aria-hidden="true" sx={{ fontSize: 16 }} />
                        Davomat olish
                      </Link>
                    )
                  }
                  return (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                      <ScheduleRoundedIcon aria-hidden="true" sx={{ fontSize: 15 }} />
                      {status === 'done' ? 'Davomat vaqti tugagan' : 'Dars boshlanganda ochiladi'}
                    </span>
                  )
                }}
              />
            ) : (
              <EmptyState
                icon={<TodayRoundedIcon />}
                title="Bugun darslar yo‘q"
                description="Keyingi darslaringizni haftalik jadvalda ko‘rishingiz mumkin."
                action={
                  <Link to="/teacher/schedule" className={buttonClass({ variant: 'secondary', size: 'sm' })}>
                    Jadvalni ochish
                  </Link>
                }
              />
            )}
          </div>
        </Card>

        {/* O‘ng ustun: haftalik yuklama + fanlar bitta kartada */}
        <Card className="overflow-hidden lg:sticky lg:top-4">
          <div className="p-4 sm:p-5">
            <SectionHeader
              icon={<BarChartRoundedIcon sx={{ fontSize: 20 }} />}
              title="Haftalik yuklama"
              description={busiestDay ? `Eng band kunda ${busiestDay} ta dars` : 'Kunlar bo‘yicha darslar soni'}
              action={firstLoad ? undefined : <Badge tone="brand">{lessons.length} ta dars</Badge>}
            />
            <div className="mt-4">
              {firstLoad ? <Skeleton className="h-[120px] w-full rounded-control" /> : <WeekBars counts={counts} today={today} height={120} />}
            </div>
          </div>

          <div className="border-t border-slate-200 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <MenuBookRoundedIcon aria-hidden="true" sx={{ fontSize: 18 }} className="text-slate-500" />
                Fanlarim
              </h3>
              <Link
                to="/teacher/profile?tab=subjects"
                className="rounded-control text-xs font-medium text-slate-500 hover:text-brand-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-400"
              >
                Batafsil
              </Link>
            </div>

            {subjectsLoading && !catalogSubjects.length ? (
              <div className="mt-3 space-y-2">
                <Skeleton className="h-8 w-full rounded-control" />
                <Skeleton className="h-8 w-4/5 rounded-control" />
              </div>
            ) : subjectCount ? (
              <ul className="mt-3 grid gap-1">
                {assignedSubjects.map(({ subject, count }) => (
                  <li key={subject.id} className="flex min-w-0 items-center gap-2.5 rounded-control px-2 py-1.5 hover:bg-surface-muted">
                    <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: subject.color }} />
                    <span className="min-w-0 flex-1 truncate text-sm text-slate-700" title={subject.name}>
                      {subject.name}
                    </span>
                    <span className={`shrink-0 text-xs tabular-nums ${count ? 'font-semibold text-slate-700' : 'text-slate-400'}`}>
                      {count ? `${count} dars` : 'jadvalda yo‘q'}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 rounded-control bg-surface-muted px-3 py-2.5 text-xs leading-5 text-slate-500">
                Sizga hali fan biriktirilmagan. Administratorga murojaat qiling.
              </p>
            )}
          </div>
        </Card>
      </div>

      <TelegramBanner />
    </div>
  )
}