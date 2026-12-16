import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import FolderOpenOutlinedIcon from '@mui/icons-material/FolderOpenOutlined'
import ScheduleOutlinedIcon from '@mui/icons-material/ScheduleOutlined'
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined'
import FactCheckOutlinedIcon from '@mui/icons-material/FactCheckOutlined'
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined'
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded'
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined'
import useAuth from '../../hooks/useAuth'
import useNow from '../../hooks/useNow'
import { tashkentWallTime } from '../../utils/date'
import { api } from '../../lib/api'
import { subscribeToRealtime } from '../../lib/realtime'
import DashboardHero from '../../components/dashboard/DashboardHero'
import QuickActions from '../../components/dashboard/QuickActions'
import MetricCard from '../../components/ui/MetricCard'
import Card, { SectionHeader } from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import { SkeletonRows } from '../../components/ui/Skeleton'
import { buttonClass } from '../../components/ui/buttonStyles'
import TodayTasks from '../../components/dashboard/TodayTasks'

type Document = { id: string; documentName: string; teacher?: { name: string } }
type Lesson = { id: string; subject: string; date: string; status: string; teacher?: { name: string } }
type Group = { id: string; mentor: { id: string } | null }
type Summary = { documents: { items: Document[]; counts: Record<string, number> }; lessons: Lesson[]; groups: Group[] }
const base = '/scientific_department'

