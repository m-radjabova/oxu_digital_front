import MentorshipSessions from '../../components/MentorshipSessions'
import { groupLabel } from '../../utils/groups'
import { useEffect, useState } from 'react'
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined'
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded'
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded'
import MailOutlineRoundedIcon from '@mui/icons-material/MailOutlineRounded'
import AccountBalanceOutlinedIcon from '@mui/icons-material/AccountBalanceOutlined'
import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined'
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined'
import InitialAvatar from '../../components/ui/InitialAvatar'
import Card from '../../components/ui/Card'
import EmptyState from '../../components/ui/EmptyState'
import Button from '../../components/ui/Button'
import { Table, Th, Td, Tr } from '../../components/ui/Table'
import { api } from '../../lib/api'
import PageHeading from '../../components/PageHeading'
import { Skeleton } from '../../components/ui/Skeleton'
import { inputBase } from '../../components/ui/fieldStyles'

type Group = { id: string; name: string; year: number; direction: string; department: string; faculty: string; students: { id: string; name: string; email: string }[] }
export default function MentorshipPage() {
  const [groups, setGroups] = useState<Group[]>([]); const [loading, setLoading] = useState(true); const [error, setError] = useState(''); const [version, setVersion] = useState(0); const [selectedId, setSelectedId] = useState(''); const [search, setSearch] = useState('')
  useEffect(() => { const controller = new AbortController(); api<Group[]>('/mentorship/my-groups', { signal: controller.signal }).then(data => { if (!Array.isArray(data)) throw new Error('Guruhlar ma’lumotini yuklab bo‘lmadi. Qayta urinib ko‘ring.'); setGroups(data); setSelectedId(current => data.some(g => g.id === current) ? current : data[0]?.id || '') }).catch(e => { if (!controller.signal.aborted) setError(e.message) }).finally(() => { if (!controller.signal.aborted) setLoading(false) }); return () => controller.abort() }, [version])
  const selected = groups.find(g => g.id === selectedId)
  const students = (selected?.students || []).filter(s => `${s.name} ${s.email}`.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()))
  return (
    <div className="mx-auto w-full max-w-[1500px] px-3 pb-10 text-slate-900 sm:px-4 lg:px-5">
      <PageHeading eyebrow="O‘qituvchi kabineti" title="Ustoz-shogird" description="Mashg‘ulotga ruxsat so‘rang, hisobot yuboring va tasdiqlash holatini kuzating." icon={<GroupsOutlinedIcon />} />
      <div className="mb-5"><MentorshipSessions /></div>
      <details className="rounded-panel border border-slate-200 bg-surface"><summary className="cursor-pointer px-4 py-4 text-sm font-semibold text-slate-700">Mening guruhlarim va talabalarim</summary><div className="p-3 sm:p-4">
      {error ? (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-panel border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <span>{error}</span><Button variant="dangerSoft" size="sm" onClick={() => { setLoading(true); setError(''); setVersion(v => v + 1) }}>Qayta urinish</Button>
        </div>
      ) : loading ? (
        <div className="grid gap-4 lg:grid-cols-[300px_minmax(0,1fr)]" role="status" aria-label="Guruhlar yuklanmoqda"><Skeleton className="h-52 rounded-panel lg:h-72" /><Skeleton className="h-96 rounded-panel" /></div>
      ) : !groups.length ? (
        <Card><EmptyState icon={<SchoolOutlinedIcon />} title="Hozircha guruh biriktirilmagan" description="Administrator guruhga ustoz sifatida biriktirgandan so‘ng ma’lumotlar shu yerda ko‘rinadi." /></Card>
      ) : (
        <div className="grid items-start gap-4 lg:grid-cols-[290px_minmax(0,1fr)] lg:gap-5">
          <Card className="overflow-hidden">
            <div className="border-b border-slate-200 px-4 py-4 sm:px-5"><h2 className="flex items-center gap-2 font-semibold text-slate-900"><GroupsOutlinedIcon aria-hidden="true" className="text-accent-ink" sx={{ fontSize: 20 }} />Mening guruhlarim</h2><p className="mt-1 text-xs text-slate-500">{groups.length} ta biriktirilgan guruh</p></div>
            <div className="flex gap-2 overflow-x-auto p-3 lg:flex-col" role="group" aria-label="Guruhni tanlash">
              {groups.map(g => <button type="button" key={g.id} aria-pressed={g.id === selectedId} className={`group flex min-w-[200px] flex-1 items-center gap-3 rounded-control border px-3 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring lg:w-full lg:min-w-0 ${g.id === selectedId ? 'border-brand-300 bg-accent-soft text-accent-ink' : 'border-transparent bg-surface text-slate-900 hover:border-slate-200 hover:bg-surface-muted'}`} onClick={() => { setSelectedId(g.id); setSearch('') }}>
                <span aria-hidden="true" className={`grid size-10 shrink-0 place-items-center rounded-control ${g.id === selectedId ? 'bg-action-primary text-white' : 'bg-surface-muted text-slate-500'}`}><GroupsOutlinedIcon sx={{ fontSize: 20 }} /></span>
                <span className="min-w-0 flex-1"><strong className="block truncate text-sm font-semibold">{groupLabel(g)}</strong><span className="mt-1 block text-xs text-slate-500">{g.year}-kurs · {g.students.length} nafar talaba</span></span>
                <ChevronRightRoundedIcon aria-hidden="true" className="shrink-0 text-slate-400" sx={{ fontSize: 18 }} />
              </button>)}
            </div>
          </Card>
          {selected && <Card className="overflow-hidden">
            <div className="border-b border-slate-200 px-4 py-5 sm:px-6 sm:py-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex min-w-0 items-start gap-3 sm:gap-4"><span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-panel bg-accent-soft text-accent-ink"><SchoolOutlinedIcon /></span><div className="min-w-0"><p className="text-xs font-semibold text-accent-ink">Biriktirilgan guruh</p><h2 className="mt-1 break-words text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">{groupLabel(selected)} <span className="text-sm font-medium text-slate-500">· {selected.year}-kurs</span></h2><div className="mt-3 grid gap-2 text-sm leading-5 text-slate-500">
                  {[
                    { value: selected.faculty, Icon: AccountBalanceOutlinedIcon },
                    { value: selected.department, Icon: AccountTreeOutlinedIcon },
                    { value: selected.direction, Icon: MenuBookOutlinedIcon },
                  ].filter(item => item.value).map(({ value, Icon }, index) => <p key={index} className="flex items-start gap-2"><Icon aria-hidden="true" className="mt-0.5 shrink-0 text-accent-ink" sx={{ fontSize: 17 }} /><span>{value}</span></p>)}
                  {![selected.faculty, selected.department, selected.direction].some(Boolean) && <p>Yo‘nalish ko‘rsatilmagan</p>}
                </div></div></div>
                <span className="inline-flex items-center gap-2 text-sm font-medium text-slate-600"><GroupsOutlinedIcon aria-hidden="true" className="text-accent-ink" sx={{ fontSize: 20 }} />{selected.students.length} nafar talaba</span>
              </div>
            </div>
            <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"><div><h3 className="font-semibold text-slate-900">Talabalar ro‘yxati</h3><p className="mt-1 text-xs text-slate-500">{search ? `${students.length} ta natija` : `${selected.students.length} nafar talaba`}</p></div><label className="relative block w-full sm:max-w-xs"><SearchRoundedIcon aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" sx={{ fontSize: 20 }} /><input className={`${inputBase} h-11 pl-10`} placeholder="Ism yoki email bo‘yicha qidirish" aria-label="Talabani qidirish" value={search} onChange={e => setSearch(e.target.value)} /></label></div>
            {students.length ? <Table caption={`${selected.name} guruhi talabalari`} minWidth="min-w-[400px]"><thead><tr><Th className="w-16">№</Th><Th icon={<PersonOutlineRoundedIcon />}>Talaba</Th><Th icon={<MailOutlineRoundedIcon />}>Email</Th></tr></thead><tbody>{students.map((student, i) => <Tr key={student.id}><Td className="text-slate-500">{i + 1}</Td><Td className="font-semibold text-slate-900"><span className="flex items-center gap-3"><InitialAvatar name={student.name} identity={student.id} /><span>{student.name}</span></span></Td><Td className="text-slate-600">{student.email}</Td></Tr>)}</tbody></Table> : <EmptyState icon={<SchoolOutlinedIcon />} title={search ? 'Qidiruvga mos talaba topilmadi' : 'Bu guruhda faol talabalar mavjud emas'} description={search ? 'Ism yoki email manzilini tekshirib, qayta qidiring.' : undefined} />}
          </Card>}
        </div>
      )}
      </div></details>
    </div>
  )
}
