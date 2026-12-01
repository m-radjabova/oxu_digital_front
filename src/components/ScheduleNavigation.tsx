import { useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import CalendarMonthOutlinedIcon from '@mui/icons-material/MenuBookOutlined'
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded'

const links = [
  { path: '/admin/schedule/teachers', label: 'O‘qituvchilar dars jadvali' },
  { path: '/admin/schedule/groups', label: 'Guruhlar dars jadvali' },
]

export default function ScheduleNavigation({ collapsed, onClose }: { collapsed: boolean; onClose: () => void }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [expanded, setExpanded] = useState(() => pathname.startsWith('/admin/schedule'))
  const active = links.some((item) => item.path === pathname)
  return <li className={`rounded-xl ${expanded ? 'bg-white/[0.025]' : ''}`}>
    <button type="button" title={collapsed ? 'Dars jadvali' : undefined} aria-expanded={expanded} aria-controls="schedule-navigation-children" onClick={() => {
      if (collapsed && window.matchMedia('(min-width: 1024px)').matches) { navigate('/admin/schedule/groups'); onClose() }
      else setExpanded(!expanded)
    }} className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-violet-300 ${collapsed ? 'lg:justify-center lg:px-0' : ''} ${active || expanded ? 'bg-gradient-to-r from-sidebar-active to-sidebar-active text-white shadow-[0_8px_18px_-12px_rgba(71,123,180,0.35)] ring-1 ring-white/12' : 'text-slate-100/80 hover:bg-white/[0.06]'}`}>
      <span className="grid size-8 shrink-0 place-items-center"><CalendarMonthOutlinedIcon sx={{ fontSize: 21 }} /></span>
      <span className={`flex-1 text-left ${collapsed ? 'lg:hidden' : ''}`}>Dars jadvali</span>
      <KeyboardArrowDownRoundedIcon className={`${expanded ? 'rotate-180' : ''} transition-transform ${collapsed ? 'lg:hidden' : ''}`} sx={{ fontSize: 21 }} />
    </button>
    {expanded && <ul id="schedule-navigation-children" className={`ml-9 mr-2 mt-1.5 space-y-0.5 border-l border-slate-200/15 pb-1.5 ${collapsed ? 'lg:hidden' : ''}`}>
      {links.map(({ path, label }) => <li key={path} className="relative before:absolute before:left-0 before:top-4 before:h-px before:w-3 before:bg-slate-200/15"><NavLink to={path} onClick={onClose} className={({ isActive }) => `ml-3 block min-h-9 content-center rounded-lg px-3 py-1.5 text-[13px] leading-4 transition focus-visible:outline-2 focus-visible:outline-violet-300 ${isActive ? 'bg-white/10 font-semibold text-white' : 'text-slate-100/72 hover:bg-white/[0.06] hover:text-white'}`}>{label}</NavLink></li>)}
    </ul>}
  </li>
}
