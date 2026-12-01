import type { ReactNode } from 'react'
import PageHeading from '../../components/PageHeading'
import Button from '../../components/ui/Button'
import { useColumnTable } from '../../hooks/useColumnTable'
import TableFilters from '../../components/ui/TableFilters'
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded'
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined'
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined'
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded'
import ScheduleRoundedIcon from '@mui/icons-material/ScheduleRounded'
import HighlightOffRoundedIcon from '@mui/icons-material/HighlightOffRounded'
import { ResearchTableSkeleton } from '../../components/research/ResearchSkeleton'
import GlobalStyles from '@mui/material/GlobalStyles'
import { articleListStyles } from './articleListStyles'

type Document = { id: string; documentName: string; author: string; journal?: string; createdAt: string; status?: string; reviewNote?: string; archived: boolean }
type Props<T> = { breadcrumb?: ReactNode; title?: string; description?: string; variant?: 'article' | 'document'; documents: T[]; loading: boolean; busy: boolean; error: string; onCreate: () => void; onOpen: (doc: T) => void; onDownload: (doc: T) => void; onArchive: (doc: T) => void; onRemove: (doc: T) => void }
const statuses = {
  pending: { label: 'Tasdiq kutilmoqda', icon: <ScheduleRoundedIcon /> },
  approved: { label: 'Tasdiqlangan', icon: <CheckCircleOutlineRoundedIcon /> },
  rejected: { label: 'Rad etilgan', icon: <HighlightOffRoundedIcon /> },
}
export default function ArticleList<T extends Document>({ breadcrumb, title, description, variant = 'article', documents, loading, busy, error, onCreate, onOpen, onDownload, onArchive, onRemove }: Props<T>) {
  const tableModel = useColumnTable(documents, [{id:'name',label:'Hujjat nomi',value:r=>r.documentName},{id:'author',label:'Muallif',value:r=>r.author},{id:'status',label:'Holat',kind:'select',value:r=>statuses[r.status==='approved'||r.status==='rejected'?r.status:'pending'].label},{id:'archive',label:'Arxiv',kind:'select',value:r=>r.archived?'Arxivda':'Faol'},{id:'date',label:'Yuklangan sana',value:r=>new Date(r.createdAt).toLocaleDateString('sv-SE',{timeZone:'Asia/Tashkent'})}])
  const noun = variant === 'article' ? 'maqola' : 'hujjat'
  const counts = { total: documents.length, pending: documents.filter((doc) => !doc.status || doc.status === 'pending').length, approved: documents.filter((doc) => doc.status === 'approved').length, rejected: documents.filter((doc) => doc.status === 'rejected').length }
  return <><GlobalStyles styles={articleListStyles} /><div className="article-list">
    <PageHeading eyebrow="Ilmiy faoliyat" title={title || 'Maqolalarim'} description={description || 'Ilmiy ishlaringiz, nashrlar va tasdiqlash holatlari bir joyda.'} icon={<DescriptionOutlinedIcon />} action={<Button startIcon={<AddRoundedIcon />} onClick={onCreate}>Yangi {noun}</Button>} />
    {breadcrumb}
    <div className="al-stats">{[{ key: 'total', label: `Jami ${noun}lar`, value: counts.total, icon: <DescriptionOutlinedIcon /> }, ...(['pending', 'approved', 'rejected'] as const).map((key) => ({ key, label: statuses[key].label, value: counts[key], icon: statuses[key].icon }))].map((item) => <div className={`al-stat ${item.key}`} key={item.key}><span>{item.icon}</span><div><small>{item.label}</small><b>{loading || error ? '—' : item.value}<em>ta</em></b></div></div>)}</div>
    <section className="al-panel"><div className="al-panel-heading"><div><h2>{variant === 'article' ? 'Maqolalar' : 'Hujjatlar'} ro‘yxati</h2><p>Hujjat nomini bosib, batafsil ma’lumotni ko‘ring.</p></div><span className="al-count">{loading || error ? '—' : `${documents.length} ta hujjat`}</span></div>
      <TableFilters model={tableModel} />{loading ? <ResearchTableSkeleton /> : documents.length ? <div className="al-scroll"><table><thead><tr><th>{variant === 'article' ? 'Maqola' : 'Hujjat'}</th><th>Holati</th><th>Yuklangan sana</th><th className="al-actions-heading">Amallar</th></tr></thead><tbody>{tableModel.rows.map((doc) => {
        const state = doc.status === 'approved' || doc.status === 'rejected' ? doc.status : 'pending'
        const date = new Date(doc.createdAt)
        return <tr key={doc.id}><td><div className="al-document"><span className="al-doc-icon"><DescriptionOutlinedIcon /><small>PDF</small></span><div><button className="al-name" onClick={() => onOpen(doc)}>{doc.documentName}</button><p>{doc.journal || doc.author}</p>{doc.archived && <span className="al-archived"><Inventory2OutlinedIcon /> Arxivda</span>}</div></div></td><td><span className={`al-status ${state}`}>{statuses[state].icon}{statuses[state].label}</span>{state === 'rejected' && doc.reviewNote && <p className="al-note">{doc.reviewNote}</p>}</td><td><div className="al-date"><b>{date.toLocaleDateString('uz-UZ', { timeZone: 'Asia/Tashkent', day: '2-digit', month: 'short', year: 'numeric' })}</b><small>{date.toLocaleTimeString('uz-UZ', { timeZone: 'Asia/Tashkent', hour: '2-digit', minute: '2-digit' })}</small></div></td><td><div className="al-actions"><button title="Tafsilotlarni ko‘rish" aria-label={`${doc.documentName}: ko‘rish`} onClick={() => onOpen(doc)}><VisibilityOutlinedIcon /></button><button title="PDF yuklab olish" aria-label={`${doc.documentName}: PDF yuklab olish`} onClick={() => onDownload(doc)}><DownloadRoundedIcon /></button><button disabled={busy} title={doc.archived ? 'Arxivdan tiklash' : 'Arxivlash'} aria-label={`${doc.documentName}: ${doc.archived ? 'arxivdan tiklash' : 'arxivlash'}`} className={doc.archived ? 'is-archived' : ''} onClick={() => onArchive(doc)}><Inventory2OutlinedIcon /></button><button className="al-delete" disabled={busy || state === 'approved'} title={state === 'approved' ? 'Tasdiqlangan hujjatni o‘chirib bo‘lmaydi' : 'Hujjatni o‘chirish'} aria-label={`${doc.documentName}: o‘chirish`} onClick={() => onRemove(doc)}><DeleteOutlineRoundedIcon /></button></div></td></tr>
      })}</tbody></table></div> : !error && <div className="al-empty"><DescriptionOutlinedIcon /><h3>{variant === 'article' ? 'Birinchi maqolangizni qo‘shing' : 'Birinchi hujjatingizni qo‘shing'}</h3><p>Yuklangan hujjatning holati shu yerda ko‘rinadi.</p><button className="al-create" onClick={onCreate}><AddRoundedIcon /> {variant === 'article' ? 'Maqola' : 'Hujjat'} qo‘shish</button></div>}
      {documents.length > 0 && !tableModel.rows.length && <p className="p-6 text-center text-sm text-slate-500" role="status">Filtrlarga mos hujjat topilmadi.</p>}
      {documents.length > 0 && <footer className="al-footer"><span>Jami {documents.length} ta {noun}</span></footer>}
    </section>
  </div></>
}
