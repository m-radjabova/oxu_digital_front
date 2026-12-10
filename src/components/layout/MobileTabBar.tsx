import { NavLink } from 'react-router-dom'
import MenuRoundedIcon from '@mui/icons-material/MenuRounded'
import type { Role } from '../../types'
import { navItemsFor } from './navigation'

const MAX_TABS = 4

export default function MobileTabBar({ role, onMenu }: { role: Role; onMenu: () => void }) {
  const tabs = navItemsFor(role).filter((item) => item.tab).slice(0, MAX_TABS)

  return (
    <nav
      className="oxu-mobile-nav fixed inset-x-3 bottom-3 z-30 rounded-dialog border border-slate-200 bg-surface pb-[env(safe-area-inset-bottom)] shadow-md lg:hidden"
      aria-label="Pastki menyu"
    >
      <ul className="mx-auto grid max-w-lg" style={{ gridTemplateColumns: `repeat(${tabs.length + 1}, minmax(0, 1fr))` }}>
        {tabs.map(({ path, short, icon: Icon }) => (
          <li key={path}>
            <NavLink
              to={`/${role}/${path}`}
              className={({ isActive }) =>
                `flex h-16 flex-col items-center justify-center gap-1 rounded-panel text-xs font-semibold transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus-ring focus-visible:outline-offset-[-2px] ${
                  isActive ? 'bg-accent-soft/50 text-accent-ink' : 'text-slate-500 active:text-slate-800'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`grid h-7 w-12 place-items-center rounded-full transition ${
                      isActive ? 'bg-accent-soft text-accent-ink' : ''
                    }`}
                  >
                    <Icon sx={{ fontSize: 21 }} />
                  </span>
                  <span className="max-w-full truncate px-1">{short}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
        <li>
          <button
            type="button"
            onClick={onMenu}
            className="flex h-16 w-full flex-col items-center justify-center gap-1 rounded-panel text-xs font-semibold text-slate-500 transition-colors duration-200 active:text-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus-ring focus-visible:outline-offset-[-2px]"
            aria-label="To‘liq menyuni ochish"
          >
            <span className="grid h-7 w-12 place-items-center rounded-full">
              <MenuRoundedIcon sx={{ fontSize: 21 }} />
            </span>
            Menyu
          </button>
        </li>
      </ul>
    </nav>
  )
}
