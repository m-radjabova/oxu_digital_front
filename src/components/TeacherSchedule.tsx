import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded'
import ViewWeekRoundedIcon from '@mui/icons-material/ViewWeekRounded'
import ViewListRoundedIcon from '@mui/icons-material/ViewListRounded'
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined'
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined'
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined'
import ScienceOutlinedIcon from '@mui/icons-material/ScienceOutlined'
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded'
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded'
import MeetingRoomOutlinedIcon from '@mui/icons-material/MeetingRoomOutlined'
import { api } from '../lib/api'
import { subscribeToRealtime } from '../lib/realtime'
import { useLessons } from '../hooks/useLessons'
import { useAttendanceStatuses } from '../hooks/useAttendanceStatuses'
import useNow from '../hooks/useNow'
import { addDays, formatDate, formatWeekRange, startOfWeek, tashkentWallTime, toDateKey, UZ_MONTHS } from '../utils/date'
import { PERIODS, periodRange, periodStatus } from '../utils/periods'
import { lessonGroupNames, lessonTypeLabel } from '../utils/lessons'
import type { Lesson, LessonType } from '../types'
import Modal from './ui/Modal'
import { Skeleton } from './ui/Skeleton'
import PageHeading from './PageHeading'
import GlobalStyles from '@mui/material/GlobalStyles'
import { teacherScheduleStyles } from './teacherScheduleStyles'

type CalendarEvent = { id: string; title: string; date: string; type: string; period?: number | null }
type View = 'week' | 'month' | 'list'
const days = ['Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba', 'Yakshanba']
const dayShort = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya']
const typeIcons = { lecture: MenuBookOutlinedIcon, practice: GroupsOutlinedIcon, lab: ScienceOutlinedIcon }
const lessonDate = (lesson: Lesson) => addDays(lesson.weekStart, lesson.dayOfWeek - 1)
const monthTitle = (date: Date) => `${UZ_MONTHS[date.getMonth()][0].toUpperCase()}${UZ_MONTHS[date.getMonth()].slice(1)} ${date.getFullYear()}`
const monthStart = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1)
const shiftMonth = (date: Date, amount: number) => new Date(date.getFullYear(), date.getMonth() + amount, 1)

