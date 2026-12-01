import PageSizeSelect from '../../components/ui/PageSizeSelect'
import { useColumnTable } from '../../hooks/useColumnTable'
import TableFilters from '../../components/ui/TableFilters'
import { useState, type FormEvent, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import AccountBalanceOutlinedIcon from '@mui/icons-material/AccountBalanceOutlined'
import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined'
import LayersOutlinedIcon from '@mui/icons-material/LayersOutlined'
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined'
import LaptopMacOutlinedIcon from '@mui/icons-material/LaptopMacOutlined'
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined'
import ScienceOutlinedIcon from '@mui/icons-material/ScienceOutlined'
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined'
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import MoreHorizRoundedIcon from '@mui/icons-material/MoreHorizRounded'
import GridViewRoundedIcon from '@mui/icons-material/GridViewRounded'
import ViewListRoundedIcon from '@mui/icons-material/ViewListRounded'
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined'
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded'
import { api } from '../../lib/api'
import { useAcademicStructure } from '../../hooks/useAcademicStructure'
import useToast from '../../hooks/useToast'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import Modal from '../../components/ui/Modal'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import EmptyState from '../../components/ui/EmptyState'
import Pagination from '../../components/Pagination'
import { FormField } from '../../components/ui/Field'
import { inputClass } from '../../components/ui/fieldStyles'
import type { AcademicStructureData, Faculty, Department, Direction } from '../../types'

const iconButtonClass =
  'grid size-[2.1rem] shrink-0 cursor-pointer place-items-center rounded-[0.6rem] border border-slate-200 bg-surface text-slate-600 shadow-[0_2px_4px_var(--shadow-ink-faint)] hover:border-brand-300 hover:text-brand-600'
const tabButtonClass = (active: boolean) =>
  `flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-[0.85rem] px-3 py-3 text-sm font-bold sm:gap-2.5 sm:px-[1.4rem] sm:py-[0.85rem] sm:text-base ${
    active
      ? 'bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-glow'
      : 'text-slate-700 hover:bg-slate-50'
  }`
const detailTabClass = (active: boolean) =>
  `flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-[0.85rem] border border-slate-200 px-3 py-[0.6rem] text-sm font-bold [&>svg]:text-[1.25rem] ${
    active
      ? 'border-transparent bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-glow'
      : 'text-slate-700 hover:bg-slate-50'
  }`
const ENTRY_TONES = [
  'bg-brand-100 text-brand-600',
  'bg-emerald-50 text-emerald-600',
  'bg-orange-50 text-orange-600',
  'bg-sky-50 text-sky-600',
  'bg-indigo-50 text-indigo-600',
  'bg-amber-50 text-amber-600',
]

type StructureType = keyof AcademicStructureData
type Entry = Faculty | Department | Direction
type Editor = { type: StructureType; item?: Entry; facultyId?: string; departmentId?: string }
const LEVELS = {
  faculties: { label: 'Fakultetlar', singular: 'Fakultet', add: 'Yangi fakultet', icon: AccountBalanceOutlinedIcon },
  departments: { label: 'Kafedralar', singular: 'Kafedra', add: 'Kafedra qo‘shish', icon: LayersOutlinedIcon },
  directions: { label: 'Ta’lim yo‘nalishlari', singular: 'Yo‘nalish', add: 'Yo‘nalish qo‘shish', icon: SchoolOutlinedIcon },
}
const FACULTY_ICONS = [LaptopMacOutlinedIcon, MenuBookOutlinedIcon, AccountBalanceOutlinedIcon, ScienceOutlinedIcon, GroupsOutlinedIcon, SettingsOutlinedIcon]
const number = (value = 0) => new Intl.NumberFormat('uz-UZ').format(value)
const parentFaculty = (item: Entry) => 'faculty' in item ? item.faculty : 'department' in item ? item.department?.faculty : null
const parentDepartment = (item: Entry) => 'department' in item ? item.department : null

export default function StructurePage() {
  const [params] = useSearchParams()
  return <StructureWorkspace key={params.get('tab') || 'faculties'} />
}

function StructureWorkspace() {
  const data = useAcademicStructure()
  const { faculties, departments, directions, isLoading, error, refresh } = data
  const toast = useToast()
  const [searchParams, setSearchParams] = useSearchParams()
  const requestedTab = searchParams.get('tab')
  const tab: StructureType = requestedTab === 'departments' || requestedTab === 'directions' ? requestedTab : 'faculties'
  const [query, setQuery] = useState('')
  const [facultyFilter, setFacultyFilter] = useState('')
  const [view, setView] = useState<'list' | 'grid'>('list')
  const [selectedId, setSelectedId] = useState('')
  const [detailTab, setDetailTab] = useState<'departments' | 'directions'>('departments')
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [editor, setEditor] = useState<Editor | null>(null)
  const [menu, setMenu] = useState<{ type: StructureType; item: Entry; anchor: HTMLElement } | null>(null)
  const [confirmation, setConfirmation] = useState<{ type: StructureType; item: Entry; action: 'delete' | 'status' } | null>(null)
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState('')

  const filteredSource: Entry[] = data[tab].filter((item) => {
    const matchesName = `${item.name} ${parentFaculty(item)?.name || ''} ${parentDepartment(item)?.name || ''}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())
    return matchesName && (!facultyFilter || parentFaculty(item)?.id === facultyFilter)
  })
  const tableModel = useColumnTable(filteredSource, [{id:'name',label:'Nomi',value:r=>r.name},{id:'faculty',label:'Fakultet',value:r=>parentFaculty(r)?.name||'—',kind:'select'},{id:'status',label:'Holat',value:r=>r.isActive?'Faol':'Nofaol',kind:'select'},{id:'students',label:'Talabalar',value:r=>r.studentCount||0,kind:'number'}], ()=>setPage(1))
  const filtered = tableModel.rows

  const totalPages = Math.max(1, Math.ceil(filtered.length / limit))
  const currentPage = Math.min(page, totalPages)
  const visible = filtered.slice((currentPage - 1) * limit, currentPage * limit)
  const selected = filtered.find((item) => item.id === selectedId) || visible[0]
  const selectedFacultyId = selected ? (tab === 'faculties' ? selected.id : parentFaculty(selected)?.id) : undefined
  const childDepartments = departments.filter((item) => item.faculty?.id === selectedFacultyId)
  const childDirections = directions.filter((item) => tab === 'departments' ? item.department?.id === selected?.id : item.department?.faculty?.id === selectedFacultyId)
  const detailType = tab === 'faculties' ? detailTab : 'directions'
  const children: Entry[] = detailType === 'departments' ? childDepartments : childDirections
  const LevelIcon = LEVELS[tab].icon

  function changeTab(next: StructureType) {
    setSearchParams({ tab: next })
    setQuery(''); setFacultyFilter(''); setPage(1); setSelectedId(''); setDetailTab('departments')
  }
  function create(type: StructureType, useSelection = false) {
    setEditor({ type, facultyId: useSelection ? selectedFacultyId : facultyFilter || undefined, departmentId: useSelection && tab === 'departments' ? selected?.id : undefined })
  }
  function openConfirmation(action: 'delete' | 'status') {
    if (menu) setConfirmation({ type: menu.type, item: menu.item, action })
    setActionError(''); setMenu(null)
  }
  async function confirmAction() {
    if (!confirmation) return
    setBusy(true); setActionError('')
    const { type, item, action } = confirmation
    try {
      await api(`/academic-structure/${type}/${item.id}`, {
        method: action === 'delete' ? 'DELETE' : 'PATCH',
        ...(action === 'status' ? { body: JSON.stringify({ name: item.name, isActive: !item.isActive }) } : {}),
      })
      await refresh()
      setConfirmation(null)
      toast.success(action === 'delete' ? 'Bo‘lim o‘chirildi.' : 'Bo‘lim holati yangilandi.')
    } catch (requestError) {
      setActionError(requestError instanceof Error ? requestError.message : 'Amalni bajarib bo‘lmadi.')
    } finally { setBusy(false) }
  }
  function exportReport() {
    const rows = [
      ['Turi', 'Nomi', 'Fakultet', 'Kafedra', 'Kafedralar', 'Yo‘nalishlar', 'Guruhlar', 'Faol talabalar', 'Holat'],
      ...(['faculties', 'departments', 'directions'] as const).flatMap((type) => data[type].map((item) => [
        LEVELS[type].singular, item.name, parentFaculty(item)?.name || '', parentDepartment(item)?.name || '',
        'departmentCount' in item ? item.departmentCount || 0 : '',
        'directionCount' in item ? item.directionCount || 0 : '', item.groupCount || 0, item.studentCount || 0, item.isActive ? 'Faol' : 'Nofaol',
      ])),
    ]
    // Quote every value, and neutralize spreadsheet formula prefixes in user-entered names.
    const csv = '\uFEFF' + rows.map((row) => row.map((value) => {
      const text = String(value)
      return `"${(/^[=+@\-\t\r]/.test(text) ? "'" + text : text).replaceAll('"', '""')}"`
    }).join(';')).join('\r\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
    const link = document.createElement('a')
    link.href = url; link.download = 'oxu-talim-tuzilmasi.csv'; link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  function actions(item: Entry, type: StructureType) {
    return <div className="flex items-center gap-1.5 max-sm:flex-col" onClick={(event) => event.stopPropagation()}>
      <button type="button" className={iconButtonClass} aria-label={`${item.name}ni tahrirlash`} onClick={() => setEditor({ type, item })}><EditOutlinedIcon fontSize="small" /></button>
      <button type="button" className={iconButtonClass} aria-label={`${item.name} uchun boshqa amallar`} aria-haspopup="menu" aria-expanded={menu?.item.id === item.id} onClick={(event) => setMenu({ type, item, anchor: event.currentTarget })}><MoreHorizRoundedIcon fontSize="small" /></button>
    </div>
  }

  return <div className="mx-auto w-full max-w-[1900px] px-3 pb-6 sm:px-4 lg:px-5">

    <div className="mb-5 flex flex-wrap items-center justify-between gap-4 pt-5">
      <header className="flex flex-[1_1_24rem] items-center gap-4 py-3"><span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-brand-100 text-brand-600 [&>svg]:text-[2rem]"><AccountBalanceOutlinedIcon /></span><div><h1 className="text-[clamp(1.25rem,1.7vw,1.8rem)] font-extrabold leading-[1.3] tracking-[-0.025em] text-slate-900">Fakultet, kafedra va yo‘nalishlar</h1><p className="mt-[0.45rem] text-sm leading-[1.6] text-slate-500">Fakultetlar, kafedralar va ta’lim yo‘nalishlarini boshqaring.</p></div></header>
      <div className="grid flex-[1_1_28rem] grid-cols-3 gap-1.5 max-sm:basis-full sm:gap-3">
        {(['faculties', 'departments', 'directions'] as const).map((type) => {
          const Icon = LEVELS[type].icon
          return <button key={type} className="structure-total flex cursor-pointer items-center gap-3 rounded-2xl border border-slate-200 bg-surface p-3 text-left shadow-card hover:border-brand-300 max-sm:flex-col max-sm:items-start max-sm:gap-2 sm:px-4 sm:py-3.5" onClick={() => changeTab(type)}><span className={`structure-total-icon grid size-11 shrink-0 place-items-center rounded-[0.9rem] ${type === 'departments' ? 'bg-emerald-50 text-emerald-600' : 'bg-brand-100 text-brand-600'}`}><Icon /></span><span><b className="block text-xl leading-[1.2] text-slate-900 sm:text-2xl">{number(data[type].length)}</b><small className="mt-0.5 block text-[0.8rem] text-slate-500 sm:text-sm">{LEVELS[type].singular === 'Yo‘nalish' ? 'Ta’lim yo‘nalishi' : LEVELS[type].singular}</small></span></button>
        })}
      </div>
    </div>
    <div className="structure-tabs mb-6 flex w-full max-w-full gap-[0.2rem] overflow-x-auto rounded-2xl border border-slate-100 bg-surface p-[0.3rem] shadow-card sm:w-fit sm:gap-[0.35rem]" role="tablist" aria-label="Ta’lim tuzilmasi bo‘limlari">
      {(['faculties', 'departments', 'directions'] as const).map((type) => {
        const Icon = LEVELS[type].icon
        return <button key={type} type="button" role="tab" id={`structure-tab-${type}`} aria-selected={tab === type} aria-controls="structure-panel" className={tabButtonClass(tab === type)} onClick={() => changeTab(type)}><Icon className="max-sm:!text-[1.2rem]" /><span>{LEVELS[type].label}</span></button>
      })}
    </div>
    {error && <div className="mb-4 flex items-center justify-between gap-4 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700" role="alert"><span>{error}</span><Button variant="dangerSoft" size="sm" onClick={() => void refresh()} startIcon={<RefreshRoundedIcon />}>Qayta urinish</Button></div>}
    <div className="grid items-start gap-5 min-[1440px]:grid-cols-[minmax(0,1.18fr)_minmax(0,1fr)]" id="structure-panel" role="tabpanel" aria-labelledby={`structure-tab-${tab}`}>
      <Card className="structure-list-panel overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 pb-5 pt-6"><h2 className="text-xl font-extrabold text-slate-900">{LEVELS[tab].label} <span>({number(data[tab].length)})</span></h2><Button startIcon={<AddRoundedIcon />} disabled={isLoading || !!error} onClick={() => create(tab)}>{LEVELS[tab].add}</Button></div>
        <div className="flex items-center gap-4 px-5 pb-5">
          <label className="flex min-w-0 flex-1 items-center gap-2.5 rounded-[0.8rem] border border-slate-200 bg-slate-50 px-[0.85rem] py-[0.7rem] text-slate-400 focus-within:border-brand-400 focus-within:ring-3 focus-within:ring-brand-100"><SearchRoundedIcon /><input className="w-full min-w-0 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400" aria-label={`${LEVELS[tab].singular} qidirish`} placeholder={`${LEVELS[tab].singular} nomi bo‘yicha qidirish...`} value={query} onChange={(event) => { setQuery(event.target.value); setPage(1) }} /></label>
          <div className="flex shrink-0 overflow-hidden rounded-[0.8rem] border border-slate-200" aria-label="Ko‘rinish">
            <button type="button" aria-label="Kartochka ko‘rinishi" aria-pressed={view === 'grid'} className={`grid size-11 cursor-pointer place-items-center ${view === 'grid' ? 'bg-brand-50 text-brand-600' : 'text-slate-500'}`} onClick={() => setView('grid')}><GridViewRoundedIcon /></button>
            <button type="button" aria-label="Jadval ko‘rinishi" aria-pressed={view === 'list'} className={`grid size-11 cursor-pointer place-items-center border-l border-slate-200 ${view === 'list' ? 'bg-brand-50 text-brand-600' : 'text-slate-500'}`} onClick={() => setView('list')}><ViewListRoundedIcon /></button>
          </div>
        </div>
        {tab !== 'faculties' && <div className="px-5 pb-4"><select aria-label="Fakultet bo‘yicha filtrlash" className={`${inputClass} max-w-[25rem]`} value={facultyFilter} onChange={(event) => { setFacultyFilter(event.target.value); setPage(1) }}><option value="">Barcha fakultetlar</option>{faculties.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></div>}
        <TableFilters model={tableModel} />{isLoading ? <div className="grid gap-3 px-5 py-2" role="status" aria-label="Tuzilma yuklanmoqda">{Array.from({ length: 5 }, (_, index) => <div className="h-[4.5rem] animate-pulse rounded-xl bg-slate-100" key={index} />)}</div> : !filtered.length ? <EmptyState icon={<LevelIcon />} title={query || facultyFilter ? 'Mos ma’lumot topilmadi' : 'Hozircha ma’lumot yo‘q'} description={query || facultyFilter ? 'Qidiruv yoki fakultet filtrini o‘zgartiring.' : 'Yangi bo‘lim qo‘shish tugmasidan foydalaning.'} /> : view === 'list' ?
          <div className="overflow-x-auto px-2.5"><table className="w-full border-separate border-spacing-0 text-left text-sm [&_th]:whitespace-nowrap [&_th]:px-2.5 [&_th]:py-[1.1rem] [&_th]:font-bold [&_th]:text-slate-600 min-[1440px]:[&_th]:px-1.5 [&_td]:border-b [&_td]:border-slate-100 [&_td]:px-2.5 [&_td]:py-[0.85rem] [&_td]:text-slate-700 min-[1440px]:[&_td]:px-1.5 [&_th:first-child]:w-8 [&_th:first-child]:pl-3.5 [&_td:first-child]:w-8 [&_td:first-child]:pl-3.5"><thead><tr><th>№</th><th>{LEVELS[tab].singular} nomi</th>{tab !== 'faculties' && <th>{tab === 'departments' ? 'Fakultet' : 'Kafedra'}</th>}{tab === 'faculties' && <th>Kafedralar</th>}{tab !== 'directions' && <th>Yo‘nalishlar</th>}<th>Talabalar</th><th>Status</th><th>Amallar</th></tr></thead><tbody>
            {visible.map((item, index) => <tr key={item.id} className={`cursor-pointer ${selected?.id === item.id ? 'bg-brand-50 [&_td]:border-b-transparent [&_td:first-child]:rounded-l-[0.85rem] [&_td:first-child]:shadow-[inset_3px_0_var(--color-brand-600)] [&_td:last-child]:rounded-r-[0.85rem]' : 'hover:bg-slate-50'}`} onClick={() => setSelectedId(item.id)}><td>{(currentPage - 1) * limit + index + 1}</td><td><button type="button" className="flex min-w-48 max-w-[22rem] cursor-pointer items-center gap-3 text-left min-[1440px]:min-w-40 min-[1440px]:gap-2.5" aria-pressed={selected?.id === item.id} onClick={() => setSelectedId(item.id)}><EntryIcon type={tab} index={faculties.findIndex((entry) => entry.id === item.id)} compactOnWide /><b className="font-semibold leading-[1.5] text-slate-900 [overflow-wrap:anywhere]">{item.name}</b></button></td>{tab !== 'faculties' && <td className="min-w-32 max-w-48 text-sm">{tab === 'departments' ? parentFaculty(item)?.name || '—' : parentDepartment(item)?.name || '—'}</td>}{tab === 'faculties' && <td className="text-center font-bold">{number((item as Faculty).departmentCount)}</td>}{tab !== 'directions' && <td className="text-center font-bold">{number((item as Faculty | Department).directionCount)}</td>}<td><span className="flex items-center gap-1.5 whitespace-nowrap font-semibold"><GroupsOutlinedIcon fontSize="small" className="text-slate-400" />{number(item.studentCount)}</span></td><td><Status active={item.isActive} compactOnWide /></td><td>{actions(item, tab)}</td></tr>)}
          </tbody></table></div> : <div className="grid grid-cols-1 gap-4 px-5 py-1 sm:grid-cols-2">{visible.map((item) => <div key={item.id} className={`rounded-2xl border p-4 ${selected?.id === item.id ? 'border-brand-400 bg-brand-50' : 'border-slate-200'}`}><button className="flex w-full cursor-pointer flex-col gap-[0.7rem] text-left" aria-pressed={selected?.id === item.id} onClick={() => setSelectedId(item.id)}><EntryIcon type={tab} index={faculties.findIndex((entry) => entry.id === item.id)} /><b className="text-[0.95rem] text-slate-900">{item.name}</b><span className="text-[0.8rem] text-slate-500">{parentFaculty(item)?.name}</span></button><div className="flex flex-wrap gap-[0.7rem] py-4 text-[0.8rem] text-slate-500"><span>{tab === 'faculties' ? `${(item as Faculty).departmentCount || 0} kafedra` : `${item.groupCount || 0} guruh`}</span><span>{number(item.studentCount)} talaba</span></div><div className="flex items-center justify-between gap-2"><Status active={item.isActive} />{actions(item, tab)}</div></div>)}</div>}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 p-5"><label className="flex items-center gap-2.5 text-sm text-slate-500">Sahifada: <PageSizeSelect aria-label="Sahifadagi yozuvlar soni" value={limit} onChange={(event) => { setLimit(Number(event.target.value)); setPage(1) }}>{[10, 20, 50].map((value) => <option key={value} value={value}>{value} ta</option>)}</PageSizeSelect></label><Pagination page={currentPage} totalPages={totalPages} total={filtered.length} limit={limit} onPageChange={setPage} /></div>
      </Card>
      <div className="grid min-w-0 gap-5 min-[1440px]:sticky min-[1440px]:top-[5.5rem]">
        {selected && !isLoading ? <>
          <Card className="p-5">
            <div className="flex items-center gap-3 sm:gap-4"><EntryIcon type={tab} index={faculties.findIndex((entry) => entry.id === selected.id)} large /><div className="min-w-0 flex-1"><h2 className="text-base font-extrabold leading-[1.4] text-slate-900 [overflow-wrap:anywhere] sm:text-[1.2rem]">{selected.name}</h2><p className="mt-1 text-sm text-slate-500">{LEVELS[tab].singular} haqida umumiy ma’lumot</p></div><button className={`${iconButtonClass} self-start border-0 shadow-none`} aria-label="Tanlangan bo‘lim amallari" aria-haspopup="menu" onClick={(event) => setMenu({ type: tab, item: selected, anchor: event.currentTarget })}><MoreHorizRoundedIcon /></button></div>
            <div className="mt-[1.1rem] grid grid-cols-3 rounded-2xl border border-slate-100 bg-gradient-to-br from-surface to-slate-50 px-2.5 py-4">
              {tab === 'faculties' ? <DetailStat icon={<AccountTreeOutlinedIcon />} value={(selected as Faculty).departmentCount} label="Kafedra" tone="emerald" /> : <DetailStat icon={<GroupsOutlinedIcon />} value={selected.groupCount} label="Guruh" tone="emerald" />}
              {tab !== 'directions' ? <DetailStat icon={<SchoolOutlinedIcon />} value={(selected as Faculty | Department).directionCount} label="Yo‘nalish" tone="brand" /> : <DetailStat icon={<LayersOutlinedIcon />} value={1} label="Kafedra" tone="brand" />}
              <DetailStat icon={<GroupsOutlinedIcon />} value={selected.studentCount} label="Talaba" tone="sky" />
            </div>
            {tab !== 'faculties' && <div className="grid gap-[0.7rem] pt-[1.2rem] text-sm text-slate-600 [&>span]:flex [&>span]:items-center [&>span]:gap-2"><span ><AccountBalanceOutlinedIcon fontSize="small" />{parentFaculty(selected)?.name || 'Fakultet topilmadi'}</span>{tab === 'directions' && <span><AccountTreeOutlinedIcon fontSize="small" />{parentDepartment(selected)?.name || 'Kafedra topilmadi'}</span>}<div className="justify-self-start"><Status active={selected.isActive} /></div></div>}
            {tab !== 'directions' && <>
              <div className="mb-4 mt-6 flex flex-wrap items-center justify-between gap-3"><div className="flex flex-wrap gap-1.5">{tab === 'faculties' && <button className={detailTabClass(detailTab === 'departments')} onClick={() => setDetailTab('departments')}><LayersOutlinedIcon />Kafedralar ({childDepartments.length})</button>}<button className={detailTabClass(detailType === 'directions')} onClick={() => setDetailTab('directions')}><SchoolOutlinedIcon />Yo‘nalishlar ({childDirections.length})</button></div><Button variant="secondary" size="sm" startIcon={<AddRoundedIcon />} disabled={!selected.isActive} onClick={() => create(detailType, true)}>{detailType === 'departments' ? 'Kafedra qo‘shish' : 'Yo‘nalish qo‘shish'}</Button></div>
              <div>{children.length ? children.map((item) => <div className="flex items-center gap-1.5 border-b border-slate-100 py-3.5 last:border-b-0 sm:gap-2.5" key={item.id}><span className="border-l-2 border-brand-100 pl-2.5 text-slate-500">{detailType === 'departments' ? <AccountTreeOutlinedIcon /> : <SchoolOutlinedIcon />}</span><div className="min-w-0 flex-1"><b className="block text-sm leading-[1.5] text-slate-800 [overflow-wrap:anywhere]">{item.name}</b>{detailType === 'directions' && tab === 'faculties' && <small className="block text-[0.8rem] text-slate-500">{parentDepartment(item)?.name}</small>}{!item.isActive && <small className="block text-[0.8rem] text-slate-500">Nofaol</small>}</div><span className="flex items-center gap-1 rounded-2xl border border-brand-100 bg-brand-50 px-1.5 py-0.5 text-sm text-slate-600 sm:px-2.5" title={detailType === 'departments' ? 'Yo‘nalishlar soni' : 'Guruhlar soni'}><GroupsOutlinedIcon fontSize="small" />{detailType === 'departments' ? (item as Department).directionCount || 0 : item.groupCount || 0}</span>{actions(item, detailType)}</div>) : <p className="px-2 py-8 text-center text-sm text-slate-500">Hozircha {detailType === 'departments' ? 'kafedra' : 'yo‘nalish'} qo‘shilmagan.</p>}</div>
            </>}
          </Card>
          <Card className="structure-quick-actions p-5"><h2 className="text-xl font-extrabold text-slate-900">Tezkor amallar</h2><div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 [&_button]:flex [&_button]:cursor-pointer [&_button]:items-center [&_button]:gap-3 [&_button]:rounded-[0.8rem] [&_button]:border [&_button]:border-slate-200 [&_button]:bg-surface [&_button]:p-4 [&_button]:text-left [&_button]:text-sm [&_button]:font-semibold [&_button]:text-slate-700 [&_button]:shadow-card [&_button:hover]:border-brand-300 [&_button:hover]:bg-brand-50 [&_button:disabled]:cursor-not-allowed [&_button:disabled]:opacity-45 [&_button_svg]:shrink-0 [&_button_svg]:text-brand-600"><button onClick={() => setEditor({ type: tab, item: selected })}><EditOutlinedIcon /><span>{LEVELS[tab].singular} ma’lumotlarini tahrirlash</span></button>{tab === 'faculties' && <button disabled={!selected.isActive} onClick={() => create('departments', true)}><AccountTreeOutlinedIcon /><span>Kafedra qo‘shish</span></button>}{tab !== 'directions' && <button disabled={!selected.isActive} onClick={() => create('directions', true)}><SchoolOutlinedIcon /><span>Yo‘nalish qo‘shish</span></button>}<button onClick={exportReport}><FileDownloadOutlinedIcon /><span>Hisobotni yuklab olish</span></button></div><p className="mt-4 text-[0.8rem] leading-[1.6] text-slate-400">Talabalar soni guruhlarga biriktirilgan faol hisoblar asosida hisoblanadi.</p></Card>
        </> : <Card className="p-6"><EmptyState icon={<LevelIcon />} title={isLoading ? 'Ma’lumotlar yuklanmoqda' : 'Bo‘limni tanlang'} description="Tanlangan bo‘lim tafsilotlari shu yerda ko‘rsatiladi." /></Card>}
      </div>
    </div>
    <Menu anchorEl={menu?.anchor} open={!!menu} onClose={() => setMenu(null)} slotProps={{ paper: { sx: { bgcolor: 'var(--color-surface)', color: 'var(--color-slate-700)', border: '1px solid var(--color-slate-200)', borderRadius: 3 } } }}><MenuItem onClick={() => { if (menu) setEditor({ type: menu.type, item: menu.item }); setMenu(null) }}>Tahrirlash</MenuItem><MenuItem onClick={() => openConfirmation('status')}>{menu?.item.isActive ? 'Nofaol qilish' : 'Faollashtirish'}</MenuItem><MenuItem sx={{ color: 'error.main' }} onClick={() => openConfirmation('delete')}>O‘chirish</MenuItem></Menu>
    {editor && <StructureEditor editor={editor} data={data} onClose={() => setEditor(null)} onSaved={async (item) => { await refresh(); if (editor.type === tab) setSelectedId(item.id); setEditor(null); toast.success('Ma’lumotlar saqlandi.') }} />}
    <ConfirmDialog open={!!confirmation} loading={busy} title={confirmation?.action === 'delete' ? 'Bo‘limni o‘chirish' : confirmation?.item.isActive ? 'Bo‘limni nofaol qilish' : 'Bo‘limni faollashtirish'} description={actionError || (confirmation ? `“${confirmation.item.name}” ${confirmation.action === 'delete' ? 'o‘chirilsinmi? Bog‘langan ma’lumotlar mavjud bo‘lsa, o‘chirish bajarilmaydi.' : confirmation.item.isActive ? 'nofaol qilinsinmi? Mavjud bog‘lanishlar saqlanadi.' : 'faollashtirilsinmi?'}` : '')} confirmLabel={confirmation?.action === 'delete' ? 'O‘chirish' : 'Tasdiqlash'} onClose={() => { if (!busy) setConfirmation(null) }} onConfirm={() => void confirmAction()} />
  </div>
}

function EntryIcon({ type, index = 0, large = false, compactOnWide = false }: { type: StructureType; index?: number; large?: boolean; compactOnWide?: boolean }) {
  const position = Math.max(0, index) % FACULTY_ICONS.length
  const Icon = type === 'faculties' ? FACULTY_ICONS[position] : type === 'departments' ? AccountTreeOutlinedIcon : SchoolOutlinedIcon
  const tone = ENTRY_TONES[type === 'faculties' ? position : type === 'departments' ? 1 : 0]
  const size = large
    ? 'size-12 rounded-[1.2rem] [&>svg]:text-[1.8rem] sm:size-[4.25rem] sm:[&>svg]:text-[2.4rem]'
    : compactOnWide
      ? 'size-[2.8rem] rounded-[0.9rem] [&>svg]:text-[1.6rem] min-[1440px]:size-[2.4rem]'
      : 'size-[2.8rem] rounded-[0.9rem] [&>svg]:text-[1.6rem]'
  return <span className={`grid shrink-0 place-items-center ${tone} ${size}`}><Icon /></span>
}
function Status({ active, compactOnWide = false }: { active: boolean; compactOnWide?: boolean }) {
  return <span className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full py-[0.35rem] text-sm font-semibold ${compactOnWide ? 'px-[0.7rem] min-[1440px]:px-2' : 'px-[0.7rem]'} ${active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}><i className="size-1.5 rounded-full bg-current" />{active ? 'Faol' : 'Nofaol'}</span>
}
function DetailStat({ icon, value = 0, label, tone }: { icon: ReactNode; value?: number; label: string; tone: string }) {
  const iconTone = tone === 'emerald' ? 'bg-emerald-50 text-emerald-700' : tone === 'sky' ? 'bg-sky-50 text-sky-700' : 'bg-brand-50 text-brand-600'
  return <div className="flex min-w-0 flex-1 items-center gap-2 px-1 first:border-l-0 border-l border-slate-200 max-sm:flex-col max-sm:text-center sm:gap-2.5 sm:px-2.5"><span className={`grid size-[2.3rem] shrink-0 place-items-center rounded-[0.8rem] sm:size-[2.7rem] ${iconTone}`}>{icon}</span><div><b className="block text-[1.2rem] leading-[1.25] text-slate-900 sm:text-[1.4rem]">{number(value)}</b><small className="mt-0.5 block text-[0.8rem] text-slate-500 sm:text-sm">{label}</small></div></div>
}

function StructureEditor({ editor, data, onClose, onSaved }: { editor: Editor; data: AcademicStructureData; onClose: () => void; onSaved: (item: Entry) => Promise<void> }) {
  const { type, item } = editor
  const [name, setName] = useState(item?.name || '')
  const [facultyId, setFacultyId] = useState(item ? parentFaculty(item)?.id || '' : editor.facultyId || '')
  const [departmentId, setDepartmentId] = useState(item ? parentDepartment(item)?.id || '' : editor.departmentId || '')
  const [isActive, setIsActive] = useState(item?.isActive ?? true)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const close = () => { if (!pending) onClose() }
  const availableDepartments = data.departments.filter((entry) => entry.faculty?.id === facultyId)
  const Icon = LEVELS[type].icon
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!name.trim()) { setError('Bo‘lim nomini kiriting.'); return }
    setPending(true); setError('')
    try {
      const saved = await api<Entry>(`/academic-structure/${type}${item ? '/' + item.id : ''}`, {
        method: item ? 'PATCH' : 'POST',
        body: JSON.stringify({ name: name.trim(), isActive, ...(type === 'departments' ? { facultyId } : {}), ...(type === 'directions' ? { departmentId } : {}) }),
      })
      await onSaved(saved)
    } catch (requestError) { setError(requestError instanceof Error ? requestError.message : 'Saqlab bo‘lmadi.') }
    finally { setPending(false) }
  }
  return <Modal open onClose={close} placement="right" size="sm" title={item ? `${LEVELS[type].singular}ni tahrirlash` : LEVELS[type].add} description="Ma’lumotlarni kiriting va saqlang." icon={<Icon />}><form className="flex min-h-full flex-col" onSubmit={(event) => void submit(event)}><div className="flex-1 space-y-5 p-5 sm:p-7">
    {type !== 'faculties' && <FormField label="Fakultet" required htmlFor="structure-faculty"><select id="structure-faculty" className={inputClass} required disabled={pending} value={facultyId} onChange={(event) => { setFacultyId(event.target.value); setDepartmentId('') }}><option value="">Fakultetni tanlang</option>{data.faculties.map((entry) => <option key={entry.id} value={entry.id} disabled={!entry.isActive && entry.id !== (item ? parentFaculty(item)?.id : undefined)}>{entry.name}{!entry.isActive ? ' (nofaol)' : ''}</option>)}</select></FormField>}
    {type === 'directions' && <FormField label="Kafedra" required htmlFor="structure-department"><select id="structure-department" className={inputClass} required disabled={pending || !facultyId} value={departmentId} onChange={(event) => setDepartmentId(event.target.value)}><option value="">Kafedrani tanlang</option>{availableDepartments.map((entry) => <option key={entry.id} value={entry.id} disabled={!entry.isActive && entry.id !== (item ? parentDepartment(item)?.id : undefined)}>{entry.name}{!entry.isActive ? ' (nofaol)' : ''}</option>)}</select>{facultyId && !availableDepartments.length && <p className="mt-2 text-sm text-amber-700">Bu fakultetda avval kafedra yarating.</p>}</FormField>}
    <FormField label={`${LEVELS[type].singular} nomi`} required htmlFor="structure-name"><input id="structure-name" className={inputClass} required maxLength={120} disabled={pending} value={name} onChange={(event) => setName(event.target.value)} placeholder={`${LEVELS[type].singular} nomini kiriting`} /></FormField>
    <label className="flex items-center gap-3 text-sm font-semibold text-slate-700"><input type="checkbox" className="size-5 accent-brand-600" checked={isActive} disabled={pending} onChange={(event) => setIsActive(event.target.checked)} />Faol holat</label>
    {error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700" role="alert">{error}</p>}
  </div><div className="sticky bottom-0 flex justify-end gap-3 border-t border-slate-200 bg-surface p-5"><Button variant="secondary" disabled={pending} onClick={close}>Bekor qilish</Button><Button type="submit" loading={pending} loadingText="Saqlanmoqda...">Saqlash</Button></div></form></Modal>
}
