import { useEffect, useRef, useState } from 'react'
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined'
import LayersOutlinedIcon from '@mui/icons-material/LayersOutlined'
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined'
import HandshakeOutlinedIcon from '@mui/icons-material/HandshakeOutlined'
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined'
import SendOutlinedIcon from '@mui/icons-material/SendOutlined'
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'
import StarBorderRoundedIcon from '@mui/icons-material/StarBorderRounded'
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined'
import BarChartOutlinedIcon from '@mui/icons-material/BarChartOutlined'
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import PageHeading from '../../components/PageHeading'
import Modal from '../../components/ui/Modal'
import Button from '../../components/ui/Button'
import DepartmentLimitsSkeleton from './DepartmentLimitsSkeleton'
import { api } from '../../lib/api'

const dlPanel =
  'rounded-[22px] border border-slate-200 bg-surface shadow-[0_4px_16px_color-mix(in_srgb,var(--color-brand-600)_3.1%,transparent)]'
const dlCard =
  `${dlPanel} min-w-0 cursor-pointer p-3 text-left transition duration-200 hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-[0_8px_24px_color-mix(in_srgb,var(--color-brand-600)_8.6%,transparent)] motion-reduce:transition-none motion-reduce:hover:transform-none sm:p-4 lg:p-[20px_17px] max-md:last:col-span-full`
const dlNote = 'rounded-[20px] border border-amber-200 bg-amber-100 p-[18px] text-amber-700 sm:p-[21px]'
const dlFootnote = 'mt-4 text-[11px] leading-[1.9] text-slate-500'
const dlEmpty = 'px-5 py-14 text-center text-[13px] leading-[1.8] text-slate-500'

