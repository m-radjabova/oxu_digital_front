import PageSizeSelect from '../../components/ui/PageSizeSelect'
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/ChatBubbleOutlineRounded'
import PageHeading from '../../components/PageHeading'
import Button from '../../components/ui/Button'
import { useColumnTable } from '../../hooks/useColumnTable'
import { researchClass } from '../../components/research/researchStyles'
import { useEffect, useRef, useState } from 'react'
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined'
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined'
import WorkspacePremiumOutlinedIcon from '@mui/icons-material/WorkspacePremiumOutlined'
import TrendingUpRoundedIcon from '@mui/icons-material/TrendingUpRounded'
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined'
import BarChartOutlinedIcon from '@mui/icons-material/BarChartOutlined'
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined'
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined'
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined'
import LayersOutlinedIcon from '@mui/icons-material/LayersOutlined'
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined'
import ResearchSkeleton from '../../components/research/ResearchSkeleton'
import Modal from '../../components/ui/Modal'
import { api } from '../../lib/api'
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

type Kind = 'article' | 'manual' | 'monograph' | 'book' | 'thesis' | 'dgu'
type Teacher = { id: string; name: string; email: string; directions: string[]; rank: number; total: number; counts: Record<Kind, number>; scores?: Record<Kind, number> }
type Dashboard = { department: { id: string; name: string }; teachers: Teacher[] }
const kinds: Kind[] = ['article', 'manual', 'monograph', 'book', 'thesis', 'dgu']
const labels: Record<Kind, string> = { article: 'Maqolalar', manual: 'O‘quv qo‘llanmalar', monograph: 'Monografiyalar', book: 'Kitoblar', thesis: 'Tezislar', dgu: 'DGU' }
const feedbackEmojis = [{ icon: '👏', label: 'Qarsak' }, { icon: '👍', label: 'Yaxshi' }, { icon: '🌟', label: 'Yulduz' }, { icon: '💪', label: 'Kuch va ishonch' }, { icon: '🎯', label: 'Maqsad' }, { icon: '📚', label: 'Kitoblar' }, { icon: '😊', label: 'Tabassum' }, { icon: '🎉', label: 'Tabrik' }]
const weights: Record<Kind, number> = { article: 1, manual: 4, monograph: 5, book: 6, thesis: 1, dgu: 2 }
const icons = { article: <MenuBookOutlinedIcon />, manual: <DescriptionOutlinedIcon />, monograph: <LayersOutlinedIcon />, book: <MenuBookOutlinedIcon />, thesis: <DescriptionOutlinedIcon />, dgu: <DescriptionOutlinedIcon /> }
function Medal({ rank }: { rank: number }) {
  const tone = rank === 1 ? 'var(--identity-gold)' : rank === 2 ? 'var(--identity-mist)' : '#dc8551'
  return <svg width="31" height="37" viewBox="0 0 40 48" aria-label={`${rank}-o‘rin`} role="img"><path d="m11 30-4 16 13-7 13 7-4-16" fill={tone} opacity=".6" /><path d="m20 2 5 4 6-1 2 6 5 4-2 6 1 6-6 3-3 6-6-1-6 2-4-5-6-2 1-7-3-5 4-5 1-6 6-1 5-4Z" fill={tone} /><circle cx="20" cy="20" r="12" fill="white" fillOpacity=".16" stroke="white" strokeOpacity=".65" /><text x="20" y="25" fill="white" textAnchor="middle" fontSize="15" fontWeight="800">{rank}</text></svg>
}
export default function DepartmentDashboard() {
  const [data, setData] = useState<Dashboard | null>(null)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('rating')
  const [scoreFilter, setScoreFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [feedbackTeacher, setFeedbackTeacher] = useState<Teacher | null>(null)
  const feedbackInput = useRef<HTMLTextAreaElement>(null)
  const [feedbackMessage, setFeedbackMessage] = useState('')
  const [feedbackBusy, setFeedbackBusy] = useState(false)
  const [feedbackError, setFeedbackError] = useState('')
  const [feedbackNotice, setFeedbackNotice] = useState('')
  const [report, setReport] = useState(false)
  const [details, setDetails] = useState<Teacher | null>(null)
  const [version, setVersion] = useState(0)
  useEffect(() => { let active = true; api<Dashboard>('/department-head/dashboard', { dedupe: false }).then((result) => { if (active) { setData(result); setError('') } }).catch((e) => { if (active) setError(e instanceof Error ? e.message : 'Ma’lumotlar yuklanmadi.') }); return () => { active = false } }, [version])
  const all = data?.teachers || []
  const total = all.reduce((sum, t) => sum + t.total, 0)
  const highest = Math.max(0, ...all.map((t) => t.total))
  const lowest = all.length ? Math.min(...all.map((t) => t.total)) : 0
  const documents = all.reduce((sum, t) => sum + kinds.reduce((n, k) => n + (t.counts[k] || 0), 0), 0)
  const scoreFor = (t: Teacher, k: Kind) => t.scores?.[k] ?? (t.counts[k] || 0) * weights[k]
  const value = (t: Teacher) => t.total
  const rankings = [...all].sort((a, b) => value(b) - value(a) || a.name.localeCompare(b.name))
  const filteredSource = rankings.filter((t) => `${t.name} ${t.email}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()) && (scoreFilter === 'all' || (scoreFilter === 'scored' ? value(t) > 0 : value(t) === 0))).sort((a, b) => sort === 'name' ? a.name.localeCompare(b.name) : sort === 'low' ? value(a) - value(b) || a.name.localeCompare(b.name) : value(b) - value(a) || a.name.localeCompare(b.name))
  const tableModel = useColumnTable(filteredSource, [{id:'name',label:'O‘qituvchi',value:r=>r.name},{id:'direction',label:'Yo‘nalish',value:r=>r.directions.join(', ')},{id:'score',label:'Ball',value:r=>value(r),kind:'number'}], ()=>setPage(1))
  const filtered = tableModel.rows

  const pages = Math.max(1, Math.ceil(filtered.length / limit)); const current = Math.min(page, pages); const visible = filtered.slice((current - 1) * limit, current * limit)
  const totals = Object.fromEntries(kinds.map((k) => [k, all.reduce((sum, t) => sum + (t.counts[k] || 0), 0)])) as Record<Kind, number>
  const chartColors: Record<Kind, string> = { article: '#3b82f6', manual: '#10b981', monograph: '#8b5cf6', book: '#f59e0b', thesis: '#f06485', dgu: '#2d9aa6' }
  const chartData = kinds.map((kind) => ({ kind, name: labels[kind], count: totals[kind], score: Number(all.reduce((sum, teacher) => sum + scoreFor(teacher, kind), 0).toFixed(2)), color: chartColors[kind] }))
  const chartShort: Record<Kind, string> = { article: 'Maqola', manual: 'Qo‘llanma', monograph: 'Monografiya', book: 'Kitob', thesis: 'Tezis', dgu: 'DGU' }

  function insertFeedbackEmoji(emoji: string) {
    const input = feedbackInput.current
    if (!input || feedbackBusy) return
    const start = input.selectionStart
    const end = input.selectionEnd
    const next = feedbackMessage.slice(0, start) + emoji + feedbackMessage.slice(end)
    if (next.length > 1000) { input.focus(); return }
    setFeedbackMessage(next)
    requestAnimationFrame(() => { input.focus(); input.setSelectionRange(start + emoji.length, start + emoji.length) })
  }
  async function sendFeedback(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!feedbackTeacher || feedbackBusy || !feedbackMessage.trim()) return
    setFeedbackBusy(true); setFeedbackError('')
    try {
      await api(`/department-head/teachers/${feedbackTeacher.id}/feedback`, { method: 'POST', body: JSON.stringify({ message: feedbackMessage.trim() }) })
      setFeedbackNotice(`${feedbackTeacher.name}ga izoh yuborildi.`); setFeedbackTeacher(null); setFeedbackMessage('')
    } catch (e) { setFeedbackError(e instanceof Error ? e.message : 'Izoh yuborilmadi.') } finally { setFeedbackBusy(false) }
  }
  function exportCsv() {
    const escape = (input: string | number) => { const text = String(input); return `"${/^[=+@\-\t\r]/.test(text) ? "'" : ''}${text.replace(/"/g, '""')}"` }
    const rows = [['Kafedra', data?.department.name || ''], ['O‘rin', 'O‘qituvchi', 'Email', 'Maqola', 'Qo‘llanma', 'Monografiya', 'Kitob', 'Tezis', 'DGU', 'Jami ball'], ...filtered.map((t) => [t.rank, t.name, t.email, t.counts.article, t.counts.manual, t.counts.monograph, t.counts.book, t.counts.thesis, t.counts.dgu, t.total])]
    const blob = new Blob(['\uFEFF', rows.map((row) => row.map(escape).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' }); const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = 'kafedra-oqituvchilar-reytingi.csv'; link.click(); URL.revokeObjectURL(url)
  }
  if (!data && !error) return <div className={researchClass("department-rating")}><PageHeading eyebrow="Kafedra faoliyati" title="O‘qituvchilar reytingi" description="O‘qituvchilarning tasdiqlangan ilmiy hujjatlari bo‘yicha" icon={<EmojiEventsOutlinedIcon />} /><ResearchSkeleton variant="department" /></div>
  return <div className={researchClass("department-rating")}>
<PageHeading eyebrow="Kafedra faoliyati" title="O‘qituvchilar reytingi" description={`${data?.department.name || 'Kafedra'} · O‘qituvchilarning tasdiqlangan ilmiy hujjatlari bo‘yicha`} icon={<EmojiEventsOutlinedIcon />} action={<div className="flex flex-wrap gap-2"><Button variant="secondary" disabled={!data} startIcon={<DownloadOutlinedIcon />} onClick={exportCsv}>Hisobot yuklab olish</Button><Button disabled={!data} startIcon={<BarChartOutlinedIcon />} onClick={() => setReport(true)}>Reyting bo‘yicha hisobot</Button></div>} />{feedbackNotice && <div role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">{feedbackNotice}</div>}{error && <div className={researchClass("dr-error")} role="alert">{error} <button onClick={() => setVersion((v) => v + 1)}>Qayta urinish</button></div>}
  {data && <div className="space-y-5 pb-6">
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {[{ label: 'Jami o‘qituvchilar', value: all.length, unit: 'nafar', icon: <GroupsOutlinedIcon />, tone: 'bg-blue-50 text-blue-600' }, { label: 'O‘rtacha reyting', value: all.length ? (total / all.length).toFixed(2) : '0.00', unit: 'ball', icon: <TrendingUpRoundedIcon />, tone: 'bg-emerald-50 text-emerald-600' }, { label: 'Eng yuqori ball', value: highest.toFixed(2), unit: 'ball', icon: <WorkspacePremiumOutlinedIcon />, tone: 'bg-violet-50 text-violet-600' }, { label: 'Eng past ball', value: lowest.toFixed(2), unit: 'ball', icon: <EmojiEventsOutlinedIcon />, tone: 'bg-orange-50 text-orange-500' }].map((item) => <div key={item.label} className="flex min-w-0 items-center gap-4 rounded-2xl border border-slate-100 bg-surface p-4 shadow-sm sm:p-5"><span className={`grid size-12 shrink-0 place-items-center rounded-2xl sm:size-14 ${item.tone}`}>{item.icon}</span><div className="min-w-0"><p className="text-sm font-medium text-slate-500">{item.label}</p><p className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">{item.value} <span className="text-sm font-semibold text-slate-500">{item.unit}</span></p></div></div>)}
    </div>
    <div className="grid gap-4 xl:grid-cols-[1.2fr_1fr]">
      <section className="min-w-0 rounded-2xl border border-slate-100 bg-surface p-5 shadow-sm sm:p-6"><h2 className="text-base font-extrabold text-slate-900 sm:text-lg">Ilmiy ballar tarkibi</h2><p className="mt-1 text-sm text-slate-500">Hujjat turlari bo‘yicha jami hisoblangan ballar</p><div className="mt-5 h-64" role="img" aria-label="Hujjat turlari bo‘yicha jami ballar grafigi"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 5 }}><CartesianGrid stroke="#e9eef5" vertical={false} strokeDasharray="3 4" /><XAxis dataKey="kind" tickFormatter={(key: Kind) => chartShort[key]} tick={{ fontSize: 11, fill: '#718096' }} axisLine={false} tickLine={false} interval={0} /><YAxis allowDecimals tick={{ fontSize: 11, fill: '#718096' }} axisLine={false} tickLine={false} /><Tooltip formatter={(amount) => [`${amount} ball`, 'Jami']} labelFormatter={(key) => labels[key as Kind]} /><Bar dataKey="score" radius={[7, 7, 0, 0]} maxBarSize={48}>{chartData.map((item) => <Cell key={item.kind} fill={item.color} />)}</Bar></BarChart></ResponsiveContainer></div></section>
      <section className="min-w-0 rounded-2xl border border-slate-100 bg-surface p-5 shadow-sm sm:p-6"><h2 className="text-base font-extrabold text-slate-900 sm:text-lg">Hujjatlar bo‘yicha taqsimot</h2><p className="mt-1 text-sm text-slate-500">Tasdiqlangan ilmiy hujjatlar soni</p><div className="mt-4 flex flex-col items-center gap-4 sm:flex-row sm:justify-center"><div className="relative h-52 w-52 shrink-0" role="img" aria-label={`Jami ${documents} ta tasdiqlangan hujjat`}><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={documents ? chartData.filter((item) => item.count > 0) : [{ count: 1, color: '#e9eef5', name: 'Hujjat yo‘q' }]} dataKey="count" nameKey="name" innerRadius={64} outerRadius={94} paddingAngle={documents ? 3 : 0} stroke="none">{(documents ? chartData.filter((item) => item.count > 0) : [{ color: '#e9eef5' }]).map((item, i) => <Cell key={i} fill={item.color} />)}</Pie>{documents > 0 && <Tooltip formatter={(amount) => [`${amount} ta`, 'Hujjatlar']} />}</PieChart></ResponsiveContainer><div className="pointer-events-none absolute inset-0 grid place-content-center text-center"><strong className="text-3xl font-extrabold text-slate-900">{documents}</strong><span className="text-xs font-semibold text-slate-500">ta hujjat</span></div></div><div className="w-full space-y-2.5">{chartData.map((item) => <div key={item.kind} className="flex items-center gap-2.5 text-xs sm:text-sm"><i className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: item.color }} /><span className="min-w-0 flex-1 font-medium text-slate-600">{item.name}</span><strong className="whitespace-nowrap text-slate-800">{item.count} ta</strong><span className="w-12 text-right text-slate-400">{documents ? Math.round(item.count / documents * 100) : 0}%</span></div>)}</div></div></section>
    </div>
    <section className="overflow-hidden rounded-2xl border border-slate-100 bg-surface shadow-sm"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4 sm:p-5"><div><h2 className="text-lg font-extrabold text-slate-900">O‘qituvchilar reytingi</h2><p className="mt-1 text-xs text-slate-500">Tasdiqlangan ilmiy hujjatlar asosida</p></div><div className="flex w-full flex-wrap gap-2 xl:w-auto"><label className="flex min-w-[200px] flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/50 px-3 text-slate-400 xl:w-64"><SearchOutlinedIcon fontSize="small" /><input className="h-10 w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400" aria-label="O‘qituvchini qidirish" placeholder="O‘qituvchi nomi bo‘yicha qidirish..." value={query} onChange={(e) => { setQuery(e.target.value); setPage(1) }} /></label><select className="h-10 rounded-xl border border-slate-200 bg-surface px-3 text-sm font-medium text-slate-600" aria-label="Saralash" value={sort} onChange={(e) => { setSort(e.target.value); setPage(1) }}><option value="rating">Yuqori ball</option><option value="low">Past ball</option><option value="name">F.I.Sh.</option></select><select className="h-10 rounded-xl border border-slate-200 bg-surface px-3 text-sm font-medium text-slate-600" aria-label="Ball bo‘yicha filtr" value={scoreFilter} onChange={(e) => { setScoreFilter(e.target.value); setPage(1) }}><option value="all">Barchasi</option><option value="scored">Ball olganlar</option><option value="zero">Ball olmaganlar</option></select></div></div><div className="overflow-x-auto"><table className="w-full min-w-[1050px] text-left text-sm"><thead className="bg-slate-50 text-xs font-bold text-slate-500"><tr>{['O‘rin', 'O‘qituvchi', 'Maqola', 'Qo‘llanma', 'Monografiya', 'Kitob', 'Tezis', 'DGU', 'Jami ball', 'Amallar'].map((heading) => <th className="whitespace-nowrap px-4 py-4" key={heading}>{heading}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{visible.map((teacher) => { const rank = rankings.findIndex((row) => value(row) === value(teacher)) + 1; return <tr key={teacher.id} className="transition hover:bg-slate-50/70"><td className="px-4 py-3">{rank <= 3 && teacher.total > 0 ? <Medal rank={rank} /> : <span className="font-bold text-slate-500">{teacher.total > 0 ? rank : '—'}</span>}</td><td className="px-4 py-3"><button className="flex items-center gap-3 text-left" onClick={() => setDetails(teacher)}><span className="grid size-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-indigo-100 to-violet-100 text-sm font-extrabold text-indigo-600">{teacher.name.split(' ').slice(0, 2).map((part) => part[0]).join('')}</span><span><b className="block whitespace-nowrap text-slate-800">{teacher.name}</b><small className="block text-xs text-slate-400">{teacher.email}</small></span></button></td>{kinds.map((kind) => <td key={kind} className="whitespace-nowrap px-4 py-3"><span className="font-semibold text-slate-700">{teacher.counts[kind] || 0} ta</span><small className="mt-1 block text-xs text-slate-400">{scoreFor(teacher, kind).toFixed(2)} ball</small></td>)}<td className="px-4 py-3"><span className="inline-flex rounded-xl bg-emerald-50 px-3 py-2 text-sm font-extrabold text-emerald-700">{teacher.total.toFixed(2)}</span></td><td className="px-4 py-3"><div className="flex gap-2"><button className="grid size-9 place-items-center rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100" title="O‘qituvchi tafsilotlari" aria-label={`${teacher.name}: tafsilotlar`} onClick={() => setDetails(teacher)}><VisibilityOutlinedIcon fontSize="small" /></button><button className="grid size-9 place-items-center rounded-xl bg-violet-50 text-violet-600 hover:bg-violet-100" title="Izoh yozish" aria-label={`${teacher.name}: izoh yozish`} onClick={() => { setFeedbackTeacher(teacher); setFeedbackMessage(''); setFeedbackError(''); setFeedbackNotice('') }}><ChatBubbleOutlineRoundedIcon fontSize="small" /></button></div></td></tr> })}</tbody></table></div>{!filtered.length && <div className="px-5 py-12 text-center text-sm text-slate-400">{all.length ? 'Qidiruv va filtrlar bo‘yicha o‘qituvchi topilmadi.' : 'Kafedraga faol o‘qituvchilar hali biriktirilmagan.'}</div>}<footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4 text-xs text-slate-500"><div className="flex items-center gap-3">Sahifada: <PageSizeSelect value={limit} aria-label="Sahifadagi o‘qituvchilar soni" onChange={(e) => { setLimit(Number(e.target.value)); setPage(1) }}>{[10, 20, 50].map((n) => <option key={n} value={n}>{n} ta</option>)}</PageSizeSelect><b>Jami: {filtered.length} ta</b></div><div className="flex items-center gap-3"><button className="rounded-lg border border-slate-200 px-2 py-1 disabled:opacity-40" aria-label="Oldingi sahifa" disabled={current === 1} onClick={() => setPage(current - 1)}>‹</button><strong>{current} / {pages}</strong><button className="rounded-lg border border-slate-200 px-2 py-1 disabled:opacity-40" aria-label="Keyingi sahifa" disabled={current === pages} onClick={() => setPage(current + 1)}>›</button></div></footer></section>
  </div>}

  <Modal open={Boolean(feedbackTeacher)} onClose={() => { if (!feedbackBusy) setFeedbackTeacher(null) }} title="O‘qituvchiga izoh" description={feedbackTeacher?.name} placement="right" size="sm"><form className="flex flex-1 flex-col gap-4 p-5" onSubmit={(event) => void sendFeedback(event)}><label htmlFor="feedback-message" className="text-sm font-semibold text-slate-700">Izoh</label><textarea ref={feedbackInput} id="feedback-message" required maxLength={1000} rows={6} disabled={feedbackBusy} value={feedbackMessage} onChange={(event) => setFeedbackMessage(event.target.value)} placeholder="Masalan: Ilmiy faoliyatingizda yanada faol bo‘ling." className="w-full resize-y rounded-xl border border-slate-200 bg-surface p-3 text-sm text-slate-900 outline-none focus:border-brand-400" /><div className="rounded-xl border border-slate-200 bg-slate-50 p-3"><p className="mb-2 text-xs font-semibold text-slate-500">Emoji qo‘shish</p><div className="flex flex-wrap gap-1.5" role="group" aria-label="Izohga emoji qo‘shish">{feedbackEmojis.map((emoji) => <button type="button" key={emoji.icon} disabled={feedbackBusy} aria-label={emoji.label} title={emoji.label} onMouseDown={(event) => event.preventDefault()} onClick={() => insertFeedbackEmoji(emoji.icon)} className="grid size-9 place-items-center rounded-lg border border-slate-200 bg-surface text-xl transition hover:border-brand-300 hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 disabled:opacity-50">{emoji.icon}</button>)}</div></div><span className="text-right text-xs text-slate-500">{feedbackMessage.length}/1000</span>{feedbackError && <p role="alert" className="text-sm text-rose-700">{feedbackError}</p>}<div className="mt-auto flex justify-end gap-2"><Button variant="secondary" disabled={feedbackBusy} onClick={() => setFeedbackTeacher(null)}>Bekor qilish</Button><Button type="submit" loading={feedbackBusy} disabled={!feedbackMessage.trim()}>Izoh yuborish</Button></div></form></Modal>
  <Modal open={report} onClose={() => setReport(false)} title="Kafedra reytingi hisoboti" description={data?.department.name} size="lg"><div className={researchClass("dr-report")}><div className={researchClass("dr-report-summary")}><div><small>Jami ball</small><b>{total.toFixed(2)}</b></div><div><small>O‘qituvchilar</small><b>{all.length}</b></div><div><small>Tasdiqlangan hujjatlar</small><b>{documents}</b></div></div>{kinds.map((k) => <div className={researchClass("dr-report-line")} key={k}>{icons[k]}<span>{labels[k]}</span><small>{totals[k]} ta</small><b>{all.reduce((sum, teacher) => sum + scoreFor(teacher, k), 0).toFixed(2)} ball</b></div>)}<button className={researchClass("dr-button")} onClick={exportCsv}><DownloadOutlinedIcon />Hisobotni yuklab olish (CSV)</button></div></Modal>
  <Modal open={!!details} onClose={() => setDetails(null)} title={details?.name} description={details?.email} placement="right" size="md">{details && <div className={researchClass("dr-report")}><div className={researchClass("dr-teacher-summary")}><span>Kafedradagi umumiy o‘rin</span><b>{details.rank}-o‘rin</b><small>{details.total.toFixed(2)} ball</small></div>{kinds.map((k) => <div className={researchClass("dr-report-line")} key={k}>{icons[k]}<span>{labels[k]}</span><small>{details.counts[k]} ta</small><b>{scoreFor(details, k).toFixed(2)} ball</b></div>)}<p className={researchClass("dr-hint")}>Yo‘nalishlar: {details.directions.join(', ') || 'Biriktirilmagan'}</p></div>}</Modal>
  </div>
}
