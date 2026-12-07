import { useEffect, useState } from 'react'
import FolderOpenOutlinedIcon from '@mui/icons-material/FolderOpenOutlined'
import PictureAsPdfOutlinedIcon from '@mui/icons-material/PictureAsPdfOutlined'
import { api, apiDownload } from '../../lib/api'
import PageHeading from '../../components/PageHeading'
import Card from '../../components/ui/Card'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import { Skeleton } from '../../components/ui/Skeleton'
import { inputBase } from '../../components/ui/fieldStyles'

type Data = { subjects: { id: string; name: string; code: string }[]; resources: { id: string; subjectId: string; title: string; topic: string; topicCode: string; lessonType: string; teacherName: string; createdAt: string }[] }
const types: Record<string, string> = { lecture: 'Ma’ruza', practice: 'Amaliyot', lab: 'Laboratoriya' }
export default function ResourcesPage() {
  const [data, setData] = useState<Data | null>(null)
  const [subject, setSubject] = useState('')
  const [query, setQuery] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  const [preview, setPreview] = useState<{ url: string; title: string } | null>(null)
  useEffect(() => { let active = true; api<Data>('/nb/student', { silent: true }).then(d => { if (active) setData(d) }).catch(e => { if (active) setError(e.message) }); return () => { active = false } }, [])
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview.url) }, [preview])
  const open = async (id: string, title: string, download: boolean) => { setBusy(id); setError(''); try { const blob = await apiDownload(`/nb/resources/${id}/file`); const url = URL.createObjectURL(blob); if (download) { const link = document.createElement('a'); link.href = url; link.download = 'resurs.pdf'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000) } else setPreview({ url, title }) } catch (e) { setError(e instanceof Error ? e.message : 'Faylni ochib bo‘lmadi.') } finally { setBusy('') } }
  const filtered = (data?.resources || []).filter(r => (!subject || r.subjectId === subject) && `${r.title} ${r.topic} ${r.teacherName}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()))
  return <div className="mx-auto w-full max-w-[1680px] space-y-5 px-3 pb-10 sm:px-4 lg:px-5"><PageHeading eyebrow="O‘quv materiallari" title="Resurslar" description="Guruhingiz fanlariga yuklangan materiallarni o‘qing va yuklab oling." icon={<FolderOpenOutlinedIcon />} />
    {error && <p role="alert" className="rounded-panel bg-rose-50 p-4 text-sm text-rose-700">{error}</p>}
    <Card className="overflow-hidden"><div className="grid gap-4 border-b border-slate-200 p-4 sm:grid-cols-2"><label className="grid gap-2 text-sm font-semibold">Fan<select className={`${inputBase} min-h-11`} value={subject} onChange={e => setSubject(e.target.value)}><option value="">Barcha fanlar</option>{data?.subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label><label className="grid gap-2 text-sm font-semibold">Qidirish<input className={`${inputBase} min-h-11`} value={query} onChange={e => setQuery(e.target.value)} placeholder="Mavzu yoki o‘qituvchi" /></label></div>
    {!data && !error ? <div className="space-y-4 p-5">{[1,2,3,4].map(n => <Skeleton key={n} className="h-16 w-full" />)}</div> : <div className="divide-y divide-slate-100">{filtered.map(r => <div key={r.id} className="flex flex-wrap items-center gap-3 p-4 sm:p-5"><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-rose-50 text-rose-600"><PictureAsPdfOutlinedIcon /></span><div className="min-w-48 flex-1"><p className="text-xs font-semibold text-accent-ink">{data?.subjects.find(s => s.id === r.subjectId)?.name}</p><h2 className="mt-1 font-semibold text-slate-900">{r.title}</h2><p className="mt-1 text-xs leading-5 text-slate-500">{[r.topic, types[r.lessonType], r.topicCode, r.teacherName, new Date(r.createdAt).toLocaleDateString('uz-UZ')].filter(Boolean).join(' · ')}</p></div><div className="flex gap-2"><Button variant="soft" disabled={!!busy} onClick={() => void open(r.id, r.title, false)}>O‘qish</Button><Button variant="secondary" disabled={!!busy} onClick={() => void open(r.id, r.title, true)}>Yuklab olish</Button></div></div>)}{data && !filtered.length && <p className="p-10 text-center text-sm text-slate-500">{query || subject ? 'Filtrga mos resurs topilmadi.' : 'Fanlaringiz uchun hozircha resurs yuklanmagan.'}</p>}</div>}</Card>
    <Modal open={!!preview} onClose={() => setPreview(null)} title={preview?.title || 'Resurs'} description="PDF hujjat" size="wide"><div className="p-3 sm:p-5">{preview && <iframe title={preview.title} src={preview.url} className="h-[75vh] w-full rounded-panel border border-slate-200" />}</div></Modal>
  </div>
}
