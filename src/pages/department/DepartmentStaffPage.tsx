import { useEffect, useRef, useState } from 'react'
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined'
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined'
import { api } from '../../lib/api'
import PageHeading from '../../components/PageHeading'
import Modal from '../../components/ui/Modal'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import { inputBase } from '../../components/ui/fieldStyles'
import { Table, Th, Td, Tr } from '../../components/ui/Table'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded'
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded'
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded'
import { formatDate } from '../../utils/date'
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'
import { Skeleton } from '../../components/ui/Skeleton'
import { addDays, formatWeekRange, startOfWeek, tashkentWallTime, toDateKey } from '../../utils/date'
import { PERIODS } from '../../utils/periods'

type Staff = { id: string; name: string; email: string; role: 'teacher' | 'department_head'; employmentShare: number | null; lastLoginAt: string | null; total: number; lecture: number }
type Report = { department: string; year: number; semester: string; teachers: Staff[] }
type Schedule = { lessons: { id: string; subject: string; groups: string[]; type: string; dayOfWeek: number; period: number; room: string }[]; unavailable: { dayOfWeek: number; period: number }[] }
const days = ['Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba']
const kinds: Record<string, string> = { lecture: 'Ma’ruza', practice: 'Amaliyot', lab: 'Laboratoriya' }
const loginFormatter = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Tashkent', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
function formatLastLogin(value: string | null) {
  if (!value || Number.isNaN(new Date(value).getTime())) return 'Ma’lumot yo‘q'
  const parts = Object.fromEntries(loginFormatter.formatToParts(new Date(value)).map(part => [part.type, part.value]))
  return `${parts.day}.${parts.month}.${parts.year} · ${parts.hour}:${parts.minute}`
}
const headers = ['№', 'F.I.O.', 'Kafedra', 'Lavozim', 'Hissasi', 'Jami yuklama', 'Ma’ruza', 'Auditoriyaviy emas', 'Taqsimot holati', 'Oxirgi kirish', 'Jadval']
const field = `${inputBase} min-h-11 py-2.5`

