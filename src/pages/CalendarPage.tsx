import useAuth from '../hooks/useAuth'
import { PERIODS } from '../utils/periods'
import { calendarStyles } from './calendarStyles'
import { useEffect, useState, type FormEvent } from 'react'
import { api } from '../lib/api'
import { getTodayDateKey, UZ_MONTHS } from '../utils/date'
import PageHeading from '../components/PageHeading'
import Modal from '../components/ui/Modal'
import { Skeleton } from '../components/ui/Skeleton'
import Button from '../components/ui/Button'
import { inputClass, selectClass } from '../components/ui/fieldStyles'
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded'
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded'
import EventNoteRoundedIcon from '@mui/icons-material/EventNoteRounded'
import GlobalStyles from '@mui/material/GlobalStyles'

type Event = { id: string; title: string; date: string; type: 'lesson' | 'conference' | 'deadline'; description: string; period?: number | null }
const labels = { lesson: 'Darslar', conference: 'Konferensiyalar', deadline: 'Muhim muddatlar' }
const weekdays = ['Du', 'Se', 'Chor', 'Pay', 'Ju', 'Sha', 'Yak']
const dateKey = (d: Date) => d.toISOString().slice(0, 10)
const asDate = (key: string) => new Date(`${key}T00:00:00Z`)
const shift = (key: string, days: number) => { const d = asDate(key); d.setUTCDate(d.getUTCDate() + days); return dateKey(d) }
const monday = (key: string) => shift(key, -((asDate(key).getUTCDay() + 6) % 7))
const fullDate = (key: string) => `${Number(key.slice(8))}-${UZ_MONTHS[Number(key.slice(5, 7)) - 1]}, ${key.slice(0, 4)}`
const orderEvents = (a: Event, b: Event) => a.date.localeCompare(b.date) || (Number(a.description.match(/^(\d+)-para/)?.[1]) || 99) - (Number(b.description.match(/^(\d+)-para/)?.[1]) || 99) || a.title.localeCompare(b.title)



