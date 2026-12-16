import { groupLabel } from '../../utils/groups'
import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import PersonAddAltRoundedIcon from '@mui/icons-material/PersonAddAltRounded'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import InitialAvatar from '../../components/ui/InitialAvatar'
import Badge from '../../components/ui/Badge'
import Card from '../../components/ui/Card'
import EmptyState from '../../components/ui/EmptyState'
import { Table, Th, Td, Tr, TableSkeleton } from '../../components/ui/Table'
import { api } from '../../lib/api'
import { useAcademicStructure } from '../../hooks/useAcademicStructure'
import PageHeading from '../../components/PageHeading'
import Modal from '../../components/ui/Modal'
import Button from '../../components/ui/Button'
import { inputBase } from '../../components/ui/fieldStyles'
import useToast from '../../hooks/useToast'

type Group = { id: string; name: string; year: number; faculty: string; department: string; direction: string; mentor: { id: string; name: string; isActive: boolean } | null; mentorDepartment: { id: string; name: string; facultyId: string } | null }
type Teacher = { id: string; name: string; role: string }
const selectField = `${inputBase} min-h-11 cursor-pointer py-2 [&_option]:bg-surface [&_option]:text-slate-900`
export default function MentorshipAdminPage() {
  const toast = useToast()
  const location = useLocation(); const navigate = useNavigate()
  const { faculties, departments, isLoading: structureLoading, error: structureError, refresh: refreshStructure } = useAcademicStructure()
  const [groups, setGroups] = useState<Group[]>([]); const [loading, setLoading] = useState(true); const [error, setError] = useState(''); const [search, setSearch] = useState(''); const [version, setVersion] = useState(0)
  const [selected, setSelected] = useState<Group | null>(null); const [faculty, setFaculty] = useState(''); const [department, setDepartment] = useState(''); const [teacher, setTeacher] = useState(''); const [teachers, setTeachers] = useState<Teacher[]>([]); const [teacherLoading, setTeacherLoading] = useState(false); const [teacherError, setTeacherError] = useState(''); const [busy, setBusy] = useState(false)
  useEffect(() => { const controller = new AbortController(); api<Group[]>('/mentorship/groups', { signal: controller.signal }).then(data => { if (!Array.isArray(data)) throw new Error('Guruhlar ma’lumotini yuklab bo‘lmadi.'); setGroups(data) }).catch(e => { if (!controller.signal.aborted) setError(e.message) }).finally(() => { if (!controller.signal.aborted) setLoading(false) }); return () => controller.abort() }, [version])
  const teacherRequestKey = `${selected?.id || ''}:${department}`
  const [previousTeacherRequestKey, setPreviousTeacherRequestKey] = useState('')
  if (teacherRequestKey !== previousTeacherRequestKey) {
    setPreviousTeacherRequestKey(teacherRequestKey)
    setTeachers([]); setTeacherLoading(Boolean(selected && department)); setTeacherError('')
  }
  useEffect(() => { if (!selected || !department) return; const controller = new AbortController(); api<Teacher[]>(`/mentorship/teachers?departmentId=${encodeURIComponent(department)}`, { signal: controller.signal }).then(data => { if (!Array.isArray(data)) throw new Error('O‘qituvchilar ma’lumotini yuklab bo‘lmadi.'); if (!controller.signal.aborted) setTeachers(data) }).catch(e => { if (!controller.signal.aborted) setTeacherError(e.message) }).finally(() => { if (!controller.signal.aborted) setTeacherLoading(false) }); return () => controller.abort() }, [selected, department])
  const linkedGroupId = (location.state as { groupId?: string } | null)?.groupId
  const [handledLocationKey, setHandledLocationKey] = useState('')
  if (linkedGroupId && !loading && handledLocationKey !== location.key) {
    setHandledLocationKey(location.key)
    const group = groups.find(item => item.id === linkedGroupId)
    if (group) { setFaculty(group.mentorDepartment?.facultyId || ''); setDepartment(group.mentorDepartment?.id || ''); setTeacher(group.mentor?.id || ''); setSelected(group) }
  }
  useEffect(() => {
    const groupId = (location.state as { groupId?: string } | null)?.groupId
    if (!groupId || loading) return
    const group = groups.find(item => item.id === groupId)
    if (!group && !error) toast.error('Faol guruh topilmadi.')
    navigate(location.pathname, { replace: true, state: null })
  }, [groups, loading, error, location, navigate, toast])
  const filtered = useMemo(() => groups.filter(g => `${groupLabel(g)} ${g.direction} ${g.faculty} ${g.mentor?.name || ''}`.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase())), [groups, search])
  function open(group: Group) { setFaculty(group.mentorDepartment?.facultyId || ''); setDepartment(group.mentorDepartment?.id || ''); setTeacher(group.mentor?.id || ''); setSelected(group) }
  function refreshGroups() { setLoading(true); setError(''); setVersion(v => v + 1) }
  async function save(remove = false) { if (!selected || (!remove && (!department || !teacher))) return; setBusy(true); try { await api(`/mentorship/groups/${selected.id}`, { method: 'PUT', body: JSON.stringify(remove ? { teacherId: null, departmentId: null } : { teacherId: teacher, departmentId: department }) }); toast.success(remove ? 'Ustoz biriktiruvi olib tashlandi.' : 'Ustoz guruhga biriktirildi.'); setSelected(null); refreshGroups() } catch (e) { toast.error((e as Error).message) } finally { setBusy(false) } }
  return <div className="mx-auto max-w-[1500px] space-y-5 px-3 pb-10 text-slate-900"><PageHeading eyebrow="Ta’lim boshqaruvi" title="Guruhlarga ustoz biriktirish" description="Har bir guruh uchun mas’ul ustozni tanlang va biriktiruvlarni boshqaring." icon={<GroupsOutlinedIcon />} />
    <Card className="overflow-hidden">
      <div className="flex flex-col gap-4 border-b border-slate-200 px-4 py-5 sm:px-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold tracking-tight text-slate-900">Guruhlar va ustozlar</h2>
          <p className="mt-1 text-sm text-slate-500">{groups.length} ta faol guruh · {groups.filter(g => g.mentor).length} tasiga ustoz biriktirilgan</p>
        </div>
        <label className="relative block w-full lg:max-w-sm">
          <SearchRoundedIcon aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" sx={{ fontSize: 20 }} />
          <input className={`${inputBase} h-11 pl-10`} placeholder="Guruh yoki ustozni qidiring" aria-label="Guruh yoki ustozni qidiring" value={search} onChange={e => setSearch(e.target.value)} />
        </label>
      </div>
      {error ? <div role="alert" className="m-4 flex flex-wrap items-center justify-between gap-3 rounded-panel border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 sm:m-6"><span>{error}</span><Button variant="dangerSoft" size="sm" onClick={refreshGroups}>Qayta urinish</Button></div> : loading ? <div role="status" aria-label="Guruhlar yuklanmoqda"><Table caption="Guruhlar va ustozlar"><TableSkeleton rows={5} columns={5} /></Table></div> : filtered.length ? <Table caption="Guruhlar va ustozlar" minWidth="min-w-[850px]">
        <thead><tr><Th>Guruh</Th><Th>Fakultet / yo‘nalish</Th><Th>Biriktirilgan ustoz</Th><Th>Ustoz kafedrasi</Th><Th className="text-right">Amal</Th></tr></thead>
        <tbody>{filtered.map(g => <Tr key={g.id}>
          <Td><div className="flex items-center gap-3"><span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-control bg-accent-soft text-accent-ink"><GroupsOutlinedIcon sx={{ fontSize: 20 }} /></span><div><strong className="block whitespace-nowrap font-semibold text-slate-900">{groupLabel(g)}</strong><span className="mt-0.5 block text-xs text-slate-500">{g.year}-kurs</span></div></div></Td>
          <Td><span className="block font-medium text-slate-800">{g.faculty || '—'}</span><span className="mt-1 block text-xs leading-5 text-slate-500">{g.direction || '—'}</span></Td>
          <Td>{g.mentor ? <div className="flex items-center gap-3"><InitialAvatar name={g.mentor.name} identity={g.mentor.id} /><div><span className="block font-medium text-slate-900">{g.mentor.name}</span>{!g.mentor.isActive && <Badge tone="warning" className="mt-1">Nofaol</Badge>}</div></div> : <Badge tone="warning" dot>Biriktirilmagan</Badge>}</Td>
          <Td><span className="text-slate-600">{g.mentorDepartment?.name || '—'}</span></Td>
          <Td className="text-right"><Button size="sm" variant={g.mentor ? 'secondary' : 'primary'} startIcon={g.mentor ? <EditOutlinedIcon sx={{ fontSize: 17 }} /> : <PersonAddAltRoundedIcon sx={{ fontSize: 17 }} />} onClick={() => open(g)}>{g.mentor ? 'O‘zgartirish' : 'Ustoz biriktirish'}</Button></Td>
        </Tr>)}</tbody>
      </Table> : <EmptyState icon={<GroupsOutlinedIcon />} title={search ? 'Qidiruvga mos guruh topilmadi' : 'Faol guruhlar mavjud emas'} description={search ? 'Guruh, yo‘nalish yoki ustoz nomini tekshirib, qayta qidiring.' : undefined} />}
      {!loading && !error && filtered.length > 0 && <div className="border-t border-slate-100 px-4 py-3 text-xs text-slate-500 sm:px-6" aria-live="polite">{search ? `${filtered.length} ta natija · ` : ''}Jami {groups.length} ta guruh</div>}
    </Card><Modal open={!!selected} onClose={() => { if (!busy) setSelected(null) }} title="Ustoz biriktirish" description={selected ? `${groupLabel(selected)} · ${selected.direction || 'Yo‘nalish belgilanmagan'}` : ''} icon={<GroupsOutlinedIcon />}><div className="space-y-5 p-5 sm:p-7"><p className="rounded-panel border border-slate-200 bg-surface-muted p-4 text-sm leading-6 text-slate-600">Ustoz ishlaydigan fakultet va kafedrani tanlang. Har bir guruhga bitta ustoz biriktiriladi.</p>{structureError && <p role="alert" className="rounded-panel bg-rose-50 px-3 py-2 text-sm text-rose-700">{structureError} <button className="underline" onClick={() => void refreshStructure()}>Qayta urinish</button></p>}<label className="grid gap-2 text-sm font-semibold">Ustoz fakulteti<select className={selectField} value={faculty} disabled={busy || structureLoading} onChange={e => { setFaculty(e.target.value); setDepartment(''); setTeacher('') }}><option value="">Fakultetni tanlang</option>{faculties.filter(f => f.isActive).map(f => <option key={f.id} value={f.id}>{f.name}</option>)}</select></label><label className="grid gap-2 text-sm font-semibold">Ustoz kafedrasi<select className={selectField} value={department} disabled={busy || !faculty} onChange={e => { setDepartment(e.target.value); setTeacher('') }}><option value="">Kafedrani tanlang</option>{departments.filter(d => d.isActive && d.faculty?.id === faculty).map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select></label><label className="grid gap-2 text-sm font-semibold">O‘qituvchi<select className={selectField} value={teacher} disabled={busy || !department || teacherLoading || !!teacherError} onChange={e => setTeacher(e.target.value)}><option value="">{teacherLoading ? 'O‘qituvchilar yuklanmoqda...' : 'O‘qituvchini tanlang'}</option>{teachers.map(t => <option key={t.id} value={t.id}>{t.name} · {t.role === 'department_head' ? 'Kafedra mudiri' : 'O‘qituvchi'}</option>)}</select></label>{teacherError && <p role="alert" className="rounded-panel bg-rose-50 px-3 py-2 text-sm text-rose-700">{teacherError}</p>}{department && !teacherLoading && !teacherError && !teachers.length && <p className="text-sm text-amber-700">Bu kafedrada faol o‘qituvchi topilmadi.</p>}<div className="flex flex-wrap justify-end gap-2 border-t border-slate-200 pt-5 max-sm:[&>button]:w-full">{selected?.mentor && <Button variant="dangerSoft" disabled={busy} onClick={() => void save(true)}>Biriktiruvni olib tashlash</Button>}<Button variant="secondary" disabled={busy} onClick={() => setSelected(null)}>Bekor qilish</Button><Button loading={busy} disabled={!teacher || !department || teacherLoading || !teachers.some(t => t.id === teacher)} onClick={() => void save()}>Saqlash</Button></div></div></Modal>
  </div>
}