export default function ScientificOverviewPage() {
  const { user } = useAuth()
  const now = useNow()
  const [revision, setRevision] = useState(0)
  const [result, setResult] = useState<{ revision: number; data?: Summary; error?: string } | null>(null)
  const loading = result?.revision !== revision
  const data = loading ? undefined : result?.data
  const error = loading ? undefined : result?.error
  useEffect(() => {
    const controller = new AbortController()
    Promise.all([
      api<Summary['documents']>('/research/documents?status=pending&page=1&limit=10', { signal: controller.signal }),
      api<Lesson[]>('/open-lessons', { signal: controller.signal }),
      api<Group[]>('/mentorship/groups', { signal: controller.signal }),
    ]).then(([documents, lessons, groups]) => {
      if (controller.signal.aborted) return
      if (!Array.isArray(documents.items) || !documents.counts || typeof (documents.counts.pending ?? 0) !== 'number' || !Array.isArray(lessons) || !Array.isArray(groups)) throw new Error('Dashboard ma’lumotlarini yuklab bo‘lmadi.')
      setResult({ revision, data: { documents, lessons, groups } })
    }).catch(e => { if (!controller.signal.aborted) setResult({ revision, error: (e as Error).message }) })
    return () => controller.abort()
  }, [revision])
  useEffect(() => subscribeToRealtime(event => { if (event.type === 'reconnected') setRevision(v => v + 1) }), [])

  const pendingLessons = data?.lessons.filter(item => item.status === 'pending') || []
  const reports = data?.lessons.filter(item => item.status === 'report_review') || []
  const unassigned = data?.groups.filter(group => !group.mentor).length ?? 0
  const reviewLessons = [...reports, ...pendingLessons]
  const pendingDocuments = data?.documents.counts.pending ?? 0
  const tasks = pendingDocuments + reviewLessons.length

  return <div className="mx-auto w-full min-w-0 max-w-[1600px] space-y-5 px-3 pb-6 sm:px-4 lg:px-5">
    <DashboardHero name={user?.name || 'Ilmiy bo‘lim'} now={tashkentWallTime(now)} badge={<Badge tone="brand">Ilmiy bo‘lim</Badge>} subtitle="Ilmiy hujjatlar, darslar va ustoz-shogird ishlarini bir joydan kuzating." actions={<><Link to={`${base}/research`} className={buttonClass({ variant: 'primary' })}><FolderOpenOutlinedIcon fontSize="small" />Hujjatlarni ko‘rish</Link><Link to={`${base}/bonuses`} className={buttonClass({ variant: 'secondary' })}><PaymentsOutlinedIcon fontSize="small" />Ustamalar</Link></>} />
    <TodayTasks />
    {error && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-panel border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"><span>{error}</span><Button variant="secondary" onClick={() => setRevision(v => v + 1)}>Qayta urinish</Button></div>}
    <div className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard icon={<FolderOpenOutlinedIcon />} label="Tasdiqlashdagi hujjatlar" value={error ? '—' : pendingDocuments} hint="Ko‘rib chiqishni kutayotgan ishlar" tone={data && pendingDocuments ? 'amber' : 'brand'} to={`${base}/research`} loading={loading} />
      <MetricCard icon={<SchoolOutlinedIcon />} label="Ruxsat kutayotgan darslar" value={error ? '—' : pendingLessons.length} hint="Ochiq, sayyor va binar darslar" tone="brand" to={`${base}/open-lessons`} loading={loading} />
      <MetricCard icon={<FactCheckOutlinedIcon />} label="Tekshirishdagi bayonnomalar" value={error ? '—' : reports.length} hint="Darsdan keyingi hisobotlar" tone={data && reports.length ? 'amber' : 'slate'} to={`${base}/open-lessons`} loading={loading} />
      <MetricCard icon={<GroupsOutlinedIcon />} label="Ustoz biriktirilmagan" value={error ? '—' : unassigned} hint="Faol guruhlar orasida" tone={data && unassigned ? 'amber' : 'slate'} to={`${base}/mentorship/assignments`} loading={loading} />
    </div>
    <div className="grid min-w-0 items-start gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(280px,1fr)]">
      <Card className="overflow-hidden">
        <div className="border-b border-slate-200 p-4 sm:p-5"><SectionHeader icon={<ScheduleOutlinedIcon />} title="Ko‘rib chiqish navbati" description="Tasdiqlashni kutayotgan hujjatlar va darslar." action={<Button variant="ghost" size="sm" startIcon={<RefreshRoundedIcon sx={{ fontSize: 17 }} />} onClick={() => setRevision(v => v + 1)} disabled={loading}>Yangilash</Button>} /></div>
        {loading ? <SkeletonRows rows={4} className="px-4 sm:px-5" /> : error ? <p className="p-5 text-sm text-slate-500">Ma’lumotlarni olish uchun qayta urinib ko‘ring.</p> : tasks === 0 ? <EmptyState icon={<FactCheckOutlinedIcon />} title="Kutilayotgan ishlar yo‘q" description="Yangi hujjat yoki dars arizalari kelganda shu yerda ko‘rinadi." /> : <div>
          {pendingDocuments > 0 && <section aria-label="Tasdiqlashdagi ilmiy hujjatlar" className="p-4 sm:p-5"><div className="mb-2 flex flex-wrap items-center justify-between gap-2"><h3 className="text-sm font-semibold text-slate-900">Ilmiy hujjatlar <span className="ml-1 text-xs font-normal text-slate-500">{pendingDocuments} ta</span></h3><Link to={`${base}/research`} className="inline-flex min-h-9 items-center gap-1 text-xs font-semibold text-accent-ink hover:underline">Barchasi<ArrowForwardRoundedIcon sx={{ fontSize: 15 }} /></Link></div><ul className="divide-y divide-slate-100">{data?.documents.items.slice(0, 4).map(doc => <li key={doc.id}><Link to={`${base}/research`} className="flex min-w-0 items-start gap-3 rounded-control py-3 transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-focus-ring"><span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-control border border-brand-100 bg-brand-50 text-brand-700"><ArticleOutlinedIcon sx={{ fontSize: 18 }} /></span><span className="min-w-0 flex-1"><span className="block break-words text-sm font-medium text-slate-900">{doc.documentName}</span><span className="mt-1 block text-xs text-slate-500">{doc.teacher?.name || 'O‘qituvchi ko‘rsatilmagan'}</span></span><span className="hidden shrink-0 sm:block"><Badge tone="warning"><ScheduleOutlinedIcon aria-hidden="true" sx={{ fontSize: 13 }} />Tasdiqlashda</Badge></span></Link></li>)}</ul></section>}
          {reviewLessons.length > 0 && <section aria-label="Ko‘rib chiqiladigan darslar" className={`p-4 sm:p-5 ${pendingDocuments ? 'border-t border-slate-200' : ''}`}><div className="mb-2 flex flex-wrap items-center justify-between gap-2"><h3 className="text-sm font-semibold text-slate-900">Darslar va bayonnomalar <span className="ml-1 text-xs font-normal text-slate-500">{reviewLessons.length} ta</span></h3><Link to={`${base}/open-lessons`} className="inline-flex min-h-9 items-center gap-1 text-xs font-semibold text-accent-ink hover:underline">Barchasi<ArrowForwardRoundedIcon sx={{ fontSize: 15 }} /></Link></div><ul className="divide-y divide-slate-100">{reviewLessons.slice(0, 4).map(lesson => <li key={lesson.id}><Link to={`${base}/open-lessons`} className="flex min-w-0 items-start gap-3 rounded-control py-3 transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-focus-ring"><span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-control border border-slate-200 bg-surface-muted text-slate-600"><SchoolOutlinedIcon sx={{ fontSize: 18 }} /></span><span className="min-w-0 flex-1"><span className="block break-words text-sm font-medium text-slate-900">{lesson.subject}</span><span className="mt-1 block text-xs leading-5 text-slate-500">{lesson.teacher?.name} · {lesson.date}</span><span className="mt-1 block text-xs font-medium text-amber-700">{lesson.status === 'report_review' ? 'Bayonnoma tekshirilmoqda' : 'Darsga ruxsat kutilmoqda'}</span></span></Link></li>)}</ul></section>}
        </div>}
      </Card>
      <div className="min-w-0 space-y-5">
        <Card className="p-4 sm:p-5"><SectionHeader icon={<FolderOpenOutlinedIcon />} title="Bo‘limlar" description="Kerakli ish sahifasiga o‘ting." /><div className="mt-4"><QuickActions items={[
          { to: `${base}/research`, icon: <FolderOpenOutlinedIcon />, title: 'Ilmiy hujjatlar', text: 'Ilmiy ishlarni ko‘rish va tasdiqlash' },
          { to: `${base}/open-lessons`, icon: <SchoolOutlinedIcon />, title: 'Ochiq va sayyor darslar', text: 'Dars arizalari va bayonnomalar' },
          { to: `${base}/mentorship/assignments`, icon: <GroupsOutlinedIcon />, title: 'Ustoz-shogird', text: 'Guruhlarga mas’ul ustoz biriktirish' },
          { to: `${base}/bonuses`, icon: <PaymentsOutlinedIcon />, title: 'Ustamalar', text: 'O‘qituvchilar oyligi va ustamalar hisobi' },
        ]} /></div></Card>
        <Card className="p-4 sm:p-5"><SectionHeader icon={<GroupsOutlinedIcon />} title="Ustoz-shogird holati" />{loading ? <SkeletonRows rows={1} /> : error ? <p className="mt-3 text-sm text-slate-500">Ma’lumot yuklanmadi.</p> : <><p className="mt-3 text-sm leading-6 text-slate-600">{data ? data.groups.length - unassigned : 0} / {data?.groups.length || 0} ta guruhga ustoz biriktirilgan.</p>{!!data?.groups.length && <progress aria-label="Guruhlarga ustoz biriktirish holati" value={data.groups.length - unassigned} max={data.groups.length} className="mt-3 block h-2 w-full overflow-hidden rounded-full accent-action-primary" />}<Link to={`${base}/mentorship/assignments`} className={`${buttonClass({ variant: 'secondary', size: 'sm' })} mt-4`}>Biriktiruvlarni ko‘rish<ArrowForwardRoundedIcon sx={{ fontSize: 16 }} /></Link></>}</Card>
      </div>
    </div>
  </div>
}
