import './bonusSheet.css'
import { Link } from 'react-router-dom'
import SalaryPeriodNotice from '../../components/SalaryPeriodNotice'
import { penaltyColumns, penaltyCount, penaltyPercent } from '../../utils/penaltyKinds'
import TeacherPenalties from '../../components/TeacherPenalties'
import useCurrentSalaryMonth from '../../hooks/useCurrentSalaryMonth'
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined'
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined'
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined'
import FactCheckOutlinedIcon from '@mui/icons-material/FactCheckOutlined'
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import Modal from '../../components/ui/Modal'
import { bonusKinds, type BonusPercentages } from '../../utils/bonusKinds'
import MetricCard from '../../components/ui/MetricCard'
import { DonutChart } from '../../components/charts/Charts'
import DonutSmallOutlinedIcon from '@mui/icons-material/DonutSmallOutlined'
import { SectionHeader } from '../../components/ui/Card'
import SearchIcon from '@mui/icons-material/Search'
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import RestartAltIcon from '@mui/icons-material/RestartAlt'
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward'
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward'
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'
import { subscribeToRealtime } from '../../lib/realtime'
import { api } from '../../lib/api'
import InitialAvatar from '../../components/ui/InitialAvatar'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import { Skeleton } from '../../components/ui/Skeleton'
import { inputBase } from '../../components/ui/fieldStyles'
import { buttonClass } from '../../components/ui/buttonStyles'
import { Table, Th, Tr, Td } from '../../components/ui/Table'
import PageHeading from '../../components/PageHeading'
import useAcademicPositions from '../../hooks/useAcademicPositions'

/* ───────────── Turlar ───────────── */

type Percentages = BonusPercentages
type Item = {
  id: string
  capturedAt?: string
  penalties?: { id: string; percent?: number; reason: string; note?: string; createdAt: string }[]
  name: string
  email: string
  role: string
  isActive: boolean
  positionKey: string
  position: { label: string } | null
  employmentShare: number | null
  departments: { id: string; name: string }[]
  percentages: Percentages
  totalPercent: number
  calculation: { base: number; bonus: number; total: number; hours: number; penalty?: { count: number; percent: number; amount: number } } | null
}
const EMPTY_ITEMS: Item[] = []

type Activity = '' | keyof Percentages | 'none'
type Status = 'active' | 'inactive' | 'all'
type SortKey = 'name' | 'totalPercent' | 'total'
type Sort = { key: SortKey; dir: 'asc' | 'desc' }

/* ───────────── Yordamchilar ───────────── */

const MONTHS = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr']

const numberFmt = new Intl.NumberFormat('uz-UZ', { maximumFractionDigits: 2 })
const currency = (value: number) => `${numberFmt.format(value)} so‘m`



