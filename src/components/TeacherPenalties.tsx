import { penaltyReasons as reasons } from '../utils/penaltyKinds'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { api } from '../lib/api'
import Modal from './ui/Modal'
import Button from './ui/Button'
import { inputBase } from './ui/fieldStyles'

type Penalty = { id: string; percent?: number; reason: string; note?: string; createdAt: string; createdBy?: { name: string }; voidedAt?: string | null; voidReason?: string }

const field = `${inputBase} min-h-11 py-2.5`
export default function TeacherPenalties({ teacherId, teacherName, month, editable, initialReason = '', base, onClose, onChanged }: { teacherId: string; teacherName: string; month: string; editable: boolean; initialReason?: string; base?: number; onClose: () => void; onChanged: () => void }) {
  const [items, setItems] = useState<Penalty[]>([])
  const [reason, setReason] = useState(initialReason)
  const [custom, setCustom] = useState('')
  const [percent, setPercent] = useState('')
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loaded, setLoaded] = useState(false)
  const activeItems = items.filter(item => !item.voidedAt)
  const savedPercent = activeItems.reduce((sum, item) => sum + (item.percent ?? 1), 0)
  const numericPercent = Number(percent)
  const validPercent = percent.trim() !== '' && Number.isInteger(numericPercent) && numericPercent >= 1 && numericPercent <= 50
  const money = (amount: number) => `${amount.toLocaleString('uz-UZ', { maximumFractionDigits: 2 })} so‘m`
  const load = useCallback(async () => {
    setLoading(true); setError('')
    try { const data = await api<{ items: Penalty[] }>(`/research/teacher-salaries/${teacherId}/penalties?month=${encodeURIComponent(month)}`, { silent: true }); setItems(data.items); setLoaded(true) } catch (e) { setError((e as Error).message) } finally { setLoading(false) }
  }, [teacherId, month])
  useEffect(() => { void Promise.resolve().then(load) }, [load])
  async function submit(e: FormEvent) {
    e.preventDefault(); if (busy || !editable) return; const selectedReason = initialReason || reason
    const value = selectedReason === 'other' ? custom.trim() : selectedReason
    if (!value) { setError('Jarima sababini kiriting.'); return }
    const numericPercent = Number(percent)
    if (!percent || !Number.isInteger(numericPercent) || numericPercent < 1 || numericPercent > 50) { setError('Jarima foizini 1 dan 50 gacha butun son bilan kiriting.'); return }
    if (!note.trim()) { setError('Jarima uchun izoh kiriting.'); return }
    setBusy(true); setError(''); setSuccess('')
    try { await api(`/research/teacher-salaries/${teacherId}/penalties`, { method: 'POST', body: JSON.stringify({ month, percent: numericPercent, reason: value, note }), silent: true }); setReason(initialReason); setCustom(''); setNote(''); setPercent(''); setSuccess('Jarima va izoh saqlandi. O‘qituvchi panelida ko‘rinadi.'); onChanged(); await load() } catch (e) { setError((e as Error).message) } finally { setBusy(false) }
  }
  const selectedReason = initialReason || reason
  const hasReason = selectedReason === 'other' ? Boolean(custom.trim()) : Boolean(selectedReason)
  const canSave = loaded && !loading && validPercent && Boolean(note.trim()) && hasReason

  return (
    <Modal open onClose={() => { if (!busy) onClose() }} title="Jarimalar"
      description={`${teacherName} · ${month}`} placement="right" size="md" scrollable>
      <div className="space-y-5 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-slate-200 bg-surface-muted p-4">
          <div>
            <p className="text-xs text-slate-500">Shu oy uchun saqlangan jarimalar</p>
            <p className="mt-1 text-sm font-semibold">{loaded ? `${activeItems.length} ta jarima` : 'Yuklanmoqda…'}</p>
          </div>
          {loaded && <span className={`font-semibold tabular-nums ${savedPercent ? 'text-xl text-rose-700' : 'text-sm text-slate-500'}`}>
            {savedPercent ? `−${savedPercent}%` : 'Jarima belgilanmagan'}
          </span>}
        </div>
        {success && <p role="status" className="rounded-control border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{success}</p>}
        {error && <div role="alert" className="rounded-control bg-rose-50 p-3 text-sm text-rose-700">
          <p>{error}</p>
          {!loaded && <Button size="sm" variant="secondary" className="mt-2" onClick={() => void load()}>Qayta urinish</Button>}
        </div>}
        {!editable && <p className="text-sm leading-6 text-slate-600">Bu oy hisobi arxivlangan. Jarima joriy oy uchun kiritiladi.</p>}
        {editable && <form onSubmit={submit} className="space-y-5" aria-busy={busy}>
          <fieldset disabled={busy} className="space-y-4">
            <legend className="mb-3 font-semibold">Jarima kiritish</legend>
            {initialReason ? <label className="grid gap-2 text-sm font-medium">
              Jarima bandi
              <textarea readOnly rows={2} className={`${field} resize-none bg-surface-muted`} value={initialReason === 'other' ? 'Boshqa sabablar' : initialReason} />
            </label> : <label className="grid gap-2 text-sm font-medium">
              Jarima bandi
              <select required value={reason} onChange={e => setReason(e.target.value)} className={field}>
                <option value="">Bandni tanlang</option>
                {reasons.map(value => <option key={value} value={value}>{value}</option>)}
                <option value="other">Boshqa sabab</option>
              </select>
            </label>}
            {selectedReason === 'other' && <label className="grid gap-2 text-sm font-medium">
              Boshqa sabab
              <input required maxLength={300} className={field} value={custom} onChange={e => setCustom(e.target.value)} placeholder="Jarima sababini yozing" />
            </label>}
            <label className="grid gap-2 text-sm font-medium">
              Jarima foizi
              <span className="relative block max-w-48">
                <input aria-label="Jarima foizi" aria-describedby="penalty-percent-help" required type="number" min="1" max="50" step="1" inputMode="numeric"
                  className={`${field} pr-10`} placeholder="Masalan, 5" value={percent} onChange={e => setPercent(e.target.value)} />
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-500">%</span>
              </span>
              <span id="penalty-percent-help" className="text-xs font-normal leading-5 text-slate-500">1–50 oralig‘ida butun son kiriting. Bazaviy oylikdan ushlanadi.</span>
            </label>
            <label className="grid gap-2 text-sm font-medium">
              Jarima izohi
              <textarea required maxLength={1000} rows={3} placeholder="Jarima nima sababdan qo‘llanganini yozing" className={field} value={note} onChange={e => setNote(e.target.value)} />
            </label>
            <div className="flex justify-between gap-3 text-xs text-slate-500">
              <span>Izoh majburiy va o‘qituvchiga ko‘rinadi</span><span className="tabular-nums">{note.length}/1000</span>
            </div>
          </fieldset>
          {validPercent && <div role="status" aria-label="Jarima hisobining ko‘rinishi" className="rounded-control border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
            <p className="font-semibold">Yangi jarima: −{numericPercent}%{base !== undefined ? ` · ${money(base * numericPercent / 100)}` : ''}</p>
            <p className="mt-2">Saqlangandan keyin jami: −{savedPercent + numericPercent}%{base !== undefined ? ` · ${money(base * (savedPercent + numericPercent) / 100)}` : ''}</p>
            <p className="mt-2 text-xs">Saqlash uchun jarimani izoh bilan tasdiqlang.</p>
          </div>}
          <div className="sticky bottom-0 -mx-4 flex gap-3 border-t border-slate-200 bg-surface px-4 py-4 sm:-mx-6 sm:px-6">
            <Button type="button" variant="secondary" disabled={busy} onClick={onClose}>Yopish</Button>
            <Button fullWidth type="submit" loading={busy} disabled={!canSave}>
              {validPercent ? `−${percent}% jarima qo‘shish` : 'Jarima qo‘shish'}
            </Button>
          </div>
        </form>}
      </div>
    </Modal>
  )
}