type Limit = { key: string; label: string; target: number; unit: string; completed: number | null }
type Document = { id: string; kind: string; name: string; author: string; teacherId?: string; articleType?: string; thesisType?: string; createdAt?: string; amount?: number; contractNumber?: string; partnerOrganization?: string; reviewedAt?: string }
type Limits = { department: string; period: string; limits: Limit[]; message: string; documents?: Document[]; teachers?: { id: string; name: string }[] }
const visuals: Record<string, { Icon: typeof SchoolOutlinedIcon; color: string; soft: string }> = {
  dgu: { Icon: SchoolOutlinedIcon, color: 'var(--color-brand-600)', soft: 'var(--color-brand-100)' },
  book: { Icon: MenuBookOutlinedIcon, color: 'var(--color-green-600)', soft: 'var(--color-green-100)' },
  monograph: { Icon: LayersOutlinedIcon, color: 'var(--color-violet-500)', soft: 'var(--color-violet-100)' },
  manual: { Icon: MenuBookOutlinedIcon, color: 'var(--color-amber-500)', soft: 'var(--color-amber-100)' },
  contract: { Icon: HandshakeOutlinedIcon, color: 'var(--color-green-600)', soft: 'var(--color-green-100)' },
  article: { Icon: DescriptionOutlinedIcon, color: 'var(--color-brand-500)', soft: 'var(--color-brand-50)' },
  thesis: { Icon: SendOutlinedIcon, color: 'var(--color-violet-500)', soft: 'var(--color-violet-100)' },
}
// Ballar amaldagi reyting qoidalariga mos. Kafedra maqsadlari bilan aralashtirilmaydi.
const rules = [
  { key: 'local-article', label: 'Maqola (mahalliy OAK)', short: 'Mahalliy OAK maqola', kind: 'article', cap: 1, points: 1 },
  { key: 'foreign-article', label: 'Maqola (xorijiy OAK)', short: 'Xorijiy OAK maqola', kind: 'article', cap: 1, points: 1 },
  { key: 'international-thesis', label: 'Xalqaro tezis', short: 'Xalqaro tezis', kind: 'thesis', cap: 2, points: 1 },
  { key: 'national-thesis', label: 'Mahalliy tezis', short: 'Mahalliy tezis', kind: 'thesis', cap: 1, points: 0.5 },
]
const tabs = [{ label: 'Kafedra limitlari', Icon: LayersOutlinedIcon }, { label: 'Limit taqsimoti (o‘qituvchilar kesimida)', Icon: GroupsOutlinedIcon }, { label: 'Bajarilish dinamikasi', Icon: BarChartOutlinedIcon }]
const format = (n: number) => n.toLocaleString('uz-UZ')
const compact = (n: number) => n >= 1_000_000 ? `${Number((n / 1_000_000).toFixed(2))} mln` : format(n)
const available = (item: Limit) => typeof item.completed === 'number' && Number.isFinite(item.completed)
const percentage = (item: Limit) => available(item) && item.target > 0 ? Math.round(item.completed! / item.target * 100) : 0
function IconTile({ kind, size = 'md' }: { kind: string; size?: 'sm' | 'md' | 'lg' }) {
  const { Icon, color, soft } = visuals[kind] || visuals.article
  const sizeClass =
    size === 'lg'
      ? 'size-10 rounded-[13px] [&>svg]:text-[28px] lg:size-[54px] lg:rounded-2xl lg:[&>svg]:text-[35px]'
      : size === 'sm'
        ? 'size-[34px] rounded-[10px] [&>svg]:text-[23px]'
        : 'size-[42px] rounded-[13px] [&>svg]:text-[27px]'
  return (
    <span className={`inline-flex shrink-0 items-center justify-center ${sizeClass}`} style={{ color, background: soft }}>
      <Icon aria-hidden="true" />
    </span>
  )
}
function Progress({ item, wide = false }: { item: Limit; wide?: boolean }) {
  const percent = percentage(item)
  return (
    <div className={`flex items-center gap-3 ${wide ? 'min-w-[135px]' : 'min-w-[130px]'}`}>
      <div
        className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100"
        role={available(item) && item.target > 0 ? 'progressbar' : undefined}
        aria-label={`${item.label}: bajarilish`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.min(100, percent)}
        aria-valuetext={`${percent}%`}
      >
        <span
          className="block h-full rounded-full transition-[width] duration-400 motion-reduce:transition-none"
          style={{ width: `${Math.min(100, Math.max(0, percent))}%`, background: visuals[item.key]?.color || 'var(--color-brand-500)' }}
        />
      </div>
      <strong className="min-w-9 text-right text-[13px] font-semibold tabular-nums text-slate-500">
        {available(item) && item.target > 0 ? `${percent}%` : '—'}
      </strong>
    </div>
  )
}
export default function DepartmentLimitsPage() {
  const [result, setResult] = useState<{ version: number; data?: Limits; error?: string } | null>(null)
  const [version, setVersion] = useState(0)
  const [tab, setTab] = useState(0)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Limit | null>(null)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  useEffect(() => {
    let active = true
    api<Limits>('/department-head/limits', { dedupe: false }).then(data => {
      if (!data || !Array.isArray(data.limits)) throw new Error('Invalid limits response')
      if (active) setResult({ version, data })
    }).catch(() => { if (active) setResult({ version, error: 'Limitlarni yuklab bo‘lmadi. Qayta urinib ko‘ring.' }) })
    return () => { active = false }
  }, [version])
  const loading = result?.version !== version
  const data = !loading ? result?.data : undefined
  const error = !loading ? result?.error : undefined
  const docs = data?.documents || []
  const rows = docs.filter(doc => doc.kind === selected?.key)
  const teachers = (data?.teachers || []).filter(t => t.name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()))
  const year = Number(data?.period.match(/^\d{4}/)?.[0])
  const months = Number.isFinite(year) ? Array.from({ length: 12 }, (_, i) => {
    const start = new Date(Date.UTC(year, 8 + i, 1, -5))
    const end = new Date(Date.UTC(year, 9 + i, 1, -5))
    const inMonth = docs.filter(d => d.createdAt && new Date(d.createdAt) >= start && new Date(d.createdAt) < end)
    return { label: new Date(Date.UTC(year, 8 + i, 15)).toLocaleDateString('uz-UZ', { month: 'short', timeZone: 'Asia/Tashkent' }), date: start, counts: data!.limits.map(item => ({ ...item, completed: inMonth.filter(d => d.kind === item.key).reduce((sum, d) => sum + (item.key === 'contract' ? d.amount || 0 : 1), 0) })) }
  }) : []
  return <div className="mx-auto max-w-[1680px] px-1 pb-6 text-slate-900 sm:px-3 sm:pb-8 [&_:is(button,input,[role=tabpanel]):focus-visible]:outline-3 [&_:is(button,input,[role=tabpanel]):focus-visible]:outline-offset-3 [&_:is(button,input,[role=tabpanel]):focus-visible]:outline-brand-400">
    <PageHeading eyebrow="Kafedra faoliyati" title="Kafedra limitlari" description={data ? `${data.department} · ${data.period}` : 'Ilmiy faoliyat ko‘rsatkichlari va bajarilish holati'} icon={<LayersOutlinedIcon />} action={<Button size="sm" loading={loading} startIcon={<RefreshRoundedIcon fontSize="small" />} onClick={() => { setSelected(null); setVersion(v => v + 1) }}>Yangilash</Button>} />
    {error && <div role="alert" className="rounded-xl bg-rose-50 p-4 text-[13px] text-rose-700">{error} <button className="ml-3 cursor-pointer font-semibold underline" onClick={() => setVersion(v => v + 1)}>Qayta urinish</button></div>}
    {loading ? <DepartmentLimitsSkeleton tab={tab} /> : data && <>
      <section className="my-[18px] grid grid-cols-2 gap-2.5 md:my-[22px_26px] md:grid-cols-5 lg:gap-3.5" aria-label="Kafedra ko‘rsatkichlari">{data.limits.map((item, idx) => <button type="button" className={dlCard} key={item.key} onClick={() => setSelected(item)} aria-label={`${item.label}: ${available(item) ? format(item.completed!) : 'ma’lumot yo‘q'} / ${format(item.target)} ${item.unit}. Hujjatlarni ko‘rish`}><div className={`mb-[22px] flex items-center gap-2.5 lg:gap-[13px] ${idx === data.limits.length - 1 ? 'max-md:mb-3' : ''}`}><IconTile kind={item.key} size="lg" /><div><h2 className="mb-1.5 text-xs font-semibold leading-[1.4] lg:text-[13px]">{item.label}</h2><p className={`font-bold leading-[1.2] tracking-[-0.5px] ${idx === data.limits.length - 1 ? 'text-[21px] md:text-base lg:text-[19px]' : 'text-[21px] lg:text-[25px]'}`}>{available(item) ? compact(item.completed!) : '—'} <span className={idx === data.limits.length - 1 ? 'text-base tracking-[-0.3px] md:text-xs lg:text-sm' : 'text-[15px] tracking-[-0.3px] lg:text-[17px]'}>/ {compact(item.target)}{item.unit === 'so‘m' ? ' so‘m' : ''}</span></p></div></div><Progress item={item} /></button>)}</section>
      {!Array.isArray(data.documents) && <div role="status" className={dlNote}>Hujjatlar tafsiloti mavjud emas. Ma’lumotlarni yangilang.</div>}
      <div className="mb-4 flex gap-2 overflow-x-auto px-0.5 pt-0.5 pb-1.5 sm:mb-6 sm:gap-3" role="tablist" aria-label="Limit ko‘rinishi">{tabs.map(({ label, Icon }, i) => <button type="button" className="flex cursor-pointer items-center justify-center gap-2.5 whitespace-nowrap rounded-[15px] border border-slate-200 bg-surface px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 aria-selected:border-[var(--color-control-active)] aria-selected:bg-[var(--color-control-active)] aria-selected:text-[var(--color-control-active-text)] aria-selected:shadow-[0_3px_8px_color-mix(in_srgb,var(--color-brand-900)_12.5%,transparent)] sm:px-4 sm:py-3 lg:px-[22px] lg:py-3.5 lg:text-[13px] [&_svg]:text-[23px]" key={label} ref={el => { tabRefs.current[i] = el }} id={`limits-tab-${i}`} role="tab" aria-selected={tab === i} aria-controls={`limits-panel-${i}`} tabIndex={tab === i ? 0 : -1} onClick={() => setTab(i)} onKeyDown={e => { let next: number; if (e.key === 'ArrowRight') next = (i + 1) % tabs.length; else if (e.key === 'ArrowLeft') next = (i + tabs.length - 1) % tabs.length; else if (e.key === 'Home') next = 0; else if (e.key === 'End') next = tabs.length - 1; else return; e.preventDefault(); setTab(next); tabRefs.current[next]?.focus() }}><Icon />{label}</button>)}</div>
      <div className="grid grid-cols-1 items-start gap-[22px] xl:grid-cols-[minmax(0,2.35fr)_minmax(275px,1fr)]" id={`limits-panel-${tab}`} role="tabpanel" aria-labelledby={`limits-tab-${tab}`} tabIndex={0}>
        <section className={`${dlPanel} min-w-0 rounded-[18px] p-4 sm:rounded-[22px] sm:p-[22px]`}>
          {tab === 0 && <><div className="mb-4 flex items-center justify-between gap-3 sm:mb-5"><h2 className="text-[17px] font-bold tracking-[-0.4px] sm:text-xl">Limitlar ro‘yxati</h2><span className="whitespace-nowrap text-[11px] text-slate-500">{data.limits.length} ta ko‘rsatkich</span></div><div className="overflow-x-auto"><table className="w-full border-collapse whitespace-nowrap text-left text-xs [&_td]:border-b [&_td]:border-slate-100 [&_td]:px-[9px] [&_td]:py-3 [&_th]:border-b [&_th]:border-slate-100 [&_th]:px-[9px] [&_th]:py-3 [&_tbody_tr:last-child>*]:border-b-0"><thead><tr className="bg-brand-50 text-slate-700 [&_th]:border-b-0 [&_th]:py-[15px] [&_th]:font-semibold [&_th:first-child]:rounded-l-xl [&_th:last-child]:rounded-r-xl"><th scope="col">#</th><th scope="col">Ko‘rsatkich</th><th scope="col">Kafedra limiti</th><th scope="col">Bajarilgan</th><th scope="col">Qolgan</th><th scope="col">Bajarilish</th></tr></thead><tbody>{data.limits.map((item, i) => <tr key={item.key}><td className="text-slate-500">{i + 1}</td><th scope="row" className="font-semibold"><button className="flex w-full min-w-[190px] cursor-pointer items-center gap-[11px] whitespace-normal text-left leading-[1.5] hover:text-brand-600" onClick={() => setSelected(item)}><IconTile kind={item.key} size="sm" /><span>{item.key === 'dgu' ? 'DGU (dasturiy-uslubiy hujjat)' : item.label}</span><ArrowForwardRoundedIcon className="ml-auto !text-[14px] text-slate-400" /></button></th><td>{format(item.target)} {item.unit}</td><td>{available(item) ? `${format(item.completed!)} ${item.unit}` : '—'}</td><td>{available(item) ? `${format(Math.max(0, item.target - item.completed!))} ${item.unit}` : '—'}</td><td><Progress item={item} wide /></td></tr>)}<tr className="[&_th]:rounded-xl [&_th]:bg-brand-50 [&_th]:px-3 [&_th]:py-3.5 [&_th]:text-xs [&_th]:whitespace-normal"><th colSpan={6}><GroupsOutlinedIcon className="mr-1.5 align-middle !text-[22px]" /> Maqolalar va tezislar <span className="font-medium">(har bir o‘qituvchi uchun cheklovlar)</span></th></tr>{rules.map((rule, i) => <tr key={rule.key}><td className="text-slate-500">{data.limits.length + i + 1}</td><th scope="row" className="font-semibold"><div className="flex min-w-[190px] items-center gap-[11px] whitespace-normal leading-[1.5]"><IconTile kind={rule.kind} size="sm" />{rule.label}<InfoOutlinedIcon className="shrink-0 !text-base text-slate-400" aria-label="Har bir o‘qituvchi uchun alohida cheklov" /></div></th><td>{rule.cap} ta <span className="text-slate-500">/ o‘qituvchi</span></td><td className="text-slate-500">—</td><td className="text-slate-500">—</td><td><span className="inline-block rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-600">{rule.points.toFixed(1)} ball{rule.cap > 1 ? ' (har biri)' : ''}</span></td></tr>)}</tbody></table></div></>}
          {tab === 1 && <><div className="mb-4 flex items-center justify-between gap-3 sm:mb-5"><div><h2 className="text-[17px] font-bold tracking-[-0.4px] sm:text-xl">O‘qituvchilar kesimida</h2><p className="mt-1.5 text-xs leading-[1.7] text-slate-500">Tasdiqlangan hujjatlar orqali kafedra limitiga qo‘shilgan hissa</p></div><span className="whitespace-nowrap text-[11px] text-slate-500">{teachers.length} nafar</span></div><label className="mb-[18px] flex max-w-[380px] items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-slate-400 focus-within:border-brand-400"><SearchRoundedIcon className="!text-[21px]" /><input className="w-full min-w-0 bg-transparent text-[13px] text-slate-900 outline-none" type="search" aria-label="O‘qituvchini qidirish" placeholder="O‘qituvchi ismi bo‘yicha qidirish…" value={query} onChange={e => setQuery(e.target.value)} /></label>{!data.teachers || !data.documents ? <div className={dlEmpty}>O‘qituvchilar tafsiloti yuklanmagan. Ma’lumotlarni yangilang.</div> : teachers.length ? <div className="overflow-x-auto"><table className="w-full border-collapse whitespace-nowrap text-left text-xs [&_td]:border-b [&_td]:border-slate-100 [&_td]:px-[9px] [&_td]:py-3 [&_th]:border-b [&_th]:border-slate-100 [&_th]:px-[9px] [&_th]:py-3 [&_tbody_tr:last-child>*]:border-b-0"><thead><tr className="bg-brand-50 text-slate-700 [&_th]:border-b-0 [&_th]:py-[15px] [&_th]:font-semibold [&_th:first-child]:min-w-[170px] [&_th:first-child]:rounded-l-xl [&_th:last-child]:rounded-r-xl"><th scope="col">O‘qituvchi</th>{data.limits.map(l => <th scope="col" key={l.key}>{l.label}</th>)}</tr></thead><tbody>{teachers.map(t => <tr key={t.id}><th scope="row" className="font-semibold">{t.name}</th>{data.limits.map(l => { const value = docs.filter(d => d.teacherId === t.id && d.kind === l.key).reduce((sum, d) => sum + (l.key === 'contract' ? d.amount || 0 : 1), 0); return <td key={l.key}>{format(value)} {l.unit}</td> })}</tr>)}</tbody></table></div> : <div className={dlEmpty}>{query ? 'Qidiruvga mos o‘qituvchi topilmadi.' : 'Kafedraga biriktirilgan faol o‘qituvchilar yo‘q.'}</div>}<p className={dlFootnote}>Kafedra limiti umumiy maqsad hisoblanadi. Jadval o‘qituvchiga alohida kvota belgilamaydi.</p></>}
          {tab === 2 && <><div className="mb-4 flex items-center justify-between gap-3 sm:mb-5"><div><h2 className="text-[17px] font-bold tracking-[-0.4px] sm:text-xl">Bajarilish dinamikasi</h2><p className="mt-1.5 text-xs leading-[1.7] text-slate-500">{data.period} · oylik tasdiqlangan natijalar</p></div></div><div className="flex flex-wrap gap-3 text-[11px] text-slate-600">{data.limits.map(l => <span className="flex items-center gap-1.5" key={l.key}><i className="size-2 rounded-full" style={{ background: visuals[l.key]?.color }} />{l.label}</span>)}</div><p className={dlFootnote}>Ustun balandligi — oylik natijaning yillik limitga nisbati. Aniq qiymatlar quyidagi jadvalda.</p>{docs.some(d => d.createdAt) ? <><div className="my-3 mb-5 flex h-[210px] gap-1.5 overflow-x-auto py-4 sm:gap-2.5" role="img" aria-label="Oylar bo‘yicha har bir ko‘rsatkichning yillik limitga nisbati">{months.map(m => <div className="flex min-w-9 flex-1 flex-col gap-2 text-center text-[10px] text-slate-500" key={m.date.toISOString()}><div className="flex h-40 items-end gap-0.5 border-b border-slate-200 bg-[repeating-linear-gradient(to_top,transparent_0,transparent_39px,var(--color-slate-100)_39px,var(--color-slate-100)_40px)]">{m.counts.map(item => <span key={item.key} className="min-w-[3px] flex-1 rounded-t-[3px]" title={`${m.label}: ${item.label} — ${format(item.completed!)} ${item.unit}`} style={{ height: `${Math.min(100, percentage(item))}%`, background: visuals[item.key]?.color }} />)}</div><span>{m.label}</span></div>)}</div><div className="overflow-x-auto"><table className="w-full border-collapse whitespace-nowrap text-left text-xs [&_td]:border-b [&_td]:border-slate-100 [&_td]:px-[9px] [&_td]:py-3 [&_th]:border-b [&_th]:border-slate-100 [&_th]:px-[9px] [&_th]:py-3 [&_tbody_tr:last-child>*]:border-b-0"><thead><tr className="bg-brand-50 text-slate-700 [&_th]:border-b-0 [&_th]:py-[15px] [&_th]:font-semibold [&_th:first-child]:rounded-l-xl [&_th:last-child]:rounded-r-xl"><th scope="col">Oy</th>{data.limits.map(l => <th scope="col" key={l.key}>{l.label}</th>)}</tr></thead><tbody>{months.map(m => <tr key={m.date.toISOString()}><th scope="row" className="font-semibold">{m.label}</th>{m.counts.map(l => <td key={l.key}>{format(l.completed!)} {l.unit}</td>)}</tr>)}</tbody></table></div></> : <div className={dlEmpty}><BarChartOutlinedIcon className="mb-2.5 !text-[40px] text-slate-400" /><h3 className="mb-1.5 font-bold text-slate-700">Hozircha dinamika mavjud emas</h3><p>Tasdiqlangan hujjatlar qo‘shilganda oylik natijalar shu yerda ko‘rinadi.</p></div>}<p className={dlFootnote}>Tasdiqlangan hujjatlar yuklangan oyiga kiritiladi. Shartnomalar soni o‘rniga ularning summasi hisoblanadi.</p></>}
        </section>
        <aside className="flex flex-col gap-4 md:grid md:grid-cols-[2fr_1fr] md:items-start xl:flex"><section className={`${dlPanel} p-[18px_14px] sm:p-[22px_17px]`}><h2 className="flex items-center gap-[11px] text-[17px] font-bold tracking-[-0.4px] sm:text-xl"><InfoOutlinedIcon className="!text-[28px] text-brand-800" />Hisoblash qoidalari</h2><div className="mt-[22px] grid gap-2.5 md:grid-cols-2 xl:grid-cols-1">{rules.map(rule => <div className="flex items-center gap-3 rounded-[15px] border border-slate-100 bg-surface px-2.5 py-[13px]" key={rule.key}><IconTile kind={rule.kind} /><div><h3 className="text-[13px] font-bold leading-[1.5]">{rule.short} — {rule.points.toFixed(1)} ball</h3><p className="mt-0.5 text-xs leading-[1.7] text-slate-500">Har bir o‘qituvchi uchun cheklov: {rule.cap} ta.</p></div></div>)}</div><p className={dlFootnote}>Ballar amaldagi reyting qoidalariga mos. Hammualliflikdagi hujjat bali mualliflar soniga bo‘linadi. Maqolalar uchun yillik ball cheklovi jami 1 ta hujjatga qo‘llanadi.</p></section><section className={dlNote}><h2 className="flex items-center gap-[11px] text-[17px] font-bold tracking-[-0.4px] sm:text-xl"><StarBorderRoundedIcon className="!text-[29px] text-amber-500" />Eslatma</h2><p className="mt-3 text-[13px] leading-[1.9]">Maqola va tezislar limitlari kafedra miqyosida emas, <strong>har bir o‘qituvchi kesimida</strong> belgilanadi.</p></section><p className={`${dlFootnote} mx-2 mt-0 md:col-span-full`}><InfoOutlinedIcon className="mr-1 align-middle !text-[15px]" /> Faqat joriy o‘quv yilida yuklangan, admin tasdiqlagan hujjatlar hisoblanadi. Hujjatlarni ko‘rish uchun karta yoki ko‘rsatkich nomini bosing.</p></aside>
      </div>
    </>}
    <Modal open={Boolean(selected)} onClose={() => setSelected(null)} placement="right" size="md" title={`${selected?.label || ''} hujjatlari`} description={data?.period} icon={<DescriptionOutlinedIcon />}><div className="p-5"><p className="mb-5 rounded-xl bg-brand-50 p-3 text-sm leading-6 text-brand-700">{selected && `${available(selected) ? format(selected.completed!) : '—'} / ${format(selected.target)} ${selected.unit}`} · {rows.length} ta tasdiqlangan hujjat</p>{!data?.documents ? <p role="status">Hujjatlar ro‘yxati yuklanmagan. Sahifadagi Yangilash tugmasini bosing.</p> : rows.length ? <div className="space-y-3">{rows.map(doc => <article key={doc.id} className="rounded-xl border border-slate-200 p-4"><h3 className="break-words text-sm font-bold text-slate-900">{doc.name}</h3><p className="mt-2 text-sm text-slate-500">{doc.author || 'Muallif ko‘rsatilmagan'}</p>{doc.kind === 'contract' && <p className="mt-2 text-sm text-slate-600">{doc.partnerOrganization} · № {doc.contractNumber} · {format(doc.amount || 0)} so‘m</p>}<p className="mt-3 text-xs text-slate-500">Tasdiqlangan: {doc.reviewedAt ? new Date(doc.reviewedAt).toLocaleDateString('uz-UZ', { timeZone: 'Asia/Tashkent' }) : 'Sana mavjud emas'}</p></article>)}</div> : <div className={dlEmpty}><DescriptionOutlinedIcon className="mb-2.5 !text-[40px] text-slate-400" /><h3 className="mb-1.5 font-bold text-slate-700">Tasdiqlangan hujjat yo‘q</h3><p>Shu o‘quv yili uchun hujjatlar topilmadi.</p></div>}</div></Modal>
  </div>
}