const shiftMonth = (value: string, delta: number) => {
  const [y, m] = value.split('-').map(Number)
  const d = new Date(y, m - 1 + delta, 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

const monthLabel = (value: string) => {
  const [y, m] = value.split('-').map(Number)
  return `${MONTHS[m - 1] ?? ''} ${y}`
}

const ACTIVITIES = [...bonusKinds].sort((a, b) => Number(b.key === 'responsibility') - Number(a.key === 'responsibility')).map(kind => ({ ...kind, label: kind.title }))

const fieldStyle =
  `${inputBase} h-11 min-w-0`
const labelStyle = 'grid min-w-0 gap-2 text-xs font-semibold text-slate-700'

/* ───────────── Kichik komponentlar ───────────── */

function Percent({ value = 0 }: { value?: number }) {
  return value > 0
    ? <Badge tone="success" className="min-w-10 justify-center tabular-nums">{value}%</Badge>
    : <span className="text-xs text-slate-500 tabular-nums">0%</span>
}

function SkeletonRows() {
  return <div className="divide-y divide-slate-100" role="status" aria-label="Ma’lumotlar yuklanmoqda">{Array.from({ length: 5 }, (_, index) => <div key={index} className="grid grid-cols-2 gap-5 px-4 py-4 sm:grid-cols-4 sm:px-5"><div className="space-y-2"><Skeleton className="h-4 w-32 max-w-full" /><Skeleton className="h-3 w-40 max-w-full" /></div><Skeleton className="h-4 w-24 max-w-full" /><Skeleton className="hidden h-4 w-20 sm:block" /><Skeleton className="hidden h-4 w-28 sm:block" /></div>)}</div>
}

function SortButton({ k, children, sort, toggleSort }: { k: SortKey; children: string; sort: Sort; toggleSort: (key: SortKey) => void }) {
    const active = sort.key === k
    const Icon = sort.dir === 'asc' ? ArrowUpwardIcon : ArrowDownwardIcon
    return (
      <button
        type="button"
        onClick={() => toggleSort(k)}
        className={`inline-flex min-h-11 items-center gap-1 rounded-control text-left hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-focus-ring ${active ? 'text-slate-900' : ''}`}
      >
        {children}
        <Icon sx={{ fontSize: 14 }} className={active ? '' : 'opacity-0'} aria-hidden />
      </button>
    )
}


/* ───────────── Sahifa ───────────── */

export default function ScientificBonusesPage({ view = 'table' }: { view?: 'dashboard' | 'table' }) {
  const { current: thisMonth, month, setMonth } = useCurrentSalaryMonth()
  const [result, setResult] = useState<{ key: string; items: Item[]; error: string } | null>(null)
  const { items: academicPositions } = useAcademicPositions()
  const [retry, setRetry] = useState(0)
  useEffect(() => subscribeToRealtime(event => { if (event.type === 'employment:changed' || event.type === 'salary:changed' || event.type === 'reconnected') setRetry(v => v + 1) }), [])

  const sheetContainer = useRef<HTMLDivElement>(null)
  const [viewBusy, setViewBusy] = useState(false)
  const [viewError, setViewError] = useState('')
  const penaltyHeader = useRef<HTMLSpanElement>(null)
  const [penaltyTeacher, setPenaltyTeacher] = useState<{ item: Item; month: string; reason?: string } | null>(null)
  const [editing, setEditing] = useState<{ item: Item; month: string } | null>(null)
  const [saved, setSaved] = useState('')
  const [query, setQuery] = useState('')
  const [position, setPosition] = useState('')
  const [department, setDepartment] = useState('')
  const [activity, setActivity] = useState<Activity>('')
  const [status, setStatus] = useState<Status>('active')
  const [sort, setSort] = useState<Sort>({ key: 'name', dir: 'asc' })
  const [savedViews, setSavedViews] = useState<{ id: string; name: string; filters: Record<string, unknown> }[]>([])
  const [savedViewName, setSavedViewName] = useState('')

  const deferredQuery = useDeferredValue(query)

  const requestKey = `${month}:${retry}`
  const loading = result?.key !== requestKey
  const items = loading ? EMPTY_ITEMS : result.items
  const error = loading ? '' : result.error

  useEffect(() => {
    const controller = new AbortController()
    api<{ items: Item[] }>(`/research/teacher-salaries?month=${encodeURIComponent(month)}`, { signal: controller.signal })
      .then(data => { if (!controller.signal.aborted) { setResult({ key: requestKey, items: data.items, error: '' }); setDepartment(current => current && !data.items.some(item => item.departments.some(dept => dept.id === current)) ? '' : current) } })
      .catch(e => { if (!controller.signal.aborted) setResult({ key: requestKey, items: [], error: (e as Error).message || 'Ma’lumotlarni yuklab bo‘lmadi' }) })
    return () => controller.abort()
  }, [month, requestKey])

  useEffect(() => {
    if (view !== 'table') return
    api<{ items: typeof savedViews }>('/workspace/saved-views?scope=bonuses-table')
      .then((data) => setSavedViews(data.items))
      .catch(() => setSavedViews([]))
  }, [view])

  const departments = useMemo(
    () => [...new Map(items.flatMap(i => i.departments).map(d => [d.id, d])).values()].sort((a, b) => a.name.localeCompare(b.name)),
    [items],
  )

  const filtered = useMemo(() => {
    const term = deferredQuery.trim().toLocaleLowerCase()
    const list = items.filter(item =>
      (view === 'dashboard' || !term || `${item.name} ${item.email}`.toLocaleLowerCase().includes(term)) &&
      (view === 'dashboard' || !position || item.positionKey === position) &&
      (view === 'dashboard' || !department || item.departments.some(d => d.id === department)) &&
      (view === 'dashboard' ? item.isActive : status === 'all' || item.isActive === (status === 'active')) &&
      (view === 'dashboard' || !activity || (activity === 'none' ? item.totalPercent === 0 : item.percentages[activity] > 0)),
    )
    const dir = sort.dir === 'asc' ? 1 : -1
    return [...list].sort((a, b) => {
      if (sort.key === 'name') return a.name.localeCompare(b.name) * dir
      if (sort.key === 'totalPercent') return (a.totalPercent - b.totalPercent) * dir
      return ((a.calculation?.total ?? -1) - (b.calculation?.total ?? -1)) * dir
    })
  }, [items, deferredQuery, position, department, status, activity, sort, view])

  const summary = useMemo(() => {
    let bonus = 0, total = 0, withBonus = 0, missing = 0
    for (const i of filtered) {
      if (i.totalPercent > 0) withBonus++
      if (i.calculation) { bonus += i.calculation.bonus; total += i.calculation.total } else missing++
    }
    return { bonus, total, withBonus, missing }
  }, [filtered])

  const coverage = filtered.length ? Math.round(summary.withBonus / filtered.length * 100) : 0

  const activeFilters = [query.trim(), position, department, activity, status !== 'active' ? status : ''].filter(Boolean).length
  const resetFilters = () => { setQuery(''); setPosition(''); setDepartment(''); setActivity(''); setStatus('active') }
  const saveCurrentView = async () => {
    const name = savedViewName.trim()
    if (!name || viewBusy) return
    setViewBusy(true)
    setViewError('')
    try {
      const saved = await api<{ id: string; name: string; filters: Record<string, unknown> }>('/workspace/saved-views', {
        method: 'POST',
        body: JSON.stringify({ scope: 'bonuses-table', name, filters: { query, position, department, activity, status, sort } }),
      })
      setSavedViews(items => [saved, ...items.filter(item => item.id !== saved.id)])
      setSavedViewName('')
      setSaved('Filtrlar saqlandi.')
    } catch (error) {
      setViewError((error as Error).message || 'Filtrlarni saqlab bo‘lmadi.')
    } finally {
      setViewBusy(false)
    }
  }
  const applySavedView = (filters: Record<string, unknown>) => {
    if (typeof filters.query === 'string') setQuery(filters.query)
    if (typeof filters.position === 'string') setPosition(filters.position)
    if (typeof filters.department === 'string') setDepartment(filters.department)
    if (typeof filters.activity === 'string') setActivity(filters.activity as Activity)
    if (['active', 'inactive', 'all'].includes(String(filters.status))) setStatus(filters.status as Status)
    const savedSort = filters.sort as Sort | undefined
    if (savedSort && ['name', 'totalPercent', 'total'].includes(savedSort.key) && ['asc', 'desc'].includes(savedSort.dir)) setSort(savedSort)
  }
  const deleteSavedView = async (id: string) => {
    if (viewBusy) return
    setViewBusy(true)
    setViewError('')
    try {
      await api(`/workspace/saved-views/${id}`, { method: 'DELETE' })
      setSavedViews(items => items.filter(item => item.id !== id))
    } catch (error) {
      setViewError((error as Error).message || 'Ko‘rinishni o‘chirib bo‘lmadi.')
    } finally {
      setViewBusy(false)
    }
  }

  const toggleSort = (key: SortKey) =>
    setSort(s => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: key === 'name' ? 'asc' : 'desc' }))

  const ariaSort = (k: SortKey) => (sort.key === k ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined)

  return (
    <div className="mx-auto w-full min-w-0 max-w-[1600px] space-y-5 px-3 pb-6 sm:px-4 lg:px-5">
      <PageHeading
        eyebrow="Ilmiy bo‘lim"
        title={view === 'dashboard' ? 'Ustama dashboardi' : 'Ustamalar jadvali'}
        description={view === 'dashboard' ? 'Faol o‘qituvchilar bo‘yicha oylik va ustamalar tahlili.' : 'O‘qituvchilar hisobini ko‘ring, mas’uliyat ustamasi va jarimalarni belgilang.'}
        icon={<PaymentsOutlinedIcon />}
        action={<div className="grid min-w-0 gap-3 sm:justify-items-end">
          <section aria-label="Hisob davri" className="w-full min-w-0 sm:w-80">
            <label htmlFor="salary-report-month" className="mb-1.5 block text-xs font-semibold text-slate-600">Hisob oyi</label>
            <div className="flex min-w-0 items-center gap-2">
              <Button variant="secondary" aria-label="Oldingi oy" onClick={() => setMonth(m => shiftMonth(m, -1))} className="w-11 shrink-0 !px-0"><ChevronLeftIcon /></Button>
              <input id="salary-report-month" type="month" aria-label="Oyni tanlash" min="2000-01" max={thisMonth} className={`${fieldStyle} flex-1`} value={month} onChange={e => { if (e.target.value) setMonth(e.target.value) }} />
              <Button variant="secondary" aria-label="Keyingi oy" onClick={() => setMonth(m => shiftMonth(m, 1))} disabled={month >= thisMonth} className="w-11 shrink-0 !px-0"><ChevronRightIcon /></Button>
            </div>
            {month !== thisMonth && <Button size="sm" variant="ghost" className="mt-1" onClick={() => setMonth(thisMonth)}>Joriy oy</Button>}
          </section>
        </div>}
      />

      <nav aria-label="Ustamalar sahifalari" className="flex gap-1 rounded-panel border border-slate-200 bg-surface p-1.5 shadow-card [&_a]:flex-1 [&_a]:justify-center sm:w-fit sm:[&_a]:flex-none">{([{ key: 'dashboard', path: '/scientific_department/bonuses', label: 'Ustama dashboardi' }, { key: 'table', path: '/scientific_department/bonuses/table', label: 'Ustamalar jadvali' }] as const).map(item => <Link key={item.key} to={item.path} aria-current={view === item.key ? 'page' : undefined} className={buttonClass({ variant: view === item.key ? 'primary' : 'secondary', size: 'sm' })}>{item.label}</Link>)}</nav>
      <SalaryPeriodNotice month={month} historical={month < thisMonth} />

      {view === 'dashboard' && error && <div role="alert" className="rounded-panel border border-rose-200 bg-surface p-5 text-sm text-rose-700">Ma’lumotlarni yuklab bo‘lmadi: {error}<Button variant="secondary" className="ml-3" onClick={() => setRetry(n => n + 1)}>Qayta yuklash</Button></div>}
      {view === 'dashboard' && !error && <>
        <div aria-label="Tanlangan filtrlar bo‘yicha ko‘rsatkichlar" className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard icon={<GroupsOutlinedIcon />} tone="brand" label="O‘qituvchilar" value={filtered.length} hint={loading ? undefined : `${summary.withBonus} nafariga ustama belgilangan`} loading={loading} />
          <MetricCard icon={<PaymentsOutlinedIcon />} tone="brand" label="Jami ustama" value={<span className="text-lg sm:text-xl">{currency(summary.bonus)}</span>} hint="Tanlangan ro‘yxat bo‘yicha" loading={loading} />
          <MetricCard icon={<AccountBalanceWalletOutlinedIcon />} tone="slate" label="Jami hisoblangan oylik" value={<span className="text-lg sm:text-xl">{currency(summary.total)}</span>} hint="Soliq va ushlanmalarsiz" loading={loading} />
          <MetricCard icon={<FactCheckOutlinedIcon />} tone={summary.missing ? 'amber' : 'slate'} label="Ma’lumoti to‘liq emas" value={summary.missing} hint="Lavozim yoki ish hissasi kiritilmagan" loading={loading} />
        </div>
        <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.4fr)]">
          <section aria-label="Ustama qamrovi" className="min-w-0 rounded-panel border border-slate-200 bg-surface shadow-card p-4 sm:p-5">
            <SectionHeader icon={<DonutSmallOutlinedIcon />} title="Ustama qamrovi" action={<span className="text-xs text-slate-500">{monthLabel(month)}</span>} />
            {loading ? <div className="mt-4 flex items-center gap-5" aria-hidden="true"><Skeleton className="size-32 shrink-0 rounded-full" /><div className="flex-1 space-y-4"><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-3/4" /></div></div> : <div className="mt-4 flex min-w-0 items-center gap-4 sm:gap-6">
              <DonutChart size={132} stroke={14} title="Ustama belgilangan o‘qituvchilar" data={[{ name: 'Ustama belgilangan', value: summary.withBonus, color: 'var(--color-action-primary)' }, { name: 'Ustama belgilanmagan', value: filtered.length - summary.withBonus, color: 'var(--color-chart-track)' }]} label={<div><span className="block text-2xl font-semibold text-slate-900 tabular-nums">{filtered.length ? `${coverage}%` : '—'}</span><span className="mt-1 block text-[11px] text-slate-500">o‘qituvchilar</span></div>} />
              <dl className="min-w-0 flex-1 divide-y divide-slate-100 text-xs"><div className="py-3"><dt className="flex items-center gap-2 leading-5 text-slate-500"><span className="size-2 shrink-0 rounded-full bg-action-primary" />Ustama belgilangan</dt><dd className="mt-1 pl-4 text-lg font-semibold text-slate-900 tabular-nums">{summary.withBonus} <span className="text-xs font-normal text-slate-500">nafar</span></dd></div><div className="py-3"><dt className="flex items-center gap-2 leading-5 text-slate-500"><span className="size-2 shrink-0 rounded-full bg-slate-200" />Ustama belgilanmagan</dt><dd className="mt-1 pl-4 text-lg font-semibold text-slate-900 tabular-nums">{filtered.length - summary.withBonus} <span className="text-xs font-normal text-slate-500">nafar</span></dd></div></dl>
            </div>}
          </section>
          <section aria-label="Faoliyat turlari bo‘yicha ustamalar" className="min-w-0 rounded-panel border border-slate-200 bg-surface shadow-card p-4 sm:p-5">
            <SectionHeader icon={<ArticleOutlinedIcon />} title="Faoliyat turlari bo‘yicha ustamalar" description="Avtomatik ustamalar — 5%; mas’uliyat — oyiga 5% yoki 10%." />
            <div className="mt-4 grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {ACTIVITIES.map(({ key, label, icon: Icon, surface, ink, cap }) => (
                <div key={key} className={`flex min-w-0 items-center gap-3 rounded-control border border-slate-200/70 px-3 py-3 ${surface}`}>
                  <span className={`grid size-9 shrink-0 place-items-center rounded-control border border-current/10 bg-surface ${ink}`} aria-hidden="true"><Icon sx={{ fontSize: 20 }} /></span>
                  <div className="min-w-0 flex-1">
                    <p className={`text-sm font-semibold ${ink}`}>{label}</p>
                    {cap === 0 ? <p className="mt-1 text-xs text-slate-500">Hozircha hisoblanmaydi</p> : loading ? <Skeleton className="mt-2 h-4 w-20" /> : <p className="mt-1 text-xs text-slate-600"><strong className="font-semibold text-slate-900 tabular-nums">{filtered.filter(item => item.percentages[key] > 0).length}</strong> nafar o‘qituvchi</p>}
                  </div>
                  <span className="shrink-0 text-sm font-semibold text-accent-ink tabular-nums">{cap ? key === 'responsibility' ? '5% / 10%' : `${cap}%` : <span className="text-xs font-medium text-slate-500">Tez kunda</span>}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </>}

      {saved && <p role="status" className="rounded-control border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{saved}</p>}
      {/* Filtrlar */}
      {view === 'table' && <section aria-label="O‘qituvchilar va ustamalar ro‘yxati" className="min-w-0 overflow-hidden rounded-panel border border-slate-200 bg-surface shadow-card">
        <details className="border-b border-slate-200 px-4 py-3 sm:px-5"><summary className="min-h-9 cursor-pointer content-center text-sm font-semibold text-accent-ink">Saqlangan filtrlar {savedViews.length ? `(${savedViews.length})` : ''}</summary><div className="mt-3 flex flex-wrap items-end gap-2">
          <label className="grid min-w-48 flex-1 gap-1 text-xs font-semibold text-slate-700">
            Ko‘rinish nomi
            <input className={`${fieldStyle} h-10`} value={savedViewName} onChange={(event) => setSavedViewName(event.target.value)} placeholder="Masalan: Mening kafedram" />
          </label>
          <Button variant="secondary" size="sm" onClick={() => void saveCurrentView()} loading={viewBusy} disabled={!savedViewName.trim()}>Saqlash</Button>
          {savedViews.map((viewItem) => (
            <span key={viewItem.id} className="inline-flex items-center gap-1 rounded-full border border-brand-200 bg-brand-50 py-1 pl-3 pr-1">
              <button type="button" className="text-xs font-semibold text-brand-700" onClick={() => applySavedView(viewItem.filters)}>{viewItem.name}</button>
              <button type="button" aria-label={`${viewItem.name} ko‘rinishini o‘chirish`} disabled={viewBusy} className="grid size-9 place-items-center rounded-full text-slate-400 hover:bg-surface hover:text-rose-600" onClick={() => void deleteSavedView(viewItem.id)}>×</button>
            </span>
          ))}
        </div>{viewError && <p role="alert" className="mt-3 text-sm text-rose-700">{viewError}</p>}</details>
        <div role="group" aria-label="Filtrlar" className="border-b border-slate-200 bg-surface-muted/50 p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <label className={`${labelStyle} sm:col-span-2 xl:col-span-1`}>
            Qidirish
            <span className="relative">
              <SearchIcon sx={{ fontSize: 18 }} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden />
              <input type="search" className={`${fieldStyle} pl-9`} placeholder="Ism yoki email" value={query} onChange={e => setQuery(e.target.value)} />
            </span>
          </label>
          <label className={labelStyle}>
            Lavozim
            <select className={fieldStyle} value={position} onChange={e => setPosition(e.target.value)}>
              <option value="">Barcha lavozimlar</option>
              {academicPositions.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
            </select>
          </label>
          <label className={labelStyle}>
            Kafedra
            <select className={fieldStyle} value={department} onChange={e => setDepartment(e.target.value)} disabled={loading && !departments.length}>
              <option value="">Barcha kafedralar</option>
              {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </label>
          <label className={labelStyle}>
            Ustama turi
            <select className={fieldStyle} value={activity} onChange={e => setActivity(e.target.value as Activity)}>
              <option value="">Barcha ustamalar</option>
              {ACTIVITIES.filter(a => a.cap > 0).map(a => <option key={a.key} value={a.key}>{a.label}</option>)}
              <option value="none">Ustama qo‘shilmagan</option>
            </select>
          </label>
          <label className={labelStyle}>
            Hisob holati
            <select className={fieldStyle} value={status} onChange={e => setStatus(e.target.value as Status)}>
              <option value="active">Faol</option>
              <option value="inactive">Nofaol</option>
              <option value="all">Barchasi</option>
            </select>
          </label>
        </div>
        {activeFilters > 0 && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
            <p className="text-sm text-slate-600">{activeFilters} ta filtr qo‘llangan</p>
            <button type="button" onClick={resetFilters} className={buttonClass({ variant: 'ghost', size: 'sm' })}>
              <RestartAltIcon sx={{ fontSize: 18 }} aria-hidden /> Filtrlarni tozalash
            </button>
          </div>
        )}
        </div>

        {/* Ro‘yxat */}
        <div className="flex flex-wrap items-end justify-between gap-2 border-b border-slate-200 px-4 py-4 sm:px-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900">O‘qituvchilar ro‘yxati</h2>
            <p className="mt-1 text-sm text-slate-500" aria-live="polite">
              {loading ? 'Ma’lumotlar yuklanmoqda…' : error ? 'Yuklashda xatolik' : `${filtered.length} ta o‘qituvchi · ${monthLabel(month)}`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3"><span className="text-xs text-slate-500">Foizlar bazaviy maoshga nisbatan hisoblanadi</span><Button variant="secondary" size="sm" className="max-lg:hidden" onClick={() => penaltyHeader.current?.scrollIntoView({ behavior: 'auto', block: 'nearest', inline: 'center' })}>Jarima ustunlariga o‘tish →</Button></div>
        </div>

        {error ? (
          <div role="alert" className="flex flex-wrap items-center gap-3 p-5 text-sm text-red-700">
            <span>Ma’lumotlarni yuklab bo‘lmadi: {error}</span>
            <button type="button" className={buttonClass({ variant: 'secondary' })} onClick={() => setRetry(n => n + 1)}>
              Qayta yuklash
            </button>
          </div>
        ) : loading ? (
          <SkeletonRows />
        ) : !filtered.length ? (
          <EmptyState title="O‘qituvchi topilmadi" description={items.length ? 'Tanlangan filtrlarga mos o‘qituvchi yo‘q.' : month < thisMonth ? `${monthLabel(month)} uchun saqlangan maosh tarixi yo‘q.` : `${monthLabel(month)} uchun ma’lumot yo‘q.`} action={activeFilters > 0 ? <Button variant="secondary" onClick={resetFilters}>Filtrlarni tozalash</Button> : undefined} />
        ) : (
          <>
            {/* Mobil: kartochkalar */}
            <ul className="divide-y divide-slate-100 lg:hidden">
              {filtered.map(item => (
                <li key={item.id} className="min-w-0 space-y-3 p-4 transition-colors hover:bg-surface-muted/60">
                  <div className="flex items-start justify-between gap-3">
                    <InitialAvatar name={item.name} identity={item.id} />
                    <div className="min-w-0 flex-1">
                      <p className="break-words font-semibold text-slate-900">
                        {item.name}
                        {!item.isActive && <Badge tone="warning" className="ml-2">Nofaol</Badge>}
                      </p>
                      <p className="mt-1 break-words text-xs leading-5 text-slate-500">{item.departments.map(d => d.name).join(', ') || 'Kafedra belgilanmagan'}</p>
                      <p className="mt-1 break-words text-xs leading-5 text-slate-600">
                        {item.position?.label || 'Lavozim belgilanmagan'} · Hissa: {item.employmentShare ?? '—'}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-lg font-semibold text-slate-900 tabular-nums">{item.totalPercent}%</p>
                      <p className="text-xs text-slate-500">ustama</p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500">Yillik yuklama: <span className="font-medium text-slate-700">{item.calculation ? `${numberFmt.format(item.calculation.hours)} soat` : '—'}</span></p>
                  <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs">
                    {ACTIVITIES.map(a => (
                      <span key={a.key} className="inline-flex items-center gap-1 text-slate-600">
                        {a.key === 'responsibility' ? <button type="button" disabled={month !== thisMonth} aria-label={`${item.name}: mas’uliyat ustamasini belgilash`} onClick={() => { setSaved(''); setEditing({ item, month }) }} className="inline-flex min-h-11 items-center gap-1 rounded-control px-2 font-semibold text-accent-ink hover:bg-accent-soft disabled:opacity-60">Mas’uliyat: <Percent value={item.percentages[a.key]} />{month === thisMonth && <EditOutlinedIcon sx={{ fontSize: 15 }} />}</button> : <>{a.label}: {a.cap ? <Percent value={item.percentages[a.key]} /> : <span className="text-xs text-slate-500">Tez kunda</span>}</>}
                      </span>
                    ))}
                  </div>
                  {item.calculation ? (
                    <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-3 text-xs sm:grid-cols-3">
                      <div><p className="text-slate-500">Asosiy</p><p className="mt-1 break-words font-semibold text-slate-900 tabular-nums">{currency(item.calculation.base)}</p></div>
                      <div><p className="text-slate-500">Ustama</p><p className="mt-1 break-words font-semibold text-emerald-700 tabular-nums">{currency(item.calculation.bonus)}</p></div>
                      <div><p className="text-slate-500">Jami</p><p className="mt-1 break-words font-semibold text-slate-900 tabular-nums">{currency(item.calculation.total)}</p></div>
                    </div>
                  ) : (
                    <p className="border-l-2 border-amber-500 pl-3 text-xs leading-5 text-amber-800">Oylikni hisoblash uchun lavozim va ish hissasini kiriting.</p>
                  )}
                  <details className="rounded-control border border-rose-100"><summary className="cursor-pointer px-3 py-3 text-sm font-semibold text-rose-800">Jarima bandlari</summary><div className="divide-y divide-rose-100">{penaltyColumns.map(column => { const count = penaltyCount(item.penalties, column.key); const percent = penaltyPercent(item.penalties, column.key); return <button type="button" key={column.key} onClick={() => setPenaltyTeacher({ item, month, reason: column.key })} className="flex min-h-11 w-full items-center justify-between gap-3 px-3 py-3 text-left text-xs focus-visible:outline-2 focus-visible:outline-focus-ring"><span className="text-slate-600">{column.title}</span><span className={count ? 'shrink-0 font-semibold text-rose-700' : 'text-slate-400'}>{count ? `−${percent}% · ${count} ta` : '—'}</span></button> })}</div></details>
                  <div className="text-sm text-rose-700">Jarima: −{item.calculation?.penalty?.percent ?? penaltyPercent(item.penalties)}%{item.calculation?.penalty ? ` · −${currency(item.calculation.penalty.amount)}` : ''}</div>
                  <Button size="sm" variant="dangerSoft" aria-label={`${item.name}: jarimalar`} onClick={() => setPenaltyTeacher({ item, month })}>Jarimalar</Button>
                </li>
              ))}
            </ul>

            <div className="hidden items-center justify-between gap-3 border-b border-slate-200 bg-surface-muted px-4 py-2 text-xs text-slate-600 lg:flex"><span>Chapda o‘qituvchilar va tepada sarlavhalar qotirilgan. Qolgan ustunlarni yon tomonga suring.</span><div className="flex shrink-0 gap-2"><Button size="sm" variant="secondary" onClick={() => sheetContainer.current?.querySelector('[role="region"]')?.scrollTo({ left: 0, behavior: 'smooth' })}>← O‘qituvchilar</Button><Button size="sm" variant="secondary" onClick={() => { const region = sheetContainer.current?.querySelector('[role="region"]'); region?.scrollTo({ left: region.scrollWidth, behavior: 'smooth' }) }}>Yakuniy hisob →</Button></div></div>
            {/* Kompyuter: jadval */}
            <div ref={sheetContainer} className="bonus-sheet hidden min-w-0 lg:block">
              <Table caption={`O‘qituvchilar maoshi va ustamalari, ${monthLabel(month)}`} minWidth="min-w-[3400px]">
                <colgroup><col style={{ width: 48 }} /><col style={{ width: 280 }} />{Array.from({ length: 6 + ACTIVITIES.length + penaltyColumns.length }, (_, i) => <col key={i} />)}</colgroup>
                <thead className="sticky top-0 z-10 bg-surface-muted text-xs text-table-heading">
                  <tr><Th rowSpan={2} className="sheet-number text-center">№</Th><Th rowSpan={2} className="sheet-teacher" aria-sort={ariaSort('name')}><SortButton sort={sort} toggleSort={toggleSort} k="name">O‘qituvchi / kafedra</SortButton></Th><Th scope="colgroup" colSpan={2}>O‘qituvchi ma’lumotlari</Th><Th scope="colgroup" colSpan={ACTIVITIES.length} className="!bg-emerald-50 !text-emerald-800">Ustama bandlari · +</Th><Th scope="colgroup" colSpan={penaltyColumns.length + 1} className="!bg-rose-50 !text-rose-800"><span ref={penaltyHeader}>Jarima bandlari · 1–50%</span></Th><Th scope="colgroup" colSpan={3}>Yakuniy hisob va amallar</Th></tr>
                  <tr>
                    <Th className="py-1">Lavozim / hissa</Th>
                    <Th className="py-1 text-right">Yuklama</Th>
                    {ACTIVITIES.map(({ key, label, icon: Icon, ink }) => <Th key={key} className="py-1 text-center"><span className="inline-flex items-center gap-1.5"><Icon sx={{ fontSize: 16 }} className={ink} />{label}</span></Th>)}
                    {penaltyColumns.map(column => <Th key={column.key} className="!whitespace-normal border-l border-rose-100 !bg-rose-50/70 !text-rose-900"><span className="block w-36 py-2 leading-5">{column.title}</span></Th>)}
                    <Th className="py-1 text-right !bg-rose-50 !text-rose-900">Jami jarima</Th>
                    <Th className="py-1 text-right" aria-sort={ariaSort('totalPercent')}><SortButton sort={sort} toggleSort={toggleSort} k="totalPercent">Jami ustama</SortButton></Th>
                    <Th className="py-1 text-right" aria-sort={ariaSort('total')}><SortButton sort={sort} toggleSort={toggleSort} k="total">Hisoblangan oylik</SortButton></Th>
                    <Th className="text-right">Amallar</Th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((item, index) => (
                    <Tr key={item.id}>
                      <Td className="sheet-number text-center text-xs text-slate-500 tabular-nums">{index + 1}</Td>
                      <th scope="row" className="sheet-teacher border-b border-r border-slate-100 px-4 py-4 font-medium">
                        <div className="flex items-center gap-3"><InitialAvatar name={item.name} identity={item.id} /><div className="min-w-0"><span className="block break-words font-semibold text-slate-900">
                          {item.name}
                          {!item.isActive && <Badge tone="warning" className="ml-2">Nofaol</Badge>}
                        </span>
                        <span className="mt-1 block max-w-full truncate text-xs font-normal text-slate-500" title={item.departments.map(d => d.name).join(', ')}>
                          {item.departments.map(d => d.name).join(', ') || 'Kafedra belgilanmagan'}
                        </span></div></div>
                      </th>
                      <Td>
                        {item.position?.label || <span className="text-amber-700">Belgilanmagan</span>}
                        <div className="mt-1.5"><Badge tone="neutral">Hissa: {item.employmentShare ?? 'belgilanmagan'}</Badge></div>
                      </Td>
                      <Td className="text-right tabular-nums">{item.calculation ? `${numberFmt.format(item.calculation.hours)} soat` : '—'}</Td>
                      {ACTIVITIES.map(a => <Td key={a.key} className="text-center tabular-nums">{a.key === 'responsibility' ? <button type="button" disabled={month !== thisMonth} aria-label={`${item.name}: mas’uliyat ustamasini belgilash`} onClick={() => { setSaved(''); setEditing({ item, month }) }} className="inline-flex min-h-11 min-w-20 items-center justify-center gap-1 rounded-control px-2 text-accent-ink hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-focus-ring disabled:opacity-60"><Percent value={item.percentages[a.key]} />{month === thisMonth && <EditOutlinedIcon sx={{ fontSize: 15 }} />}</button> : a.cap ? <Percent value={item.percentages[a.key]} /> : <span className="text-xs text-slate-500">Tez kunda</span>}</Td>)}
                      {penaltyColumns.map(column => { const count = penaltyCount(item.penalties, column.key); const percent = penaltyPercent(item.penalties, column.key); return <Td key={column.key} className="bg-rose-50/20 text-center"><button type="button" aria-label={`${item.name}: ${column.title}, ${count} ta jarima`} onClick={() => setPenaltyTeacher({ item, month, reason: column.key })} className={`min-h-11 min-w-16 rounded-control px-3 text-sm font-semibold tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring ${count ? 'bg-rose-100 text-rose-800 hover:bg-rose-200' : 'text-slate-400 hover:bg-rose-50 hover:text-rose-700'}`}>{count ? `−${percent}%` : '—'}<span className="mt-0.5 block text-[11px] font-normal">{count ? `${count} ta` : month === thisMonth ? 'Kiritish' : 'Ko‘rish'}</span></button></Td> })}
                      <Td className="text-right tabular-nums text-rose-700">−{item.calculation?.penalty?.percent ?? penaltyPercent(item.penalties)}%<span className="mt-1 block text-xs">{item.calculation?.penalty ? `−${currency(item.calculation.penalty.amount)}` : '—'}</span></Td>
                      <Td className="text-right tabular-nums">
                        <span className={`inline-flex min-w-12 justify-center rounded-full px-2.5 py-1 text-sm font-semibold ${item.totalPercent ? 'bg-brand-50 text-brand-800' : 'bg-surface-muted text-slate-500'}`}>{item.totalPercent}%</span>
                        <span className="mt-1 block text-xs text-slate-500">{item.calculation ? currency(item.calculation.bonus) : '—'}</span>
                      </Td>
                      <Td className="text-right tabular-nums">
                        {item.calculation ? <><span className="mt-1 break-words font-semibold text-slate-900 tabular-nums">{currency(item.calculation.total)}</span><span className="mt-1 block text-xs text-slate-500">Asosiy: {currency(item.calculation.base)}</span></> : <span className="text-xs text-amber-700">Lavozim yoki ish hissasi kiritilmagan</span>}
                      </Td>
                      <Td className="text-right"><Button size="sm" variant="dangerSoft" aria-label={`${item.name}: jarimalar`} onClick={() => setPenaltyTeacher({ item, month })}>Jarimalar</Button></Td>
                    </Tr>
                  ))}
                </tbody>
                <tfoot className="sticky bottom-0 border-t border-slate-200 bg-surface-muted text-sm font-semibold"><tr><td className="sheet-number p-3" /><td className="sheet-teacher p-3">Jami: {filtered.length} ta o‘qituvchi</td><td colSpan={3 + ACTIVITIES.length + penaltyColumns.length} /><td className="p-3 text-right tabular-nums text-brand-700">{currency(summary.bonus)}</td><td className="p-3 text-right tabular-nums">{currency(summary.total)}</td><td /></tr></tfoot>
              </Table>
            </div>
          </>
        )}
      </section>}

      {penaltyTeacher && <TeacherPenalties key={`${penaltyTeacher.item.id}:${penaltyTeacher.month}:${penaltyTeacher.reason || ''}`} teacherId={penaltyTeacher.item.id} teacherName={penaltyTeacher.item.name} month={penaltyTeacher.month} editable={penaltyTeacher.month === thisMonth} initialReason={penaltyTeacher.reason} base={penaltyTeacher.item.calculation?.base} onClose={() => setPenaltyTeacher(null)} onChanged={() => setRetry(v => v + 1)} />}
      {editing && <ResponsibilityEditor key={`${editing.item.id}:${editing.month}`} item={editing.item} month={editing.month} onClose={() => setEditing(null)} onSaved={() => { setSaved(`${editing.item.name}: ${monthLabel(editing.month)} uchun mas’uliyat ustamasi saqlandi.`); setEditing(null); setRetry(v => v + 1) }} />}
      {/* Hisoblash qoidalari */}
      <details className="group border-t border-slate-200 py-1 text-sm text-slate-600">
        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 py-3 text-sm font-medium text-accent-ink focus-visible:rounded-control focus-visible:outline-2 focus-visible:outline-focus-ring">
          <InfoOutlinedIcon sx={{ fontSize: 18 }} className="text-brand-700" aria-hidden />
          Ustamalar qanday hisoblanadi?
          <span className="ml-auto text-xs text-slate-500 group-open:hidden">Ko‘rsatish</span>
          <span className="ml-auto hidden text-xs text-slate-500 group-open:inline">Yashirish</span>
        </summary>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 leading-6">
          <li>Maqola ustamasi maqola tasdiqlangan oy va keyingi oy uchun hisoblanadi.</li>
          <li>Dars ustamasi bayonnoma tasdiqlangan oyga, ijtimoiy tarmoq ustamasi havola tasdiqlangan oyga tegishli.</li>
          <li>LMS — tez kunda. Hozircha foiz va summa hisoblanmaydi.</li><li>Ustoz-shogird: hisobot tasdiqlangan oyga avtomatik 5%, mashg‘ulotlar sonidan qat’i nazar.</li><li>Mas’uliyat: ilmiy bo‘lim tanlangan oyga 5% yoki 10% belgilaydi. 0% ustamani bekor qiladi; boshqa oylarga ta’sir qilmaydi.</li>
          <li>Joriy oyda amaldagi lavozim va ish hissasi, tarixiy oyda esa saqlangan hisob ko‘rsatiladi.</li>
          <li>Soliq va boshqa ushlanmalar hisobga kiritilmagan.</li>
          <li>Tasdiqlash sanasi saqlanmagan eski darslar hisobga kirmaydi.</li>
        </ul>
      </details>
    </div>
  )
}