export default function TeacherSchedule() {
  const [params] = useSearchParams()
  const now = tashkentWallTime(useNow(5_000))
  const todayKey = toDateKey(now)
  const [selectedDate, setSelectedDate] = useState(() => addDays(tashkentWallTime(), params.get('next') === '1' ? 2 : 0))
  const [calendarMonth, setCalendarMonth] = useState(() => monthStart(addDays(tashkentWallTime(), params.get('next') === '1' ? 2 : 0)))
  const [view, setView] = useState<View>('week')
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null)
  const { data: lessons, isLoading, error, refresh } = useLessons()
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [eventError, setEventError] = useState('')
  const [eventRevision, setEventRevision] = useState(0)
  const rangeStart = toDateKey(startOfWeek(monthStart(selectedDate)))
  const rangeEnd = toDateKey(addDays(startOfWeek(monthStart(selectedDate)), 41))
  useEffect(() => {
    let active = true
    api<CalendarEvent[]>(`/workspace/calendar?from=${rangeStart}&to=${rangeEnd}`).then(data => { if (active) { setEvents(data.filter(item => item.type !== 'lesson' && item.period != null)); setEventError('') } }).catch(() => { if (active) { setEvents([]); setEventError('Tadbirlar yuklanmadi.') } })
    return () => { active = false }
  }, [rangeStart, rangeEnd, eventRevision])
  useEffect(() => subscribeToRealtime(event => { if (event.type === 'teacher-availability:changed' || event.type === 'reconnected') setEventRevision(v => v + 1) }), [])
  const { data: statuses } = useAttendanceStatuses(todayKey)
  const takenIds = useMemo(() => new Set(statuses.map((item) => item.lessonId)), [statuses])
  const monday = startOfWeek(selectedDate)
  const weekKey = toDateKey(monday)
  const weekly = lessons.filter((lesson) => lesson.weekStart === weekKey)
  const monthly = lessons.filter((lesson) => { const date = lessonDate(lesson); return date.getFullYear() === selectedDate.getFullYear() && date.getMonth() === selectedDate.getMonth() })
  const displayed = view === 'month' ? monthly : weekly
  const todayLessons = lessons.filter((lesson) => toDateKey(lessonDate(lesson)) === todayKey).sort((a, b) => a.period - b.period)
  const gridStart = startOfWeek(monthStart(calendarMonth))
  const monthGridStart = startOfWeek(monthStart(selectedDate))
  const selectDate = (date: Date) => { setSelectedDate(date); setCalendarMonth(monthStart(date)) }
  const move = (direction: number) => selectDate(view === 'month' ? shiftMonth(selectedDate, direction) : addDays(selectedDate, direction * 7))
  const goToday = () => selectDate(tashkentWallTime())
  const dateLabel = view === 'month' ? monthTitle(selectedDate) : formatWeekRange(monday, addDays(monday, 6))
  const periodLessons = (date: Date) => lessons.filter((lesson) => toDateKey(lessonDate(lesson)) === toDateKey(date)).sort((a, b) => a.period - b.period)
  const openLesson = (lesson: Lesson) => setSelectedLesson(lesson)
  const attendanceState = (lesson: Lesson) => {
    if (takenIds.has(lesson.id) && toDateKey(lessonDate(lesson)) === todayKey) return 'taken'
    if (toDateKey(lessonDate(lesson)) !== todayKey) return 'closed'
    return periodStatus(lesson.period, now) === 'live' ? 'open' : 'closed'
  }
  const count = (type: LessonType) => displayed.filter((lesson) => lesson.type === type).length
  const stats = [
    { title: 'Jami darslar', value: displayed.length, Icon: SchoolOutlinedIcon, color: 'all' },
    { title: 'Ma’ruza', value: count('lecture'), Icon: MenuBookOutlinedIcon, color: 'lecture' },
    { title: 'Amaliyot', value: count('practice'), Icon: GroupsOutlinedIcon, color: 'practice' },
    { title: 'Laboratoriya', value: count('lab'), Icon: ScienceOutlinedIcon, color: 'lab' },
  ]
  return <><GlobalStyles styles={teacherScheduleStyles} /><div className="teacher-schedule">
    <PageHeading eyebrow="O‘qituvchi kabineti" title="Dars jadvalim" description="Darslaringiz va davomatni bir joyda kuzating." icon={<CalendarMonthRoundedIcon />} action={<button className="ts-today" onClick={goToday}>Bugun</button>} />
    <div className="ts-layout"><main className="ts-main">
      <div className="ts-stats">{stats.map(({ title, value, Icon, color }) => <div className="ts-stat" key={title}><span className={`ts-icon ${color}`}><Icon /></span><div><span>{title}</span>{isLoading ? <Skeleton className="mt-2 h-7 w-16" /> : <strong>{value} <small>ta</small></strong>}</div></div>)}</div>
      <section className="ts-board">
        <div className="ts-toolbar"><div className="ts-tabs" aria-label="Jadval ko‘rinishi">{([{ key: 'week', label: 'Haftalik jadval', Icon: ViewWeekRoundedIcon }, { key: 'month', label: 'Oylik ko‘rinish', Icon: CalendarMonthRoundedIcon }, { key: 'list', label: 'Ro‘yxat ko‘rinishi', Icon: ViewListRoundedIcon }] as const).map(({ key, label, Icon }) => <button type="button" key={key} aria-pressed={view === key} className={view === key ? 'active' : ''} onClick={() => setView(key)}><Icon />{label}</button>)}</div><div className="ts-period-nav"><button aria-label="Oldingi davr" onClick={() => move(-1)}><ChevronLeftRoundedIcon /></button><strong>{dateLabel}</strong><button aria-label="Keyingi davr" onClick={() => move(1)}><ChevronRightRoundedIcon /></button></div></div>
        {eventError && <div className="ts-notice" role="alert">{eventError} <button onClick={() => setEventRevision(v => v + 1)}>Qayta urinish</button></div>}
        {error && <div className="ts-notice" role="alert">{error} <button onClick={() => void refresh()}>Qayta urinish</button></div>}
        {isLoading ? <ScheduleSkeleton view={view} /> : view === 'week' ? <div className="ts-table-scroll"><table className="ts-week"><thead><tr><th>Vaqt</th>{days.slice(0, 6).map((day, index) => <th key={day} className={toDateKey(addDays(monday, index)) === todayKey ? 'is-today' : ''}>{day}<small>{formatDate(addDays(monday, index), { month: 'short' })}</small></th>)}</tr></thead><tbody>{PERIODS.map((period) => <tr key={period.number}><th><div>{period.start} – {period.end}<small>{period.number}-para</small></div></th>{days.slice(0, 6).map((day, index) => { const lesson = weekly.find((item) => item.dayOfWeek === index + 1 && item.period === period.number); const event = events.find(item => item.date === toDateKey(addDays(monday, index)) && item.period === period.number); return <td key={day}>{lesson && <LessonTile lesson={lesson} onClick={() => openLesson(lesson)} />}{event && <EventTile event={event} />}</td> })}</tr>)}</tbody></table></div> : view === 'month' ? <div className="ts-month-grid"><div className="ts-month-head">{dayShort.map((day) => <strong key={day}>{day}</strong>)}</div><div className="ts-month-days">{Array.from({ length: 42 }, (_, i) => { const date = addDays(monthGridStart, i); const dateLessons = periodLessons(date); return <div className={`ts-month-cell ${date.getMonth() !== selectedDate.getMonth() ? 'outside' : ''}`} key={toDateKey(date)}><button className={`ts-date-number ${toDateKey(date) === todayKey ? 'today' : ''}`} onClick={() => { selectDate(date); setView('week') }} aria-label={`${formatDate(date)} haftasini ochish`}>{date.getDate()}</button>{dateLessons.map((lesson) => <button className={`ts-month-lesson ${lesson.type}`} key={lesson.id} title={`${periodRange(lesson.period)} · ${lesson.subject.name}`} onClick={() => openLesson(lesson)}>{lesson.period}-para · {lesson.subject.name}</button>)}{events.filter(event => event.date === toDateKey(date)).map(event => <EventTile key={event.id} event={event} />)}</div> })}</div></div> : <div className="ts-list">{(weekly.length || events.some(event => event.date >= weekKey && event.date <= toDateKey(addDays(monday, 5)))) ? days.slice(0, 6).map((day, index) => { const items = weekly.filter((item) => item.dayOfWeek === index + 1).sort((a, b) => a.period - b.period); const dayEvents = events.filter(event => event.date === toDateKey(addDays(monday, index))); return items.length || dayEvents.length ? <div className="ts-list-day" key={day}><h3>{day} <span>{formatDate(addDays(monday, index))}</span></h3>{items.map((lesson) => <LessonRow key={lesson.id} lesson={lesson} onClick={() => openLesson(lesson)} />)}{dayEvents.map(event => <EventTile key={event.id} event={event} />)}</div> : null }) : <div className="ts-empty">Bu haftada darslar yo‘q.</div>}</div>}
        <div className="ts-legend"><span><i className="lecture" />Ma’ruza</span><span><i className="practice" />Amaliyot</span><span><i className="lab" />Laboratoriya</span><span><i style={{ background: "#7c3aed" }} />Tadbir</span></div>
      </section>
    </main><aside className="ts-sidebar"><section className="ts-side-card"><div className="ts-calendar-header"><button aria-label="Oldingi oy" onClick={() => setCalendarMonth(shiftMonth(calendarMonth, -1))}><ChevronLeftRoundedIcon /></button><h2>{monthTitle(calendarMonth)}</h2><button aria-label="Keyingi oy" onClick={() => setCalendarMonth(shiftMonth(calendarMonth, 1))}><ChevronRightRoundedIcon /></button></div><div className="ts-calendar-weekdays">{dayShort.map((day) => <b key={day}>{day}</b>)}</div><div className="ts-calendar-grid">{Array.from({ length: 42 }, (_, i) => { const date = addDays(gridStart, i); const key = toDateKey(date); const inWeek = key >= weekKey && key <= toDateKey(addDays(monday, 6)); return <button key={key} aria-label={formatDate(date, { year: true })} aria-pressed={key === toDateKey(selectedDate)} onClick={() => selectDate(date)} className={`${date.getMonth() !== calendarMonth.getMonth() ? 'outside' : ''} ${inWeek ? 'in-week' : ''} ${key === toDateKey(selectedDate) ? 'selected' : ''} ${key === todayKey ? 'today' : ''}`}>{date.getDate()}</button> })}</div></section><section className="ts-side-card"><h2 className="ts-side-title"><CalendarMonthRoundedIcon />Bugungi darslar <span>({formatDate(now)})</span></h2>{isLoading ? <div className="ts-today-list" role="status" aria-label="Bugungi darslar yuklanmoqda">{[0, 1, 2].map((item) => <div className="ts-lesson-row" key={item}><Skeleton className="size-12 shrink-0 rounded-xl" /><div className="flex-1 space-y-2"><Skeleton className="h-3 w-24" /><Skeleton className="h-4 w-36 max-w-full" /><Skeleton className="h-3 w-28" /></div></div>)}</div> : todayLessons.length ? <div className="ts-today-list">{todayLessons.map((lesson) => <LessonRow key={lesson.id} lesson={lesson} onClick={() => openLesson(lesson)} />)}</div> : <div className="ts-side-empty">Bugun darslaringiz yo‘q.</div>}</section></aside></div>
    <Modal open={Boolean(selectedLesson)} onClose={() => setSelectedLesson(null)} title={selectedLesson?.subject.name} description={selectedLesson ? `${formatDate(lessonDate(selectedLesson), { year: true })} · ${selectedLesson.period}-para` : ''}>{selectedLesson && <div className="ts-detail"><div><span>Vaqt</span><strong>{periodRange(selectedLesson.period)}</strong></div><div><span>Dars turi</span><strong>{lessonTypeLabel(selectedLesson.type)}</strong></div><div><span>Guruh</span><strong>{lessonGroupNames(selectedLesson)}</strong></div><div><span>Xona</span><strong>{selectedLesson.room || 'Belgilanmagan'}</strong></div>{toDateKey(lessonDate(selectedLesson)) >= toDateKey(addDays(now, 2)) && <Link className="ts-detail-action" to="/teacher/open-lessons" state={{ lesson: selectedLesson }}>Ochiq dars e’loni</Link>}<Link className="ts-detail-action" to={`/teacher/attendance/${selectedLesson.id}?date=${toDateKey(lessonDate(selectedLesson))}`}>{attendanceState(selectedLesson) === 'open' ? 'Davomat olish' : 'Davomatni ko‘rish'}</Link></div>}</Modal>
  </div></>
}
function EventTile({ event }: { event: CalendarEvent }) { return <Link to="/teacher/calendar" className="mb-1 block rounded-lg border border-violet-300 bg-violet-100 p-2 text-left text-xs text-violet-900"><strong className="block">Tadbir · {event.period}-para</strong><span className="block break-words">{event.title}</span></Link> }
function LessonTile({ lesson, onClick }: { lesson: Lesson; onClick: () => void }) { const Icon = typeIcons[lesson.type] || MenuBookOutlinedIcon; return <button className={`ts-lesson ${lesson.type}`} onClick={onClick}><span className="ts-lesson-icon"><Icon /></span><span><strong>{lesson.subject.name}</strong><small>{lesson.room || 'Xona belgilanmagan'} · {lessonGroupNames(lesson)}</small></span></button> }
function LessonRow({ lesson, onClick }: { lesson: Lesson; onClick: () => void }) { const Icon = typeIcons[lesson.type] || MenuBookOutlinedIcon; return <button className="ts-lesson-row" onClick={onClick}><span className={`ts-icon ${lesson.type}`}><Icon /></span><span className="ts-row-body"><small>{periodRange(lesson.period)} · {lesson.period}-para</small><strong>{lesson.subject.name}</strong><em><MeetingRoomOutlinedIcon /> {lesson.room || 'Xona belgilanmagan'} · {lessonGroupNames(lesson)}</em></span><ChevronRightRoundedIcon /></button> }

