import { groupLabel } from '../utils/groups'
import { useMemo, useState } from 'react'
import type { Lesson } from '../types'
import ViewWeekRoundedIcon from '@mui/icons-material/ViewWeekRounded'
import ViewAgendaRoundedIcon from '@mui/icons-material/ViewAgendaRounded'
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded'
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined'
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded'
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded'
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded'
import MenuBookRoundedIcon from '@mui/icons-material/MenuBookRounded'
import { useGroups } from '../hooks/useGroups'
import { useLessons } from '../hooks/useLessons'
import { useAcademicStructure } from '../hooks/useAcademicStructure'
import { addDays, formatDate, formatWeekRange, getTodayDateKey, startOfWeek, toDateKey } from '../utils/date'
import { PERIODS } from '../utils/periods'
import { lessonTypeLabel } from '../utils/lessons'
import PageHeading from './PageHeading'
import FilterSelect from './ui/FilterSelect'
import Button from './ui/Button'
import AccountBalanceRoundedIcon from '@mui/icons-material/AccountBalanceRounded'
import AccountTreeRoundedIcon from '@mui/icons-material/AccountTreeRounded'
import TuneRoundedIcon from '@mui/icons-material/TuneRounded'
import FilterAltOffRoundedIcon from '@mui/icons-material/FilterAltOffRounded'
import { Skeleton } from './ui/Skeleton'
import EmptyState from './ui/EmptyState'
import ScienceOutlinedIcon from '@mui/icons-material/ScienceOutlined'
import LaptopChromebookRoundedIcon from '@mui/icons-material/LaptopChromebookRounded'

const DAYS = ['Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba']
const colors = {
  lecture: 'border-violet-200 bg-violet-50 text-violet-950',
  practice: 'border-sky-200 bg-sky-50 text-sky-950',
  lab: 'border-emerald-200 bg-emerald-50 text-emerald-950',
}
const selectClass = 'h-11 min-w-0 rounded-xl border border-slate-200 bg-surface px-3 text-sm font-medium normal-case tracking-normal text-slate-700 shadow-sm outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100'
const filterLabelClass = 'grid min-w-0 gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500'