function ResponsibilityEditor({ item, month, onClose, onSaved }: { item: Item; month: string; onClose: () => void; onSaved: () => void }) {
  const [value, setValue] = useState(item.percentages.responsibility ?? 0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function save(event: React.FormEvent) {
    event.preventDefault()
    if (busy || ![0, 5, 10].includes(value)) return
    setBusy(true); setError('')
    try {
      await api(`/research/teacher-salaries/${encodeURIComponent(item.id)}/responsibility`, { method: 'PUT', body: JSON.stringify({ month, percent: value }) })
      onSaved()
    } catch (e) { setError(e instanceof Error ? e.message : 'Ustamani saqlab bo‘lmadi. Qayta urinib ko‘ring.') }
    finally { setBusy(false) }
  }
  return <Modal open title="Mas’uliyat ustamasi" description={`${item.name} · ${monthLabel(month)}`} size="sm" placement="center" onClose={() => { if (!busy) onClose() }}>
    <form onSubmit={event => void save(event)} className="space-y-4 p-4 sm:p-6">
      <p className="text-sm leading-6 text-slate-500">Faqat shu oy uchun amal qiladi. Boshqa ustamalar avtomatik hisoblanadi.</p>
      <label className={labelStyle}>Mas’uliyat foizi<select className={fieldStyle} value={value} disabled={busy} onChange={e => setValue(Number(e.target.value))}><option value={0}>0% — ustama yo‘q</option><option value={5}>5%</option><option value={10}>10%</option></select></label>
      {item.calculation && <p className="rounded-control bg-surface-muted px-3 py-3 text-sm text-slate-600">Mas’uliyat ustamasi: <strong className="font-semibold text-slate-900">{currency(Math.round(item.calculation.base * value) / 100)}</strong></p>}
      {!item.calculation && <p className="text-sm text-amber-700">Foiz saqlanadi. Summani hisoblash uchun lavozim va ish hissasi kerak.</p>}
      {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
      <div className="flex justify-end gap-2 border-t border-slate-200 pt-4"><Button variant="secondary" disabled={busy} onClick={onClose}>Bekor qilish</Button><Button type="submit" loading={busy}>Saqlash</Button></div>
    </form>
  </Modal>
}
