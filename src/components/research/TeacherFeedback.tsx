import { useEffect, useState } from 'react'
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/ChatBubbleOutlineRounded'
import { api } from '../../lib/api'

type Feedback = { id: string; message: string; createdAt: string; author?: { name: string } | null; department?: { name: string } | null }
export default function TeacherFeedback() {
  const [items, setItems] = useState<Feedback[]>([])
  const [error, setError] = useState('')
  const [version, setVersion] = useState(0)
  useEffect(() => {
    let active = true
    api<Feedback[]>('/research/my-feedback', { dedupe: false }).then((result) => { if (active) { setItems(result); setError('') } }).catch((e) => { if (active) setError(e instanceof Error ? e.message : 'Izohlarni yuklab bo‘lmadi.') })
    return () => { active = false }
  }, [version])
  if (!items.length && !error) return null
  return <section className="rounded-2xl border border-slate-200 bg-surface p-4 shadow-sm sm:p-5" aria-labelledby="teacher-feedback-title"><div className="mb-4 flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-brand-50 text-brand-700"><ChatBubbleOutlineRoundedIcon /></span><div><h2 id="teacher-feedback-title" className="text-sm font-bold text-slate-900">Kafedra mudiridan izohlar</h2><p className="text-xs text-slate-500">Siz uchun qoldirilgan tavsiyalar</p></div></div>{error && <p role="alert" className="text-sm text-rose-700">{error} <button className="underline" onClick={() => setVersion((v) => v + 1)}>Qayta urinish</button></p>}<div className="grid gap-3">{items.map((item) => <article key={item.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3 sm:p-4"><div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500"><span className="font-semibold text-slate-700">{item.author?.name || 'Kafedra mudiri'}{item.department?.name ? ` · ${item.department.name}` : ''}</span><time dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleString('uz-UZ', { timeZone: 'Asia/Tashkent', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })}</time></div><p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-800">{item.message}</p></article>)}</div></section>
}