export default function GroupScheduleGrid() {
  const { data: groups, isLoading: groupsLoading, error: groupsError, refresh: refreshGroups } = useGroups()
  const structure = useAcademicStructure()
  const [monday, setMonday] = useState(() => startOfWeek(getTodayDateKey()))
  const weekStart = toDateKey(monday)
  const { data: lessons, isLoading: lessonsLoading, error: lessonsError, refresh: refreshLessons } = useLessons(true, { weekStart })
  const [faculty, setFaculty] = useState('')
  const [direction, setDirection] = useState('')
  const [selectedId, setSelectedId] = useState('')
  const [search, setSearch] = useState('')
  const directions = structure.directions.filter((item) => !faculty || item.department.faculty.id === faculty)
  const filteredGroups = useMemo(() => groups.filter((group) =>
    (!faculty || group.direction?.department.faculty.id === faculty) &&
    (!direction || group.direction?.id === direction) &&
    groupLabel(group).toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()),
  ), [groups, faculty, direction, search])
  const selected = filteredGroups.find((group) => group.id === selectedId) || filteredGroups[0]
  const weeklyLessons = useMemo(() => lessons.filter((lesson) => lesson.weekStart === weekStart), [lessons, weekStart])
  const groupLessons = weeklyLessons.filter((lesson) => lesson.groups.some((group) => group.id === selected?.id))
  const counts = useMemo(() => {
    const result = new Map<string, number>()
    for (const lesson of weeklyLessons) for (const group of lesson.groups) result.set(group.id, (result.get(group.id) || 0) + 1)
    return result
  }, [weeklyLessons])
  const error = groupsError || lessonsError || structure.error
  const loading = groupsLoading || lessonsLoading
  const today = getTodayDateKey()
  const visiblePeriodsSource = PERIODS.filter((period) => period.number <= Math.max(6, ...groupLessons.map((lesson) => lesson.period)))
  const [view, setView] = useState<'week' | 'day'>(() => window.matchMedia('(max-width: 767px)').matches ? 'day' : 'week')
  const [activeDay, setActiveDay] = useState(() => Math.min(5, (new Date(`${getTodayDateKey()}T12:00:00`).getDay() + 6) % 7))
  const [periodFilter, setPeriodFilter] = useState('')
  const [startFilter, setStartFilter] = useState('')
  const [periodSort, setPeriodSort] = useState('')
  const visiblePeriods = visiblePeriodsSource.filter((period) =>
    (!periodFilter || String(period.number) === periodFilter) && (!startFilter || period.start === startFilter),
  ).sort((a, b) => {
    if (!periodSort) return 0
    const [field, direction] = periodSort.split(':')
    const comparison = field === 'period' ? a.number - b.number : a.start.localeCompare(b.start)
    return comparison * (direction === 'desc' ? -1 : 1)
  })


  const hasFilters = Boolean(faculty || direction || search || periodFilter || startFilter || periodSort)
  function clearFilters() {
    setFaculty(''); setDirection(''); setSearch(''); setPeriodFilter(''); setStartFilter(''); setPeriodSort('')
  }
  const selectedDayLessons = groupLessons.filter((lesson) => lesson.dayOfWeek === activeDay + 1 && visiblePeriods.some((period) => period.number === lesson.period))

  return <div className="mx-auto w-full max-w-[1800px] px-3 pb-8 sm:px-4 lg:px-5">
    <PageHeading eyebrow="Administrator kabineti" title="Guruhlar dars jadvali" description="Guruhni tanlang. Darslar, o‘qituvchilar va xonalarni bir joyda ko‘ring." icon={<CalendarMonthRoundedIcon />} />
    {error && <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-rose-50 p-4 text-sm text-rose-800"><span>{error}</span><Button variant="ghost" size="sm" onClick={() => { void refreshGroups(); void refreshLessons(); void structure.refresh() }}>Qayta urinish</Button></div>}
    <div className="mb-5 grid items-end gap-4 rounded-2xl border border-slate-200/70 bg-surface p-4 shadow-sm sm:grid-cols-2 xl:grid-cols-[1fr_1fr_auto]">
      <label className={filterLabelClass}>Fakultet
        {structure.isLoading ? <Skeleton className="h-11 w-full rounded-xl" /> : <FilterSelect icon={<AccountBalanceRoundedIcon />} className={selectClass} value={faculty} onChange={(e) => { setFaculty(e.target.value); setDirection(''); setSelectedId('') }}><option value="">Barcha fakultetlar</option>{structure.faculties.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</FilterSelect>}
      </label>
      <label className={filterLabelClass}>Yo‘nalish
        {structure.isLoading ? <Skeleton className="h-11 w-full rounded-xl" /> : <FilterSelect icon={<AccountTreeRoundedIcon />} disabled={!directions.length} className={selectClass} value={direction} onChange={(e) => { setDirection(e.target.value); setSelectedId('') }}><option value="">Barcha yo‘nalishlar</option>{directions.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</FilterSelect>}
      </label>
      {hasFilters && <Button variant="ghost" startIcon={<FilterAltOffRoundedIcon sx={{ fontSize: 18 }} />} onClick={clearFilters}>Filtrlarni tozalash</Button>}
    </div>
    <div className="grid items-start gap-5 xl:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="min-w-0 rounded-2xl border border-slate-200/70 bg-surface shadow-sm xl:sticky xl:top-5">
        <div className="border-b border-slate-100 p-4"><div className="mb-3 flex items-center justify-between"><h2 className="font-bold text-slate-900">Guruhlar</h2><span className="rounded-lg bg-brand-50 px-2 py-1 text-xs font-bold text-brand-700">{groupsLoading ? '…' : filteredGroups.length}</span></div>
          <div className="relative"><SearchRoundedIcon className="absolute left-3 top-3 text-slate-400" sx={{ fontSize: 20 }} /><input className="h-11 w-full rounded-xl border border-slate-200 bg-transparent pl-10 pr-9 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100" aria-label="Guruh nomini qidirish" placeholder="Guruhni qidiring…" value={search} onChange={(e) => setSearch(e.target.value)} />{search && <button type="button" aria-label="Qidiruvni tozalash" onClick={() => setSearch('')} className="absolute right-1 top-1 grid size-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100">×</button>}</div>
        </div>
        <div className="flex max-h-64 gap-2 overflow-auto p-2 xl:max-h-[680px] xl:flex-col">{groupsLoading ? <GroupListSkeleton /> : filteredGroups.map((group) => <button key={group.id} type="button" onClick={() => setSelectedId(group.id)} aria-pressed={selected?.id === group.id} className={`flex min-w-48 shrink-0 items-center gap-3 rounded-xl border p-3 text-left transition focus-visible:outline-2 focus-visible:outline-brand-500 xl:w-full xl:min-w-0 ${selected?.id === group.id ? 'border-brand-200 bg-brand-50 text-brand-900' : 'border-transparent text-slate-700 hover:bg-slate-50'}`}><span className={`grid size-9 shrink-0 place-items-center rounded-lg ${selected?.id === group.id ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-500'}`}><GroupsRoundedIcon sx={{ fontSize: 21 }} /></span><span className="min-w-0 flex-1"><b className="block break-words text-sm">{groupLabel(group)}</b><span className="mt-1 block text-xs text-slate-500">{group.studentCount == null ? 'Talabalar soni kiritilmagan' : `${group.studentCount} talaba`}</span></span><span className="shrink-0 rounded-md bg-surface px-1.5 py-1 text-[11px] font-semibold text-slate-500">{lessonsLoading ? '…' : `${counts.get(group.id) || 0} para`}</span></button>)}{!filteredGroups.length && !groupsLoading && <p className="p-3 text-sm text-slate-500">Guruh topilmadi. Qidiruv yoki filtrlarni o‘zgartiring.</p>}</div>
      </aside>
      <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200/70 bg-surface shadow-sm">
        <div className="border-b border-slate-100 p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="mb-1 text-xs font-semibold text-brand-700">HAFTALIK DARS JADVALI</p><h2 className="break-words text-2xl font-bold text-slate-900">{selected ? selected.name : 'Guruh tanlang'}</h2><p className="mt-1 text-sm text-slate-500">{selected?.direction?.name || 'Guruhning haftalik mashg‘ulotlari'}</p></div>
            <div className="flex rounded-xl bg-slate-100 p-1" role="group" aria-label="Jadval ko‘rinishi">{([{ id: 'week', label: 'Haftalik', icon: <ViewWeekRoundedIcon sx={{ fontSize: 18 }} /> }, { id: 'day', label: 'Kunlik', icon: <ViewAgendaRoundedIcon sx={{ fontSize: 18 }} /> }] as const).map((item) => <button key={item.id} type="button" aria-pressed={view === item.id} onClick={() => setView(item.id)} className={`flex min-h-9 items-center gap-2 rounded-lg px-3 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-brand-500 ${view === item.id ? 'bg-surface text-brand-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}>{item.icon}{item.label}</button>)}</div>
          </div>
          {selected && <div className="mt-5 grid grid-cols-3 gap-2 rounded-xl border border-slate-100 bg-slate-50/70 p-3 sm:gap-4 sm:p-4">{[{ label: 'Haftalik darslar', value: `${groupLessons.length} para` }, { label: 'Fanlar soni', value: `${new Set(groupLessons.map((lesson) => lesson.subject.id)).size} ta` }, { label: 'Talabalar', value: selected.studentCount == null ? '—' : `${selected.studentCount} nafar` }].map((stat) => <div key={stat.label}><p className="text-[11px] text-slate-500 sm:text-xs">{stat.label}</p>{loading ? <Skeleton className="mt-2 h-6 w-16" /> : <p className="mt-1 text-base font-bold text-slate-900 sm:text-xl">{stat.value}</p>}</div>)}</div>}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4 sm:px-5">
          <div className="flex w-full items-center gap-2 sm:w-auto"><Button variant="secondary" size="sm" aria-label="Oldingi hafta" onClick={() => setMonday(addDays(monday, -7))}><ChevronLeftRoundedIcon /></Button><span aria-live="polite" className="flex-1 text-center text-xs font-bold text-slate-800 sm:text-sm">{formatWeekRange(monday, addDays(monday, 5))}</span><Button variant="secondary" size="sm" aria-label="Keyingi hafta" onClick={() => setMonday(addDays(monday, 7))}><ChevronRightRoundedIcon /></Button></div>
          <Button variant="ghost" size="sm" startIcon={<CalendarMonthRoundedIcon sx={{ fontSize: 17 }} />} onClick={() => { setMonday(startOfWeek(getTodayDateKey())); setActiveDay(Math.min(5, (new Date(`${getTodayDateKey()}T12:00:00`).getDay() + 6) % 7)) }}>Joriy hafta</Button>
        </div>
        <div className="p-3 sm:p-5">
          <details className="mb-4 rounded-xl border border-slate-200"><summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl p-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"><TuneRoundedIcon sx={{ fontSize: 18 }} />Para va vaqt filtrlari{(periodFilter || startFilter || periodSort) && <span className="ml-auto rounded-full bg-brand-50 px-2 text-xs text-brand-700">Faol</span>}<span className="ml-auto text-xs text-slate-400">Ochish / yopish</span></summary><div className="grid gap-3 border-t border-slate-100 p-3 sm:grid-cols-3">
            <label className={filterLabelClass}>Para<select className={selectClass} value={periodFilter} onChange={(e) => setPeriodFilter(e.target.value)}><option value="">Barcha paralar</option>{PERIODS.map((period) => <option key={period.number} value={period.number}>{period.number}-para</option>)}</select></label>
            <label className={filterLabelClass}>Boshlanish vaqti<select className={selectClass} value={startFilter} onChange={(e) => setStartFilter(e.target.value)}><option value="">Barcha vaqtlar</option>{PERIODS.map((period) => <option key={period.number} value={period.start}>{period.start}</option>)}</select></label>
            <label className={filterLabelClass}>Saralash<select className={selectClass} value={periodSort} onChange={(e) => setPeriodSort(e.target.value)}><option value="">Asl tartib</option><option value="period:asc">Para ↑</option><option value="period:desc">Para ↓</option><option value="start:asc">Boshlanish vaqti ↑</option><option value="start:desc">Boshlanish vaqti ↓</option></select></label>
            {(periodFilter || startFilter || periodSort) && <Button variant="ghost" size="sm" onClick={() => { setPeriodFilter(''); setStartFilter(''); setPeriodSort('') }}>Para filtrlarini tozalash</Button>}
          </div></details>
          {loading ? <ScheduleSkeleton periods={visiblePeriods.length} /> : !selected ? <EmptyState icon={<GroupsRoundedIcon />} title="Guruh topilmadi" description="Qidiruv yoki filtrlarni o‘zgartirib ko‘ring." action={hasFilters ? <Button variant="secondary" onClick={clearFilters}>Filtrlarni tozalash</Button> : undefined} /> : <>
            <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500"><span className="flex items-center gap-1.5"><i className="size-2 rounded-full bg-violet-500" />Ma’ruza</span><span className="flex items-center gap-1.5"><i className="size-2 rounded-full bg-sky-500" />Amaliyot</span><span className="flex items-center gap-1.5"><i className="size-2 rounded-full bg-emerald-500" />Laboratoriya</span></div>
            {!groupLessons.length && !error && <p className="mb-4 rounded-xl border border-dashed border-brand-200 bg-brand-50 p-4 text-sm text-brand-800">Bu hafta uchun guruhga dars biriktirilmagan. Boshqa haftani tanlab ko‘ring.</p>}
            {!visiblePeriods.length ? <EmptyState title="Filtrga mos para topilmadi" description="Para yoki boshlanish vaqtini o‘zgartiring." action={<Button variant="secondary" onClick={() => { setPeriodFilter(''); setStartFilter('') }}>Para filtrlarini tozalash</Button>} /> : view === 'week' ? <>
              <div tabIndex={0} role="region" aria-label="Guruhning haftalik dars jadvali" className="max-h-[750px] overflow-auto rounded-xl border border-slate-200 focus-visible:outline-brand-500"><table className="w-full min-w-[1080px] table-fixed border-separate border-spacing-0 text-sm"><caption className="sr-only">{selected.name}: {formatWeekRange(monday, addDays(monday, 5))}</caption><thead className="sticky top-0 z-20"><tr><th scope="col" className="sticky left-0 z-30 w-28 border-b border-r border-slate-200 bg-slate-50 p-3 text-left text-xs font-semibold text-slate-500">Para / vaqt</th>{DAYS.map((day, index) => { const isToday = toDateKey(addDays(monday, index)) === today; return <th scope="col" key={day} className={`border-b border-r border-slate-200 p-3 text-left last:border-r-0 ${isToday ? 'bg-brand-50' : 'bg-slate-50'}`}><span className={`block font-semibold ${isToday ? 'text-brand-700' : 'text-slate-800'}`}>{day}{isToday && <span className="ml-1 text-[10px]">• Bugun</span>}</span><span className="mt-1 block text-xs font-normal text-slate-500">{formatDate(addDays(monday, index))}</span></th> })}</tr></thead><tbody>{visiblePeriods.map((period) => <tr key={period.number}><th scope="row" className="sticky left-0 z-10 border-b border-r border-slate-200 bg-surface p-3 text-left align-top"><span className="block font-bold text-slate-800">{period.number}-para</span><span className="mt-2 block text-xs font-medium text-slate-500">{period.start}</span><span className="block text-xs font-normal text-slate-400">{period.end}</span></th>{DAYS.map((day, index) => { const slotLessons = groupLessons.filter((lesson) => lesson.dayOfWeek === index + 1 && lesson.period === period.number); return <td key={day} className={`h-32 space-y-2 border-b border-r border-slate-100 p-1.5 align-top last:border-r-0 ${toDateKey(addDays(monday, index)) === today ? 'bg-brand-50/20' : ''}`}>{slotLessons.length ? slotLessons.map((lesson) => <LessonCard key={lesson.id} lesson={lesson} />) : <span className="grid min-h-28 place-items-center text-slate-300" aria-label="Dars yo‘q">—</span>}</td> })}</tr>)}</tbody></table></div><p className="mt-3 text-xs text-slate-400">Jadvalni yon tomonga surishingiz yoki kunlik ko‘rinishga o‘tishingiz mumkin.</p>
            </> : <>
              <div className="mb-4 grid grid-cols-3 gap-2 sm:grid-cols-6" role="group" aria-label="Hafta kunini tanlash">{DAYS.map((day, index) => <button key={day} type="button" aria-pressed={activeDay === index} onClick={() => setActiveDay(index)} className={`min-h-20 rounded-xl border px-2 py-3 text-center transition focus-visible:outline-2 focus-visible:outline-brand-500 ${activeDay === index ? 'border-brand-600 bg-brand-600 text-white shadow-sm' : 'border-slate-200 hover:bg-slate-50'}`}><span className="block text-xs font-semibold">{day}</span><span className={`mt-1 block text-[11px] ${activeDay === index ? 'text-white/80' : 'text-slate-500'}`}>{formatDate(addDays(monday, index), { month: 'short' })}{toDateKey(addDays(monday, index)) === today ? ' • Bugun' : ''}</span></button>)}</div>
              <div aria-live="polite"><div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h3 className="text-sm font-bold text-slate-800">{DAYS[activeDay]}, {formatDate(addDays(monday, activeDay))}</h3><span className="text-xs text-slate-500">{selectedDayLessons.length} ta dars</span></div>{selectedDayLessons.length ? <div className="space-y-3">{visiblePeriods.filter((period) => selectedDayLessons.some((lesson) => lesson.period === period.number)).map((period) => <div key={period.number} className="grid grid-cols-[70px_minmax(0,1fr)] gap-3 sm:grid-cols-[90px_minmax(0,1fr)]"><div className="pt-3"><p className="text-sm font-bold text-slate-800">{period.number}-para</p><p className="mt-1 text-xs text-slate-500">{period.start}</p><p className="text-xs text-slate-400">{period.end}</p></div><div className="space-y-2">{selectedDayLessons.filter((lesson) => lesson.period === period.number).map((lesson) => <LessonCard key={lesson.id} lesson={lesson} />)}</div></div>)}</div> : <EmptyState icon={<CalendarMonthRoundedIcon />} title="Bu kunda dars yo‘q" description={periodFilter || startFilter ? 'Tanlangan para yoki vaqtga mos dars topilmadi.' : 'Boshqa kunni tanlab, darslarni ko‘ring.'} />}</div>
            </>}
          </>}
        </div>
      </section>
    </div>
  </div>
}

function LessonCard({ lesson }: { lesson: Lesson }) {
  return <article className={`min-h-28 rounded-lg border p-3 ${colors[lesson.type] || colors.lecture}`}>
    <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold opacity-75"><span aria-hidden="true">{lesson.type === 'lab' ? <ScienceOutlinedIcon sx={{ fontSize: 14 }} /> : lesson.type === 'practice' ? <LaptopChromebookRoundedIcon sx={{ fontSize: 14 }} /> : <MenuBookRoundedIcon sx={{ fontSize: 14 }} />}</span>{lessonTypeLabel(lesson.type)}</div>
    <h4 className="break-words text-sm font-bold leading-5">{lesson.subject.name}</h4>
    <p className="mt-2 flex items-start gap-1.5 text-xs leading-5 opacity-80"><PersonOutlineRoundedIcon aria-hidden="true" sx={{ fontSize: 16, marginTop: '2px', flexShrink: 0 }} /><span className="break-words">{lesson.teacher.name}</span></p>
    <p className="mt-1 flex items-start gap-1.5 text-xs font-semibold leading-5"><PlaceOutlinedIcon aria-hidden="true" sx={{ fontSize: 16, marginTop: '2px', flexShrink: 0 }} /><span className="break-words">{lesson.room || 'Xona belgilanmagan'}</span></p>
  </article>
}


function GroupListSkeleton() {
  return <div role="status" aria-label="Guruhlar yuklanmoqda" className="space-y-2">
    {Array.from({ length: 6 }, (_, index) => <div key={index} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3"><Skeleton className="size-10 shrink-0 rounded-xl" /><div className="flex-1 space-y-2"><Skeleton className="h-4 w-24" /><Skeleton className="h-3 w-32" /></div></div>)}
  </div>
}

function ScheduleSkeleton({ periods }: { periods: number }) {
  return <div role="status" aria-label="Dars jadvali yuklanmoqda" aria-busy="true" className="overflow-hidden rounded-xl border border-slate-200">
    <span className="sr-only">Dars jadvali yuklanmoqda...</span>
    <div className="min-w-[1150px]">
      <div className="grid grid-cols-[128px_repeat(6,minmax(0,1fr))] border-b border-slate-200 bg-slate-50">{Array.from({ length: 7 }, (_, index) => <div key={index} className="space-y-2 border-r border-slate-100 p-4"><Skeleton className="h-4 w-20" /><Skeleton className="h-3 w-14" /><Skeleton className="h-4 w-10" /></div>)}</div>
      {PERIODS.slice(0, periods).map((period) => <div key={period.number} className="grid grid-cols-[128px_repeat(6,minmax(0,1fr))] border-b border-slate-100 last:border-0"><div className="space-y-2 border-r border-slate-100 p-3"><Skeleton className="h-4 w-14" /><Skeleton className="h-3 w-20" /></div>{DAYS.map((day, index) => <div key={day} className="h-32 border-r border-slate-100 p-1.5">{(period.number + index) % 3 !== 0 && <div className="h-full space-y-3 rounded-xl border border-slate-100 p-3"><Skeleton className="h-4 w-full" /><Skeleton className="h-3 w-4/5" /><Skeleton className="h-3 w-3/5" /><Skeleton className="h-3 w-12" /></div>}</div>)}</div>)}
    </div>
  </div>
}
