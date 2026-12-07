import PageSizeSelect from '../../components/ui/PageSizeSelect'
import PageHeading from '../../components/PageHeading'
import { useColumnTable } from '../../hooks/useColumnTable'
import TableFilters from '../../components/ui/TableFilters'
import { researchClass } from '../../components/research/researchStyles'
import ResearchSkeleton from '../../components/research/ResearchSkeleton'
import { useEffect, useRef, useState } from 'react'
import FolderOutlinedIcon from '@mui/icons-material/FolderOutlined'
import ScheduleOutlinedIcon from '@mui/icons-material/ScheduleOutlined'
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlineRounded'
import HighlightOffOutlinedIcon from '@mui/icons-material/HighlightOffOutlined'
import StarOutlineRoundedIcon from '@mui/icons-material/StarOutlineRounded'
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined'
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined'
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded'
import ApartmentOutlinedIcon from '@mui/icons-material/ApartmentOutlined'
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined'
import SellOutlinedIcon from '@mui/icons-material/SellOutlined'
import { api, apiDownload } from '../../lib/api'
import { useDebounce } from '../../hooks/useDebounce'

type Doc = { contractNumber?: string; partnerOrganization?: string; contractAmount?: number; certificateType?: string; certificateTitle?: string; certificateNumber?: string; issuingOrganization?: string; score: number; id: string; kind?: string; documentName: string; author: string; teacher?: { id: string; name: string; email: string }; department?: { id: string; name: string }; publishedAt: string; createdAt: string; status?: string; reviewNote?: string; reviewedAt?: string; reviewedBy?: { name: string }; topic?: string; journal?: string; monographTitle?: string; publisher?: string; thesisType?: 'national' | 'international'; conferenceName?: string; conferenceLocation?: string; withStudent?: boolean; articleType?: string; issn?: string; pages?: string; url?: string; coauthors?: string; authorCount?: number; pageCount?: number; impactFactor?: number; scopus?: boolean }
const labels: Record<string, string> = { article: 'Maqola', manual: 'O‘quv qo‘llanma', monograph: 'Monografiya', book: 'Kitob', thesis: 'Tezis', dgu: 'DGU / patent', contract: 'Xo‘jalik shartnomasi' }
const points: Record<string, number> = { article: 1, manual: 4, monograph: 5, book: 6, thesis: 1, dgu: 2, contract: 0 }
const statuses = [{ key: 'pending', label: 'Tasdiqlashda', icon: <ScheduleOutlinedIcon /> }, { key: 'approved', label: 'Tasdiqlangan', icon: <CheckCircleOutlineIcon /> }, { key: 'rejected', label: 'Rad etilgan', icon: <HighlightOffOutlinedIcon /> }, { key: 'all', label: 'Barchasi', icon: <FolderOutlinedIcon /> }]
const statusOf = (doc: Doc) => doc.status || 'pending'
const scoreOf = (doc: Doc) => doc.score
const dateLabel = (value: string) => new Date(value).toLocaleString('uz-UZ', { timeZone: 'Asia/Tashkent', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
type DocumentPage = {
  items: Doc[]
  page: number
  total: number
  counts: Record<string, number>
  years: string[]
  departments: { id: string; name: string }[]
}
export default function ResearchReviewPage() {
  const [summary, setSummary] = useState<DocumentPage | null>(null)
  const [columns, setColumns] = useState<import('@tanstack/react-table').ColumnFiltersState>([])
  const [sortOrder, setSortOrder] = useState('')
  const [serverList, setList] = useState<Doc[]>([])
  const [revision, setRevision] = useState(0)
  const [loading, setLoading] = useState(true)
  const [settledListKey, setSettledListKey] = useState('')
  const [error, setError] = useState('')
  const [selected, setSelected] = useState<Doc | null>(null)
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [filter, setFilter] = useState('pending')
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search)
  const [kind, setKind] = useState('all')
  const [department, setDepartment] = useState('all')
  const [year, setYear] = useState('all')
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [notice, setNotice] = useState('')
  const listKey = JSON.stringify([debouncedSearch, kind, department, filter, year, revision, page, limit, columns, sortOrder])
  const listLoading = settledListKey !== listKey || search !== debouncedSearch
  const panelRef = useRef<HTMLElement>(null)
  const noteRef = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    let active = true
    const [sort = '', order = 'asc'] = sortOrder.split(':')
    const params = new URLSearchParams({ search: debouncedSearch, kind, department, status: filter, year, page: String(page), limit: String(limit), sort, order })
    for (const { id, value } of columns) {
      if (id === 'score' && Array.isArray(value)) {
        if (value[0] != null) params.set('min', String(value[0]))
        if (value[1] != null) params.set('max', String(value[1]))
      } else {
        params.set(id === 'kind' ? 'kindLabel' : id, String(value))
      }
    }
    api<unknown>(`/research/documents?${params}`)
      .then(data => {
        if (!active) return
        if (!data || typeof data !== 'object' || Array.isArray(data) ||
            !('items' in data) || !Array.isArray(data.items) ||
            !('counts' in data) || !data.counts || typeof data.counts !== 'object' ||
            !('years' in data) || !Array.isArray(data.years) ||
            !('departments' in data) || !Array.isArray(data.departments) ||
            !('page' in data) || typeof data.page !== 'number' ||
            !('total' in data) || typeof data.total !== 'number') {
          throw new Error('Server javobi yangilanmagan. Backendni qayta ishga tushiring va qayta urinib ko‘ring.')
        }
        const result = data as DocumentPage
        setSummary(result)
        setList(result.items)
        if (result.page !== page) setPage(result.page)
        setError('')
      })
      .catch(e => { if (active) { setList([]); setError(e.message) } })
      .finally(() => { if (active) { setSettledListKey(listKey); setLoading(false) } })
    return () => { active = false }
  }, [debouncedSearch, kind, department, filter, year, listKey, page, limit, columns, sortOrder])
  function open(doc: Doc, reject = false) { if (busy) return; setSelected(doc); setNote(''); setError(''); setNotice(''); requestAnimationFrame(() => { if (window.innerWidth < 1200) panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); if (reject) noteRef.current?.focus() }) }
  async function review(status: 'approved' | 'rejected') {
    if (!selected || busy) return
    if (status === 'rejected' && !note.trim()) { setError('Rad etish sababini kiriting.'); noteRef.current?.focus(); return }
    setBusy(true); setError(''); setNotice('')
    try {
      await api(`/research/documents/${selected.id}/review`, { method: 'PATCH', body: JSON.stringify({ status, note }) })
      // Reflect a successful review immediately, even if the following refresh fails.
      const updated = { ...selected, status, reviewNote: note }
      setSelected(updated)
      setList((current) => current.filter((doc) => doc.id !== updated.id || filter === 'all' || filter === status).map((doc) => doc.id === updated.id ? updated : doc))
      setRevision((current) => current + 1)
      setNotice(status === 'approved' ? `Hujjat tasdiqlandi. O‘qituvchi reytingiga ${scoreOf(selected)} ball qo‘shildi.` : 'Hujjat sabab ko‘rsatilgan holda rad etildi.')
    } catch (e) { setError(e instanceof Error ? e.message : 'Amal bajarilmadi.') } finally { setBusy(false) }
  }
  async function download(doc: Doc) { setDownloading(true); setError(''); try { const blob = await apiDownload(`/research/documents/${doc.id}/file`); const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = 'hujjat.pdf'; link.click(); URL.revokeObjectURL(url) } catch (e) { setError(e instanceof Error ? e.message : 'PDF yuklanmadi.') } finally { setDownloading(false) } }
  const years = summary?.years || []
  const departments = summary?.departments || []
  const counts = (status: string) => summary?.counts?.[status] ?? 0
  const totalScore = counts('points')
  const tableModel = useColumnTable(serverList, [
    {id:'name',label:'Hujjat',value:r=>r.documentName},
    {id:'teacher',label:'O‘qituvchi',value:r=>r.teacher?.name||''},
    {id:'kind',label:'Turi',value:r=>labels[r.kind||'article'],kind:'select',options:Object.values(labels).map(label=>({value:label,label}))},
    {id:'departmentName',label:'Kafedra',value:r=>r.department?.name||'—',kind:'select',options:[...departments.map(d=>d.name),'—'].map(label=>({value:label,label}))},
    {id:'score',label:'Ball',value:r=>scoreOf(r),kind:'number'}
  ],()=>setPage(1), {filters:columns,onFiltersChange:setColumns})
  const total = summary?.total ?? 0
  const pages = Math.max(1, Math.ceil(total / limit))
  const current = page
  const visible = serverList
  const selectedStatus = selected ? statusOf(selected) : ''
  if (loading) return <div className={researchClass("research-review")}><PageHeading eyebrow="Ilmiy faoliyat" title="Hujjatlarni tasdiqlash" description="O‘qituvchilar yuklagan hujjatlarni ko‘rib chiqish, tasdiqlash va ball berish." icon={<FolderOutlinedIcon />} /><ResearchSkeleton variant="review" /></div>
  return <div className={researchClass("research-review")}><PageHeading eyebrow="Ilmiy faoliyat" title="Hujjatlarni tasdiqlash" description="O‘qituvchilar yuklagan hujjatlarni ko‘rib chiqish, tasdiqlash va ball berish." icon={<FolderOutlinedIcon />} action={<div className={researchClass("rr-period")}><label><CalendarMonthOutlinedIcon /><select aria-label="O‘quv yili" value={year} onChange={(e) => { setYear(e.target.value); setPage(1) }}><option value="all">Barcha davrlar</option>{years.map((y) => <option key={y} value={y}>{y}–{Number(y) + 1} o‘quv yili</option>)}</select></label></div>} /><div className={researchClass(`rr-layout ${selected ? 'has-selection' : ''}`)}><main className={researchClass("rr-main")}>
    <div className={researchClass("rr-stats")}>{[{ key: 'pending', value: counts('pending'), label: 'Tasdiqlashda', icon: <ScheduleOutlinedIcon /> }, { key: 'approved', value: counts('approved'), label: 'Tasdiqlangan', icon: <CheckCircleOutlineIcon /> }, { key: 'rejected', value: counts('rejected'), label: 'Rad etilgan', icon: <HighlightOffOutlinedIcon /> }, { key: 'points', value: totalScore, label: 'Jami berilgan ball', icon: <StarOutlineRoundedIcon /> }].map((stat) => <div className={researchClass(`rr-stat ${stat.key}`)} key={stat.key}><span>{stat.icon}</span><div><b>{loading ? '—' : stat.value}{stat.key !== 'points' && <small> ta</small>}</b><p>{stat.label}</p></div></div>)}</div>
    <div className={researchClass("rr-tabs")} role="group" aria-label="Hujjat holati">{statuses.map((s) => <button key={s.key} aria-pressed={filter === s.key} className={researchClass(filter === s.key ? 'active' : '')} onClick={() => { if (filter !== s.key) { setError(''); setFilter(s.key); setPage(1) } }}>{listLoading && filter === s.key ? <i className="size-4 shrink-0 animate-spin rounded-full border-2 border-current border-r-transparent" aria-hidden="true" /> : s.icon}{s.label}<span>{counts(s.key)}</span></button>)}</div>
    <div className={researchClass("rr-filters")}><label className={researchClass("rr-search")}><SearchOutlinedIcon /><input maxLength={200} value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} aria-label="Hujjat yoki o‘qituvchini qidirish" placeholder="O‘qituvchi, hujjat nomi yoki turi bo‘yicha qidirish..." /></label><select aria-label="Hujjat turi" value={kind} onChange={(e) => { setKind(e.target.value); setPage(1) }}><option value="all">Barcha turlar</option>{Object.entries(labels).map(([key, label]) => <option value={key} key={key}>{label}</option>)}</select><select aria-label="Kafedra" value={department} onChange={(e) => { setDepartment(e.target.value); setPage(1) }}><option value="all">Barcha kafedralar</option>{departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></div>
    {error && !selected && <p className={researchClass("rr-error")} role="alert">{error}</p>}
    <section className={researchClass("rr-table-panel")} aria-busy={listLoading}><TableFilters model={tableModel} /><label className="flex items-center gap-2 px-4 py-2 text-sm">Saralash<select value={sortOrder} onChange={e => { setSortOrder(e.target.value); setPage(1) }}><option value="">Asl tartib</option>{tableModel.fields.flatMap(field => ['asc', 'desc'].map(order => <option key={field.id + order} value={field.id + ':' + order}>{field.label} {order === 'asc' ? '↑' : '↓'}</option>))}</select></label><div className={researchClass("rr-scroll")}><table><thead><tr>{['#', 'O‘qituvchi', 'Hujjat nomi', 'Turi', 'Yuklangan sana', 'Ball', 'Holat', 'Amallar'].map((heading) => <th key={heading}>{heading}</th>)}</tr></thead><tbody>{!listLoading && visible.map((doc, index) => <tr key={doc.id} className={researchClass(selected?.id === doc.id ? 'selected' : '')}><td>{(current - 1) * limit + index + 1}</td><td><div className={researchClass("rr-person")}><span>{(doc.teacher?.name || '?')[0]}</span><div><b>{doc.teacher?.name || 'Hisob topilmadi'}</b><small>{doc.department?.name || 'Kafedra ko‘rsatilmagan'}</small></div></div></td><td><button className={researchClass("rr-document")} onClick={() => open(doc)}><span className={researchClass("rr-pdf")}>PDF</span><b>{doc.documentName}</b></button></td><td><span className={researchClass(`rr-kind ${doc.kind || 'article'}`)}>{labels[doc.kind || 'article']}</span></td><td className={researchClass("rr-date")}>{dateLabel(doc.createdAt)}</td><td><span className={researchClass(`rr-score ${statusOf(doc) === 'rejected' ? 'muted' : ''}`)}>{statusOf(doc) === 'rejected' ? '0' : `+${scoreOf(doc)}`} ball</span></td><td><span className={researchClass(`rr-status ${statusOf(doc)}`)}>{statuses.find((s) => s.key === statusOf(doc))?.icon}{statuses.find((s) => s.key === statusOf(doc))?.label}</span></td><td><div className={researchClass("rr-actions")}><button disabled={busy} title="Hujjatni ko‘rish" aria-label={`${doc.documentName}: ko‘rish`} onClick={() => open(doc)}><VisibilityOutlinedIcon /></button>{statusOf(doc) === 'pending' && <><button disabled={busy} title="Tasdiqlash uchun tekshirish" aria-label="Tasdiqlash uchun tekshirish" onClick={() => open(doc)}><CheckCircleOutlineIcon /></button><button disabled={busy} title="Rad etish sababini yozish" aria-label="Rad etish sababini yozish" onClick={() => open(doc, true)}><CloseRoundedIcon /></button></>}</div></td></tr>)}</tbody></table></div>{listLoading ? <div className={researchClass("rr-empty")} role="status"><i className="size-7 animate-spin rounded-full border-[3px] border-brand-200 border-t-brand-600" aria-hidden="true" /><p>Filtrlar bo‘yicha hujjatlar yangilanmoqda...</p></div> : !error && !visible.length && <div className={researchClass("rr-empty")}><FolderOutlinedIcon /><p>Tanlangan filtrlar bo‘yicha hujjat topilmadi.</p><button onClick={() => { setSearch(''); setKind('all'); setDepartment('all'); setYear('all'); setFilter('all'); tableModel.table.resetColumnFilters(); setSortOrder(''); setPage(1) }}>Barcha hujjatlarni ko‘rish</button></div>}<footer className={researchClass("rr-footer")}><div>Sahifada: <PageSizeSelect aria-label="Sahifadagi hujjatlar soni" value={limit} onChange={(e) => { setLimit(Number(e.target.value)); setPage(1) }}>{[10, 20, 50].map((n) => <option key={n} value={n}>{n} ta</option>)}</PageSizeSelect><b>{listLoading ? 'Natijalar yangilanmoqda...' : `Jami: ${total} ta`}</b></div><div className={researchClass("rr-pages")}><button disabled={listLoading || current === 1} onClick={() => setPage(current - 1)} aria-label="Oldingi sahifa">‹</button><b>{current}</b><span>/ {pages}</span><button disabled={listLoading || current === pages} onClick={() => setPage(current + 1)} aria-label="Keyingi sahifa">›</button></div></footer></section>
  </main><aside ref={panelRef} className={researchClass("rr-details")} aria-label="Hujjat tafsilotlari"><div className={researchClass("rr-details-title")}><h2>{selected ? 'Hujjat tafsilotlari' : 'Baholash mezonlari'}</h2>{selected && <button disabled={busy} onClick={() => { setSelected(null); setError(''); setNotice('') }} aria-label="Tafsilotlarni yopish"><CloseRoundedIcon /></button>}</div>
    {selected ? <><div className={researchClass("rr-file-card")}><span className={researchClass("rr-pdf large")}>PDF</span><div><b>{selected.documentName}</b><small>{labels[selected.kind || 'article']} · PDF hujjat</small></div><button aria-label="PDF yuklab olish" title="PDF yuklab olish" disabled={downloading} onClick={() => void download(selected)}><DownloadOutlinedIcon /></button></div><dl className={researchClass("rr-metadata")}>{[{ icon: <PersonOutlineRoundedIcon />, label: 'O‘qituvchi', value: selected.teacher?.name }, { icon: <ApartmentOutlinedIcon />, label: 'Kafedra', value: selected.department?.name }, { icon: <SellOutlinedIcon />, label: 'Hujjat turi', value: labels[selected.kind || 'article'] }, { icon: <CalendarMonthOutlinedIcon />, label: 'Yuklangan sana', value: dateLabel(selected.createdAt) }].map((field) => <div key={field.label}><dt>{field.icon}{field.label}:</dt><dd>{field.value || '—'}</dd></div>)}</dl><section className={researchClass("rr-assessment")}><header><StarOutlineRoundedIcon /><h3>Avtomatik baholash</h3><b>+{scoreOf(selected)} ball</b></header><div><CheckCircleOutlineIcon /><span>{labels[selected.kind || 'article']}</span><strong>+{scoreOf(selected)} ball</strong></div><p>DGUga o‘quv yilida bir marta 2 ball beriladi. Tezislar turiga qarab baholanadi. {selectedStatus === 'approved' ? 'Ushbu ball reytingga qo‘shilgan.' : selectedStatus === 'rejected' ? 'Hujjat rad etilgan, reytingga ball qo‘shilmagan.' : 'Tasdiqlaganingizdan so‘ng reytingga qo‘shiladi.'}</p></section><details className={researchClass("rr-extra")}><summary>Qo‘shimcha ma’lumotlar</summary><dl>{Object.entries({ 'Shartnoma raqami': selected.contractNumber, 'Hamkor tashkilot': selected.partnerOrganization, 'Shartnoma summasi': selected.contractAmount == null ? undefined : `${selected.contractAmount.toLocaleString('uz-UZ')} so‘m`, 'Guvohnoma turi': selected.certificateType ? ({ dgu: 'DGU', invention: 'Ixtiro', utility_model: 'Foydali model', industrial_design: 'Sanoat namunasi' } as Record<string, string>)[selected.certificateType] : undefined, 'Guvohnoma nomi': selected.certificateTitle, 'Guvohnoma raqami': selected.certificateNumber, 'Bergan tashkilot': selected.issuingOrganization, 'Muallif': selected.author, 'Hammualliflar': selected.coauthors, 'Mualliflar soni': selected.authorCount, [selected.kind === 'book' ? 'Kitobning nomlanishi' : 'Monografiyaning nomlanishi']: selected.monographTitle, 'Nashriyot': selected.publisher, 'Tezis turi': selected.kind === 'thesis' ? (selected.thesisType === 'national' ? 'Respublika' : 'Xalqaro') : undefined, 'Konferensiya': selected.conferenceName, 'O‘tkazilgan joy': selected.conferenceLocation, 'Talaba bilan': selected.kind === 'thesis' ? (selected.withStudent ? 'Ha' : 'Yo‘q') : undefined, 'Scopus': selected.kind === 'thesis' ? (selected.scopus ? 'Ha' : 'Yo‘q') : undefined, 'Mavzu': selected.topic, 'Jurnal': selected.journal, [['monograph', 'book'].includes(selected.kind || '') ? 'Chop etishga ruxsat sanasi' : 'Chop etilgan sana']: selected.publishedAt?.slice(0, 10), 'ISSN': selected.issn, 'Betlar': selected.pages, 'Betlar soni': selected.pageCount, 'Impakt faktori': selected.impactFactor, 'Internet manzili': selected.url }).filter(([, value]) => value !== undefined && value !== '').map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></details>
    {selectedStatus === 'pending' ? <><label className={researchClass("rr-note")}>Izoh <small>(rad etishda majburiy)</small><textarea ref={noteRef} disabled={busy} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Izoh yoki rad etish sababini yozing..." /><span>{note.length}/1000</span></label>{error && <p role="alert" className={researchClass("rr-error")}>{error}</p>}<div className={researchClass("rr-decisions")}><button className={researchClass("approve")} disabled={busy} onClick={() => void review('approved')}><CheckCircleOutlineIcon />{busy ? 'Saqlanmoqda...' : 'Tasdiqlash'}</button><button className={researchClass("reject")} disabled={busy} onClick={() => void review('rejected')}><CloseRoundedIcon />Rad etish</button></div></> : <div className={researchClass(`rr-outcome ${selectedStatus}`)}><b>{selectedStatus === 'approved' ? 'Hujjat tasdiqlangan' : 'Hujjat rad etilgan'}</b>{selected.reviewNote && <p>{selected.reviewNote}</p>}{selected.reviewedBy && <small>{selected.reviewedBy.name}{selected.reviewedAt ? ` · ${dateLabel(selected.reviewedAt)}` : ''}</small>}</div>}{notice && <p role="status" className={researchClass("rr-notice")}>{notice}</p>}{error && selectedStatus !== 'pending' && <p role="alert" className={researchClass("rr-error")}>{error}</p>}</> : <><div className={researchClass("rr-rules")}>{Object.entries(labels).map(([key, label]) => <div key={key}><span>{label}</span><b>{key === 'thesis' ? '0,5 / 1' : points[key]} ball</b></div>)}</div><div className={researchClass("rr-select-prompt")}><VisibilityOutlinedIcon /><p>Tekshirish uchun jadvaldan hujjatni tanlang.</p></div></>}
  </aside></div></div>
}
