import { useState, type FormEvent } from 'react'
import { api } from '../lib/api'
import type { Lesson, User } from '../types'
import { lessonGroupNames } from '../utils/lessons'
import Button from './ui/Button'
import { inputBase } from './ui/fieldStyles'

export default function LessonSubstitutionForm({ lesson, teachers, onDone, onBack, onBusy }: { lesson: Lesson; teachers: User[]; onDone: () => void; onBack: () => void; onBusy: (busy: boolean) => void }) {
  const [teacherId, setTeacherId] = useState('')
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const choices = teachers.filter(item => item.isActive !== false && item.id !== lesson.teacher.id && item.subjectIds?.includes(lesson.subject.id))
  const selected = choices.find(item => item.id === teacherId)
  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!selected || !reason.trim()) { setError('O‘rinbosar va almashtirish sababini kiriting.'); return }
    setBusy(true); onBusy(true); setError('')
    try { await api(`/lessons/${lesson.id}/substitution`, { method: 'POST', body: JSON.stringify({ teacherId, reason: reason.trim() }), silent: true }); onDone() } catch (e) { setError((e as Error).message) } finally { setBusy(false); onBusy(false) }
  }
  return <form onSubmit={submit} className="flex min-h-full flex-col"><div className="space-y-6 p-5 sm:p-6"><div className="border-b border-slate-200 pb-5"><p className="text-xs font-medium text-slate-500">Almashtiriladigan dars</p><h3 className="mt-1 text-lg font-semibold text-slate-900">{lesson.subject.name}</h3><p className="mt-1 text-sm text-slate-500">{lessonGroupNames(lesson)} · {lesson.period}-para</p><dl className="mt-4 grid gap-2 text-sm"><div className="flex flex-wrap justify-between gap-2"><dt className="text-slate-500">Asl o‘qituvchi</dt><dd className="font-semibold text-slate-800">{lesson.teacher.name}</dd></div></dl></div><fieldset disabled={busy} className="space-y-5"><label className="grid gap-2 text-sm font-medium text-slate-700">O‘rinbosar<select autoFocus required className={`${inputBase} h-12`} value={teacherId} onChange={e => { setTeacherId(e.target.value); setError('') }}><option value="">O‘qituvchini tanlang</option>{choices.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>{!choices.length ? <p className="border-l-2 border-amber-400 pl-3 text-sm leading-6 text-amber-800">Mos o‘qituvchi topilmadi. Hisoblar bo‘limida faol o‘qituvchiga ushbu fanni biriktiring.</p> : <p className="text-xs leading-5 text-slate-500">Ro‘yxatda ushbu fanga biriktirilgan faol o‘qituvchilar bor. Saqlashda ularning bandligi tekshiriladi.</p>}<label className="grid gap-2 text-sm font-medium text-slate-700">Almashtirish sababi<textarea required maxLength={1000} rows={4} className={`${inputBase} resize-y py-3`} placeholder="Masalan, o‘qituvchining xizmat safari sababli" value={reason} onChange={e => { setReason(e.target.value); setError('') }} /></label><p className="text-right text-xs tabular-nums text-slate-400">{reason.length}/1000</p></fieldset>{selected && <div className="rounded-control border border-brand-100 bg-brand-50 p-4 text-sm leading-6 text-brand-800"><strong>{selected.name}</strong> ushbu darsni <strong>{lesson.teacher.name}</strong> o‘rniga o‘tadi. Davomat olingach soat o‘rinbosarning o‘tilgan yuklamasiga kiradi.</div>}{error && <p role="alert" className="rounded-control border border-rose-100 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}</div><div className="sticky bottom-0 mt-auto flex flex-wrap justify-end gap-2 border-t border-slate-200 bg-surface p-4 sm:px-6"><Button variant="secondary" disabled={busy} onClick={onBack}>Darsga qaytish</Button><Button type="submit" loading={busy} loadingText="Saqlanmoqda…" disabled={!choices.length}>Almashtirishni saqlash</Button></div></form>
}
