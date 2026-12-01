import { useColumnTable } from '../../hooks/useColumnTable'
import TableFilters from '../../components/ui/TableFilters'
import TuneRoundedIcon from '@mui/icons-material/TuneRounded'
import QrCodeRoundedIcon from '@mui/icons-material/QrCodeRounded'
import AccountTreeRoundedIcon from '@mui/icons-material/AccountTreeRounded'
import CalendarTodayRoundedIcon from '@mui/icons-material/CalendarTodayRounded'
import LayersRoundedIcon from '@mui/icons-material/LayersRounded'
import CategoryRoundedIcon from '@mui/icons-material/CategoryRounded'
import StarsRoundedIcon from '@mui/icons-material/StarsRounded'
import NotesRoundedIcon from '@mui/icons-material/NotesRounded'
import { useMemo, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import MenuBookRoundedIcon from '@mui/icons-material/MenuBookRounded'
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded'
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded'
import SaveRoundedIcon from '@mui/icons-material/SaveRounded'
import EditRoundedIcon from '@mui/icons-material/EditRounded'
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import SchoolRoundedIcon from '@mui/icons-material/SchoolRounded'
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded'
import { useSubjects } from '../../hooks/useSubjects'
import { useGroups } from '../../hooks/useGroups'
import { useAcademicStructure } from '../../hooks/useAcademicStructure'
import useToast from '../../hooks/useToast'
import PageHeading from '../../components/PageHeading'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Card, { SectionHeader } from '../../components/ui/Card'
import EmptyState from '../../components/ui/EmptyState'
import MultiSelect from '../../components/ui/MultiSelect'
import Modal from '../../components/ui/Modal'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import { FormField } from '../../components/ui/Field'
import { inputClass } from '../../components/ui/fieldStyles'
import { RowAction, Table, TableSkeleton, Td, Th, Tr } from '../../components/ui/Table'
import { generateSubjectColor } from '../../utils/subjectColor'
import { calculateSubjectLoad, formatCalculatedNumber } from '../../utils/subjectCalculations'
import type { Subject } from '../../types'

interface SubjectValues { name: string; code: string; directionId: string; course: string; semester: string; educationForm: 'full-time' | 'evening'; block: 'mandatory' | 'elective'; subjectType: 'theory' | 'theory-practice' | 'practice'; ratingType: '100-point' | 'credit'; description: string; credits: string; hours: { lecture: string; practice: string; lab: string; independent: string } }
const defaults: SubjectValues = { name: '', code: '', directionId: '', course: '1', semester: '1', educationForm: 'full-time', block: 'mandatory', subjectType: 'theory-practice', ratingType: '100-point', description: '', credits: '0', hours: { lecture: '0', practice: '0', lab: '0', independent: '0' } }
const amount = (value?: string) => Math.max(0, Number(value || 0) || 0)
const typeLabel = (type?: Subject['subjectType']) => ({ theory: 'Nazariy', practice: 'Amaliy', 'theory-practice': 'Nazariy-amaliy' })[type || 'theory-practice']

export default function SubjectsPage() {
  const toast = useToast()
  const { data: subjects, isLoading, error, refresh, createSubject, updateSubject, deleteSubject } = useSubjects()
  const { data: groups, isLoading: groupsLoading, error: groupsError, refresh: refreshGroups } = useGroups()
  const { directions } = useAcademicStructure()
  const [query, setQuery] = useState('')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [subjectToEdit, setSubjectToEdit] = useState<Subject | null>(null)
  const [subjectToDelete, setSubjectToDelete] = useState<Subject | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [groupIds, setGroupIds] = useState<string[]>([])
  const { register, handleSubmit, reset, control, setError, clearErrors, formState: { errors, isSubmitting } } = useForm<SubjectValues>({ defaultValues: defaults })
  const values = useWatch({ control })
  const hours = values.hours || defaults.hours
  const color = useMemo(() => generateSubjectColor(values.name || '', subjects.filter((item) => item.id !== subjectToEdit?.id).map((item) => item.color)), [values.name, subjects, subjectToEdit?.id])
  const load = calculateSubjectLoad({ lecture: amount(hours.lecture), practice: amount(hours.practice), lab: amount(hours.lab), independent: amount(hours.independent) })
  const activeGroups = groups.filter((group) => group.isActive !== false)
  const eligibleGroups = activeGroups.filter((group) => (!values.directionId || group.direction?.id === values.directionId) && Number(group.year) === Number(values.course))
  const filteredSource = useMemo(() => { const needle = query.trim().toLocaleLowerCase(); return subjects.filter((subject) => !needle || `${subject.name} ${subject.code || ''} ${subject.direction?.name || ''}`.toLocaleLowerCase().includes(needle)) }, [query, subjects])
  const tableModel = useColumnTable(filteredSource, [{id:'name',label:'Fan',value:r=>r.name},{id:'code',label:'Kod',value:r=>r.code||''},{id:'direction',label:'Yo‘nalish',value:r=>r.direction?.name||'Barcha yo‘nalishlar',kind:'select'},{id:'course',label:'Kurs',value:r=>r.course||0,kind:'select'},{id:'semester',label:'Semestr',value:r=>r.semester||0,kind:'select'}], undefined)
  const filtered = tableModel.rows


  function closeDrawer(force = false) { if (isSubmitting && !force) return; reset(defaults); setGroupIds([]); setSubjectToEdit(null); clearErrors(); setDrawerOpen(false) }
  function openCreate() { reset(defaults); setGroupIds([]); setSubjectToEdit(null); clearErrors(); setDrawerOpen(true) }
  function startEdit(subject: Subject) {
    setSubjectToEdit(subject); setGroupIds((subject.groups || []).map((group) => group.id))
    reset({ ...defaults, name: subject.name, code: subject.code || '', directionId: subject.direction?.id || '', course: String(subject.course || 1), semester: String(subject.semester || 1), educationForm: subject.educationForm || 'full-time', block: subject.block || 'mandatory', subjectType: subject.subjectType || 'theory-practice', ratingType: subject.ratingType || '100-point', description: subject.description || '', credits: String(subject.credits || 0), hours: Object.fromEntries(['lecture', 'practice', 'lab', 'independent'].map((key) => [key, String(subject.hours?.[key as keyof NonNullable<Subject['hours']>] || 0)])) as SubjectValues['hours'] })
    clearErrors(); setDrawerOpen(true)
  }
  async function onSubmit(form: SubjectValues) {
    if (load.totalHours === 0) { setError('root', { message: 'Kamida bitta mashg‘ulot soatini kiriting.' }); return }
    clearErrors('root')
    try {
      const payload = { ...form, color: subjectToEdit?.color || color, groupIds, course: Number(form.course), semester: Number(form.semester), credits: load.credits, hours: Object.fromEntries(Object.entries(form.hours).map(([key, value]) => [key, amount(value)])) }
      if (subjectToEdit) { await updateSubject(subjectToEdit.id, payload); toast.success(`“${form.name}” fani yangilandi.`, 'O‘zgarishlar saqlandi') } else { await createSubject(payload); toast.success(`“${form.name}” fani qo‘shildi.`, 'Fan saqlandi') }
      closeDrawer(true)
    } catch (requestError) { toast.error(requestError instanceof Error ? requestError.message : 'Fanni saqlab bo‘lmadi.') }
  }
  async function confirmDelete() { if (!subjectToDelete) return; setDeleting(true); try { await deleteSubject(subjectToDelete.id); toast.success(`“${subjectToDelete.name}” fani o‘chirildi.`, 'Fan o‘chirildi'); setSubjectToDelete(null) } catch (requestError) { toast.error(requestError instanceof Error ? requestError.message : 'Fanni o‘chirib bo‘lmadi.') } finally { setDeleting(false) } }

  return <div className="mx-auto w-full max-w-[1600px] px-3 pb-5 sm:px-4 lg:px-5">

    <PageHeading eyebrow="Ta’lim dasturi" title="Fanlar" description="Fanlar ro‘yxatini boshqaring, tahrirlang va guruhlarga biriktiring." icon={<MenuBookRoundedIcon />} action={<div className="flex items-center gap-3"><Badge tone="brand" dot className="hidden h-9 px-3 text-xs sm:inline-flex">{subjects.length} ta fan</Badge><Button size="lg" startIcon={<AddRoundedIcon sx={{ fontSize: 20 }} />} onClick={openCreate}>Yangi fan qo‘shish</Button></div>} />
    <Card className="overflow-hidden"><div className="flex flex-col gap-4 border-b border-slate-100 p-3 sm:p-4 lg:flex-row lg:items-end lg:justify-between"><SectionHeader icon={<MenuBookRoundedIcon sx={{ fontSize: 19 }} />} title="Fanlar jadvali" description={`${subjects.length} ta fan · tezkor tahrirlash va o‘chirish amallari.`} /><div className="relative w-full lg:max-w-sm"><SearchRoundedIcon sx={{ fontSize: 18 }} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><input className={`filter-search ${inputClass} h-10 pl-10`} placeholder="Nomi, kodi yoki yo‘nalish bo‘yicha qidirish" value={query} onChange={(event) => setQuery(event.target.value)} /></div></div>
      {error && <div className="flex items-center justify-between gap-3 bg-rose-50 px-5 py-3 text-xs font-medium text-rose-800"><span><ErrorOutlineRoundedIcon sx={{ fontSize: 15 }} className="mr-1 align-[-3px]" />{error}</span><Button variant="dangerSoft" size="sm" startIcon={<RefreshRoundedIcon sx={{ fontSize: 14 }} />} onClick={() => void refresh()}>Qayta urinish</Button></div>}
      <TableFilters model={tableModel} />{isLoading && !subjects.length ? <Table><TableSkeleton rows={6} columns={6} /></Table> : filtered.length ? <Table caption="Fanlar ro‘yxati" minWidth="min-w-[920px]"><thead><tr><Th icon={<MenuBookRoundedIcon />}>Fan</Th><Th icon={<AccountTreeRoundedIcon />}>Yo‘nalish</Th><Th icon={<SchoolRoundedIcon />}>Kurs / semestr</Th><Th icon={<AccessTimeRoundedIcon />}>Yuklama</Th><Th icon={<GroupsRoundedIcon />}>Guruhlar</Th><Th className="text-right" icon={<TuneRoundedIcon />}>Amallar</Th></tr></thead><tbody>{filtered.map((subject) => <Tr key={subject.id}><Td><div className="flex items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl text-sm font-bold text-white shadow-sm" style={{ backgroundColor: subject.color }}>{subject.name.slice(0, 1).toUpperCase()}</span><span className="min-w-0"><b className="block max-w-56 truncate text-sm text-slate-800">{subject.name}</b><small className="mt-0.5 block font-medium text-slate-400">{subject.code || 'Kod kiritilmagan'} · {typeLabel(subject.subjectType)}</small></span></div></Td><Td><span className="text-sm font-medium text-slate-600">{subject.direction?.name || 'Barcha yo‘nalishlar'}</span></Td><Td><span className="text-sm font-semibold text-slate-700">{subject.course || '—'}-kurs</span><small className="ml-1 text-xs text-slate-400">{subject.semester || '—'}-semestr</small></Td><Td><span className="font-semibold text-slate-700">{formatCalculatedNumber((subject.hours?.lecture || 0) + (subject.hours?.practice || 0) + (subject.hours?.lab || 0) + (subject.hours?.independent || 0))} soat</span><small className="mt-0.5 block text-xs text-slate-400">{formatCalculatedNumber(subject.credits || 0)} kredit</small></Td><Td><Badge tone={subject.groups?.length ? 'success' : 'neutral'}>{subject.groups?.length ? `${subject.groups.length} ta guruh` : 'Biriktirilmagan'}</Badge></Td><Td className="text-right"><div className="inline-flex items-center rounded-xl border border-slate-200 bg-surface p-0.5 shadow-sm"><RowAction label={`${subject.name} fanini tahrirlash`} onClick={() => startEdit(subject)}><EditRoundedIcon sx={{ fontSize: 18 }} /></RowAction><span className="h-5 w-px bg-slate-200" /><RowAction label={`${subject.name} fanini o‘chirish`} tone="danger" onClick={() => setSubjectToDelete(subject)}><DeleteOutlineRoundedIcon sx={{ fontSize: 19 }} /></RowAction></div></Td></Tr>)}</tbody></Table> : <EmptyState icon={<MenuBookRoundedIcon />} title={subjects.length ? 'Qidiruvga mos fan topilmadi' : 'Hali fanlar yo‘q'} description={subjects.length ? 'Qidiruv so‘zini o‘zgartirib ko‘ring.' : 'Birinchi fanni qo‘shish uchun yuqoridagi tugmadan foydalaning.'} action={!subjects.length ? <Button startIcon={<AddRoundedIcon />} onClick={openCreate}>Yangi fan qo‘shish</Button> : undefined} />}
    </Card>
    {drawerOpen && <Modal open onClose={() => closeDrawer()} placement="right" size="wide" scrollable panelClassName="subject-editor" title={subjectToEdit ? 'Fanni tahrirlash' : 'Yangi fan qo‘shish'} description={subjectToEdit ? 'Ma’lumotlarni yangilang va o‘zgarishlarni saqlang.' : 'Fan ma’lumotlari, yuklamasi va guruhlarini bir joyda belgilang.'} icon={<MenuBookRoundedIcon />}>
      <form className="flex min-h-full flex-col" onSubmit={handleSubmit(onSubmit)} noValidate><div className="flex-1 space-y-5 p-5 sm:p-7"><section className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5"><SectionHeader title="Asosiy ma’lumotlar" description="Fan pasportini to‘ldiring." /><div className="mt-5 grid gap-4 sm:grid-cols-2"><FormField className="sm:col-span-2" icon={<MenuBookRoundedIcon />} label="Fan nomi" htmlFor="subject-name" required error={errors.name?.message}><input id="subject-name" className={inputClass} placeholder="Masalan, Axborot texnologiyalari" {...register('name', { required: 'Fan nomini kiriting.', maxLength: { value: 100, message: 'Fan nomi juda uzun.' } })} /></FormField><FormField icon={<QrCodeRoundedIcon />} label="Fan kodi" htmlFor="subject-code" required error={errors.code?.message}><input id="subject-code" className={inputClass} placeholder="AT1204" {...register('code', { required: 'Fan kodini kiriting.', pattern: { value: /^[A-Za-z]{2,6}\d{2,6}$/, message: 'Masalan, AT1204 formatidan foydalaning.' } })} /></FormField><FormField icon={<AccountTreeRoundedIcon />} label="Yo‘nalish" htmlFor="subject-direction"><select id="subject-direction" className={inputClass} {...register('directionId')}><option value="">Barcha yo‘nalishlar uchun</option>{directions.filter((item) => item.isActive !== false).map((direction) => <option key={direction.id} value={direction.id}>{direction.name}</option>)}</select></FormField><FormField icon={<SchoolRoundedIcon />} label="Kurs" htmlFor="subject-course" required><select id="subject-course" className={inputClass} {...register('course')}>{[1, 2, 3, 4, 5, 6].map((course) => <option value={course} key={course}>{course}-kurs</option>)}</select></FormField><FormField icon={<CalendarTodayRoundedIcon />} label="Semestr" htmlFor="subject-semester" required><select id="subject-semester" className={inputClass} {...register('semester')}><option value="1">1-semestr</option><option value="2">2-semestr</option></select></FormField><FormField icon={<SchoolRoundedIcon />} label="Ta’lim shakli" htmlFor="subject-education-form"><select id="subject-education-form" className={inputClass} {...register('educationForm')}><option value="full-time">Kunduzgi</option><option value="evening">Kechki</option></select></FormField><FormField icon={<LayersRoundedIcon />} label="Fan bloki" htmlFor="subject-block"><select id="subject-block" className={inputClass} {...register('block')}><option value="mandatory">Majburiy fan</option><option value="elective">Tanlov fani</option></select></FormField><FormField icon={<CategoryRoundedIcon />} label="Fan turi" htmlFor="subject-type"><select id="subject-type" className={inputClass} {...register('subjectType')}><option value="theory-practice">Nazariy-amaliy</option><option value="theory">Nazariy</option><option value="practice">Amaliy</option></select></FormField><FormField icon={<StarsRoundedIcon />} label="Reyting turi" htmlFor="subject-rating"><select id="subject-rating" className={inputClass} {...register('ratingType')}><option value="100-point">100 ballik</option><option value="credit">Kredit tizimi</option></select></FormField></div><FormField className="mt-4" icon={<NotesRoundedIcon />} label="Qisqacha tavsif" htmlFor="subject-description" hint={`${(values.description || '').length}/500`} error={errors.description?.message}><textarea id="subject-description" rows={3} className={`${inputClass} min-h-24 resize-y`} placeholder="Fan mazmuni va egallanadigan ko‘nikmalar..." {...register('description', { maxLength: { value: 500, message: 'Tavsif 500 belgidan oshmasin.' } })} /></FormField></section>
        <section className="rounded-2xl border border-slate-200 bg-surface p-4 sm:p-5"><SectionHeader icon={<AccessTimeRoundedIcon sx={{ fontSize: 19 }} />} title="Soatlar va kredit" description="Kredit va jami soat avtomatik hisoblanadi." /><div className="mt-4 overflow-hidden rounded-xl border border-slate-200">{([['lecture', 'Ma’ruza (M)'], ['practice', 'Amaliy (A)'], ['lab', 'Laboratoriya (L)'], ['independent', 'Mustaqil ta’lim (MT)']] as const).map(([key, label]) => <div className="grid grid-cols-[1fr_106px] items-center gap-3 border-b border-slate-100 px-3 py-2.5 last:border-0" key={key}><label htmlFor={`subject-hours-${key}`} className="text-sm font-semibold text-slate-700">{label}</label><input id={`subject-hours-${key}`} type="number" min="0" max="2000" className={`${inputClass} h-10 text-center`} {...register(`hours.${key}`, { validate: (value) => { const number = Number(value); return Number.isFinite(number) && number >= 0 && number <= 2000 || '0–2000 oralig‘idagi sonni kiriting.' } })} /></div>)}<div className="flex items-center justify-between bg-brand-50 px-3 py-3"><b className="text-sm text-brand-900">Semestr jami</b><b className="text-lg text-brand-800">{formatCalculatedNumber(load.totalHours)} soat</b></div></div>{errors.root?.message && <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">{errors.root.message}</p>}<div className="mt-3 grid grid-cols-2 divide-x divide-slate-200 rounded-xl bg-slate-50 p-3 text-center"><span><small className="block text-[11px] text-slate-400">Kredit</small><b className="text-lg text-slate-800">{formatCalculatedNumber(load.credits)}</b></span><span><small className="block text-[11px] text-slate-400">Haftalik soat</small><b className="text-lg text-slate-800">{formatCalculatedNumber(load.weeklyHours)}</b></span></div></section>
        <section className="rounded-2xl border border-slate-200 bg-surface p-4 sm:p-5"><SectionHeader icon={<GroupsRoundedIcon sx={{ fontSize: 19 }} />} title="Guruhlarga biriktirish" description="Yo‘nalish va kursga mos faol guruhlar ko‘rsatiladi." /><div className="mt-4">{groupsError && <p className="mb-3 flex items-center justify-between gap-2 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"><span>{groupsError}</span><button type="button" className="font-bold underline" onClick={() => void refreshGroups()}>Qayta urinish</button></p>}<MultiSelect disabled={groupsLoading} options={eligibleGroups.map((group) => ({ id: group.id, label: group.name, hint: `${group.year}-kurs${group.direction?.name ? ` · ${group.direction.name}` : ''}` }))} value={groupIds.filter((id) => eligibleGroups.some((group) => group.id === id))} onChange={setGroupIds} placeholder={groupsLoading ? 'Guruhlar yuklanmoqda...' : 'Guruhlarni tanlang'} emptyText="Mos faol guruhlar mavjud emas." ariaLabel="Fan biriktiriladigan guruhlar" />{groupIds.length > 0 && <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800"><SchoolRoundedIcon sx={{ fontSize: 15 }} className="mr-1 align-[-3px]" />Fan {groupIds.length} ta guruhga biriktiriladi.</p>}</div></section></div>
        <div className="sticky bottom-0 flex shrink-0 justify-end gap-3 border-t border-slate-200 bg-surface/95 p-4 backdrop-blur sm:px-7"><Button variant="secondary" onClick={() => closeDrawer()} disabled={isSubmitting}>Bekor qilish</Button><Button type="submit" loading={isSubmitting} loadingText="Saqlanmoqda..." startIcon={<SaveRoundedIcon sx={{ fontSize: 18 }} />}>{subjectToEdit ? 'O‘zgarishlarni saqlash' : 'Fanni saqlash'}</Button></div></form>
    </Modal>}
    <ConfirmDialog open={Boolean(subjectToDelete)} title="Fanni o‘chirish" description={subjectToDelete ? `“${subjectToDelete.name}” fanini o‘chirmoqchimisiz? Bu amalni ortga qaytarib bo‘lmaydi.` : ''} confirmLabel="O‘chirish" loading={deleting} onConfirm={() => void confirmDelete()} onClose={() => !deleting && setSubjectToDelete(null)} />
  </div>
}