export default function DepartmentStaffPage() {
  const today = tashkentWallTime()
  const [year, setYear] = useState(today.getMonth() >= 8 ? today.getFullYear() : today.getFullYear() - 1)
  const [semester, setSemester] = useState(today.getMonth() >= 8 || today.getMonth() === 0 ? 'fall' : 'spring')
  const [report, setReport] = useState<Report | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Staff | null>(null)
  const [week, setWeek] = useState(() => toDateKey(startOfWeek(tashkentWallTime())))
  const [schedule, setSchedule] = useState<Schedule | null>(null)
  const [scheduleError, setScheduleError] = useState('')
  const reportCache = useRef(new Map<string, { data: Report; time: number }>())
  const scheduleCache = useRef(new Map<string, { data: Schedule; time: number }>())
  function changeReport(nextYear: number, nextSemester: string) {
    if (nextYear === year && nextSemester === semester) return
    const cached = reportCache.current.get(`${nextYear}:${nextSemester}`)
    const valid = cached && Date.now() - cached.time < 30000
    setError(''); setReport(valid ? cached.data : null); setLoading(!valid)
    setYear(nextYear); setSemester(nextSemester)
  }
  function changeSchedule(nextSelected: Staff, nextWeek: string, now: number) {
    if (selected?.id === nextSelected.id && week === nextWeek) return
    const cached = scheduleCache.current.get(`${nextSelected.id}:${nextWeek}`)
    setScheduleError('')
    const valid = cached && now - cached.time < 30000
    setSchedule(valid ? cached.data : null)
    setWeek(nextWeek); setSelected(nextSelected)
  }
  useEffect(() => {
    let active = true
    const key = `${year}:${semester}`
    const cached = reportCache.current.get(key)
    if (cached && Date.now() - cached.time < 30000) return () => { active = false }
    api<Report>(`/department-head/staff?year=${year}&semester=${semester}`).then(data => { if (active) { reportCache.current.set(key, { data, time: Date.now() }); setReport(data) } }).catch(e => { if (active) setError(e.message) }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [year, semester])
  useEffect(() => {
    if (!selected) return
    let active = true
    const key = `${selected.id}:${week}`
    const cached = scheduleCache.current.get(key)
    if (cached && Date.now() - cached.time < 30000) return () => { active = false }
    api<Schedule>(`/department-head/staff/${selected.id}/schedule?weekStart=${week}`).then(data => { if (active) { scheduleCache.current.set(key, { data, time: Date.now() }); setSchedule(data) } }).catch(e => { if (active) setScheduleError(e.message) })
    return () => { active = false }
  }, [selected, week])
  const teachers = (report?.teachers || []).filter(t => `${t.name} ${t.email}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()))
  return <div className="mx-auto w-full max-w-[1680px] space-y-5 px-3 pb-10 sm:px-4 lg:px-5">
    <PageHeading eyebrow="Kafedra boshqaruvi" title="Kafedra xodimlari" description="O‘qituvchilar yuklamasi va haftalik bo‘sh vaqtlarini kuzating." icon={<GroupsOutlinedIcon />} />
    <Card className="overflow-hidden"><div className="border-b border-slate-200 p-4 sm:p-5">
      <div className="grid items-end gap-4 sm:grid-cols-2 xl:grid-cols-[160px_190px_minmax(180px,1fr)_minmax(200px,1fr)]"><label className="grid gap-1.5 text-xs font-semibold text-slate-600">O‘quv yili<select className={field} value={year} onChange={e => changeReport(Number(e.target.value), semester)}>{Array.from({ length: 7 }, (_, i) => { const y = (today.getMonth() >= 8 ? today.getFullYear() : today.getFullYear() - 1) - 3 + i; return <option key={y} value={y}>{y}–{y + 1}</option> })}</select></label><label className="grid gap-1.5 text-xs font-semibold text-slate-600">Semestr<select className={field} value={semester} onChange={e => changeReport(year, e.target.value)}><option value="fall">Kuzgi semestr</option><option value="spring">Bahorgi semestr</option></select></label><div className="grid gap-1.5 text-xs font-semibold text-slate-600">Kafedra<span className={`${field} min-w-48`}>{report?.department || (loading ? <Skeleton className="h-5 w-32" /> : '—')}</span></div><label className="grid gap-1.5 text-xs font-semibold text-slate-600">Qidirish<span className="relative block"><SearchRoundedIcon aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" sx={{ fontSize: 19 }} /><input className={`${field} pl-10`} value={query} onChange={e => setQuery(e.target.value)} placeholder="Ism yoki email" /></span></label></div>
      <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-slate-500"><InfoOutlinedIcon aria-hidden="true" className="shrink-0" sx={{ fontSize: 17 }} /><span>Yuklama tanlangan semestrdagi jadvalga qo‘yilgan darslarning akademik soatlari asosida hisoblanadi.</span></p></div>
      {error ? <p role="alert" className="m-4 rounded-panel border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</p> : loading ? <StaffSkeleton /> : <div><Table caption="Kafedra xodimlari va yuklamalari" minWidth="min-w-[1150px]"><thead><tr>{headers.map(h => <Th key={h}>{h}</Th>)}</tr></thead><tbody>{teachers.map((t, i) => <Tr key={t.id}><Td>{i + 1}</Td><Td><div className="flex items-center gap-3"><span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-control bg-accent-soft text-accent-ink"><PersonOutlineRoundedIcon sx={{ fontSize: 19 }} /></span><div><strong className="block whitespace-nowrap font-semibold text-slate-900">{t.name}</strong><div className="mt-1 text-xs text-slate-500">{t.email}</div></div></div></Td><Td>{report?.department}</Td><Td><span className="inline-flex rounded-full bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent-ink">{t.role === 'department_head' ? 'Kafedra mudiri' : 'O‘qituvchi'}</span></Td><Td>{t.employmentShare == null ? '—' : t.employmentShare}</Td><Td className="font-semibold tabular-nums">{t.total} soat</Td><Td>{t.lecture} soat</Td><Td className="text-slate-400">—</Td><Td className="text-slate-400">—</Td><Td className="whitespace-nowrap text-xs text-slate-600">{formatLastLogin(t.lastLoginAt)}</Td><Td><Button variant="soft" size="sm" startIcon={<CalendarMonthOutlinedIcon sx={{ fontSize: 17 }} />} className="whitespace-nowrap" onClick={() => changeSchedule(t, toDateKey(startOfWeek(tashkentWallTime())), Date.now())}>Bo‘sh vaqtlari</Button></Td></Tr>)}</tbody></Table>{!teachers.length && <EmptyState icon={<GroupsOutlinedIcon />} title={query ? 'Qidiruvga mos xodim topilmadi' : 'Kafedrada faol xodimlar topilmadi'} description={query ? 'Ism yoki emailni tekshirib, qayta qidiring.' : undefined} />}</div>}
      <p className="border-t border-slate-200 bg-surface-muted px-4 py-3 text-xs leading-5 text-slate-500 sm:px-5">— Ma’lumot tizimda mavjud emas. Bo‘sh vaqtlar jadval va o‘qituvchi belgilagan band vaqtlarga asoslanadi.</p>
    </Card>
    <Modal open={!!selected} onClose={() => setSelected(null)} title="Darslar va bo‘sh vaqtlar" description={selected?.name} size="wide" icon={<CalendarMonthOutlinedIcon />}>
      <div className="space-y-4 p-4 sm:p-6">
        <div className="flex flex-col gap-3 rounded-panel border border-slate-200 bg-surface-muted p-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-2">
            <Button variant="secondary" className="!size-11 shrink-0 !p-0" onClick={() => selected && changeSchedule(selected, toDateKey(addDays(week, -7)), Date.now())} aria-label="Oldingi hafta"><ChevronLeftRoundedIcon /></Button>
            <div className="min-w-0 flex-1 px-1 text-center sm:min-w-64"><span className="block text-xs text-slate-500">Haftalik jadval</span><strong className="mt-1 block text-sm leading-5 text-slate-900" aria-live="polite">{formatWeekRange(week, addDays(week, 6))}</strong></div>
            <Button variant="secondary" className="!size-11 shrink-0 !p-0" onClick={() => selected && changeSchedule(selected, toDateKey(addDays(week, 7)), Date.now())} aria-label="Keyingi hafta"><ChevronRightRoundedIcon /></Button>
          </div>
          <Button variant="soft" className="shrink-0" onClick={() => selected && changeSchedule(selected, toDateKey(startOfWeek(tashkentWallTime())), Date.now())}>Joriy hafta</Button>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600">
          <span className="inline-flex items-center gap-2"><i aria-hidden="true" className="size-2 rounded-full bg-action-primary" />Dars — jadvaldagi mashg‘ulot</span>
          <span className="inline-flex items-center gap-2"><i aria-hidden="true" className="size-2 rounded-full bg-amber-500" />Band — o‘qituvchi belgilagan</span>
          <span className="inline-flex items-center gap-2"><i aria-hidden="true" className="size-2 rounded-full bg-emerald-500" />Bo‘sh — dars yoki bandlik yo‘q</span>
        </div>
        <p className="text-xs leading-5 text-slate-500">Bo‘sh katak o‘qituvchining mavjudligini tasdiqlamaydi. <span className="sm:hidden">Barcha kunlarni ko‘rish uchun jadvalni yon tomonga suring.</span></p>
      {scheduleError ? <p role="alert" className="text-red-700">{scheduleError}</p> : !schedule ? <ScheduleSkeleton /> : <div className="overflow-x-auto rounded-panel border border-slate-200" role="region" aria-label="Haftalik darslar va bo‘sh vaqtlar" tabIndex={0}><table className="w-full min-w-[850px] table-fixed border-collapse text-left text-xs"><thead><tr><th scope="col" className="sticky left-0 z-10 w-28 bg-surface-muted p-3">Para</th>{days.map((d, i) => <th scope="col" className="bg-surface-muted p-3" key={d}>{d}<span className="mt-1 block font-normal text-slate-500">{formatDate(addDays(week, i), { month: 'short' })}</span></th>)}</tr></thead><tbody>{PERIODS.map(p => <tr key={p.number}><th scope="row" className="sticky left-0 z-10 border-t border-slate-200 bg-surface p-3 align-top">{p.number}-para<span className="mt-1 block font-normal text-slate-500">{p.start}–{p.end}</span></th>{days.map((d, i) => { const lesson = schedule.lessons.find(l => l.dayOfWeek === i + 1 && l.period === p.number); const busy = schedule.unavailable.some(s => s.dayOfWeek === i + 1 && s.period === p.number); return <td className="border-t border-slate-100 p-1 align-top" key={d}><div className={`min-h-16 rounded-control border border-current/10 p-2.5 leading-5 break-words ${lesson ? 'bg-accent-soft text-accent-ink' : busy ? 'bg-amber-50 text-amber-800' : 'bg-surface text-emerald-700'}`}>{lesson ? <><strong>{lesson.subject}</strong><div className="mt-1">{kinds[lesson.type]} · {lesson.groups.join(', ')}</div>{lesson.room && <div>{lesson.room}</div>}</> : <span className="inline-flex items-center gap-1.5 font-medium"><span aria-hidden="true" className={`size-1.5 rounded-full ${busy ? 'bg-amber-500' : 'bg-emerald-500'}`} />{busy ? 'Band' : 'Bo‘sh'}</span>}</div></td> })}</tr>)}</tbody></table></div>}
      </div>
    </Modal>
  </div>
}

function StaffSkeleton() {
  return <div className="overflow-x-auto" role="status" aria-label="Xodimlar yuklanmoqda" aria-busy="true"><table className="w-full min-w-[1050px] text-left text-sm" aria-hidden="true"><thead className="bg-slate-100 text-xs text-slate-600"><tr>{headers.map(h => <th className="px-3 py-4 font-semibold" key={h}>{h}</th>)}</tr></thead><tbody>{Array.from({ length: 6 }, (_, row) => <tr className="border-b border-slate-100" key={row}>{headers.map((h, col) => <td className="p-3" key={h}><Skeleton className={col === 1 ? 'h-4 w-32' : col === 2 ? 'h-4 w-28' : col === 10 ? 'h-9 w-24 rounded-lg' : 'h-4 w-10'} />{col === 1 && <Skeleton className="mt-2 h-3 w-24" />}</td>)}</tr>)}</tbody></table><span className="sr-only">Xodimlar yuklanmoqda</span></div>
}
function ScheduleSkeleton() {
  return <div className="overflow-x-auto" role="status" aria-label="Jadval yuklanmoqda" aria-busy="true"><table className="w-full min-w-[850px] table-fixed text-left text-xs" aria-hidden="true"><thead><tr><th scope="col" className="sticky left-0 z-10 w-28 bg-surface-muted p-3">Para</th>{days.map(day => <th className="p-2" key={day}>{day}</th>)}</tr></thead><tbody>{PERIODS.map(period => <tr key={period.number}><th className="border-t border-slate-100 p-2 align-top">{period.number}-para<span className="mt-1 block font-normal text-slate-500">{period.start}–{period.end}</span></th>{days.map(day => <td className="border-t border-slate-100 p-1" key={day}><Skeleton className="h-16 w-full rounded-lg" /></td>)}</tr>)}</tbody></table><span className="sr-only">Jadval yuklanmoqda</span></div>
}
