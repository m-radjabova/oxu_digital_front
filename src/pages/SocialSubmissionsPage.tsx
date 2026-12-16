import ProcessGuide from '../components/ProcessGuide'
import { inputBase } from '../components/ui/fieldStyles'
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import InstagramIcon from '@mui/icons-material/Instagram'
import YouTubeIcon from '@mui/icons-material/YouTube'
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded'
import SendRoundedIcon from '@mui/icons-material/SendRounded'
import CheckRoundedIcon from '@mui/icons-material/CheckRounded'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import { api } from '../lib/api'
import PageHeading from '../components/PageHeading'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import EmptyState from '../components/ui/EmptyState'
import Modal from '../components/ui/Modal'

type Platform = 'instagram' | 'youtube'
type Status = 'pending' | 'approved' | 'rejected'
type Item = { id: string; platform: Platform; url: string; description: string; status: Status; reviewNote?: string; teacher?: { name: string }; createdAt: string }
type PageData = { items: Item[]; total: number; page: number; pages: number; limit: number; counts: Record<Status | 'all', number> }
const labels = { pending: 'Tekshirilmoqda', approved: 'Tasdiqlangan', rejected: 'Rad etilgan' }
const tones = { pending: 'warning', approved: 'success', rejected: 'danger' } as const
const field = `${inputBase} min-h-11 py-2.5`
const platformName = (platform: Platform) => platform === 'instagram' ? 'Instagram' : 'YouTube'
function PlatformIcon({ platform }: { platform: Platform }) { return platform === 'instagram' ? <InstagramIcon fontSize="small" /> : <YouTubeIcon fontSize="small" /> }
function validLink(platform: Platform, value: string) {
  try { const url = new URL(value.trim()); const domains = platform === 'instagram' ? ['instagram.com', 'www.instagram.com'] : ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be', 'www.youtu.be']; return url.protocol === 'https:' && !url.username && !url.password && domains.includes(url.hostname) && (url.pathname !== '/' || !!url.search) } catch { return false }
}
export default function SocialSubmissionsPage({ review = false }: { review?: boolean }) {
  const [items, setItems] = useState<Item[]>([])
  const [platform, setPlatform] = useState<Platform>('instagram')
  const [url, setUrl] = useState('')
  const [description, setDescription] = useState('')
  const [filter, setFilter] = useState<Status | 'all'>(review ? 'pending' : 'all')
  const [search, setSearch] = useState('')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 })
  const [counts, setCounts] = useState({ all: 0, pending: 0, approved: 0, rejected: 0 })
  const request = useRef<AbortController | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [formError, setFormError] = useState('')
  const [success, setSuccess] = useState('')
  const [busy, setBusy] = useState<string | null>(null)
  const [rejection, setRejection] = useState<Item | null>(null)
  const [note, setNote] = useState('')
  const [reviewError, setReviewError] = useState('')
  const load = useCallback(async () => {
    request.current?.abort()
    const controller = new AbortController()
    request.current = controller
    setLoading(true); setLoadError('')
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(limit), status: filter, search: query })
      const result = await api<PageData>(`/research/social-submissions?${params}`, { signal: controller.signal })
      if (controller.signal.aborted) return
      setItems(result.items); setCounts(result.counts)
      setPagination({ total: result.total, page: result.page, pages: result.pages })
    } catch (e) { if (!controller.signal.aborted) setLoadError((e as Error).message) }
    finally { if (!controller.signal.aborted) setLoading(false) }
  }, [page, limit, filter, query])
  useEffect(() => {
    const timer = window.setTimeout(() => { setQuery(search.trim()); setPage(1) }, 350)
    return () => window.clearTimeout(timer)
  }, [search])
  useEffect(() => {
    let active = true
    void Promise.resolve().then(() => { if (active) void load() })
    return () => { active = false; request.current?.abort() }
  }, [load])
  async function submit(e: FormEvent) {
    e.preventDefault(); setFormError(''); setSuccess('')
    if (!validLink(platform, url)) { setFormError(`${platformName(platform)} post yoki videosining to‘liq HTTPS havolasini kiriting.`); return }
    setBusy('submit')
    try { await api('/research/social-submissions', { method: 'POST', body: JSON.stringify({ platform, url: url.trim(), description }) }); setUrl(''); setDescription(''); setSuccess('Havola tekshirishga yuborildi. Qarorni arizalar ro‘yxatida ko‘rasiz.'); if (filter !== 'all' || page !== 1) { setFilter('all'); setPage(1) } else { await load() } } catch (e) { setFormError((e as Error).message) } finally { setBusy(null) }
  }
  async function decide(item: Item, status: 'approved' | 'rejected') {
    setReviewError(''); setSuccess('')
    if (status === 'rejected' && !note.trim()) { setReviewError('O‘qituvchi nimani tuzatishi kerakligini yozing.'); return }
    setBusy(item.id)
    try { await api(`/research/social-submissions/${item.id}/review`, { method: 'PATCH', body: JSON.stringify({ status, note: status === 'rejected' ? note.trim() : '' }) }); setRejection(null); setSuccess(status === 'approved' ? 'Ariza tasdiqlandi. Ustama hisobiga kiritildi.' : 'Ariza rad etildi. Sabab o‘qituvchiga ko‘rinadi.'); await load() } catch (e) { setReviewError((e as Error).message) } finally { setBusy(null) }
  }
  const visible = items
  return <div className="mx-auto w-full max-w-7xl pb-8">
    <PageHeading eyebrow={review ? 'Ilmiy bo‘lim · Tekshiruv' : 'O‘qituvchi · Ijtimoiy tarmoqlar'} title="Instagram / YouTube" description={review ? 'Yuborilgan post va videolarni ko‘rib chiqing, so‘ng ariza bo‘yicha qaror bering.' : 'Post yoki video havolasini yuboring va ilmiy bo‘lim qarorini shu yerda kuzating.'} icon={<YouTubeIcon />} />
    <ProcessGuide steps={review ? [{ title: 'Havolani oching', detail: 'Yuborilgan post yoki video bilan tanishing.' }, { title: 'Qaror bering', detail: 'Tasdiqlang yoki tuzatish uchun sabab yozing.' }, { title: 'Natija hisobga tushadi', detail: 'Tasdiqlangan ariza ustamaga avtomatik qo‘shiladi.' }] : [{ title: 'Havolani yuboring', detail: 'Instagram yoki YouTube materialini kiriting.' }, { title: 'Tekshiruvni kuzating', detail: 'Ilmiy bo‘lim qarori ariza yonida ko‘rinadi.' }, { title: 'Ustamani ko‘ring', detail: 'Tasdiqdan keyin profilingizdagi maosh hisobini oching.' }]} />
    {success && <p role="status" className="mb-5 flex items-start gap-2 rounded-control border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"><CheckRoundedIcon fontSize="small" />{success}</p>}
    <div className={`grid items-start gap-6 ${!review ? 'lg:grid-cols-[minmax(280px,360px)_minmax(0,1fr)]' : ''}`}>
      {!review && <Card className="p-5 sm:p-6 lg:sticky lg:top-5"><h2 className="text-lg font-semibold text-slate-900">Yangi havola</h2><p className="mt-1 text-sm leading-6 text-slate-500">Platformani tanlang va havolani joylashtiring.</p><form onSubmit={submit} className="mt-5 space-y-5">
        <fieldset disabled={busy === 'submit'}><legend className="mb-2 text-sm font-medium text-slate-700">Platforma</legend><div className="grid grid-cols-2 gap-2">{(['instagram', 'youtube'] as const).map(value => <label key={value} className={`flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-control border text-sm font-medium transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-focus-ring ${platform === value ? 'border-brand-400 bg-brand-50 text-brand-700' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}><input className="sr-only" type="radio" name="platform" value={value} checked={platform === value} onChange={() => { setPlatform(value); setFormError('') }} /><PlatformIcon platform={value} />{platformName(value)}</label>)}</div></fieldset>
        <div><label htmlFor="social-url" className="mb-2 block text-sm font-medium text-slate-700">{platformName(platform)} havolasi <span className="text-rose-600">*</span></label><input id="social-url" required type="url" disabled={busy === 'submit'} maxLength={2000} className={field} placeholder={platform === 'instagram' ? 'https://www.instagram.com/p/...' : 'https://youtu.be/...'} value={url} onChange={e => { setUrl(e.target.value); setFormError('') }} aria-invalid={!!formError} aria-describedby={formError ? 'social-form-error' : 'social-url-help'} /><p id="social-url-help" className="mt-2 text-xs leading-5 text-slate-500">Profil emas, tekshiriladigan post, reels yoki videoning havolasini kiriting.</p></div>
        <div><label htmlFor="social-description" className="mb-2 block text-sm font-medium text-slate-700">Qisqacha izoh <span className="font-normal text-slate-400">· ixtiyoriy</span></label><textarea id="social-description" rows={3} disabled={busy === 'submit'} maxLength={500} className={`${field} resize-y`} placeholder="Post yoki video nima haqida?" value={description} onChange={e => setDescription(e.target.value)} /><p className="mt-1 text-right text-xs text-slate-400">{description.length}/500</p></div>
        {formError && <p id="social-form-error" role="alert" className="text-sm text-rose-700">{formError}</p>}
        <Button type="submit" fullWidth loading={busy === 'submit'} loadingText="Yuborilmoqda…" startIcon={<SendRoundedIcon fontSize="small" />}>Tekshirishga yuborish</Button>
        <p className="border-t border-slate-100 pt-4 text-xs leading-6 text-slate-500"><strong className="text-slate-700">Ustama qanday hisoblanadi?</strong><br />Ilmiy bo‘lim tasdiqlagan oyda 5% beriladi. Bir oyda bir nechta havola tasdiqlansa ham ushbu ustama jami 5% bo‘ladi.</p>
      </form></Card>}
      <Card className="overflow-hidden"><div className="border-b border-slate-200 p-5 sm:p-6"><h2 className="text-lg font-semibold text-slate-900">{review ? 'Arizalarni tekshirish' : 'Mening arizalarim'}</h2><p className="mt-1 text-sm text-slate-500">{review ? 'Avval havolani ochib, material bilan tanishing.' : 'Yuborilgan havolalar va tekshiruv natijalari.'}</p><div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Ariza holati">{(['all', 'pending', 'approved', 'rejected'] as const).map(value => <button key={value} aria-pressed={filter === value} onClick={() => { setFilter(value); setPage(1) }} className={`min-h-11 rounded-control px-3 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring ${filter === value ? 'bg-brand-50 text-brand-700 ring-1 ring-brand-200' : 'text-slate-500 hover:bg-slate-50'}`}>{value === 'all' ? 'Barchasi' : value === 'pending' && review ? 'Kutilmoqda' : labels[value]}{!loading && !loadError && <span className="ml-1.5 tabular-nums">{counts[value]}</span>}</button>)}</div>{review && <div className="relative mt-4"><SearchRoundedIcon className="pointer-events-none absolute left-3 top-3 text-slate-400" fontSize="small" /><input aria-label="Arizalarni qidirish" type="search" placeholder="O‘qituvchi, platforma yoki izoh bo‘yicha qidirish" className={`${field} pl-10`} value={search} maxLength={200} onChange={e => setSearch(e.target.value)} /></div>}</div>
        {reviewError && !rejection && <p role="alert" className="m-5 text-sm text-rose-700">{reviewError}</p>}
        {loading ? <div role="status" className="space-y-4 p-6"><span className="text-sm text-slate-500">Arizalar yuklanmoqda…</span>{[1,2,3].map(n => <div key={n} className="h-16 animate-pulse rounded-control bg-slate-100 motion-reduce:animate-none" />)}</div> : loadError ? <div role="alert" className="p-6"><p className="mb-3 text-sm text-rose-700">{loadError}</p><Button variant="secondary" onClick={() => void load()}>Qayta urinish</Button></div> : !visible.length ? <EmptyState title={counts.all || query ? 'Bu holatda ariza topilmadi' : 'Hozircha arizalar yo‘q'} description={counts.all || query ? 'Boshqa holatni tanlang yoki qidiruvni o‘zgartiring.' : review ? 'O‘qituvchilar yuborgan havolalar shu yerda paydo bo‘ladi.' : 'Birinchi havolangizni forma orqali tekshirishga yuboring.'} action={filter !== 'all' || query ? <Button variant="secondary" onClick={() => { setSearch(''); setQuery(''); setFilter('all'); setPage(1) }}>Barcha arizalarni ko‘rish</Button> : undefined} /> : <div className="divide-y divide-slate-100">{visible.map(item => <article key={item.id} className="p-5 sm:p-6"><div className="flex flex-wrap items-start justify-between gap-3"><div className="flex min-w-0 items-center gap-3"><span className={`grid size-10 shrink-0 place-items-center rounded-control ${item.platform === 'instagram' ? 'bg-fuchsia-50 text-fuchsia-700' : 'bg-red-50 text-red-600'}`}><PlatformIcon platform={item.platform} /></span><div className="min-w-0"><h3 className="break-words text-sm font-semibold text-slate-900">{review ? item.teacher?.name || 'O‘qituvchi' : platformName(item.platform)}</h3><p className="mt-1 text-xs text-slate-500">{review && `${platformName(item.platform)} · `}{new Date(item.createdAt).toLocaleDateString('uz-UZ', { timeZone: 'Asia/Tashkent', day: 'numeric', month: 'short', year: 'numeric' })}</p></div></div><Badge tone={tones[item.status]} dot>{labels[item.status]}</Badge></div>{item.description && <p className="mt-3 break-words text-sm leading-6 text-slate-600">{item.description}</p>}<a href={item.url} title={item.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-control text-sm font-semibold text-brand-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring">{platformName(item.platform)}da ochish<OpenInNewRoundedIcon fontSize="small" /><span className="sr-only"> (yangi oynada)</span></a>{item.reviewNote && <div className={`mt-3 whitespace-pre-wrap break-words rounded-control p-3 text-sm leading-6 ${item.status === 'rejected' ? 'bg-rose-50 text-rose-800' : 'bg-slate-50 text-slate-600'}`}><strong className="mb-1 block">{item.status === 'rejected' ? 'Rad etish sababi' : 'Qaror izohi'}</strong>{item.reviewNote}</div>}{review && item.status === 'pending' && <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-4"><Button loading={busy === item.id} disabled={!!busy} loadingText="Saqlanmoqda…" startIcon={<CheckRoundedIcon fontSize="small" />} onClick={() => void decide(item, 'approved')}>Tasdiqlash</Button><Button variant="dangerSoft" disabled={!!busy} onClick={() => { setRejection(item); setNote(''); setReviewError('') }}>Rad etish</Button></div>}</article>)}</div>}
        {!loading && !loadError && <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 p-5"><label className="flex items-center gap-2 text-sm text-slate-600">Sahifada<select aria-label="Sahifadagi arizalar soni" disabled={!!busy} className={`${field} w-auto`} value={limit} onChange={e => { setLimit(Number(e.target.value)); setPage(1) }}>{[10, 20, 50].map(value => <option key={value} value={value}>{value} ta</option>)}</select></label><p className="text-xs text-slate-500">{pagination.total ? `${(pagination.page - 1) * limit + 1}–${Math.min(pagination.page * limit, pagination.total)} / ${pagination.total} ta ariza` : '0 ta ariza'}</p><nav aria-label="Ariza sahifalari" className="flex items-center gap-2"><Button variant="secondary" disabled={!!busy || pagination.page <= 1} onClick={() => setPage(pagination.page - 1)}>Oldingi</Button><span className="text-sm tabular-nums text-slate-600" aria-live="polite">{pagination.page} / {pagination.pages}</span><Button variant="secondary" disabled={!!busy || pagination.page >= pagination.pages} onClick={() => setPage(pagination.page + 1)}>Keyingi</Button></nav></div>}
      </Card>
    </div>
    <Modal open={!!rejection} onClose={() => { if (!busy) setRejection(null) }} placement="center" size="sm" title="Arizani rad etish" description="Sabab o‘qituvchiga ko‘rinadi. Qaysi joyini tuzatish kerakligini aniq yozing."><form className="space-y-4 p-5 sm:p-6" onSubmit={e => { e.preventDefault(); if (rejection) void decide(rejection, 'rejected') }}><label className="block text-sm font-medium text-slate-700" htmlFor="rejection-note">Rad etish sababi</label><textarea autoFocus id="rejection-note" required rows={4} maxLength={1000} disabled={!!busy} className={field} value={note} onChange={e => setNote(e.target.value)} placeholder="Masalan, havola ochilmadi. Post hammaga ochiq ekanini tekshiring." />{reviewError && <p role="alert" className="text-sm text-rose-700">{reviewError}</p>}<div className="flex justify-end gap-2"><Button variant="secondary" disabled={!!busy} onClick={() => setRejection(null)}>Bekor qilish</Button><Button type="submit" variant="danger" loading={!!busy} loadingText="Saqlanmoqda…">Rad etish</Button></div></form></Modal>
  </div>
}