export default function CalendarPage() {
  const { user } = useAuth()
  const isStudent = user?.role === 'student'
  const canBlock = user?.role === 'teacher' || user?.role === 'department_head'
  const today = getTodayDateKey()
  const earliestDate = shift(today, 1)
  const [anchor, setAnchor] = useState(today)
  const [selected, setSelected] = useState(today)
  const [view, setView] = useState<'week' | 'month'>('month')
  const [filter, setFilter] = useState<'all' | Event['type']>('all')
  const [version, setVersion] = useState(0)
  const [result, setResult] = useState<{ key: string; events: Event[]; error?: string } | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [formError, setFormError] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [deleting, setDeleting] = useState<Event | null>(null)
  const [title, setTitle] = useState('')
  const [date, setDate] = useState(today)
  const [type, setType] = useState<'conference' | 'deadline'>('conference')
  const [description, setDescription] = useState('')
  const [period, setPeriod] = useState('')
  const d = asDate(anchor)
  const monthStart = `${anchor.slice(0, 7)}-01`
  const monthEnd = dateKey(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)))
  const first = view === 'week' ? monday(anchor) : monday(monthStart)
  const last = view === 'week' ? shift(first, 6) : shift(monday(monthEnd), 6)
  const key = `${first}:${last}:${version}`
  useEffect(() => {
    let active = true
    async function load() {
      try { const events = await api<Event[]>(`/workspace/calendar?from=${first}&to=${last}`); if (active) setResult({ key, events: events.sort(orderEvents) }) }
      catch { if (active) setResult({ key, events: [], error: 'Kalendarni yuklab bo‘lmadi. Qayta urinib ko‘ring.' }) }
    }
    void load()
    return () => { active = false }
  }, [first, last, key])
  const loading = result?.key !== key
  const events = !loading ? result?.events || [] : []
  const visible = events.filter((e) => (!isStudent || e.type === 'lesson') && (filter === 'all' || e.type === filter))
  const dayEvents = visible.filter((e) => e.date === selected)
  const days = Array.from({ length: (Date.parse(last) - Date.parse(first)) / 86400000 + 1 }, (_, i) => shift(first, i))
  function move(n: number) {
    const next = view === 'week' ? shift(anchor, n * 7) : dateKey(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, 1)))
    setAnchor(next); setSelected(next)
  }
  function add(dateToAdd: string) { if (dateToAdd <= getTodayDateKey()) return; setDate(dateToAdd); setTitle(''); setDescription(''); setPeriod(''); setFormError(''); setFormOpen(true) }
  async function save(e: FormEvent) {
    e.preventDefault(); if (date <= getTodayDateKey()) { setFormError('Tadbirni faqat ertangi yoki undan keyingi kunga qo‘shish mumkin.'); return }
    if (canBlock && type === 'conference' && !period) { setFormError('Tadbir jadvalda ko‘rinishi uchun parani tanlang.'); return }
    if (!title.trim()) { setFormError('Tadbir nomini kiriting.'); return }
    setBusy(true); setFormError('')
    try { await api('/workspace/calendar', { method: 'POST', body: JSON.stringify({ title: title.trim(), date, type, description, period: period ? Number(period) : null }) }); setAnchor(date); setSelected(date); setVersion((v) => v + 1); setFormOpen(false); setMessage('Tadbir kalendarga qo‘shildi.') }
    catch (e) { setFormError(e instanceof Error ? e.message : 'Saqlab bo‘lmadi.') }
    finally { setBusy(false) }
  }
  async function remove() {
    if (!deleting) return
    setBusy(true)
    try { await api(`/workspace/calendar/${deleting.id}`, { method: 'DELETE' }); setVersion((v) => v + 1); setDeleting(null); setMessage('Tadbir o‘chirildi.') }
    catch { setMessage('Tadbirni o‘chirib bo‘lmadi. Qayta urinib ko‘ring.') }
    finally { setBusy(false) }
  }
  const periodTitle = view === 'month' ? `${UZ_MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}` : `${fullDate(first)} — ${fullDate(last)}`
  return <><GlobalStyles styles={calendarStyles} /><div className="teacher-calendar mx-auto max-w-[1600px] space-y-5 px-3 pb-8 sm:px-5">
    <PageHeading eyebrow="Shaxsiy reja" title="Kalendar" description={isStudent ? 'Darslaringiz — bir joyda.' : 'Darslaringiz va muhim sanalar — bir joyda.'} icon={<CalendarMonthOutlinedIcon />} action={!isStudent && <Button startIcon={<AddRoundedIcon />} onClick={() => add(selected < earliestDate ? earliestDate : selected)}>Tadbir qo‘shish</Button>} />
    {message && <div role="status" className="cal-message">{message}<button aria-label="Xabarni yopish" onClick={() => setMessage('')}>×</button></div>}
    <div className="cal-layout">
      <section className="cal-board" aria-label="Kalendar">
        <div className="cal-toolbar">
          <div className="cal-period"><div className="cal-arrows"><button aria-label="Oldingi davr" onClick={() => move(-1)}><ChevronLeftRoundedIcon /></button><button aria-label="Keyingi davr" onClick={() => move(1)}><ChevronRightRoundedIcon /></button></div><h2>{periodTitle}</h2></div>
          <div className="cal-tools"><button className="cal-today" onClick={() => { setAnchor(today); setSelected(today) }}>Bugun</button><div className="cal-switch" role="group" aria-label="Kalendar ko‘rinishi">{(['month', 'week'] as const).map((v) => <button key={v} aria-pressed={view === v} onClick={() => setView(v)}>{v === 'month' ? 'Oy' : 'Hafta'}</button>)}</div></div>
        </div>
        {!isStudent && <div className="cal-filters" role="group" aria-label="Tadbir turi bo‘yicha filtr"><button aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>Barchasi</button>{(Object.keys(labels) as Event['type'][]).map((t) => <button key={t} aria-pressed={filter === t} onClick={() => setFilter(t)}><i className={`cal-dot ${t}`} />{labels[t]}</button>)}</div>}
        {result?.key === key && result.error ? <div role="alert" className="cal-empty"><p>{result.error}</p><Button variant="secondary" onClick={() => setVersion((v) => v + 1)}>Qayta urinish</Button></div> : <div aria-busy={loading} className={`cal-grid-wrap ${view}`}>
          <div className="cal-weekdays">{weekdays.map((name) => <span key={name}>{name}</span>)}</div>
          {loading ? <div role="status" aria-live="polite" className="cal-skeleton"><span className="sr-only">Kalendar yuklanmoqda</span><div className="cal-grid" aria-hidden="true">{days.map((day, index) => <div key={day} className="cal-day cal-skeleton-day"><Skeleton className="cal-skeleton-number" />{index % 7 > 0 && index % 7 < 5 && <div className="cal-skeleton-events"><Skeleton className="h-5 w-full" />{index % 3 === 0 && <Skeleton className="h-5 w-4/5" />}</div>}<div className="cal-skeleton-mobile"><Skeleton className="h-1 w-4" /></div></div>)}</div></div> : <div className="cal-grid">{days.map((day) => {
            const items = visible.filter((e) => e.date === day)
            const outside = view === 'month' && day.slice(0, 7) !== anchor.slice(0, 7)
            return <button key={day} aria-pressed={selected === day} aria-current={day === today ? 'date' : undefined} aria-label={`${fullDate(day)}, ${items.length} ta ${isStudent ? 'dars' : 'tadbir'}`} className={`cal-day ${outside ? 'outside' : ''} ${selected === day ? 'selected' : ''}`} onClick={() => setSelected(day)}>
              <span className="cal-day-top"><span className={`cal-number ${day === today ? 'is-today' : ''}`}>{Number(day.slice(8))}</span><span className="cal-count">{items.length > 0 ? items.length : ''}</span></span>
              <span className="cal-day-items">{items.slice(0, view === 'month' ? 2 : 6).map((e) => <span className={`cal-event ${e.type}`} key={`${e.type}-${e.id}`}><span>{e.title}</span>{view === 'week' && <small>{e.description}</small>}</span>)}{items.length > (view === 'month' ? 2 : 6) && <span className="cal-more">+{items.length - (view === 'month' ? 2 : 6)} ta {isStudent ? 'dars' : 'tadbir'}</span>}</span>
              <span className="cal-mobile-dots">{items.slice(0, 3).map((e) => <i key={`${e.type}-${e.id}`} className={`cal-dot ${e.type}`} />)}</span>
            </button>
          })}</div>}
        </div>}
        <p className="cal-hint">{isStudent ? 'Kunni tanlang — dars tafsilotlari yon panelda ochiladi.' : 'Kunni tanlang — dars va tadbirlar tafsilotlari yon panelda ochiladi.'}</p>
      </section>
      <aside className="cal-agenda">
        <div className="cal-agenda-heading"><span className="cal-eyebrow">{selected === today ? 'Bugungi reja' : 'Tanlangan kun'}</span><h2>{fullDate(selected)}</h2><span className="cal-muted">{loading ? <Skeleton className="mt-2 h-3 w-28" /> : `${dayEvents.length} ta ${isStudent ? 'dars' : 'dars va tadbir'}`}</span></div>
        <div className="cal-agenda-list">{loading ? <div role="status" aria-live="polite" className="cal-agenda-skeleton"><span className="sr-only">Kun rejasi yuklanmoqda</span>{[0, 1, 2].map((n) => <div className="cal-agenda-event space-y-3" key={n}><Skeleton className="h-2.5 w-16" /><Skeleton className="h-3.5 w-4/5" /><Skeleton className="h-3 w-full" /><Skeleton className="h-3 w-2/3" /></div>)}</div> : !dayEvents.length ? <div className="cal-empty"><EventNoteRoundedIcon /><h3>{isStudent ? 'Bu kun uchun dars yo‘q' : filter === 'all' ? 'Bu kun uchun reja yo‘q' : 'Bu turdagi tadbir yo‘q'}</h3><p>{isStudent ? 'Tanlangan kun uchun darslar mavjud emas.' : selected < earliestDate ? 'Tadbirni faqat ertangi yoki undan keyingi kunga qo‘shish mumkin.' : 'Konferensiya yoki muhim muddatni kalendarga qo‘shishingiz mumkin.'}</p></div> : dayEvents.map((e) => <article key={`${e.type}-${e.id}`} className={`cal-agenda-event ${e.type}`}><span className="cal-event-label"><i className={`cal-dot ${e.type}`} />{e.type === 'lesson' ? 'Dars' : e.type === 'conference' ? 'Konferensiya' : 'Muhim muddat'}</span><h3>{e.title}</h3>{e.period && <p>{e.period}-para · jadvalda band</p>}<p>{e.description || 'Izoh kiritilmagan'}</p>{e.type !== 'lesson' && <button className="cal-delete" onClick={() => setDeleting(e)}>O‘chirish</button>}</article>)}</div>
        {!isStudent && <><Button variant="secondary" startIcon={<AddRoundedIcon />} disabled={selected < earliestDate} onClick={() => add(selected)}>Shu kunga tadbir qo‘shish</Button>{selected < earliestDate && <p className="cal-private">Tadbirni faqat ertangi yoki undan keyingi kunga qo‘shish mumkin. Ertangi yoki undan keyingi kunni tanlang.</p>}<p className="cal-private">{canBlock ? 'Tadbir tafsilotlari shaxsiy. Para tanlansa, administrator faqat band vaqtni ko‘radi.' : 'Bu yerga qo‘shilgan tadbir shaxsiy rejangizga tegishli; o‘qituvchi jadvalini band qilmaydi.'}</p></>}
      </aside>
    </div>
    {!isStudent && <Modal open={formOpen} onClose={() => { if (!busy) setFormOpen(false) }} title="Yangi tadbir" description="Konferensiya yoki muhim muddatni rejalashtiring." icon={<CalendarMonthOutlinedIcon />} size="sm"><form onSubmit={save} className="space-y-4 p-5">{formError && <p role="alert" className="text-sm text-rose-600">{formError}</p>}<label className="block text-sm font-semibold">Tadbir nomi<input autoFocus required placeholder="Masalan, ilmiy konferensiya" maxLength={160} value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} /></label><div className="grid grid-cols-2 gap-3"><label className="block text-sm font-semibold">Sana<input required type="date" min={earliestDate} value={date} onChange={(e) => setDate(e.target.value)} className={inputClass} /></label><label className="block text-sm font-semibold">Turi<select value={type} onChange={(e) => setType(e.target.value as typeof type)} className={selectClass}><option value="conference">Konferensiya</option><option value="deadline">Muhim muddat</option></select></label></div>{canBlock && <label className="block text-sm font-semibold">Dars jadvalidagi vaqt<select value={period} onChange={e => setPeriod(e.target.value)} className={selectClass}><option value="">{type === 'conference' ? 'Parani tanlang' : 'Para tanlanmagan — jadvalni band qilmaydi'}</option>{PERIODS.map(p => <option key={p.number} value={p.number}>{p.number}-para · {p.start}–{p.end}</option>)}</select><span className="mt-1 block text-xs font-normal leading-5 text-slate-500">Konferensiya uchun para tanlash majburiy. Para tanlasangiz, shu vaqtda sizga dars qo‘yib bo‘lmaydi. Dars mavjud paraga tadbir qo‘shib bo‘lmaydi.</span></label>}<label className="block text-sm font-semibold">Izoh <span className="font-normal text-slate-400">(ixtiyoriy)</span><textarea placeholder="Manzil yoki qo‘shimcha ma’lumot" maxLength={1000} rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className={inputClass} /></label><div className="flex justify-end gap-2"><Button type="button" variant="secondary" disabled={busy} onClick={() => setFormOpen(false)}>Bekor qilish</Button><Button type="submit" loading={busy}>Saqlash</Button></div></form></Modal>}
    {!isStudent && <Modal open={Boolean(deleting)} onClose={() => { if (!busy) setDeleting(null) }} title="Tadbirni o‘chirish" size="sm"><div className="space-y-4 p-5"><p>“{deleting?.title}” tadbirini o‘chirmoqchimisiz?</p><div className="flex justify-end gap-2"><Button variant="secondary" disabled={busy} onClick={() => setDeleting(null)}>Bekor qilish</Button><Button loading={busy} onClick={() => void remove()}>O‘chirish</Button></div></div></Modal>}
  </div></>
}