function ScheduleSkeleton({ view }: { view: View }) {
  return <div role="status" aria-busy="true" aria-label="Dars jadvali yuklanmoqda">
    {view === 'week' ? <div className="ts-table-scroll"><table className="ts-week" aria-hidden="true"><thead><tr>{Array.from({ length: 7 }, (_, index) => <th key={index}><Skeleton className="mx-auto h-4 w-20 max-w-full" /></th>)}</tr></thead><tbody>{PERIODS.map((period) => <tr key={period.number}><th><Skeleton className="h-[84px] w-full rounded-xl" /></th>{days.slice(0, 6).map((day) => <td key={day}><Skeleton className="h-[84px] w-full rounded-xl" /></td>)}</tr>)}</tbody></table></div> : view === 'month' ? <div className="ts-month-grid" aria-hidden="true"><div className="ts-month-head">{dayShort.map((day) => <strong key={day}><Skeleton className="mx-auto h-4 w-10" /></strong>)}</div><div className="ts-month-days">{Array.from({ length: 35 }, (_, index) => <div className="ts-month-cell" key={index}><Skeleton className="h-5 w-7" /><Skeleton className="mt-3 h-9 w-full" /></div>)}</div></div> : <div className="ts-list" aria-hidden="true">{[0, 1, 2].map((item) => <div className="ts-list-day space-y-3" key={item}><Skeleton className="h-4 w-32" /><Skeleton className="h-16 w-full" /><Skeleton className="h-16 w-full" /></div>)}</div>}
  </div>
}
