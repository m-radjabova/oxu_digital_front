import { useState, type FormEvent } from 'react'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import EmptyState from '../../components/ui/EmptyState'
import { FormField } from '../../components/ui/Field'
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined'
import useAcademicPositions from '../../hooks/useAcademicPositions'
import type { Position } from '../../utils/academicPositions'
import { api } from '../../lib/api'
import useToast from '../../hooks/useToast'
import PageHeading from '../../components/PageHeading'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import { Table, Th, Tr, Td, TableSkeleton, RowAction } from '../../components/ui/Table'
import { inputClass } from '../../components/ui/fieldStyles'
const format = (value: number) => value.toLocaleString('uz-UZ', { maximumFractionDigits: 2 })
export default function AcademicPositionsPage() {
  const { items, loading, error, refresh } = useAcademicPositions()
  const [editing, setEditing] = useState<Position | null>(null)
  const [creating, setCreating] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const toast = useToast()
  function open(item?: Position) { setSaveError(''); setCreating(!item); setEditing(item || { value: '', label: '', salary: 0, hours: 0 }) }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editing || saving) return
    const form = new FormData(event.currentTarget)
    const value = String(form.get('value'))
    const body = { value, label: String(form.get('label')), salary: Number(form.get('salary')), hours: Number(form.get('hours')), tariffShare: Number(form.get('tariffShare')) }
    setSaving(true); setSaveError('')
    try {
      await api(creating ? '/academic-positions' : `/academic-positions/${encodeURIComponent(editing.value)}`, { method: creating ? 'POST' : 'PUT', body: JSON.stringify(body) })
      setEditing(null); refresh(); toast.success('O‘qituvchi turi saqlandi.')
    } catch (e) { setSaveError((e as Error).message) } finally { setSaving(false) }
  }
  return <div className="mx-auto w-full min-w-0 max-w-[1600px] px-3 pb-6 sm:px-4 lg:px-5">
    <PageHeading title="O‘qituvchi turlari" eyebrow="Boshqaruv" description="Belgilangan hissa uchun bazaviy oylik va yillik dars soatlarini boshqaring." icon={<PeopleAltOutlinedIcon />} action={<Button onClick={() => open()} startIcon={<AddRoundedIcon fontSize="small" />}>Yangi tur qo‘shish</Button>} />
    <section aria-labelledby="position-catalog-heading" className="min-w-0 overflow-hidden rounded-panel border border-slate-200 bg-surface shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-4 sm:px-5">
        <div className="flex min-w-0 items-start gap-3"><span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-control border border-brand-100 bg-brand-50 text-brand-700"><PeopleAltOutlinedIcon sx={{ fontSize: 20 }} /></span><div><h2 id="position-catalog-heading" className="text-base font-semibold text-slate-900">Lavozimlar va tariflar</h2><p className="mt-1 text-xs leading-5 text-slate-500">Oylik va yillik me’yorlar ko‘rsatilgan hissa uchun.</p></div></div>
        <span className="text-xs text-slate-500" aria-live="polite">{loading ? 'Yuklanmoqda…' : error ? 'Ma’lumot yuklanmadi' : `${items.length} ta o‘qituvchi turi`}</span>
      </div>
      {error ? <div role="alert" className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5"><div><p className="text-sm font-semibold text-slate-900">Tariflarni yuklab bo‘lmadi</p><p className="mt-1 text-sm text-rose-700">{error}</p></div><Button variant="secondary" onClick={refresh}>Qayta urinish</Button></div> : <>
        {loading && <p role="status" className="sr-only">O‘qituvchi turlari yuklanmoqda</p>}
        <Table caption="O‘qituvchi turlari va tariflari" minWidth="min-w-[740px]"><thead><tr><Th>O‘qituvchi turi</Th><Th>Kod</Th><Th className="text-right">Tarif hissasi</Th><Th className="text-right">Bazaviy oylik</Th><Th className="text-right">Yillik soat</Th><Th className="text-right">Amallar</Th></tr></thead>{loading ? <TableSkeleton rows={6} columns={6} /> : <tbody>{items.map(item => <Tr key={item.value}><Td className="font-semibold text-slate-900"><span className="flex items-center gap-3"><span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-control border border-slate-200 bg-surface-muted text-slate-500"><PeopleAltOutlinedIcon sx={{ fontSize: 18 }} /></span><span>{item.label}</span></span></Td><Td className="font-mono text-xs text-slate-500">{item.value}</Td><Td className="text-right tabular-nums">{format(item.tariffShare ?? 1)}</Td><Td className="text-right font-semibold text-slate-900 tabular-nums">{format(item.salary)} <span className="text-xs font-normal text-slate-500">so‘m</span></Td><Td className="text-right tabular-nums">{format(item.hours)} <span className="text-xs text-slate-500">soat</span></Td><Td className="text-right"><span className="flex justify-end"><RowAction label={`${item.label} turini tahrirlash`} onClick={() => open(item)}><EditOutlinedIcon sx={{ fontSize: 18 }} /></RowAction></span></Td></Tr>)}</tbody>}</Table>
        {!loading && !items.length && <EmptyState title="O‘qituvchi turlari mavjud emas" description="Bazaviy oylik va yillik soatlarni belgilash uchun birinchi turni qo‘shing." action={<Button onClick={() => open()} startIcon={<AddRoundedIcon fontSize="small" />}>Yangi tur qo‘shish</Button>} />}
      </>}
      <div className="border-t border-slate-200 bg-surface-muted px-4 py-3 text-xs leading-5 text-slate-600 sm:px-5">Hisoblash: tarif × xodimning ish hissasi ÷ tarif hissasi. Tariflar hisoblar, oylik va yuklamalar bo‘limida qo‘llanadi.</div>
    </section>
    <details className="mt-4 rounded-panel border border-slate-200 bg-surface px-4 text-sm text-slate-600 shadow-card"><summary className="min-h-11 cursor-pointer py-3 font-medium text-accent-ink focus-visible:rounded-control focus-visible:outline-2 focus-visible:outline-focus-ring">Tariflarni yangilash qoidalari</summary><ul className="list-disc space-y-2 pb-2 pl-5 text-xs leading-6"><li>Hozirgi va kelgusi yillar jadvalidagi yuklamadan kam soat belgilashga ruxsat berilmaydi.</li><li>Oldingi davrlar ham joriy tarif bo‘yicha ko‘rsatiladi.</li><li>Tur kodi saqlangandan keyin o‘zgarmaydi.</li></ul></details>
    {editing && <Modal icon={<PeopleAltOutlinedIcon />} open onClose={() => { if (!saving) setEditing(null) }} title={creating ? 'Yangi o‘qituvchi turi' : 'O‘qituvchi turini tahrirlash'} description={creating ? 'Nom, kod, hissa va shu hissaga mos tariflarni kiriting.' : `${editing.label} uchun tariflarni yangilang.`} size="sm" scrollable>
      <form onSubmit={save} className="flex min-h-full flex-col" aria-busy={saving}>
        <fieldset disabled={saving} className="min-w-0 flex-1 space-y-5 px-4 py-5 sm:px-6">
          <legend className="sr-only">Lavozim ma’lumotlari</legend>
          <p className="text-xs text-slate-500">Yulduzcha (*) bilan belgilangan maydonlar majburiy.</p>
          <FormField label="Nomi" htmlFor="position-label" required><input id="position-label" aria-label="Nomi" name="label" required maxLength={100} defaultValue={editing.label} placeholder="Masalan, katta o‘qituvchi" className={inputClass} /></FormField>
          <FormField label="Kod" htmlFor="position-code" required hint={<span id="position-code-help" className="text-slate-500">{creating ? 'Kichik lotin harflari, raqam va pastki chiziq. Kod harf bilan boshlanadi.' : 'Bu kod hisoblar bilan bog‘langan va o‘zgartirilmaydi.'}</span>}><input id="position-code" aria-label="Kod" aria-describedby="position-code-help" name="value" required readOnly={!creating} pattern="[a-z][a-z0-9_]{1,49}" minLength={2} maxLength={50} defaultValue={editing.value} placeholder="Masalan, senior_teacher" className={`${inputClass} read-only:bg-surface-muted read-only:text-slate-500`} /></FormField>
          <div className="rounded-control border border-slate-200 bg-surface-muted px-3 py-3"><h3 className="text-sm font-semibold text-slate-900">Belgilangan hissa uchun tarif</h3><p className="mt-1 text-xs leading-5 text-slate-500">Oylik va yillik soatni quyida kiritilgan hissaga mos kiriting.</p></div>
          <FormField label="Tarif hissasi" htmlFor="position-share" required hint="Musbat son: 1 — to‘liq, 0.5 — yarim, 0.25 — chorak hissa. Nuqta bilan, 2 ta kasrgacha kiriting."><input id="position-share" aria-label="Tarif hissasi" name="tariffShare" type="number" required min="0.01" step="0.01" inputMode="decimal" defaultValue={editing.tariffShare ?? 1} className={`${inputClass} tabular-nums`} /></FormField>
          <FormField label="Bazaviy oylik (so‘m)" htmlFor="position-salary" required><input id="position-salary" aria-label="Bazaviy oylik (so‘m)" name="salary" type="number" required min={0} step="0.01" defaultValue={editing.salary} className={`${inputClass} tabular-nums`} /></FormField>
          <FormField label="Yillik dars soati" htmlFor="position-hours" required><input id="position-hours" aria-label="Yillik dars soati" name="hours" type="number" required min={0} step="0.01" defaultValue={editing.hours} className={`${inputClass} tabular-nums`} /></FormField>
          {saveError && <div role="alert" className="rounded-control border border-rose-200 bg-rose-50 p-3 text-sm leading-6 text-rose-700"><p className="font-semibold">O‘zgarish saqlanmadi</p><p>{saveError}</p></div>}
        </fieldset>
        <div className="sticky bottom-0 flex shrink-0 justify-end gap-2 border-t border-slate-200 bg-surface px-4 py-4 sm:px-6"><Button type="button" variant="secondary" disabled={saving} onClick={() => setEditing(null)} className="max-sm:flex-1">Bekor qilish</Button><Button type="submit" loading={saving} loadingText="Saqlanmoqda…" className="max-sm:flex-1">Saqlash</Button></div>
      </form>
    </Modal>}
  </div>
}
