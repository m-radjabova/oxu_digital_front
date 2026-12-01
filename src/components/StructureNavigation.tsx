import { useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import LayersOutlinedIcon from '@mui/icons-material/LayersOutlined'
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded'

const links = [
  { tab: 'faculties', label: 'Fakultetlar' },
  { tab: 'departments', label: 'Kafedralar' },
  { tab: 'directions', label: 'Ta’lim yo‘nalishlari' },
]

export default function StructureNavigation({ collapsed, onClose }: { collapsed: boolean; onClose: () => void }) {
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  const [expanded, setExpanded] = useState(false)
  const active = pathname === '/admin/structure'
  const selected = new URLSearchParams(search).get('tab') || 'faculties'
  return <li className={`rounded-xl ${expanded ? 'bg-white/[0.025]' : ''}`}>
    <button type="button" title={collapsed ? 'Tuzilma' : undefined} aria-expanded={expanded} aria-controls="structure-navigation-children" onClick={() => {
      if (collapsed && window.matchMedia('(min-width: 1024px)').matches) { navigate('/admin/structure'); onClose() }
      else setExpanded(!expanded)
    }} className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-violet-300 ${collapsed ? 'lg:justify-center lg:px-0' : ''} ${active || expanded ? 'bg-gradient-to-r from-sidebar-active to-sidebar-active text-white shadow-[0_8px_18px_-12px_rgba(71,123,180,0.35)] ring-1 ring-white/12' : 'text-slate-100/80 hover:bg-white/[0.06]'}`}><span className="grid size-8 shrink-0 place-items-center"><LayersOutlinedIcon sx={{ fontSize: 21 }} /></span><span className={`flex-1 text-left ${collapsed ? 'lg:hidden' : ''}`}>Tuzilma</span><KeyboardArrowDownRoundedIcon className={`${expanded ? 'rotate-180' : ''} transition-transform ${collapsed ? 'lg:hidden' : ''}`} sx={{ fontSize: 21 }} /></button>
    {expanded && <ul id="structure-navigation-children" className={`ml-9 mr-2 mt-1.5 space-y-0.5 border-l border-slate-200/15 pb-1.5 ${collapsed ? 'lg:hidden' : ''}`}>
      {links.map(({ tab, label }) => <li className="relative before:absolute before:left-0 before:top-4 before:h-px before:w-3 before:bg-slate-200/15" key={tab}><NavLink to={`/admin/structure?tab=${tab}`} onClick={onClose} className={`ml-3 block min-h-9 content-center rounded-lg px-3 py-1.5 text-[13px] leading-4 transition focus-visible:outline-2 focus-visible:outline-violet-300 ${active && selected === tab ? 'bg-white/10 font-semibold text-white' : 'text-slate-100/72 hover:bg-white/[0.06] hover:text-white'}`}>{label}</NavLink></li>)}
    </ul>}
  </li>
}
