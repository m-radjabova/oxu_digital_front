import { useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined'
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded'

const links = [
  { path: '/scientific_department/mentorship', label: 'Mashg‘ulotlar va hisobotlar' },
  { path: '/scientific_department/mentorship/assignments', label: 'Guruhlarga ustoz biriktirish' },
]

export default function MentorshipNavigation({ collapsed, onClose }: { collapsed: boolean; onClose: () => void }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [expanded, setExpanded] = useState(() => pathname.startsWith('/scientific_department/mentorship'))
  const active = links.some((item) => item.path === pathname)
  return <li className={`rounded-xl ${expanded ? 'bg-surface/65' : ''}`}>
    <button type="button" title={collapsed ? 'Ustoz-shogird' : undefined} aria-expanded={expanded} aria-controls="mentorship-navigation-children" onClick={() => {
      if (collapsed && window.matchMedia('(min-width: 1024px)').matches) { navigate('/scientific_department/mentorship'); onClose() }
      else setExpanded(!expanded)
    }} className={`flex min-h-11 w-full items-center gap-1.5 rounded-xl px-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-focus-ring ${collapsed ? 'lg:justify-center lg:px-0' : ''} ${active || expanded ? 'bg-accent-soft text-accent-ink' : 'text-slate-700 hover:bg-surface'}`}>
      <span className="grid size-8 shrink-0 place-items-center"><GroupsOutlinedIcon sx={{ fontSize: 21 }} /></span>
      <span className={`flex-1 text-left ${collapsed ? 'lg:hidden' : ''}`}>Ustoz-shogird</span>
      <span aria-hidden="true" className={`flex shrink-0 items-center ${collapsed ? 'lg:hidden' : ''}`}><KeyboardArrowDownRoundedIcon className={`${expanded ? 'rotate-180' : ''} transition-transform`} sx={{ fontSize: 21 }} /></span>
    </button>
    {expanded && <ul id="mentorship-navigation-children" className={`ml-9 mr-2 mt-1.5 space-y-0.5 border-l border-slate-200 pb-1.5 ${collapsed ? 'lg:hidden' : ''}`}>
      {links.map(({ path, label }) => <li key={path} className="relative before:absolute before:left-0 before:top-4 before:h-px before:w-3 before:bg-slate-200"><NavLink end to={path} onClick={onClose} className={({ isActive }) => `ml-3 block min-h-9 content-center rounded-lg px-3 py-1.5 text-[13px] leading-4 transition-colors focus-visible:outline-2 focus-visible:outline-focus-ring ${isActive ? 'bg-accent-soft font-semibold text-accent-ink' : 'text-slate-600 hover:bg-surface hover:text-slate-900'}`}>{label}</NavLink></li>)}
    </ul>}
  </li>
}
