import { useEffect, useMemo, useState } from 'react'
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded'
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded'
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined'
import ViewListRoundedIcon from '@mui/icons-material/ViewListRounded'
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded'
import CheckRoundedIcon from '@mui/icons-material/CheckRounded'
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined'
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined'
import ScienceOutlinedIcon from '@mui/icons-material/ScienceOutlined'
import { useLessons } from '../../hooks/useLessons'
import { useTeacherAvailability } from '../../hooks/useTeacherAvailability'
import useToast from '../../hooks/useToast'
import useNow from '../../hooks/useNow'
import { api } from '../../lib/api'
import { addDays, formatDate, formatWeekRange, startOfWeek, tashkentWallTime, toDateKey } from '../../utils/date'
import { PERIODS, periodRange } from '../../utils/periods'
import { lessonGroupNames } from '../../utils/lessons'
import type { Lesson, TeacherAvailability } from '../../types'
import PageHeading from '../../components/PageHeading'
import { Skeleton } from '../../components/ui/Skeleton'
import GlobalStyles from '@mui/material/GlobalStyles'
import { availabilityStyles } from './availabilityStyles'

const DAYS = ['Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba']
const slotKey = (day: number, period: number) => `${day}:${period}`

export default function AvailabilityPage() {
  const toast = useToast()
  const now = useNow()
  const [monday, setMonday] = useState(() => startOfWeek(tashkentWallTime()))
  const [view, setView] = useState<'week' | 'list'>('week')
  const [draft, setDraft] = useState<Set<string>>(new Set())
  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState('')
  const weekStart = toDateKey(monday)
  const { data: lessons, isLoading: lessonsLoading, error: lessonsError, refresh: refreshLessons } = useLessons(true, { weekStart })
  const { data: busySlots, isLoading: availabilityLoading, error: availabilityError, refresh, replaceData } = useTeacherAvailability(true, { weekStart })
  const lessonsBySlot = useMemo(() => new Map(lessons.filter((lesson) => lesson.weekStart === weekStart).map((lesson) => [slotKey(lesson.dayOfWeek, lesson.period), lesson])), [lessons, weekStart])
  const savedSlots = useMemo(() => busySlots.filter((slot) => slot.weekStart === weekStart), [busySlots, weekStart])
  const isLoading = lessonsLoading || availabilityLoading
  const loadError = lessonsError || availabilityError
  useEffect(() => {
    if (!availabilityLoading && !availabilityError && !dirty && !saving) setDraft(new Set(savedSlots.map((slot) => slotKey(slot.dayOfWeek, slot.period))))
  }, [savedSlots, availabilityLoading, availabilityError, dirty, saving])
  const selected = [...draft].map((key) => { const [day, period] = key.split(':').map(Number); return { key, day, period } }).sort((a, b) => a.day - b.day || a.period - b.period)
  const savedKeys = new Set(savedSlots.map((slot) => slotKey(slot.dayOfWeek, slot.period)))
  const hasChanges = draft.size !== savedKeys.size || [...draft].some((key) => !savedKeys.has(key))

  useEffect(() => {
    if (!hasChanges) return
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault() }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [hasChanges])

  function changeWeek(next: Date) {
    if (saving || toDateKey(startOfWeek(next)) === weekStart) return
    if (hasChanges && !window.confirm('Saqlanmagan o‘zgarishlar yo‘qoladi. Haftani almashtirasizmi?')) return
    setDirty(false)
    setDraft(new Set())
    setMonday(startOfWeek(next))
  }
  function isPast(day: number, period: number, current = now) {
    const date = toDateKey(addDays(monday, day - 1))
    const start = PERIODS.find((item) => item.number === period)?.start
    return start ? current.getTime() >= Date.parse(`${date}T${start}:00+05:00`) : true
  }
  function toggle(day: number, period: number) {
    const key = slotKey(day, period)
    if (saving || isLoading || loadError || lessonsBySlot.has(key) || (!draft.has(key) && isPast(day, period, new Date()))) return
    setSaveMessage('')
    setDirty(true)
    setDraft((current) => { const next = new Set(current); if (next.has(key)) next.delete(key); else next.add(key); return next })
  }
  async function save() {
    if (saving || isLoading || loadError || !hasChanges) return
    setSaving(true)
    setSaveMessage('')
    try {
      for (const slot of savedSlots) if (!draft.has(slotKey(slot.dayOfWeek, slot.period))) await api(`/teacher-availability/${slot.id}`, { method: 'DELETE' })
      for (const item of selected) if (!savedKeys.has(item.key)) await api('/teacher-availability', { method: 'POST', body: JSON.stringify({ weekStart, dayOfWeek: item.day, period: item.period }) })
      const updated = await api<TeacherAvailability[]>(`/teacher-availability?weekStart=${encodeURIComponent(weekStart)}`, { dedupe: false })
      replaceData(updated)
      setDraft(new Set(updated.map((slot) => slotKey(slot.dayOfWeek, slot.period))))
      setDirty(false)
      setSaveMessage('Band vaqtlaringiz saqlandi.')
      toast.success('Band vaqtlaringiz saqlandi.')
    } catch (error) {
      // Some requests may already have succeeded; retain the user's selection for retry.
      try {
        const updated = await api<TeacherAvailability[]>(`/teacher-availability?weekStart=${encodeURIComponent(weekStart)}`, { dedupe: false })
        replaceData(updated)
        void refreshLessons()
      } catch { /* Keep the current selection if the server cannot be reached. */ }
      const message = error instanceof Error ? error.message : 'Band vaqtni saqlab bo‘lmadi.'
      setSaveMessage(`${message} Qayta urinib ko‘ring.`)
      toast.error(message)
    } finally { setSaving(false) }
  }
  const clear = () => { if (!saving && !isLoading && !loadError) { setDirty(true); setDraft(new Set()) } }
  return <><GlobalStyles styles={availabilityStyles} /><div className="availability-page">
    <PageHeading eyebrow="O‘qituvchi kabineti" title="Band vaqtlarim" description="Band vaqtlaringizni belgilang va saqlang." icon={<CalendarMonthOutlinedIcon />} action={<button className="av-current" disabled={saving} onClick={() => changeWeek(tashkentWallTime())}>Joriy hafta</button>} />
    <div className="av-layout"><main className="av-main"><div className="av-toolbar"><div className="av-week-nav"><button disabled={saving} aria-label="Oldingi hafta" onClick={() => changeWeek(addDays(monday, -7))}><ChevronLeftRoundedIcon /></button><strong>{formatWeekRange(monday, addDays(monday, 6))}</strong><button disabled={saving} aria-label="Keyingi hafta" onClick={() => changeWeek(addDays(monday, 7))}><ChevronRightRoundedIcon /></button></div><div className="av-tabs" aria-label="Ko‘rinish"><button className={view === 'week' ? 'active' : ''} aria-pressed={view === 'week'} onClick={() => setView('week')}><CalendarMonthOutlinedIcon />Haftalik ko‘rinish</button><button className={view === 'list' ? 'active' : ''} aria-pressed={view === 'list'} onClick={() => setView('list')}><ViewListRoundedIcon />Ro‘yxat ko‘rinishi</button></div></div>
      {loadError && <div className="av-error" role="alert">{loadError} <button onClick={() => { void refresh(); void refreshLessons() }}>Qayta urinish</button></div>}
      <section className="av-board" aria-busy={isLoading || saving}>{isLoading ? <AvailabilitySkeleton view={view} /> : view === 'week' ? <div className="av-table-scroll"><table className="av-table"><thead><tr><th>Vaqt / Para</th>{DAYS.map((day, index) => <th key={day}>{day}<small>{formatDate(addDays(monday, index), { month: 'short' })}</small></th>)}</tr></thead><tbody>{PERIODS.map((period) => <tr key={period.number}><th><div>{period.start} – {period.end}<small>{period.number}-para</small></div></th>{DAYS.map((day, index) => { const dayNumber = index + 1; const key = slotKey(dayNumber, period.number); const lesson = lessonsBySlot.get(key); const active = draft.has(key); return <td key={day}>{lesson ? <LessonCell lesson={lesson} /> : <button type="button" disabled={saving || Boolean(loadError) || (!active && isPast(dayNumber, period.number))} onClick={() => toggle(dayNumber, period.number)} className={active ? 'av-busy-cell' : 'av-free-cell'} aria-label={`${day}, ${period.number}-para: ${active ? 'bandlikni olib tashlash' : 'band deb belgilash'}`} aria-pressed={active}>{active ? <><CalendarMonthOutlinedIcon /><span><strong>Band</strong></span><CloseRoundedIcon className="av-close" /></> : isPast(dayNumber, period.number) ? 'O‘tgan' : <AddRoundedIcon />}</button>}</td> })}</tr>)}</tbody></table></div> : <div className="av-list">{DAYS.map((day, index) => <div className="av-list-day" key={day}><h3>{day} <span>{formatDate(addDays(monday, index), { month: 'short' })}</span></h3><div>{PERIODS.map((period) => { const key = slotKey(index + 1, period.number); const lesson = lessonsBySlot.get(key); const active = draft.has(key); return <div className="av-list-row" key={period.number}><span><strong>{period.number}-para</strong><small>{periodRange(period.number)}</small></span>{lesson ? <span className="av-list-lesson">{lesson.subject.name}</span> : <button disabled={saving || Boolean(loadError) || (!active && isPast(index + 1, period.number))} className={active ? 'selected' : ''} aria-pressed={active} onClick={() => toggle(index + 1, period.number)}>{active ? 'Band · olib tashlash' : isPast(index + 1, period.number) ? 'O‘tgan' : '+ Band qilish'}</button>}</div> })}</div></div>)}</div>}
        <div className="av-footer"><div className="av-legend"><span><i className="lesson" />Dars (jadvaldan)</span><span><i className="busy" />Siz belgilagan band vaqt</span><span><i />Bo‘sh vaqt</span></div><div className="av-actions"><button className="av-clear" onClick={clear} disabled={saving || isLoading || Boolean(loadError) || !draft.size}><RestartAltRoundedIcon />Tozalash</button><button className="av-save" onClick={() => void save()} disabled={saving || isLoading || Boolean(loadError) || !hasChanges}>{saving ? <><i className="av-spinner" />Saqlanmoqda...</> : <><CheckRoundedIcon />Saqlash</>}</button></div></div>{saveMessage && <p className="av-unsaved" role="status">{saveMessage}</p>}{hasChanges && !saving && <p className="av-unsaved" role="status">O‘zgarishlarni yakunlash uchun saqlang.</p>}
      </section></main><aside className="av-sidebar"><section className="av-note"><h2><InfoOutlinedIcon />Eslatma</h2><ul><li>Darsingiz bor kataklarni o‘zgartirib bo‘lmaydi.</li><li>Faqat bo‘sh kataklarni band qilib belgilashingiz mumkin.</li><li>Saqlangan band vaqtlar administrator jadvalida sariq rangda ko‘rinadi.</li></ul></section><section className="av-selected"><h2><CalendarMonthOutlinedIcon />Tanlangan band vaqtlar <span>{isLoading ? "" : `(${selected.length} ta)`}</span></h2>{isLoading ? <div className="av-selected-list" role="status"><span className="sr-only">Band vaqtlar yuklanmoqda</span>{[0, 1, 2].map((item) => <div className="av-selected-row" key={item}><Skeleton className="size-9 shrink-0 rounded-lg" /><div className="space-y-2"><Skeleton className="h-3 w-32 max-w-full" /><Skeleton className="h-3 w-24 max-w-full" /></div></div>)}</div> : selected.length ? <div className="av-selected-list">{selected.map((item) => <div className="av-selected-row" key={item.key}><span className="av-selected-icon"><CalendarMonthOutlinedIcon /></span><div><strong>{DAYS[item.day - 1]}, {formatDate(addDays(monday, item.day - 1), { month: 'short' })}</strong><small>{periodRange(item.period)} ({item.period}-para)</small></div><button disabled={saving || Boolean(loadError)} onClick={() => toggle(item.day, item.period)} aria-label={`${DAYS[item.day - 1]}, ${item.period}-para bandligini olib tashlash`}><DeleteOutlineRoundedIcon /></button></div>)}</div> : <p className="av-empty">Hali band vaqt tanlanmagan.</p>}</section></aside></div>
  </div></>
}
function LessonCell({ lesson }: { lesson: Lesson }) { const Icon = lesson.type === 'lab' ? ScienceOutlinedIcon : lesson.type === 'practice' ? GroupsOutlinedIcon : MenuBookOutlinedIcon; return <div className={`av-lesson ${lesson.type}`} title={`${lesson.subject.name} · ${lessonGroupNames(lesson)}`}><span><Icon /></span><div><strong>{lesson.subject.name}</strong><small>{lesson.room || 'Xona belgilanmagan'} · {lessonGroupNames(lesson)}</small></div></div> }

function AvailabilitySkeleton({ view }: { view: 'week' | 'list' }) {
  return <div role="status" aria-label="Band vaqtlar yuklanmoqda" aria-busy="true">
    {view === 'week' ? <div className="av-table-scroll"><table className="av-table" aria-hidden="true"><thead><tr>{Array.from({ length: 7 }, (_, index) => <th key={index}><Skeleton className="mx-auto h-4 w-20 max-w-full" /></th>)}</tr></thead><tbody>{PERIODS.map((period) => <tr key={period.number}><th><Skeleton className="h-[83px] w-full rounded-xl" /></th>{DAYS.map((day) => <td key={day}><Skeleton className="h-[83px] w-full rounded-xl" /></td>)}</tr>)}</tbody></table></div> : <div className="av-list" aria-hidden="true">{DAYS.map((day) => <div className="av-list-day space-y-4" key={day}><Skeleton className="h-4 w-32" />{Array.from({ length: 4 }, (_, index) => <Skeleton className="h-10 w-full" key={index} />)}</div>)}</div>}
  </div>
}
