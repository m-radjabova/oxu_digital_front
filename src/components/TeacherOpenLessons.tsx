import PageSizeSelect from './ui/PageSizeSelect'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import SchoolOutlined from '@mui/icons-material/SchoolOutlined'
import PlaceOutlined from '@mui/icons-material/PlaceOutlined'
import GroupsOutlined from '@mui/icons-material/GroupsOutlined'
import DescriptionOutlined from '@mui/icons-material/DescriptionOutlined'
import CheckRounded from '@mui/icons-material/CheckRounded'
import CloseRounded from '@mui/icons-material/CloseRounded'
import ScheduleOutlined from '@mui/icons-material/ScheduleOutlined'
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined'
import DownloadOutlined from '@mui/icons-material/DownloadOutlined'
import EditOutlined from '@mui/icons-material/EditOutlined'
import SearchRounded from '@mui/icons-material/SearchRounded'
import CalendarMonthOutlined from '@mui/icons-material/CalendarMonthOutlined'
import AddRounded from '@mui/icons-material/AddRounded'
import { Skeleton } from './ui/Skeleton'
import { PERIODS } from '../utils/periods'
import type { Item } from '../pages/OpenLessonsPage'

const types = { open: 'Ochiq dars', offsite: 'Sayyor dars', binary: 'Binar dars' }
const states: Record<string, string> = { pending: 'Tekshirilmoqda', permitted: 'Darsga ruxsat berilgan', report_review: 'Bayonnoma tekshirilmoqda', approved: 'To‘liq tasdiqlangan', rejected: 'Rad etilgan' }
function Progress({ item }: { item: Item }) {
  if (item.status === 'rejected') {
    return (
      <ol className="tol-progress" aria-label="Rad etilgan">
        <li className="rejected">
          <span className="tol-node" aria-hidden="true"><CloseRounded /></span>
          <strong>Rad etilgan</strong>
        </li>
      </ol>
    )
  }
  const permission = item.status !== 'pending'
  const report = item.status === 'report_review' || item.status === 'approved'
  const stages = [
    { title: 'Ruxsat', done: permission, active: item.status === 'pending', text: permission ? 'Berilgan' : states[item.status] },
    { title: 'Bayonnoma', done: item.status === 'approved', active: item.status === 'report_review', text: report ? (item.status === 'approved' ? 'Tasdiqlangan' : 'Tekshirilmoqda') : permission ? 'Kutilmoqda' : '—' },
    { title: 'Yakuniy tasdiq', done: item.status === 'approved', active: false, text: item.status === 'approved' ? 'Tasdiqlangan' : 'Kutilmoqda' },
  ]
  return <ol className="tol-progress m-0 w-full min-w-0 @max-[1150px]/teacher-lessons:col-span-full @max-[1150px]/teacher-lessons:border-0 @max-[1150px]/teacher-lessons:p-0 @max-[380px]/teacher-lessons:gap-1.5" aria-label={states[item.status]}>{stages.map((stage, i) => <li key={stage.title} className={`min-w-0 pr-2 leading-[1.6] @max-[380px]/teacher-lessons:pr-0 ${stage.done ? 'done' : ''} ${stage.active ? 'active' : ''}`}><span className="tol-node">{stage.done ? <CheckRounded /> : null}</span><strong className="text-[11px] @max-[620px]/teacher-lessons:text-[10px]">{i + 1}. {stage.title}</strong><small className="@max-[380px]/teacher-lessons:text-[9px]">{stage.text}</small></li>)}</ol>
}
function Illustration() { return <svg viewBox="0 0 230 190" fill="none" aria-hidden="true"><ellipse cx="115" cy="173" rx="90" ry="10" fill="currentColor" opacity=".09"/><path d="M37 137c-20-40-25-65-5-84 20 27 24 52 5 84Z" fill="#75c8b3"/><path d="M42 137c-3-34 8-61 28-67 1 32-6 51-28 67Z" fill="#a0dfd0"/><rect x="51" y="136" width="135" height="28" rx="9" fill="#9d8ddb"/><path d="M68 141h117v16H68" fill="#f0edff"/><rect x="40" y="108" width="140" height="28" rx="9" fill="#70b3d9"/><path d="M57 113h122v16H57" fill="#ecf7ff"/><path d="m65 63 59 20 59-20v43c-30 19-85 19-118 0V63Z" fill="#315582"/><path d="m26 56 99-32 99 32-99 34L26 56Z" fill="#5686bd"/><path d="m125 57 62 9v55" stroke="#f0bf54" strokeWidth="5" strokeLinecap="round"/><path d="m187 117-7 22h14l-7-22Z" fill="#f0bf54"/><path d="m50 54 75-23 70 23" stroke="white" strokeOpacity=".25" strokeWidth="3"/><circle cx="194" cy="30" r="5" fill="#b3a2ef"/><path d="M30 27v12m-6-6h12M207 146v12m-6-6h12" stroke="#8cb9d5" strokeWidth="3" strokeLinecap="round"/></svg> }
export default function TeacherOpenLessons({ items, loading, loadError, now, onView, onWrite, onDownload }: { items: Item[]; loading: boolean; loadError: string; now: number; onView: (item: Item) => void; onWrite: (item: Item) => void; onDownload: (id: string) => void }) {
  const [kind, setKind] = useState(''); const [status, setStatus] = useState(''); const [department, setDepartment] = useState(''); const [search, setSearch] = useState(''); const [page, setPage] = useState(1); const [size, setSize] = useState(8)
  const filtered = items.filter(item => (!kind || item.kind === kind) && (!status || item.status === status) && (!department || item.department === department) && `${item.subject} ${item.topic}`.toLowerCase().includes(search.toLowerCase()))
  const latest = filtered[0]
  const previous = filtered.slice(1)
  const pages = Math.max(1, Math.ceil(previous.length / size)); const currentPage = Math.min(page, pages)
  const visible = previous.slice((currentPage - 1) * size, currentPage * size)
  function actions(item: Item) {
    const actionBtn =
      'inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-[10px] border border-brand-100 bg-surface p-0 text-brand-700 transition hover:border-brand-300 hover:bg-brand-50 focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-brand-400 @max-[620px]/teacher-lessons:size-10 [&>svg]:size-5'
    return (
      <div className="tol-actions flex shrink-0 flex-nowrap items-center gap-2 @max-[1150px]/teacher-lessons:col-start-2 @max-[1150px]/teacher-lessons:row-start-1 @max-[1150px]/teacher-lessons:self-start">
        <button className={actionBtn} aria-label={`${item.subject} tafsiloti`} title="Tafsilotlar" onClick={() => onView(item)}><VisibilityOutlined /></button>
        {item.report && item.status !== 'permitted' ? (
          <button className={actionBtn} title="Bayonnoma PDF" aria-label="Bayonnomani yuklab olish" onClick={() => onDownload(item.id)}><DownloadOutlined /></button>
        ) : item.status === 'permitted' && new Date(item.startsAt).getTime() <= now ? (
          <button className={`tol-write ${actionBtn}`} title="Bayonnoma yozish" aria-label="Bayonnoma yozish" onClick={() => onWrite(item)}><EditOutlined /></button>
        ) : null}
      </div>
    )
  }
  const stats = [{ title: 'Jami e’lonlar', value: items.length, Icon: DescriptionOutlined, tone: 'blue' }, { title: 'Tasdiqlangan', value: items.filter(x => x.status === 'approved').length, Icon: CheckRounded, tone: 'green' }, { title: 'Jarayonda', value: items.filter(x => !['approved', 'rejected'].includes(x.status)).length, Icon: ScheduleOutlined, tone: 'amber' }, { title: 'Rad etilgan', value: items.filter(x => x.status === 'rejected').length, Icon: CloseRounded, tone: 'rose' }]
  return <div className="tol @container/teacher-lessons w-full min-w-0 max-w-full">
    <section className="tol-overview min-w-0 max-w-full @max-[1150px]/teacher-lessons:grid-cols-1"><div className="tol-intro @max-[620px]/teacher-lessons:gap-3 @max-[620px]/teacher-lessons:rounded-[18px] @max-[620px]/teacher-lessons:p-4 @max-[380px]/teacher-lessons:[&>svg]:hidden"><Illustration /><div className="min-w-0"><span>OCHIQ • SAYYOR • BINAR</span><h2 className="@max-[620px]/teacher-lessons:text-base @max-[620px]/teacher-lessons:leading-[1.5]">Darsingizni birga kuzatamiz</h2><p>E’lon yuboring, tasdiqlash jarayonini kuzating va dars natijalarini ulashing.</p><Link to="/teacher/schedule?next=1"><AddRounded /> Yangi dars e’loni</Link></div></div><div className="tol-stats @max-[620px]/teacher-lessons:grid-cols-2 @max-[620px]/teacher-lessons:gap-2.5">{stats.map(({ title, value, Icon, tone }) => <div className={`tol-stat ${tone} @max-[620px]/teacher-lessons:min-w-0 @max-[620px]/teacher-lessons:rounded-2xl @max-[620px]/teacher-lessons:p-[15px]`} key={title}><span><Icon /></span><p className="@max-[620px]/teacher-lessons:mt-2.5">{title}</p>{loading ? <Skeleton className="mt-2 h-9 w-12" /> : <strong>{value}</strong>}</div>)}</div></section>
    <nav className="tol-tabs @max-[850px]/teacher-lessons:grid @max-[850px]/teacher-lessons:w-full @max-[850px]/teacher-lessons:max-w-full @max-[850px]/teacher-lessons:grid-cols-4 @max-[620px]/teacher-lessons:grid-cols-2 @max-[620px]/teacher-lessons:gap-[5px]" aria-label="Dars turlari">{[['', 'Barcha darslar'], ...Object.entries(types)].map(([value, label]) => <button className="@max-[850px]/teacher-lessons:min-w-0 @max-[850px]/teacher-lessons:justify-center @max-[850px]/teacher-lessons:gap-[5px] @max-[850px]/teacher-lessons:px-2 @max-[850px]/teacher-lessons:py-2.5 @max-[850px]/teacher-lessons:text-[11px] @max-[850px]/teacher-lessons:whitespace-nowrap @max-[620px]/teacher-lessons:justify-start @max-[620px]/teacher-lessons:px-3 @max-[620px]/teacher-lessons:text-xs @max-[620px]/teacher-lessons:[&>span]:ml-auto" key={value} aria-pressed={kind === value} onClick={() => { setKind(value); setPage(1) }}>{value === 'offsite' ? <PlaceOutlined /> : value === 'binary' ? <GroupsOutlined /> : <SchoolOutlined />}{label}<span>{items.filter(x => !value || x.kind === value).length}</span></button>)}</nav>
    <section className="tol-toolbar grid min-w-0 grid-cols-[minmax(200px,1fr)_minmax(150px,230px)_minmax(150px,230px)] gap-3 @max-[850px]/teacher-lessons:grid-cols-2 @max-[380px]/teacher-lessons:gap-2.5 @max-[380px]/teacher-lessons:p-2.5"><label className="tol-search min-w-0 @max-[850px]/teacher-lessons:col-span-full"><SearchRounded /><input className="h-[42px] w-full min-w-0 max-w-full" aria-label="Fan yoki mavzu bo‘yicha qidirish" placeholder="Fan nomi yoki dars mavzusini qidiring…" value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} /></label><label className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] @max-[850px]/teacher-lessons:grid-cols-1 @max-[850px]/teacher-lessons:items-start @max-[850px]/teacher-lessons:gap-1.5">Holat<select className="h-[42px] w-full min-w-0 max-w-full pr-7" value={status} onChange={e => { setStatus(e.target.value); setPage(1) }}><option value="">Barchasi</option>{Object.entries(states).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label><label className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] @max-[850px]/teacher-lessons:grid-cols-1 @max-[850px]/teacher-lessons:items-start @max-[850px]/teacher-lessons:gap-1.5">Kafedra<select className="h-[42px] w-full min-w-0 max-w-full pr-7" value={department} onChange={e => { setDepartment(e.target.value); setPage(1) }}><option value="">Barchasi</option>{[...new Set(items.map(x => x.department).filter(Boolean))].map(x => <option key={x}>{x}</option>)}</select></label></section>
    <section className="tol-latest mb-6 min-w-0 max-w-full sm:mb-6 max-sm:mb-5" aria-busy={loading} aria-label="So‘nggi e’lon">
      <div className="mb-3 flex items-center justify-between gap-3 px-0.5 max-sm:items-start @max-[620px]/teacher-lessons:flex-wrap @max-[620px]/teacher-lessons:items-start @max-[620px]/teacher-lessons:gap-1"><h3 className="text-sm font-bold text-slate-900">So‘nggi e’lon</h3><span className="text-[11px] text-slate-500 max-sm:text-right max-sm:text-[10px] @max-[620px]/teacher-lessons:text-left">Eng yangi yuborilgan e’lon</span></div>
      {loading ? <div className="tol-row grid min-w-0 grid-cols-[minmax(210px,1.1fr)_minmax(330px,1.4fr)_minmax(260px,1fr)_auto] items-center gap-5 @max-[1150px]/teacher-lessons:grid-cols-[minmax(0,1fr)_auto] @max-[1150px]/teacher-lessons:gap-[18px]" role="status" aria-label="So‘nggi e’lon yuklanmoqda"><Skeleton className="size-12 shrink-0" /><div className="flex-1 space-y-3"><Skeleton className="h-4 w-1/2" /><Skeleton className="h-3 w-2/3" /></div><Skeleton className="h-16 w-64 max-w-full" /></div> : latest && [latest].map(item => <article className="tol-row grid min-w-0 grid-cols-[minmax(210px,1.1fr)_minmax(330px,1.4fr)_minmax(260px,1fr)_auto] items-center gap-5 @max-[1150px]/teacher-lessons:grid-cols-[minmax(0,1fr)_auto] @max-[1150px]/teacher-lessons:gap-[18px] @max-[620px]/teacher-lessons:rounded-[18px] @max-[620px]/teacher-lessons:p-4" key={item.id}><div className="tol-subject min-w-0 max-w-full break-words @max-[1150px]/teacher-lessons:col-start-1 @max-[1150px]/teacher-lessons:row-start-1 @max-[620px]/teacher-lessons:gap-2.5"><span className={`tol-subject-icon ol-kind-${item.kind} @max-[620px]/teacher-lessons:size-[38px] @max-[620px]/teacher-lessons:rounded-xl @max-[380px]/teacher-lessons:hidden`}><SchoolOutlined /></span><div className="min-w-0"><h3 className="@max-[620px]/teacher-lessons:text-[13px] @max-[620px]/teacher-lessons:leading-[1.5]">{item.subject}</h3><p className="@max-[620px]/teacher-lessons:text-xs @max-[620px]/teacher-lessons:leading-[1.7]">{item.topic}</p><span className={`ol-badge ol-kind-${item.kind}`}>{types[item.kind]}</span></div></div><div className="tol-meta grid w-full min-w-0 grid-cols-[max-content_minmax(90px,.7fr)_minmax(130px,1fr)] gap-4 @max-[1150px]/teacher-lessons:col-span-full @max-[1150px]/teacher-lessons:grid-cols-[max-content_minmax(110px,.7fr)_minmax(150px,1fr)] @max-[1150px]/teacher-lessons:border-y @max-[1150px]/teacher-lessons:border-slate-100 @max-[1150px]/teacher-lessons:py-3.5 @max-[620px]/teacher-lessons:grid-cols-2 @max-[620px]/teacher-lessons:gap-3.5 @max-[380px]/teacher-lessons:grid-cols-1 [&>span]:min-w-0 [&>span]:items-start [&>span:first-child]:whitespace-nowrap [&>span:last-child]:break-words [&>span>svg]:mt-0.5 [&_small]:whitespace-nowrap"><span className="@max-[620px]/teacher-lessons:col-span-1"><CalendarMonthOutlined /><span>{item.date}<small>{PERIODS[item.period - 1]?.start} · {item.period}-para</small></span></span><span><GroupsOutlined />{item.groups.join(', ')}</span><span className="@max-[620px]/teacher-lessons:col-span-full"><PlaceOutlined />{item.location}</span></div><Progress item={item} />{actions(item)}{item.decisionNote && <p className="tol-note col-span-full m-0 min-w-0">Ilmiy bo‘lim izohi: {item.decisionNote}</p>}</article>)}
    </section>
    {(loading || previous.length > 0) && <section className="min-w-0 max-w-full pt-0.5" aria-busy={loading}>
      <div className="mb-3 flex items-center justify-between gap-3 px-0.5 max-sm:items-start @max-[620px]/teacher-lessons:flex-wrap @max-[620px]/teacher-lessons:items-start @max-[620px]/teacher-lessons:gap-1"><h3 className="text-sm font-bold text-slate-900">Avvalgi e’lonlar</h3>{!loading && <span className="text-[11px] text-slate-500 max-sm:text-right max-sm:text-[10px] @max-[620px]/teacher-lessons:text-left">{previous.length} ta e’lon</span>}</div>
      <p className="-mt-[3px] mx-[3px] mb-2.5 hidden text-[11px] text-slate-500 @max-[1150px]/teacher-lessons:block">Barcha ustunlarni ko‘rish uchun jadvalni yon tomonga suring.</p>
      <div className="tol-history-scroll min-w-0 max-w-full overflow-x-auto overscroll-x-contain rounded-[18px] border border-slate-200 bg-surface shadow-[0_6px_18px_-16px_var(--color-brand-400)]" role="region" aria-label="Avvalgi e’lonlar jadvali" tabIndex={0}>
        <table className="tol-history-table w-full min-w-[1040px] border-collapse text-left text-xs [&_td]:border-b [&_td]:border-slate-100 [&_td]:p-4 [&_td]:align-middle [&_th]:border-b [&_th]:border-slate-100 [&_th]:p-4 [&_th]:align-middle [&_tbody_tr:last-child>*]:border-b-0 [&_tbody_tr:hover]:bg-brand-50 max-sm:[&_td]:p-3 max-sm:[&_th]:p-3 [&_small]:mt-[5px] [&_small]:block [&_small]:whitespace-nowrap [&_small]:text-[11px] [&_small]:text-slate-500 [&_th:last-child]:w-28 [&_th:last-child]:min-w-28 [&_th:last-child]:whitespace-nowrap [&_td:last-child]:w-28 [&_td:last-child]:min-w-28 [&_td:last-child]:whitespace-nowrap">
          <caption className="sr-only">Avvalgi dars e’lonlari</caption>
          <thead className="bg-surface-muted text-slate-500"><tr>{['Fan / mavzu', 'Dars turi', 'Sana / para', 'Guruh', 'Manzil', 'Holat', 'Amallar'].map(label => <th scope="col" className="whitespace-nowrap py-3.5 text-[11px] font-semibold" key={label}>{label}</th>)}</tr></thead>
          <tbody>{loading ? Array.from({ length: 5 }, (_, row) => <tr key={row} aria-hidden="true">{Array.from({ length: 7 }, (_, col) => <td key={col}><Skeleton className={col === 0 ? 'h-4 w-40' : 'h-4 w-20'} />{col === 0 && <Skeleton className="mt-2 h-3 w-28" />}</td>)}</tr>) : visible.map(item => <tr key={item.id}>
            <th scope="row" className="min-w-[220px] bg-transparent font-medium"><button className="cursor-pointer text-left font-bold leading-[1.5] text-slate-900 hover:text-brand-600 focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-brand-400" onClick={() => onView(item)}>{item.subject}</button><p className="mt-1 line-clamp-2 max-w-[270px] text-[11px] leading-[1.7] text-slate-500" title={item.topic}>{item.topic}</p></th>
            <td><span className={`ol-badge ol-kind-${item.kind} whitespace-nowrap !text-[10px]`}>{types[item.kind]}</span></td>
            <td className="whitespace-nowrap"><span className="whitespace-nowrap font-medium">{item.date}</span><small>{PERIODS[item.period - 1]?.start} · {item.period}-para</small></td>
            <td className="min-w-[100px] whitespace-nowrap">{item.groups.join(', ')}</td>
            <td><span className="block min-w-[100px] max-w-[180px] leading-[1.7] [overflow-wrap:anywhere]" title={item.location}>{item.location}</span></td>
            <td><span className={`ol-badge ol-status-${item.status} whitespace-nowrap !text-[10px]`}>{item.status === 'rejected' ? <CloseRounded /> : item.status === 'approved' || item.status === 'permitted' ? <CheckRounded /> : <ScheduleOutlined />}{states[item.status]}</span>{item.decisionNote && <p className="mt-1.5 max-w-[200px] text-[11px] leading-[1.6] text-slate-500" title={item.decisionNote}>Izoh: {item.decisionNote}</p>}</td>
            <td>{actions(item)}</td>
          </tr>)}</tbody>
        </table>
      </div>
      {loading && <span role="status" className="sr-only">Avvalgi e’lonlar yuklanmoqda</span>}
    </section>}
    {!loading && !loadError && !filtered.length && <div className="ol-empty"><DescriptionOutlined /><h3>E’lonlar topilmadi</h3><p>Filtrlarni o‘zgartiring yoki jadvaldan yangi dars e’lonini yarating.</p></div>}
    {!loading && previous.length > 0 && <footer className="tol-footer min-w-0 flex-wrap @max-[620px]/teacher-lessons:gap-3.5 @max-[620px]/teacher-lessons:text-[11px]"><span className="@max-[620px]/teacher-lessons:basis-full">Avvalgi e’lonlar: {previous.length} ta · {(currentPage - 1) * size + 1}–{Math.min(currentPage * size, previous.length)}</span><div><button aria-label="Oldingi sahifa" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}>‹</button><strong>{currentPage} / {pages}</strong><button aria-label="Keyingi sahifa" disabled={currentPage >= pages} onClick={() => setPage(currentPage + 1)}>›</button></div><label className="flex items-center gap-2 whitespace-nowrap">Har sahifada: <PageSizeSelect value={size} onChange={e => { setSize(Number(e.target.value)); setPage(1) }}>{[8, 16, 24].map(n => <option key={n}>{n}</option>)}</PageSizeSelect></label></footer>}
  </div>
}
